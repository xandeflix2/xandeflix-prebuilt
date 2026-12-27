/**
 * Xandeflix Prebuilt — Boot Sync Coordinator (Cycles C11-P5B & C11-P5B1)
 *
 * Elo runtime para que um dispositivo AUTHORIZED com source vinculada
 * sincronize, materialize em staging, valide e promova atomicamente o catálogo real
 * em SEGUNDO PLANO sem bloquear o shell ou a navegabilidade da aplicação.
 *
 * Princípios Normativos:
 * - NON_BLOCKING_BOOT=REQUIRED (o boot da UI nunca aguarda o download/staging completo)
 * - APP_READINESS_FIRST=REQUIRED (shell visível em <=2s, navegável em <=5s)
 * - ONE_GATE_AT_A_TIME=REQUIRED
 * - IDEMPOTENCY=REQUIRED (mesmo sourceId e sourceVersion -> NO_OP)
 * - CONCURRENCY_GUARD=REQUIRED (no máximo 1 importação ativa por vez)
 * - FAIL_CLOSED_ISOLATION=REQUIRED (staging separado, falha não toca no active)
 * - ZERO_SECRETS_EXPOSED=REQUIRED (credenciais trafegam apenas no canal seguro)
 * - OFFLINE_LOCAL_FIRST=REQUIRED (snapshot REAL existente continua disponível)
 * - FIRST_SYNC_FIXTURE_BLOCKED=REQUIRED (impede exibição de synthetic fixture como comercial)
 */

import { DeviceIdentityService } from '../device/device-identity.service.ts';
import { reconcileAuthorizedActivationState } from '../device/authorization-reconciliation.ts';
import type { StoredLicenseStatus } from '../device/device.types.ts';
import {
  AuthorizedSourceResolver,
  type ResolvedSourceResult,
} from '../control-plane/client/authorized-source-resolver.ts';
import {
  getDeviceSourceDeliveryDispatcher,
  type DeviceSourceDeliveryDispatcher,
} from '../security/device-source-delivery-dispatcher.ts';
import {
  LocalSecureSourceStore,
  type LocalSecureSourceRecord,
} from '../security/local-secure-source-store.ts';
import {
  ManagedSourceStagingOrchestrator,
  type ManagedStagingResult,
} from '../source/managed-source-staging.orchestrator.ts';
import { BootstrapService } from './bootstrap.service.ts';
import { getClientBootstrapService } from './client.ts';
import { isValidActivePointer } from './active-snapshot.ts';
import { bootTelemetry, yieldToEventLoop } from '../diagnostics/boot-telemetry.ts';
import { installWebViewBufferCompatibility } from '../debug/webview-buffer-compatibility.ts';
import { DeferredSearchIndexCoordinator } from '../search/deferred-search-index-coordinator.ts';
import { CURRENT_CLASSIFICATION_PROFILE_VERSION } from '../source/source-classification-profile.ts';
import type { LocalCatalogStorage } from './storage/storage.interface.ts';
import type { ProvisioningManifest } from '../provisioning/types.ts';
import { isContentDigest, localSourceContentRepository, type SourceContentRepository } from './automatic-source-refresh.ts';
import { DIRECTORY_ROOTS_MODE } from '../source/source-directory-api.ts';
import { createBrowserSourceReplacement, clearSourcePresentationDatabases, type SourceReplacementLifecycle, type SourceBinding,
  type SourceCatalogReadiness, type SourcePointer } from './source-replacement.ts';
import { LegacyPersonalMigrationService } from './legacy-personal-migration.ts';
import { CatalogReadModel } from '../catalog/catalog-read-model.ts';
import { watchHistory } from '../playback/watch-history.ts';
import { seriesPersonalStore } from '../ui/series-personal.store.ts';
import { lastLiveChannel } from '../playback/last-live-channel.ts';

installWebViewBufferCompatibility();

export function readClassificationProfileVersion(manifest: ProvisioningManifest | null): number {
  if (typeof manifest?.classificationProfileVersion === 'number') {
    return manifest.classificationProfileVersion;
  }
  const metadataVersion = manifest?.metadata?.classificationProfileVersion;
  return typeof metadataVersion === 'number' ? metadataVersion : 0;
}

export function requiresClassificationProfileRefresh(manifest: ProvisioningManifest | null): boolean {
  return readClassificationProfileVersion(manifest) < CURRENT_CLASSIFICATION_PROFILE_VERSION;
}

export type BootSyncOutcome =
  | 'SOURCE_RESET_REQUIRED'
  | 'SOURCE_REPLACEMENT_FAILED'
  | 'NO_OP'
  | 'PROMOTED'
  | 'DEVICE_NOT_AUTHORIZED'
  | 'REMOTE_AUTHORITY_UNAVAILABLE'
  | 'RECONCILIATION_FAILED'
  | 'LICENSE_INVALID'
  | 'SOURCE_NOT_BOUND'
  | 'DELIVERY_FAILED'
  | 'STAGING_FAILED'
  | 'VALIDATION_FAILED'
  | 'PROMOTION_FAILED'
  | 'OFFLINE_FIRST_SYNC_BLOCKED'
  | 'LOCAL_FIRST_ACTIVE_PRESERVED';

export type BootSyncState =
  | 'IDLE'
  | 'CHECKING_SOURCE'
  | 'DOWNLOADING'
  | 'PARSING'
  | 'STAGING'
  | 'VALIDATING'
  | 'PROMOTING'
  | 'READY'
  | 'ERROR'
  | 'OFFLINE'
  // Compatibilidade com P5B
  | 'CHECKING'
  | 'PREPARANDO_CATALOGO_REAL'
  | 'NO_OP'
  | 'CATALOG_SYNC_ERROR';

export interface BootSyncProgress {
  state: BootSyncState;
  progressText: string;
  percentage?: number;
  error?: string;
}

export interface BootSyncResult {
  outcome: BootSyncOutcome;
  syncState: BootSyncState;
  sourceId?: string;
  sourceVersion?: number;
  snapshotId?: string;
  previousSnapshotId?: string;
  itemCount?: number;
  movieCount?: number;
  seriesCount?: number;
  liveCount?: number;
  error?: string;
}

export interface BootSyncCoordinatorDependencies {
  sourceReplacement?: SourceReplacementLifecycle;
  legacyMigration?: LegacyPersonalMigrationService;
  clearSourcePresentation?: () => Promise<void>;
  contentRepository?: SourceContentRepository;
  deviceContext?: typeof DeviceIdentityService;
  sourceResolver?: () => Promise<ResolvedSourceResult>;
  sourceDelivery?: Pick<DeviceSourceDeliveryDispatcher, 'deliver'>;
  secureStore?: Pick<LocalSecureSourceStore, 'get'>;
  stagingOrchestrator?: Pick<ManagedSourceStagingOrchestrator, 'stageManagedSource'>;
  bootstrapService?: BootstrapService;
  searchBuilder?: (
    snapshotId: string,
    storage: LocalCatalogStorage,
    liveCatalog?: import('../catalog/live/live-tv.types.ts').LiveCatalog | null,
  ) => Promise<{ success: boolean; error?: string }>;
}

export class BootSyncCoordinator {
  private readonly sourceReplacement?: SourceReplacementLifecycle;
  private readonly legacyMigration: LegacyPersonalMigrationService;
  private readonly clearSourcePresentation: () => Promise<void>;
  private sourceReadiness: SourceCatalogReadiness = { state: 'CHECKING' };
  private readonly contentRepository: SourceContentRepository;
  private readonly deviceContext: typeof DeviceIdentityService;
  private readonly sourceResolver: () => Promise<ResolvedSourceResult>;
  private readonly sourceDeliveryProvider: () => Pick<DeviceSourceDeliveryDispatcher, 'deliver'> | undefined;
  private readonly secureStore: Pick<LocalSecureSourceStore, 'get'>;
  private readonly stagingOrchestrator: Pick<ManagedSourceStagingOrchestrator, 'stageManagedSource'>;
  private readonly bootstrapService: BootstrapService;
  private readonly searchBuilder: (
    snapshotId: string,
    storage: LocalCatalogStorage,
    liveCatalog?: import('../catalog/live/live-tv.types.ts').LiveCatalog | null,
  ) => Promise<{ success: boolean; error?: string }>;

  private currentSyncPromise: Promise<BootSyncResult> | null = null;
  private searchBuildPromise: Promise<void> | null = null;
  private searchBuildSnapshotId: string | null = null;
  private pendingSearchSnapshotId: string | null = null;
  private currentState: BootSyncState = 'IDLE';
  private currentProgress: BootSyncProgress = {
    state: 'IDLE',
    progressText: 'Aguardando inicialização...',
  };
  private stateListeners: Set<(state: BootSyncState, result?: BootSyncResult, progress?: BootSyncProgress) => void> = new Set();

  constructor(deps?: BootSyncCoordinatorDependencies) {
    this.sourceReplacement = deps?.sourceReplacement || createBrowserSourceReplacement();
    this.legacyMigration = deps?.legacyMigration || new LegacyPersonalMigrationService({
      onMigrated: () => {
        watchHistory.reload();
        seriesPersonalStore.reload();
        lastLiveChannel.reload();
      },
    });
    this.clearSourcePresentation = deps?.clearSourcePresentation || clearSourcePresentationDatabases;
    this.contentRepository = deps?.contentRepository || localSourceContentRepository;
    this.deviceContext = deps?.deviceContext || DeviceIdentityService;
    this.sourceResolver = deps?.sourceResolver || (() => AuthorizedSourceResolver.resolve());
    this.sourceDeliveryProvider = deps?.sourceDelivery
      ? () => deps.sourceDelivery
      : () => getDeviceSourceDeliveryDispatcher();
    this.secureStore = deps?.secureStore || new LocalSecureSourceStore();
    this.stagingOrchestrator =
      deps?.stagingOrchestrator ||
      new ManagedSourceStagingOrchestrator({ allowSelfServiceBoundSource: true });
    this.bootstrapService = deps?.bootstrapService || getClientBootstrapService();
    this.searchBuilder = deps?.searchBuilder || (async (snapshotId, storage, liveCatalog) =>
      DeferredSearchIndexCoordinator.buildAndPersistIndex(snapshotId, storage, { liveCatalog })
    );
  }

  getState(): BootSyncState {
    return this.currentState;
  }

  getSourceReadiness(): SourceCatalogReadiness { return { ...this.sourceReadiness }; }
  private sourceReady(pointer: SourcePointer, state: 'READY' | 'LOCAL_UNCONFIRMED' = 'READY'): void {
    this.sourceReadiness = { state, sourceId: pointer.sourceId, sourceVersion: pointer.sourceVersion, snapshotId: pointer.snapshotId };
  }
  private sourceFailure(): BootSyncResult {
    this.sourceReadiness = { state: 'BLOCKED' };
    const result: BootSyncResult = { outcome: 'SOURCE_REPLACEMENT_FAILED', syncState: 'ERROR', error: 'SOURCE_REPLACEMENT_INCOMPLETE' };
    this.setState('ERROR', result, 'Não foi possível concluir a troca da fonte. Tente novamente.');
    return result;
  }

  getProgress(): BootSyncProgress {
    return this.currentProgress;
  }

  subscribe(listener: (state: BootSyncState, result?: BootSyncResult, progress?: BootSyncProgress) => void): () => void {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  private setState(state: BootSyncState, result?: BootSyncResult, progressText?: string, percentage?: number): void {
    if (result && ['DEVICE_NOT_AUTHORIZED', 'LICENSE_INVALID', 'SOURCE_NOT_BOUND', 'RECONCILIATION_FAILED'].includes(result.outcome)) {
      this.sourceReadiness = { state: 'BLOCKED' };
    }
    if (result && this.sourceReadiness.state === 'REPLACING' && result.outcome !== 'SOURCE_RESET_REQUIRED') {
      state = 'ERROR'; result.syncState = 'ERROR';
      result.error ||= 'SOURCE_REPLACEMENT_INCOMPLETE';
    }
    if (result && this.sourceReplacement && this.sourceReadiness.state === 'BLOCKED') {
      state = result.outcome === 'REMOTE_AUTHORITY_UNAVAILABLE' ? 'OFFLINE' : 'ERROR';
      result.syncState = state;
    }
    this.currentState = state;
    this.currentProgress = {
      state,
      progressText: progressText || this.getDefaultProgressText(state),
      percentage,
      error: result?.error,
    };
    for (const listener of this.stateListeners) {
      try {
        listener(state, result, this.currentProgress);
      } catch {
        // Ignora erros em listeners externos
      }
    }
  }

  private getDefaultProgressText(state: BootSyncState): string {
    switch (state) {
      case 'IDLE':
        return 'Pronto';
      case 'CHECKING':
      case 'CHECKING_SOURCE':
        return 'Verificando fonte autorizada...';
      case 'DOWNLOADING':
        return 'Baixando catálogo...';
      case 'PARSING':
        return 'Processando filmes e séries...';
      case 'STAGING':
      case 'PREPARANDO_CATALOGO_REAL':
        return 'Preparando catálogo comercial...';
      case 'VALIDATING':
        return 'Validando integridade...';
      case 'PROMOTING':
        return 'Ativando catálogo comercial...';
      case 'READY':
      case 'NO_OP':
        return 'Catálogo pronto';
      case 'ERROR':
      case 'CATALOG_SYNC_ERROR':
        return 'Falha na sincronização';
      case 'OFFLINE':
        return 'Aguardando conexão com a internet';
      default:
        return 'Processando...';
    }
  }

  /**
   * Reconstrói o índice compacto somente depois que o snapshot ativo já está
   * válido. A tarefa é deliberadamente desacoplada do bootstrap: falha de
   * busca nunca remove nem bloqueia o catálogo promovido.
   */
  private scheduleDeferredSearchBuild(snapshotId: string): void {
    if (this.searchBuildPromise) {
      if (this.searchBuildSnapshotId !== snapshotId) {
        this.pendingSearchSnapshotId = snapshotId;
      }
      return;
    }

    const storage = this.bootstrapService.getStorage();
    const dispatchFailure = (message: string): void => {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('xandeflix:search-index-failed', {
          detail: { snapshotId, message: message.slice(0, 240) },
        }));
      }
    };
    this.searchBuildSnapshotId = snapshotId;
    this.searchBuildPromise = (async () => {
      if (await DeferredSearchIndexCoordinator.hasUsableActiveIndex(snapshotId, storage)) {
        return;
      }

      const liveCatalog = storage.readSnapshot
        ? (await storage.readSnapshot(snapshotId).catch(() => null))?.liveCatalog
        : undefined;
      const result = await this.searchBuilder(snapshotId, storage, liveCatalog);
      if (!result.success) {
        // O catálogo permanece pronto; o SearchService recebe o evento de
        // falha emitido pelo coordenador e apresenta estado explícito.
        dispatchFailure(result.error || 'Falha ao preparar a busca local.');
      }
    })()
      .catch((error: unknown) => {
        // Falha de busca é isolada do fluxo comercial e não altera o estado
        // ativo nem força uma nova importação da fonte.
        dispatchFailure(error instanceof Error ? error.message : 'Falha ao preparar a busca local.');
      })
      .finally(() => {
        const completedSnapshotId = this.searchBuildSnapshotId;
        const pendingSnapshotId = this.pendingSearchSnapshotId;
        this.searchBuildPromise = null;
        this.searchBuildSnapshotId = null;
        this.pendingSearchSnapshotId = null;
        if (pendingSnapshotId && pendingSnapshotId !== completedSnapshotId) {
          this.scheduleDeferredSearchBuild(pendingSnapshotId);
        }
      });
  }

  /**
   * Dispara a sincronização de catálogo em segundo plano SEM bloquear a inicialização da UI.
   * Se já houver uma sincronização em andamento, retorna imediatamente (DUPLICATE_IMPORT=NAO).
   */
  startNonBlockingSync(options?: { checkContent?: boolean; canPromote?: () => boolean }): void {
    if (this.currentSyncPromise) {
      return;
    }
    this.currentSyncPromise = this.executeSyncInternal(options).finally(() => {
      this.currentSyncPromise = null;
    });
  }

  /**
   * Aguarda a sincronização completa (para testes, automação ou ações manuais).
   */
  async awaitFullSync(): Promise<BootSyncResult> {
    return this.coordinateBootSync();
  }

  /**
   * Executa a coordenação do Boot Sync de forma atômica e idempotente.
   * Se já houver uma sincronização em andamento, retorna a Promise existente (DUPLICATE_IMPORT=NAO).
   */
  async coordinateBootSync(options?: { checkContent?: boolean; canPromote?: () => boolean }): Promise<BootSyncResult> {
    if (this.currentSyncPromise) {
      return this.currentSyncPromise;
    }

    this.currentSyncPromise = this.executeSyncInternal(options).finally(() => {
      this.currentSyncPromise = null;
    });

    return this.currentSyncPromise;
  }

  private async executeSyncInternal(options?: { checkContent?: boolean; canPromote?: () => boolean }): Promise<BootSyncResult> {
    this.setState('CHECKING_SOURCE', undefined, 'Verificando autorização do dispositivo...');

    // 1. Checagem de ativação local
    let activation = await this.deviceContext.loadActivationState().catch(() => null);

    if (
      !activation || activation.status !== 'AUTHORIZED'
    ) {
      const res: BootSyncResult = {
        outcome: 'DEVICE_NOT_AUTHORIZED',
        syncState: 'IDLE',
      };
      this.setState('IDLE', res, 'Aguardando ativação para iniciar o catálogo...');
      return res;
    }

    const identity = await this.deviceContext.getOrCreateIdentity().catch(() => null);
    const activePointer = await this.bootstrapService.getActivePointer().catch(() => null);
    const hasActiveCatalog = await this.bootstrapService.getStorage().hasActiveCatalog().catch(() => false);
    const isExistingReal = Boolean(
      activePointer?.kind === 'REAL' &&
      isValidActivePointer(activePointer) &&
      hasActiveCatalog
    );
    const existingRealPointer = isExistingReal ? activePointer! : null;

    if (existingRealPointer && (!this.sourceReplacement || this.sourceReplacement.verified(existingRealPointer))) {
      this.scheduleDeferredSearchBuild(existingRealPointer.snapshotId);
    }

    if (
      !activation ||
      !identity ||
      activation.status !== 'AUTHORIZED' ||
      !activation.deviceAuthToken ||
      activation.deviceId !== identity.deviceId ||
      activation.displayCode !== identity.displayCode
    ) {
      const outcome: BootSyncOutcome = 'DEVICE_NOT_AUTHORIZED';
      const syncState: BootSyncState = isExistingReal ? 'READY' : 'IDLE';
      const res: BootSyncResult = { outcome, syncState, error: 'Dispositivo nao autorizado.' };
      this.setState(syncState, res);
      return res;
    }

    const reconciliationFailure = (error: string): BootSyncResult => {
      const res: BootSyncResult = {
        outcome: 'RECONCILIATION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error,
      };
      this.setState(res.syncState, res, 'ReconciliaÃ§Ã£o comercial incompleta');
      return res;
    };

    // 2. Resolução da autoridade remota
    this.setState('CHECKING_SOURCE', undefined, 'Resolvendo fonte autorizada...');
    let authority: ResolvedSourceResult;
    try {
      authority = await this.sourceResolver();
      bootTelemetry.mark('T7_SOURCE_RESOLUTION_READY');
    } catch {
      // Falha de rede ou autoridade remota indisponível
      this.sourceReadiness = { state: 'BLOCKED' };
      if (existingRealPointer && (!this.sourceReplacement || this.sourceReplacement.verified(existingRealPointer))) {
        this.sourceReady(existingRealPointer, 'LOCAL_UNCONFIRMED');
      }
      if (isExistingReal) {
        const res: BootSyncResult = {
          outcome: 'REMOTE_AUTHORITY_UNAVAILABLE',
          syncState: 'READY',
          snapshotId: existingRealPointer!.snapshotId,
          sourceId: existingRealPointer!.sourceId,
          sourceVersion: existingRealPointer!.sourceVersion,
        };
        this.setState('READY', res, 'Catálogo local ativo preservado');
        return res;
      }
      const res: BootSyncResult = {
        outcome: 'REMOTE_AUTHORITY_UNAVAILABLE',
        syncState: 'OFFLINE',
        error: 'Autoridade remota indisponivel durante a primeira sincronizacao.',
      };
      this.setState('OFFLINE', res, 'Sem conexão para primeira sincronização');
      return res;
    }

    // A autoridade remota Ã© a fonte canÃ´nica de licenseId, licenseStatus e
    // licenseMode. AUTHORIZED local, sozinho, nÃ£o significa estado comercial
    // completo e nÃ£o pode impedir esta reconciliaÃ§Ã£o.
    const remoteAuthorityUnavailable =
      authority.remoteResultCode === 'REMOTE_AUTHORITY_UNAVAILABLE' ||
      (authority.remoteAuthorityAvailable === false &&
        authority.remoteResultCode !== 'LOCAL_ACTIVATION_INVALID' &&
        authority.remoteResultCode !== 'LOCAL_ACTIVATION_DEVICE_ID_MISMATCH');

    if (remoteAuthorityUnavailable) {
      this.sourceReadiness = { state: 'BLOCKED' };
      if (existingRealPointer && (!this.sourceReplacement || this.sourceReplacement.verified(existingRealPointer))) {
        this.sourceReady(existingRealPointer, 'LOCAL_UNCONFIRMED');
      }
      const res: BootSyncResult = {
        outcome: 'REMOTE_AUTHORITY_UNAVAILABLE',
        syncState: isExistingReal ? 'READY' : 'OFFLINE',
        ...(isExistingReal && activePointer
          ? {
              snapshotId: activePointer.snapshotId,
              sourceId: activePointer.sourceId,
              sourceVersion: activePointer.sourceVersion,
            }
          : {}),
        error: authority.message || 'Autoridade remota indisponivel; resolucao bloqueada em fail-closed.',
      };
      this.setState(res.syncState, res, isExistingReal ? 'Autoridade remota indisponivel; catalogo local preservado' : 'Autoridade remota indisponivel');
      return res;
    }

    if (authority.status === 'SOURCE_READY') {
      const remoteLicenseStatus = authority.licenseStatus;
      const hasAuthoritativeCommercialState = Boolean(
        authority.licenseId &&
        authority.mode &&
        isStoredLicenseStatus(remoteLicenseStatus),
      );

      if (!hasAuthoritativeCommercialState) {
        return reconciliationFailure('Autoridade remota retornou SOURCE_READY sem estado comercial completo.');
      }

      const isLocallyComplete =
        activation.licenseId === authority.licenseId &&
        activation.licenseStatus === remoteLicenseStatus &&
        activation.licenseMode === authority.mode;

      if (!isLocallyComplete) {
        const reconciled = reconcileAuthorizedActivationState({
          identity,
          deviceAuthToken: activation.deviceAuthToken,
          metadata: {
            status: authority.status,
            licenseId: authority.licenseId,
            licenseStatus: remoteLicenseStatus,
            mode: authority.mode,
          },
          previousState: activation,
          activatedAtIso: activation.activatedAtIso,
        });

        if (!reconciled) {
          return reconciliationFailure('Nao foi possivel reconciliar o estado comercial autorizado.');
        }

        try {
          await this.deviceContext.saveActivationState(reconciled);
          activation = reconciled;
        } catch {
          return reconciliationFailure('Falha ao persistir a reconciliaÃ§Ã£o comercial local.');
        }
      }
    }

    if (authority.status === 'LICENSE_INVALID') {
      const res: BootSyncResult = {
        outcome: 'LICENSE_INVALID',
        syncState: 'ERROR',
        error: authority.message || 'Licenca invalida ou expirada.',
      };
      this.setState('ERROR', res, 'Licença inválida ou expirada');
      return res;
    }

    if (authority.status === 'DEVICE_NOT_AUTHORIZED' || authority.status === 'DEVICE_REVOKED') {
      const res: BootSyncResult = {
        outcome: 'DEVICE_NOT_AUTHORIZED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: authority.message || 'Dispositivo nao autorizado.',
      };
      this.setState(res.syncState, res, 'Dispositivo nao autorizado');
      return res;
    }

    if (
      authority.status === 'SOURCE_NOT_BOUND' ||
      authority.sourceStatus === 'DISABLED'
    ) {
      const res: BootSyncResult = {
        outcome: 'SOURCE_NOT_BOUND',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: 'Nenhuma fonte ativa vinculada a este dispositivo.',
      };
      this.setState(res.syncState, res, 'Nenhuma fonte vinculada');
      return res;
    }

    if (!authority.sourceId) {
      const res: BootSyncResult = {
        outcome: 'RECONCILIATION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: 'Autoridade remota retornou estado sem sourceId confirmado.',
      };
      this.setState(res.syncState, res, 'Estado de autoridade incompleto');
      return res;
    }

    const expectedSourceId = authority.sourceId;
    const expectedSourceVersion = authority.sourceVersion ?? 1;
    let binding: SourceBinding | undefined;
    let activationEpoch: string | undefined;
    let forceFresh = false;
    if (this.sourceReplacement) {
      // A source tuple is trusted only after the existing commercial reconciliation.
      if (authority.status !== 'SOURCE_READY' || authority.sourceStatus !== 'ACTIVE' ||
          !['ACTIVE', 'TRIAL'].includes(authority.licenseStatus || '') || !authority.protocol || !authority.sourceVersion) return this.sourceFailure();
      binding = { sourceId: expectedSourceId, sourceVersion: expectedSourceVersion, protocol: authority.protocol };
      try {
        const hadPriorEpoch = this.legacyMigration.hasExistingSourceEpoch();
        this.legacyMigration.armBeforePrepare(hadPriorEpoch, existingRealPointer, binding);
        const plan = this.sourceReplacement.prepare(binding, existingRealPointer);
        this.legacyMigration.bindPreparedEpoch(plan.epoch, binding);
        activationEpoch = plan.epoch;
        forceFresh = plan.kind !== 'UNCHANGED';
        if (forceFresh) this.sourceReadiness = { state: 'REPLACING' };
        else if (existingRealPointer) this.sourceReady(existingRealPointer);
        if (plan.kind === 'RELOAD_REQUIRED') {
          const result: BootSyncResult = { outcome: 'SOURCE_RESET_REQUIRED', syncState: 'CHECKING_SOURCE',
            sourceId: expectedSourceId, sourceVersion: expectedSourceVersion };
          this.setState('CHECKING_SOURCE', result, 'Preparando a nova fonte...');
          return result;
        }
        if (forceFresh) await this.clearSourcePresentation();
      } catch { return this.sourceFailure(); }
    }

    // 3. Checagem de Idempotência
    const activeManifest = await this.bootstrapService.getStorage().readActiveManifest();
    const needsProfileRebuild = requiresClassificationProfileRefresh(activeManifest);

    if (
      existingRealPointer?.kind === 'REAL' &&
      existingRealPointer.sourceId === expectedSourceId &&
      existingRealPointer.sourceVersion === expectedSourceVersion &&
      !forceFresh && !needsProfileRebuild && !options?.checkContent
    ) {
      const res: BootSyncResult = {
        outcome: 'NO_OP',
        syncState: 'NO_OP',
        snapshotId: existingRealPointer!.snapshotId,
        sourceId: expectedSourceId,
        sourceVersion: expectedSourceVersion,
      };
      this.sourceReady(existingRealPointer!);
      await this.tryRunPendingLegacyMigration(binding, existingRealPointer, activationEpoch);
      this.setState('READY', res, 'Catálogo sincronizado');
      return res;
    }

    // 4. Início da sincronização real em background
    if (!isExistingReal) {
      this.setState('PREPARANDO_CATALOGO_REAL');
    }
    bootTelemetry.mark('T8_CATALOG_SYNC_STARTED');
    this.setState('DOWNLOADING', undefined, 'Iniciando sincronização...');

    // 5. Garantir configuração da fonte no cofre local seguro
    let localRecord: LocalSecureSourceRecord | undefined;
    try {
      localRecord = await this.secureStore.get(expectedSourceId);
    } catch {
      localRecord = undefined;
    }

    const needsDelivery =
      forceFresh ||
      !localRecord ||
      localRecord.sourceId !== expectedSourceId ||
      localRecord.sourceVersion !== expectedSourceVersion;

    if (needsDelivery) {
      this.setState('DOWNLOADING', undefined, 'Recebendo configuração segura da fonte...');
      const deliveryService = this.sourceDeliveryProvider();
      if (!deliveryService) {
        if (isExistingReal) {
          const res: BootSyncResult = {
            outcome: 'LOCAL_FIRST_ACTIVE_PRESERVED',
            syncState: 'READY',
            snapshotId: existingRealPointer!.snapshotId,
            error: 'Servico de entrega do cofre indisponivel.',
          };
          this.setState('READY', res);
          return res;
        }
        const res: BootSyncResult = {
          outcome: 'DELIVERY_FAILED',
          syncState: 'ERROR',
          error: 'Servico de entrega do cofre indisponivel.',
        };
        this.setState('ERROR', res);
        return res;
      }

      try {
        await deliveryService.deliver(activation);
      } catch (deliveryErr: unknown) {
        if (isExistingReal) {
          const res: BootSyncResult = {
            outcome: 'LOCAL_FIRST_ACTIVE_PRESERVED',
            syncState: 'READY',
            snapshotId: existingRealPointer!.snapshotId,
            error: 'Falha na entrega segura do cofre; ativo local preservado.',
          };
          this.setState('READY', res);
          return res;
        }
        const res: BootSyncResult = {
          outcome: 'DELIVERY_FAILED',
          syncState: 'ERROR',
          error: deliveryErr instanceof Error ? deliveryErr.message : 'Falha na entrega do cofre seguro.',
        };
        this.setState('ERROR', res);
        return res;
      }
    }

    // Yield ao event loop antes do staging
    await yieldToEventLoop();

    // 6. Materialização isolada em Staging
    this.setState('STAGING', undefined, 'Processando e gravando catálogo...');
    let stageResult: ManagedStagingResult;
    let checkpoint: ReturnType<SourceContentRepository['read']> = null;
    try { checkpoint = this.contentRepository.read(); } catch { /* Optional cache; force fresh inspection. */ }
    const reusableCheckpoint = !forceFresh && !needsProfileRebuild && existingRealPointer && checkpoint &&
      checkpoint.sourceId === expectedSourceId && checkpoint.sourceVersion === expectedSourceVersion &&
      checkpoint.snapshotId === existingRealPointer.snapshotId && isContentDigest(checkpoint.contentDigest)
      ? checkpoint : undefined;
    // Never replace IDs of an existing legacy snapshot with a different inventory.
    // Directory snapshots retain provider IDs on every subsequent refresh.
    let directoryRoots: 'PREFER' | 'REQUIRE' | undefined;
    if (forceFresh || !isExistingReal || existingRealPointer?.sourceId !== expectedSourceId) {
      directoryRoots = 'PREFER';
    } else {
      const activeCatalog = await this.bootstrapService.getActiveCatalog().catch(() => null);
      if (activeCatalog && activeCatalog.metadata.snapshotId === existingRealPointer?.snapshotId &&
          activeCatalog.extensions?.sourceInventoryMode === DIRECTORY_ROOTS_MODE) {
        directoryRoots = 'REQUIRE';
      }
    }
    try {
      stageResult = await this.stagingOrchestrator.stageManagedSource(reusableCheckpoint ? {
        sourceId: expectedSourceId, sourceVersion: expectedSourceVersion,
        unchangedContentDigest: reusableCheckpoint.contentDigest,
      } : undefined, directoryRoots ? { directoryRoots } : undefined);
    } catch (err: unknown) {
      stageResult = {
        success: false,
        status: 'REJECTED',
        errorCode: 'STAGING_FAILED',
        rawItemCount: 0,
        movieCount: 0,
        seriesCount: 0,
        liveCount: 0,
        unresolvedCount: 0,
      };
    }

    if (stageResult.success && stageResult.status === 'ALREADY_ACTIVE' && reusableCheckpoint &&
        stageResult.sourceId === expectedSourceId && stageResult.sourceVersion === expectedSourceVersion &&
        stageResult.contentDigest === reusableCheckpoint.contentDigest) {
      const stillActive = await this.bootstrapService.getActivePointer().catch(() => null);
      if (stillActive?.snapshotId === reusableCheckpoint.snapshotId && stillActive.sourceId === expectedSourceId &&
          stillActive.sourceVersion === expectedSourceVersion) {
        const result: BootSyncResult = { outcome: 'NO_OP', syncState: 'READY', sourceId: expectedSourceId,
          sourceVersion: expectedSourceVersion, snapshotId: stillActive.snapshotId };
        this.sourceReady(stillActive);
        this.setState('READY', result, 'Catálogo atualizado; nenhum conteúdo alterado');
        return result;
      }
    }

    if (!stageResult.success || !stageResult.snapshotId) {
      if (isExistingReal) {
        const res: BootSyncResult = {
          outcome: 'LOCAL_FIRST_ACTIVE_PRESERVED',
          syncState: 'READY',
          snapshotId: existingRealPointer!.snapshotId,
          error: stageResult.errorCode || 'Falha na importacao para staging.',
        };
        this.setState('READY', res);
        return res;
      }
      const res: BootSyncResult = {
        outcome: 'STAGING_FAILED',
        syncState: 'ERROR',
        error: stageResult.errorCode || 'Falha na importacao para staging.',
      };
      this.setState('ERROR', res);
      return res;
    }

    bootTelemetry.mark('T10_FULL_STAGING_COMPLETE');
    const stagedSnapshotId = stageResult.snapshotId;

    // Yield ao event loop antes da validação
    await yieldToEventLoop();

    // 7. Validação estrita pré-promoção
    this.setState('VALIDATING', undefined, 'Validando catálogo em staging...');
    const storage = this.bootstrapService.getStorage();
    const stagedData = await storage.readStaging(stagedSnapshotId).catch(() => null);

    if (!stagedData || !stagedData.catalog || !stagedData.manifest) {
      await storage.cleanupStaging(stagedSnapshotId).catch(() => {});
      const res: BootSyncResult = {
        outcome: 'VALIDATION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: 'Dados de staging ausentes ou ilegiveis para promocao.',
      };
      this.setState(res.syncState, res);
      return res;
    }

    // Checagem de proveniência
    const manifestSourceId = stagedData.manifest.metadata?.sourceId;
    const manifestSourceVersion = stagedData.manifest.metadata?.sourceVersion;
    const manifestKind = stagedData.manifest.metadata?.kind;

    if (
      manifestKind !== 'REAL' ||
      manifestSourceId !== expectedSourceId ||
      manifestSourceVersion !== expectedSourceVersion
    ) {
      await storage.cleanupStaging(stagedSnapshotId).catch(() => {});
      const res: BootSyncResult = {
        outcome: 'VALIDATION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: 'Proveniencia do snapshot em staging diverge da fonte autorizada.',
      };
      this.setState(res.syncState, res);
      return res;
    }

    // Checagem de catálogo não vazio
    const movieCount = stagedData.catalog.movies?.length || 0;
    const seriesCount = stagedData.catalog.series?.length || 0;
    const liveCount = stagedData.liveCatalog?.channels?.length || 0;
    const totalItems = movieCount + seriesCount + liveCount;

    if (totalItems === 0) {
      await storage.cleanupStaging(stagedSnapshotId).catch(() => {});
      const res: BootSyncResult = {
        outcome: 'VALIDATION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: 'Catalogo em staging esta vazio.',
      };
      this.setState(res.syncState, res);
      return res;
    }

    // Checagem contra fixtures sintéticas misturadas
    const hasSyntheticLeak =
      stagedData.catalog.movies.some((m) =>
        m.title.toLowerCase().includes('synthetic') || m.id.toLowerCase().includes('synthetic')
      ) ||
      stagedData.catalog.series.some((s) =>
        s.title.toLowerCase().includes('synthetic') || s.id.toLowerCase().includes('synthetic')
      );

    if (hasSyntheticLeak) {
      await storage.cleanupStaging(stagedSnapshotId).catch(() => {});
      const res: BootSyncResult = {
        outcome: 'VALIDATION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: 'Detectado conteudo sintetico residual no snapshot real.',
      };
      this.setState(res.syncState, res);
      return res;
    }

    // Yield ao event loop antes da promoção
    await yieldToEventLoop();

    // 8. Promoção Atômica
    if (forceFresh && binding) {
      try {
        const latest = await this.sourceResolver();
        if (latest.remoteAuthorityAvailable === false || latest.status !== 'SOURCE_READY' || latest.sourceStatus !== 'ACTIVE' ||
            latest.sourceId !== binding.sourceId || latest.sourceVersion !== binding.sourceVersion || latest.protocol !== binding.protocol ||
            latest.licenseId !== authority.licenseId || latest.mode !== authority.mode ||
            !['ACTIVE', 'TRIAL'].includes(latest.licenseStatus || '')) throw Error('SOURCE_CHANGED_DURING_IMPORT');
      } catch {
        await storage.cleanupStaging(stagedSnapshotId).catch(() => {});
        return this.sourceFailure();
      }
    }
    if (isExistingReal && options?.canPromote && !options.canPromote()) {
      await storage.cleanupStaging(stagedSnapshotId).catch(() => {});
      const result: BootSyncResult = { outcome: 'LOCAL_FIRST_ACTIVE_PRESERVED', syncState: 'READY',
        snapshotId: existingRealPointer!.snapshotId, sourceId: existingRealPointer!.sourceId,
        sourceVersion: existingRealPointer!.sourceVersion };
      this.setState('READY', result, 'Atualização adiada até retornar ao catálogo');
      return result;
    }
    this.setState('PROMOTING', undefined, 'Promovendo catálogo ativo...');
    const promotion = await this.bootstrapService.promoteStagedSnapshot(stagedSnapshotId);
    if (!promotion.success || promotion.status !== 'PROMOTED') {
      const res: BootSyncResult = {
        outcome: 'PROMOTION_FAILED',
        syncState: isExistingReal ? 'READY' : 'ERROR',
        error: promotion.errors?.join(', ') || 'Falha durante a promocao atomica do snapshot.',
      };
      this.setState(res.syncState, res);
      return res;
    }

    bootTelemetry.mark('T11_PROMOTION_COMPLETE');
    const promotedPointer = await this.bootstrapService.getActivePointer().catch(() => null);
    if (this.sourceReplacement && binding) {
      try {
        if (!promotedPointer || promotedPointer.snapshotId !== stagedSnapshotId) return this.sourceFailure();
        this.sourceReplacement.complete(binding, promotedPointer, activationEpoch!);
      } catch { return this.sourceFailure(); }
      await this.tryRunPendingLegacyMigration(binding, promotedPointer, activationEpoch);
    }
    if (promotedPointer) this.sourceReady(promotedPointer);
    if (promotedPointer?.snapshotId === stagedSnapshotId && promotedPointer.sourceId === expectedSourceId &&
        promotedPointer.sourceVersion === expectedSourceVersion && isContentDigest(stageResult.contentDigest)) {
      try { this.contentRepository.write({ sourceId: expectedSourceId, sourceVersion: expectedSourceVersion,
        snapshotId: stagedSnapshotId, contentDigest: stageResult.contentDigest }); } catch { /* Optional cache. */ }
    }
    this.scheduleDeferredSearchBuild(stagedSnapshotId);
    bootTelemetry.logSummary();

    // 9. Conclusão com sucesso
    const successResult: BootSyncResult = {
      outcome: 'PROMOTED',
      syncState: 'READY',
      snapshotId: stagedSnapshotId,
      previousSnapshotId: activePointer?.snapshotId,
      sourceId: expectedSourceId,
      sourceVersion: expectedSourceVersion,
      itemCount: totalItems,
      movieCount,
      seriesCount,
      liveCount,
    };

    this.setState('READY', successResult, 'Catálogo comercial pronto');
    return successResult;
  }

  private async tryRunPendingLegacyMigration(
    binding: SourceBinding | undefined,
    promotedPointer: SourcePointer | null | undefined,
    activeEpoch: string | undefined,
  ): Promise<void> {
    if (!binding || !promotedPointer?.snapshotId || !activeEpoch) return;
    const pending = this.legacyMigration.getPendingClaim();
    if (!pending) return;
    try {
      const storage = this.bootstrapService.getStorage();
      const snapshot = storage.readSnapshot
        ? await storage.readSnapshot(promotedPointer.snapshotId).catch(() => null)
        : null;
      const catalog = snapshot?.catalog ?? (await this.bootstrapService.getActiveCatalog().catch(() => null));
      if (!catalog) return;
      const readModel = new CatalogReadModel(catalog);
      this.legacyMigration.executeIfPending({
        binding,
        promotedPointer,
        activeEpoch,
        readModel,
        liveCatalog: snapshot?.liveCatalog ?? null,
      });
    } catch {
      // Selective legacy migration is best-effort and must never compromise catalog readiness or isolation.
    }
  }
}

function isStoredLicenseStatus(value: unknown): value is StoredLicenseStatus {
  return value === 'TRIAL' ||
    value === 'ACTIVE' ||
    value === 'REVOKED' ||
    value === 'EXPIRED' ||
    value === 'SUSPENDED';
}

let configuredBootSyncCoordinator: BootSyncCoordinator | null = null;

export function getBootSyncCoordinator(deps?: BootSyncCoordinatorDependencies): BootSyncCoordinator {
  if (!configuredBootSyncCoordinator || deps) {
    configuredBootSyncCoordinator = new BootSyncCoordinator(deps);
  }
  return configuredBootSyncCoordinator;
}

export const CLASSIFICATION_PROFILE_VERSIONING = true;
export const OLD_PROFILE_TRIGGERS_SINGLE_REFRESH = true;
export const RESYNC_LOOP_PREVENTED = true;
