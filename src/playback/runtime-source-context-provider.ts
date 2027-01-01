/**
 * Xandeflix Prebuilt - Runtime Source Context Provider (T5-R2/R2C).
 *
 * Resolve a fonte ativa no Control Plane e mantém somente um contexto efêmero
 * em memória. A identidade da source vem da ManagedSource; nunca do host.
 */

import type { RuntimeSourceContext } from './source-runtime-context.ts';
import type { PlaybackErrorCategory, SourceProviderKind } from './playback.types.ts';
import { AuthorizedSourceResolver } from '../control-plane/client/authorized-source-resolver.ts';
import type { ResolvedSourceResult } from '../control-plane/client/authorized-source-resolver.ts';
import type { SourceRuntimeConfig } from '../debug/source/source-runtime-config.ts';
import { DeviceIdentityService } from '../device/device-identity.service.ts';
import type { DeviceIdentity, StoredActivationState } from '../device/device.types.ts';
import {
  getDeviceSourceDeliveryDispatcher,
  type SourceDeliveryAck,
} from '../security/device-source-delivery-dispatcher.ts';
import {
  LocalSecureSourceStore,
  LocalSecureSourceStoreError,
  validateLocalSecureSourceRecord,
  type LocalSecureSourceRecord,
} from '../security/local-secure-source-store.ts';
import { PlaybackError } from './playback-errors.ts';

type SourceResolver = { resolve(): Promise<ResolvedSourceResult> };
type LocalSourceStore = Pick<LocalSecureSourceStore, 'get'>;
type RecoveryDeliveryDispatcher = { deliver(activation: StoredActivationState): Promise<SourceDeliveryAck> };
type DeviceAuthContextLoader = {
  getOrCreateIdentity(): Promise<Pick<DeviceIdentity, 'deviceId'>>;
  loadActivationState(): Promise<StoredActivationState | null>;
};

export type RuntimeSourceFailureOrigin = 'LOCAL_STORE' | 'REMOTE_AUTHORIZATION' | 'UNKNOWN';
export type RuntimeSourceFailureReason =
  | 'INVALID_METADATA'
  | 'STORE_EXCEPTION'
  | 'RECORD_MISSING'
  | 'VERSION_MISMATCH'
  | 'PROTOCOL_MISMATCH'
  | 'INVALID_CONFIG'
  | 'DEVICE_NOT_AUTHORIZED'
  | 'DEVICE_REVOKED'
  | 'LICENSE_INVALID'
  | 'SOURCE_NOT_BOUND'
  | 'SOURCE_DISABLED'
  | 'RESOLVER_ERROR';

export type RuntimeSourceRecoveryOutcome =
  | 'NOT_NEEDED'
  | 'RECOVERED'
  | 'DISPATCHER_UNAVAILABLE'
  | 'ACTIVATION_INVALID'
  | 'VERSION_CONFLICT'
  | 'SOURCE_CHANGED'
  | 'DELIVERY_FAILED'
  | 'COOLDOWN';

export interface RuntimeSourceFailureDiagnostic {
  origin: RuntimeSourceFailureOrigin;
  reason: RuntimeSourceFailureReason;
  errorCategory: PlaybackErrorCategory;
  localSourceVersion?: number;
  remoteSourceVersion?: number;
  recoveryAttempted: boolean;
  recoveryOutcome?: RuntimeSourceRecoveryOutcome;
}

export interface RuntimeSourceContextProvider {
  resolve(options?: { forceRefresh?: boolean }): Promise<RuntimeSourceContext | undefined>;
  invalidate(): void;
  getLastFailure?(): PlaybackError | undefined;
  getLastDiagnostic?(): RuntimeSourceFailureDiagnostic | undefined;
}

const DEFAULT_RECOVERY_COOLDOWN_MS = 15_000;
const INVALID_LICENSE_STATUSES = new Set(['REVOKED', 'EXPIRED', 'SUSPENDED']);

export class AuthorizedRuntimeSourceContextProvider implements RuntimeSourceContextProvider {
  private cachedContext: RuntimeSourceContext | undefined;
  private cachedAuthorityCacheKey: string | undefined;
  private readonly resolver: SourceResolver;
  private readonly localStore: LocalSourceStore;
  private readonly deliveryDispatcherProvider: () => RecoveryDeliveryDispatcher | undefined;
  private readonly deviceAuthLoader: DeviceAuthContextLoader;
  private readonly recoveryCooldownMs: number;
  private readonly inFlightRecoveries = new Map<string, Promise<{ ack?: SourceDeliveryAck; outcome: RuntimeSourceRecoveryOutcome }>>();
  private readonly failedRecoveryUntil = new Map<string, number>();
  private lastFailure: PlaybackError | undefined;
  private lastDiagnostic: RuntimeSourceFailureDiagnostic | undefined;

  constructor(
    resolver?: SourceResolver,
    options?: {
      localStore?: LocalSourceStore;
      deliveryDispatcher?: RecoveryDeliveryDispatcher;
      deviceAuthLoader?: DeviceAuthContextLoader;
      recoveryCooldownMs?: number;
    },
  ) {
    this.resolver = resolver || AuthorizedSourceResolver;
    this.localStore = options?.localStore || new LocalSecureSourceStore();
    this.deliveryDispatcherProvider = options?.deliveryDispatcher
      ? () => options.deliveryDispatcher
      : () => getDeviceSourceDeliveryDispatcher();
    this.deviceAuthLoader = options?.deviceAuthLoader || DeviceIdentityService;
    this.recoveryCooldownMs = typeof options?.recoveryCooldownMs === 'number'
      ? Math.max(0, options.recoveryCooldownMs)
      : DEFAULT_RECOVERY_COOLDOWN_MS;
  }

  async resolve(options?: { forceRefresh?: boolean }): Promise<RuntimeSourceContext | undefined> {
    const forceRefresh = options?.forceRefresh === true;

    if (this.cachedContext && !forceRefresh) {
      if (this.isContextExpired(this.cachedContext)) {
        this.invalidate();
      } else {
        return this.cachedContext;
      }
    }

    this.lastFailure = undefined;
    this.lastDiagnostic = undefined;

    let sourceResult: ResolvedSourceResult;
    try {
      sourceResult = await this.resolver.resolve();
    } catch {
      return this.failWith(PlaybackError.sourceContextUnavailable(), {
        origin: 'UNKNOWN',
        reason: 'RESOLVER_ERROR',
        recoveryAttempted: false,
      });
    }

    if (sourceResult.status !== 'SOURCE_READY' || sourceResult.sourceStatus === 'DISABLED') {
      if (sourceResult.status === 'DEVICE_REVOKED') {
        return this.failWith(PlaybackError.licenseAccessDenied('DEVICE_REVOKED'), {
          origin: 'REMOTE_AUTHORIZATION',
          reason: 'DEVICE_REVOKED',
          remoteSourceVersion: sourceResult.sourceVersion,
          recoveryAttempted: false,
        });
      }
      if (sourceResult.status === 'LICENSE_INVALID') {
        return this.failWith(PlaybackError.licenseAccessDenied('LICENSE_INVALID'), {
          origin: 'REMOTE_AUTHORIZATION',
          reason: 'LICENSE_INVALID',
          remoteSourceVersion: sourceResult.sourceVersion,
          recoveryAttempted: false,
        });
      }
      if (sourceResult.status === 'DEVICE_NOT_AUTHORIZED') {
        return this.failWith(PlaybackError.sourceActionRequired(), {
          origin: 'REMOTE_AUTHORIZATION',
          reason: 'DEVICE_NOT_AUTHORIZED',
          remoteSourceVersion: sourceResult.sourceVersion,
          recoveryAttempted: false,
        });
      }
      const reason: RuntimeSourceFailureReason = sourceResult.sourceStatus === 'DISABLED'
        ? 'SOURCE_DISABLED'
        : 'SOURCE_NOT_BOUND';
      return this.failWith(PlaybackError.sourceContextUnavailable(), {
        origin: 'REMOTE_AUTHORIZATION',
        reason,
        remoteSourceVersion: sourceResult.sourceVersion,
        recoveryAttempted: false,
      });
    }

    if (sourceResult.mode === 'SELF_SERVICE') {
      // SELF_SERVICE remoto pode entregar somente metadata; a configuração
      // autorizada já selada no LocalSecureSourceStore é a autoridade local.
      if (!sourceResult.config) {
        if (sourceResult.sourceStatus !== 'ACTIVE') {
          return this.failWith(PlaybackError.sourceContextUnavailable(), {
            origin: 'REMOTE_AUTHORIZATION',
            reason: 'SOURCE_DISABLED',
            remoteSourceVersion: sourceResult.sourceVersion,
            recoveryAttempted: false,
          });
        }
        return this.resolveManagedSource(sourceResult);
      }

      const context = adaptSourceConfigToRuntimeContext(
        sourceResult.config,
        sourceResult.sourceVersion,
        sourceResult.sourceId,
        sourceResult.protocol,
        sourceResult.sourceStatus,
      );
      if (!context) {
        return this.failWith(PlaybackError.localSourceConfigUnavailable(), {
          origin: 'LOCAL_STORE',
          reason: 'INVALID_CONFIG',
          remoteSourceVersion: sourceResult.sourceVersion,
          recoveryAttempted: false,
        });
      }
      return this.cacheContext(context);
    }

    if (sourceResult.mode !== 'MANAGED') {
      return this.failWith(PlaybackError.sourceContextUnavailable(), {
        origin: 'REMOTE_AUTHORIZATION',
        reason: 'SOURCE_NOT_BOUND',
        remoteSourceVersion: sourceResult.sourceVersion,
        recoveryAttempted: false,
      });
    }

    // Em MANAGED, a configuração real só pode vir do store local seguro.
    if (sourceResult.sourceStatus !== 'ACTIVE') {
      return this.failWith(PlaybackError.sourceContextUnavailable(), {
        origin: 'REMOTE_AUTHORIZATION',
        reason: 'SOURCE_DISABLED',
        remoteSourceVersion: sourceResult.sourceVersion,
        recoveryAttempted: false,
      });
    }

    return this.resolveManagedSource(sourceResult);
  }

  invalidate(): void {
    this.cachedContext = undefined;
    this.cachedAuthorityCacheKey = undefined;
  }

  getLastFailure(): PlaybackError | undefined {
    return this.lastFailure;
  }

  getLastDiagnostic(): RuntimeSourceFailureDiagnostic | undefined {
    return this.lastDiagnostic ? { ...this.lastDiagnostic } : undefined;
  }

  private async resolveManagedSource(
    sourceResult: ResolvedSourceResult,
    recoveryAttempted = false,
  ): Promise<RuntimeSourceContext | undefined> {
    const sourceId = sourceResult.sourceId;
    const sourceVersion = sourceResult.sourceVersion;
    const protocol = sourceResult.protocol;

    if (
      !sourceId ||
      !/^(?:src|csrc)_[a-z0-9]+$/.test(sourceId) ||
      typeof sourceVersion !== 'number' ||
      !Number.isSafeInteger(sourceVersion) ||
      sourceVersion < 1 ||
      (protocol !== 'M3U' && protocol !== 'XTREAM')
    ) {
      return this.failWith(PlaybackError.localSourceConfigUnavailable(), {
        origin: 'LOCAL_STORE',
        reason: 'INVALID_METADATA',
        remoteSourceVersion: typeof sourceVersion === 'number' ? sourceVersion : undefined,
        recoveryAttempted,
      });
    }

    let localRecord: LocalSecureSourceRecord | undefined;
    let storeNotFound = false;
    try {
      localRecord = await this.localStore.get(sourceId);
    } catch (error: unknown) {
      if (
        error instanceof LocalSecureSourceStoreError &&
        error.code === 'LOCAL_SOURCE_CONFIG_NOT_FOUND'
      ) {
        storeNotFound = true;
      } else {
        return this.failWith(PlaybackError.localSourceConfigUnavailable(), {
          origin: 'LOCAL_STORE',
          reason: 'STORE_EXCEPTION',
          remoteSourceVersion: sourceVersion,
          recoveryAttempted,
        });
      }
    }

    if (storeNotFound || !localRecord) {
      if (!recoveryAttempted) {
        const recovery = await this.attemptAuthenticatedRecovery(sourceResult, 'RECORD_MISSING');
        if (recovery.outcome === 'RECOVERED') {
          return this.resolveManagedSource(sourceResult, true);
        }
        return this.failWith(PlaybackError.localSourceConfigNotFound(), {
          origin: 'LOCAL_STORE',
          reason: 'RECORD_MISSING',
          remoteSourceVersion: sourceVersion,
          recoveryAttempted: true,
          recoveryOutcome: recovery.outcome,
        });
      }
      return this.failWith(PlaybackError.localSourceConfigNotFound(), {
        origin: 'LOCAL_STORE',
        reason: 'RECORD_MISSING',
        remoteSourceVersion: sourceVersion,
        recoveryAttempted: true,
        recoveryOutcome: 'DELIVERY_FAILED',
      });
    }

    try {
      validateLocalSecureSourceRecord(localRecord);
    } catch {
      return this.failWith(PlaybackError.localSourceConfigUnavailable(), {
        origin: 'LOCAL_STORE',
        reason: 'INVALID_CONFIG',
        localSourceVersion: localRecord.sourceVersion,
        remoteSourceVersion: sourceVersion,
        recoveryAttempted,
      });
    }

    if (localRecord.sourceId !== sourceId) {
      return this.failWith(PlaybackError.localSourceConfigUnavailable(), {
        origin: 'LOCAL_STORE',
        reason: 'INVALID_METADATA',
        localSourceVersion: localRecord.sourceVersion,
        remoteSourceVersion: sourceVersion,
        recoveryAttempted,
      });
    }

    if (localRecord.sourceVersion !== sourceVersion) {
      // Impedir sobrescrita de versão local mais nova por versão remota mais antiga.
      if (localRecord.sourceVersion > sourceVersion) {
        return this.failWith(PlaybackError.localSourceConfigVersionMismatch(), {
          origin: 'LOCAL_STORE',
          reason: 'VERSION_MISMATCH',
          localSourceVersion: localRecord.sourceVersion,
          remoteSourceVersion: sourceVersion,
          recoveryAttempted,
          recoveryOutcome: 'VERSION_CONFLICT',
        });
      }
      if (!recoveryAttempted) {
        const recovery = await this.attemptAuthenticatedRecovery(sourceResult, 'VERSION_MISMATCH');
        if (recovery.outcome === 'RECOVERED') {
          return this.resolveManagedSource(sourceResult, true);
        }
        return this.failWith(PlaybackError.localSourceConfigVersionMismatch(), {
          origin: 'LOCAL_STORE',
          reason: 'VERSION_MISMATCH',
          localSourceVersion: localRecord.sourceVersion,
          remoteSourceVersion: sourceVersion,
          recoveryAttempted: true,
          recoveryOutcome: recovery.outcome,
        });
      }
      return this.failWith(PlaybackError.localSourceConfigVersionMismatch(), {
        origin: 'LOCAL_STORE',
        reason: 'VERSION_MISMATCH',
        localSourceVersion: localRecord.sourceVersion,
        remoteSourceVersion: sourceVersion,
        recoveryAttempted: true,
        recoveryOutcome: 'DELIVERY_FAILED',
      });
    }

    if (localRecord.protocol !== protocol) {
      return this.failWith(PlaybackError.localSourceConfigProtocolMismatch(), {
        origin: 'LOCAL_STORE',
        reason: 'PROTOCOL_MISMATCH',
        localSourceVersion: localRecord.sourceVersion,
        remoteSourceVersion: sourceVersion,
        recoveryAttempted,
      });
    }

    const context = adaptLocalSecureSourceRecordToRuntimeContext(localRecord, sourceResult);
    if (!context) {
      return this.failWith(PlaybackError.localSourceConfigUnavailable(), {
        origin: 'LOCAL_STORE',
        reason: 'INVALID_CONFIG',
        localSourceVersion: localRecord.sourceVersion,
        remoteSourceVersion: sourceVersion,
        recoveryAttempted,
      });
    }

    return this.cacheContext(context);
  }

  private async attemptAuthenticatedRecovery(
    sourceResult: ResolvedSourceResult,
    _trigger: 'RECORD_MISSING' | 'VERSION_MISMATCH',
  ): Promise<{ ack?: SourceDeliveryAck; outcome: RuntimeSourceRecoveryOutcome }> {
    const sourceId = sourceResult.sourceId;
    const sourceVersion = sourceResult.sourceVersion;
    const protocol = sourceResult.protocol;
    if (
      sourceResult.status !== 'SOURCE_READY' ||
      sourceResult.sourceStatus !== 'ACTIVE' ||
      (sourceResult.licenseStatus && INVALID_LICENSE_STATUSES.has(sourceResult.licenseStatus)) ||
      !sourceId ||
      typeof sourceVersion !== 'number' ||
      (protocol !== 'M3U' && protocol !== 'XTREAM')
    ) {
      return { outcome: 'ACTIVATION_INVALID' };
    }

    const recoveryKey = `${sourceId}:${sourceVersion}`;
    const existing = this.inFlightRecoveries.get(recoveryKey);
    if (existing) {
      return existing;
    }

    const blockedUntil = this.failedRecoveryUntil.get(recoveryKey) || 0;
    if (blockedUntil > Date.now()) {
      return { outcome: 'COOLDOWN' };
    }

    const dispatcher = this.deliveryDispatcherProvider();
    if (!dispatcher) {
      return { outcome: 'DISPATCHER_UNAVAILABLE' };
    }

    const task = (async (): Promise<{ ack?: SourceDeliveryAck; outcome: RuntimeSourceRecoveryOutcome }> => {
      try {
        const [identity, activation] = await Promise.all([
          this.deviceAuthLoader.getOrCreateIdentity(),
          this.deviceAuthLoader.loadActivationState(),
        ]);

        if (
          !activation ||
          activation.status !== 'AUTHORIZED' ||
          !activation.deviceAuthToken ||
          activation.deviceId !== identity.deviceId ||
          (activation.licenseStatus && INVALID_LICENSE_STATUSES.has(activation.licenseStatus))
        ) {
          return { outcome: 'ACTIVATION_INVALID' };
        }

        const effectiveActivation: StoredActivationState = {
          ...activation,
          licenseMode: sourceResult.mode || activation.licenseMode,
          licenseId: sourceResult.licenseId || activation.licenseId,
          licenseStatus: sourceResult.licenseStatus || activation.licenseStatus,
        };

        const ack = await dispatcher.deliver(effectiveActivation);
        if (
          ack.deliveryResult !== 'STORED' ||
          ack.sourceId !== sourceId ||
          ack.sourceVersion !== sourceVersion ||
          ack.protocol !== protocol
        ) {
          this.failedRecoveryUntil.set(recoveryKey, Date.now() + this.recoveryCooldownMs);
          return { outcome: 'VERSION_CONFLICT' };
        }

        // Revalidar que a fonte ativa remota não foi trocada nem revogada durante a entrega.
        const recheck = await this.resolver.resolve();
        if (
          recheck.status !== 'SOURCE_READY' ||
          recheck.sourceStatus !== 'ACTIVE' ||
          recheck.sourceId !== sourceId ||
          recheck.sourceVersion !== sourceVersion ||
          recheck.protocol !== protocol
        ) {
          this.invalidate();
          return { outcome: 'SOURCE_CHANGED' };
        }

        this.failedRecoveryUntil.delete(recoveryKey);
        return { ack, outcome: 'RECOVERED' };
      } catch {
        this.failedRecoveryUntil.set(recoveryKey, Date.now() + this.recoveryCooldownMs);
        return { outcome: 'DELIVERY_FAILED' };
      } finally {
        this.inFlightRecoveries.delete(recoveryKey);
      }
    })();

    this.inFlightRecoveries.set(recoveryKey, task);
    return task;
  }

  private cacheContext(context: RuntimeSourceContext): RuntimeSourceContext {
    const authorityCacheKey = buildSourceAuthorityCacheKey(
      context.sourceId,
      context.sourceVersion,
    );

    if (
      this.cachedAuthorityCacheKey !== undefined &&
      authorityCacheKey !== this.cachedAuthorityCacheKey
    ) {
      this.invalidate();
    }

    this.cachedContext = context;
    this.cachedAuthorityCacheKey = authorityCacheKey;
    return context;
  }

  private failWith(
    error: PlaybackError,
    diagnostic?: Omit<RuntimeSourceFailureDiagnostic, 'errorCategory'>,
  ): undefined {
    this.lastFailure = error;
    this.lastDiagnostic = diagnostic
      ? { ...diagnostic, errorCategory: error.category }
      : {
          origin: 'UNKNOWN',
          reason: 'RESOLVER_ERROR',
          errorCategory: error.category,
          recoveryAttempted: false,
        };
    this.invalidate();
    return undefined;
  }

  private isContextExpired(context: RuntimeSourceContext): boolean {
    return typeof context.expiresAt === 'number' &&
      context.expiresAt > 0 &&
      Date.now() > context.expiresAt;
  }
}

export function adaptSourceConfigToRuntimeContext(
  config: SourceRuntimeConfig,
  sourceVersion?: number,
  sourceId?: string,
  protocol?: 'M3U' | 'XTREAM',
  sourceStatus?: 'ACTIVE' | 'DISABLED'
): RuntimeSourceContext | undefined {
  if (!config) return undefined;

  const resolvedType = resolveSourceType(config);
  const canonicalSourceId = sourceId || 'runtime-source-unidentified';

  if (resolvedType === 'XTREAM') {
    return adaptXtreamConfig(config, sourceVersion, canonicalSourceId, protocol, sourceStatus);
  }
  if (resolvedType === 'M3U') {
    return adaptM3uConfig(config, sourceVersion, canonicalSourceId, protocol, sourceStatus);
  }
  return undefined;
}

/**
 * Materializa o contexto apenas depois que o Control Plane e o store local
 * concordam sobre identidade, geração e protocolo.
 */
export function adaptLocalSecureSourceRecordToRuntimeContext(
  record: LocalSecureSourceRecord,
  metadata: Pick<ResolvedSourceResult, 'sourceId' | 'sourceVersion' | 'protocol' | 'sourceStatus'>,
): RuntimeSourceContext | undefined {
  const localConfig: SourceRuntimeConfig = {
    type: record.protocol,
    host: record.protocol === 'XTREAM' ? record.sourceConfig.endpoint : undefined,
    playlistUrl: record.protocol === 'M3U' ? record.sourceConfig.playlistUrl : undefined,
    username: record.sourceConfig.username,
    password: record.sourceConfig.password,
  };

  const context = adaptSourceConfigToRuntimeContext(
    localConfig,
    metadata.sourceVersion,
    metadata.sourceId,
    metadata.protocol,
    metadata.sourceStatus,
  );
  if (!context) return undefined;

  const token = record.sourceConfig.token?.trim();
  if (!token) return context;

  return {
    ...context,
    headers: {
      ...context.headers,
      Authorization: `Bearer ${token}`,
    },
  };
}

function resolveSourceType(config: SourceRuntimeConfig): 'XTREAM' | 'M3U' | 'UNKNOWN' {
  if (config.type === 'XTREAM') return 'XTREAM';
  if (config.type === 'M3U') return 'M3U';
  if (config.host && config.username && config.password) return 'XTREAM';
  if (config.playlistUrl) return 'M3U';
  return 'UNKNOWN';
}

function adaptXtreamConfig(
  config: SourceRuntimeConfig,
  sourceVersion: number | undefined,
  sourceId: string,
  protocol: 'M3U' | 'XTREAM' | undefined,
  sourceStatus: 'ACTIVE' | 'DISABLED' | undefined
): RuntimeSourceContext | undefined {
  if (!config.host || !config.username || !config.password) return undefined;

  const host = config.host.trim().replace(/\/+$/, '');
  const baseUrl = host.startsWith('http://') || host.startsWith('https://')
    ? host
    : `http://${host}`;

  return {
    sourceId,
    sourceVersion,
    sourceStatus,
    protocol: protocol || 'XTREAM',
    providerKind: 'XTREAM' as SourceProviderKind,
    baseUrl,
    sessionMaterial: {
      username: config.username.trim(),
      password: config.password.trim(),
    },
    headers: { 'User-Agent': 'IPTVSmarters/1.0' },
    expiresAt: computeContextExpiry(),
  };
}

function adaptM3uConfig(
  config: SourceRuntimeConfig,
  sourceVersion: number | undefined,
  sourceId: string,
  protocol: 'M3U' | 'XTREAM' | undefined,
  sourceStatus: 'ACTIVE' | 'DISABLED' | undefined
): RuntimeSourceContext | undefined {
  if (!config.playlistUrl) return undefined;

  let baseUrl: string;
  try {
    const parsed = new URL(config.playlistUrl.trim());
    baseUrl = `${parsed.protocol}//${parsed.host}`;
  } catch {
    return undefined;
  }

  return {
    sourceId,
    sourceVersion,
    sourceStatus,
    protocol: protocol || 'M3U',
    providerKind: 'M3U' as SourceProviderKind,
    baseUrl,
    headers: { 'User-Agent': 'IPTVSmarters/1.0' },
    expiresAt: computeContextExpiry(),
  };
}

function computeContextExpiry(): number {
  return Date.now() + 4 * 60 * 60 * 1000;
}

/** Cache semântico da autoridade: identidade da entidade + versão monotônica. */
export function buildSourceAuthorityCacheKey(sourceId: string, sourceVersion?: number): string {
  return `${sourceId}|${sourceVersion === undefined ? 'unknown' : sourceVersion}`;
}
