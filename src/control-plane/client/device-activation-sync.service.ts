import { DeviceIdentityService } from '../../device/device-identity.service.ts';
import { getDevicePairingService } from './device-pairing.service.ts';
import { getDeviceActivationService } from './device-activation.service.ts';
import { getControlPlaneClient } from './control-plane-client.ts';
import { InstallationRegistryService } from './installation-registry.service.ts';
import { activationDeadline } from './activation-timeout.ts';
import type { LicenseMode, StoredActivationState } from '../../device/device.types.ts';
import { isPublicConsumerWeb } from '../../web-production/session-context.ts';

let requestPromise: Promise<boolean> | null = null;
let syncPromise: Promise<StoredActivationState | null> | null = null;
let lastRegistrationDiagnostic = '';
let registrationConfirmed = false;
let registrationAttempts = 0;
let nextRegistrationAttemptAt = 0;
export function getLastRegistrationDiagnostic(): string { return lastRegistrationDiagnostic; }
export function getRegistrationState(): { confirmed: boolean; attempts: number; nextAttemptInMs: number } {
  return { confirmed: registrationConfirmed, attempts: registrationAttempts,
    nextAttemptInMs: Math.max(0, nextRegistrationAttemptAt - Date.now()) };
}
const diagnosticListeners = new Set<() => void>();
export function subscribeRegistrationDiagnostic(listener: () => void): () => void {
  diagnosticListeners.add(listener);
  return () => { diagnosticListeners.delete(listener); };
}
function setDiagnostic(stage: string): void {
  lastRegistrationDiagnostic = stage;
  for (const listener of diagnosticListeners) listener();
}
function scheduleBackoff(stage: string): false {
  registrationAttempts += 1;
  nextRegistrationAttemptAt = Date.now() + Math.min(60_000, 5_000 * 2 ** Math.min(registrationAttempts - 1, 4));
  setDiagnostic(`${stage} Tentativa ${registrationAttempts}; nova tentativa automática em breve.`);
  return false;
}

const REVOKED_REMOTE_STATUSES = new Set(['DEVICE_REVOKED', 'LICENSE_INVALID', 'DEVICE_NOT_AUTHORIZED']);
const INVALID_LICENSE_STATUSES = new Set(['REVOKED', 'EXPIRED', 'SUSPENDED']);

export function isSameAuthorizedActivationState(
  previousState: StoredActivationState | null | undefined,
  nextState: StoredActivationState,
): boolean {
  if (!previousState || previousState.status !== 'AUTHORIZED' || nextState.status !== 'AUTHORIZED') {
    return false;
  }
  return (
    previousState.deviceId === nextState.deviceId &&
    previousState.displayCode === nextState.displayCode &&
    previousState.deviceType === nextState.deviceType &&
    previousState.deviceLabel === nextState.deviceLabel &&
    previousState.licenseMode === nextState.licenseMode &&
    (previousState.licenseId ?? undefined) === (nextState.licenseId ?? undefined) &&
    (previousState.licenseStatus ?? undefined) === (nextState.licenseStatus ?? undefined) &&
    previousState.deviceAuthToken === nextState.deviceAuthToken
  );
}

async function reconcileRemoteAuthorization(
  identity: Awaited<ReturnType<typeof DeviceIdentityService.getOrCreateIdentity>>,
  rawDeviceToken: string,
  previousState: StoredActivationState | null,
): Promise<StoredActivationState | null> {
  try {
    const metadata = await activationDeadline(() => getControlPlaneClient().resolveSource({
      deviceId: identity.deviceId,
      deviceAuthToken: rawDeviceToken,
    }));

    const wasAlreadyAuthorized =
      previousState?.status === 'AUTHORIZED' && previousState.deviceId === identity.deviceId;

    if (
      REVOKED_REMOTE_STATUSES.has(metadata.status) ||
      (metadata.licenseStatus && INVALID_LICENSE_STATUSES.has(metadata.licenseStatus))
    ) {
      if (wasAlreadyAuthorized && typeof window !== 'undefined') {
        const reason = REVOKED_REMOTE_STATUSES.has(metadata.status)
          ? metadata.status
          : (metadata.licenseStatus || 'LICENSE_INVALID');
        window.dispatchEvent(new CustomEvent('xandeflix:authorization-revoked', {
          detail: { reason, deviceId: identity.deviceId },
        }));
      }
      return null;
    }

    const { reconcileAuthorizedActivationState } = await import('../../device/authorization-reconciliation.ts');
    const reconciled = reconcileAuthorizedActivationState({
      identity,
      deviceAuthToken: rawDeviceToken,
      metadata,
      previousState,
    });
    if (!reconciled) return null;

    // Idempotência: estado AUTHORIZED idêntico não é regravado nem dispara
    // evento redundante de ativação (evita reset de navegação em telas internas).
    if (isSameAuthorizedActivationState(previousState, reconciled)) {
      getDeviceActivationService().clearPendingActivation();
      registrationConfirmed = true;
      registrationAttempts = 0;
      nextRegistrationAttemptAt = 0;
      setDiagnostic('');
      return previousState;
    }

    if (!await DeviceIdentityService.saveActivationStateVerified(reconciled)) return null;
    getDeviceActivationService().clearPendingActivation();
    registrationConfirmed = true;
    registrationAttempts = 0;
    nextRegistrationAttemptAt = 0;
    setDiagnostic('');

    // Emitir evento de conclusão de ativação somente na transição efetiva
    // para AUTHORIZED (nunca em refresh silencioso de metadados de dispositivo já autorizado).
    if (!wasAlreadyAuthorized && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('xandeflix:activation-updated', { detail: reconciled }));
    }
    return reconciled;
  } catch {
    return null;
  }
}

export function ensurePendingDeviceActivationRequest(force = false): Promise<boolean> {
  if (isPublicConsumerWeb()) return Promise.resolve(false);
  if (!force && Date.now() < nextRegistrationAttemptAt) return Promise.resolve(false);
  if (requestPromise) return requestPromise;
  const promise = ensurePendingRequest();
  requestPromise = promise;
  void promise.finally(() => {
    if (requestPromise === promise) requestPromise = null;
  }).catch(() => undefined);
  return promise;
}

async function ensurePendingRequest(): Promise<boolean> {
  // Resolve all canonical local values before contacting the control plane.
  const [identity, installation, keyInfo, tokenInfo] = await Promise.all([
    DeviceIdentityService.getOrCreateIdentity(),
    DeviceIdentityService.getOrCreateInstallationIdentity(),
    DeviceIdentityService.getOrCreateDeviceActivationKey(),
    getDevicePairingService().getOrCreateDeviceToken(),
  ]);
  const saved = await DeviceIdentityService.loadActivationState();
  if (saved?.status === 'AUTHORIZED') return false;

  const activationService = getDeviceActivationService();
  const pending = activationService.getPendingActivation();
  if (registrationConfirmed && !pending) registrationConfirmed = false;
  if (pending?.deviceId === identity.deviceId) {
    const status = await activationService.checkStatus(
      pending.activationId,
      identity.deviceId,
      pending.activationStatusSecret,
    );
    // Only an explicit missing request permits re-registration after deletion.
    // Keep the old capability until requestActivation persists a successful replacement.
    if (!status.success && status.code === 'ACTIVATION_NOT_FOUND') registrationConfirmed = false;
    if (!status.success && status.code !== 'ACTIVATION_NOT_FOUND') return scheduleBackoff('Consulta de status indisponível.');
    if (status.success && status.status === 'CONSUMED') {
      await syncPendingDeviceActivation();
      return false;
    }
    if (status.success && status.status === 'PENDING') {
      if (registrationConfirmed) { setDiagnostic(''); registrationAttempts = 0; nextRegistrationAttemptAt = 0; return true; }
      const registered = await activationService.registerPermanentKey({
        activationId: pending.activationId,
        deviceId: identity.deviceId,
        displayCode: identity.displayCode,
        activationKey: keyInfo.rawActivationKey,
      });
      if (registered.success) { registrationConfirmed = true; registrationAttempts = 0; nextRegistrationAttemptAt = 0; setDiagnostic(''); return true; }
      return scheduleBackoff('Registro da chave não confirmado.');
    }
    if (status.success && status.status === 'CANCELLED') {
      registrationConfirmed = false;
      const reconciled = await reconcileRemoteAuthorization(identity, tokenInfo.rawDeviceToken, saved);
      if (reconciled) return false;
    }
    if (status.success && status.status !== 'CANCELLED') return scheduleBackoff('Estado da solicitação aguardando confirmação.');
  }

  // Telemetry is best-effort and must never gate technical registration.
  void InstallationRegistryService.reportInstallationBestEffort().catch(() => undefined);
  // A simultaneous CONSUMED poll may have authorized the device during the report.
  if ((await DeviceIdentityService.loadActivationState())?.status === 'AUTHORIZED') return false;
  const result = await activationService.requestActivation({
    installationId: installation.installationId,
    deviceId: identity.deviceId,
    displayCode: identity.displayCode,
    deviceTokenHash: tokenInfo.deviceTokenHash,
    activationKeyHash: keyInfo.activationKeyHash,
    deviceType: identity.deviceType,
    deviceLabel: identity.deviceLabel,
  });
  if (result.success && result.activationId) {
    if (result.status === 'CONSUMED') {
      await syncPendingDeviceActivation();
      return false;
    }
    const registered = await activationService.registerPermanentKey({
      activationId: result.activationId,
      deviceId: identity.deviceId,
      displayCode: identity.displayCode,
      activationKey: keyInfo.rawActivationKey,
    });
    if (registered.success) { registrationConfirmed = true; registrationAttempts = 0; nextRegistrationAttemptAt = 0; setDiagnostic(''); return true; }
    return scheduleBackoff('Registro da chave não confirmado.');
  }
  const errCode = `${result.code || ''} ${result.message || ''}`;
  if (errCode.includes('DEVICE_ALREADY_AUTHORIZED')) {
    const reconciled = await reconcileRemoteAuthorization(identity, tokenInfo.rawDeviceToken, saved);
    if (reconciled) return false;
  }
  return scheduleBackoff('Solicitação de ativação não registrada.');
}

export function syncPendingDeviceActivation(): Promise<StoredActivationState | null> {
  if (isPublicConsumerWeb()) return DeviceIdentityService.loadActivationState();
  if (syncPromise) return syncPromise;
  const promise = syncPendingActivation();
  syncPromise = promise;
  void promise.finally(() => {
    if (syncPromise === promise) syncPromise = null;
  }).catch(() => undefined);
  return promise;
}

async function syncPendingActivation(): Promise<StoredActivationState | null> {
  const identity = await DeviceIdentityService.getOrCreateIdentity();
  const saved = await DeviceIdentityService.loadActivationState();
  const tokenInfo = await getDevicePairingService().getOrCreateDeviceToken();
  const pending = getDeviceActivationService().getPendingActivation();
  if (!pending || pending.deviceId !== identity.deviceId) {
    return reconcileRemoteAuthorization(identity, tokenInfo.rawDeviceToken, saved);
  }

  const status = await getDeviceActivationService().checkStatus(
    pending.activationId,
    identity.deviceId,
    pending.activationStatusSecret,
  );
  if (status.success && status.status === 'CANCELLED') {
    return reconcileRemoteAuthorization(identity, tokenInfo.rawDeviceToken, saved);
  }
  if (!status.success || status.status !== 'CONSUMED') return null;
  let mode: LicenseMode = 'SELF_SERVICE';
  try {
    const metadata = await activationDeadline(() => getControlPlaneClient().resolveSource({
      deviceId: identity.deviceId,
      deviceAuthToken: tokenInfo.rawDeviceToken,
    }));
    mode = metadata.mode || mode;
  } catch {
    // O status CONSUMED já é a confirmação remota; a resolução da fonte pode
    // concluir no próximo ciclo sem reabrir o formulário externo.
  }

  const wasAlreadyAuthorized =
    saved?.status === 'AUTHORIZED' && saved.deviceId === identity.deviceId;
  const state: StoredActivationState = {
    deviceId: identity.deviceId,
    displayCode: identity.displayCode,
    deviceType: identity.deviceType,
    deviceLabel: identity.deviceLabel,
    status: 'AUTHORIZED',
    licenseMode: mode,
    licenseId: status.licenseId,
    licenseStatus: status.licenseStatus,
    deviceAuthToken: tokenInfo.rawDeviceToken,
    activatedAtIso: saved?.activatedAtIso ?? new Date().toISOString(),
  };
  if (isSameAuthorizedActivationState(saved, state)) {
    getDeviceActivationService().clearPendingActivation();
    return saved;
  }
  if (!await DeviceIdentityService.saveActivationStateVerified(state)) return null;
  getDeviceActivationService().clearPendingActivation();
  if (!wasAlreadyAuthorized && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('xandeflix:activation-updated', { detail: state }));
  }
  return state;
}
