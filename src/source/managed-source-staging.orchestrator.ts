/**
 * R2F8L — orquestração Managed para fetch e materialização somente em staging.
 *
 * A configuração real atravessa apenas a memória entre o secure store e o
 * importador. O resultado público deste módulo contém somente metadata e
 * métricas sanitizadas. A promoção continua fora desta rota.
 */

import { AuthorizedSourceResolver, type ResolvedSourceResult } from '../control-plane/client/authorized-source-resolver.ts';
import { BootstrapService } from '../bootstrap/bootstrap.service.ts';
import { getClientBootstrapService } from '../bootstrap/client.ts';
import { LocalSecureSourceStore, type LocalSecureSourceRecord } from '../security/local-secure-source-store.ts';
import { PackageBuilder } from '../provisioning/package-builder.ts';
import { createManifest } from '../provisioning/manifest.ts';
import { calculateArtifactDigest } from '../security/artifact-hash.ts';
import {
  RealSourceImporterService,
  type RealImportResult,
  type RealImportErrorStage,
  type RealSourceImportOptions,
} from './real-source-importer.service.ts';
import type { SourceRuntimeConfig } from '../debug/source/source-runtime-config.ts';
import {
  createSanitizedTransportFailureObservation,
  type SanitizedTransportObservation,
} from './device-direct-fetch.ts';
import type { SegmentedCatalogProvenance } from '../bootstrap/storage/storage.interface.ts';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { deriveDirectoryRuntimeConfig } from './source-directory-api.ts';

export const MANAGED_FETCH_TO_STAGING_LOCK_ID = 'MANAGED_FETCH_TO_STAGING_LOCK_V1';
export const SEGMENTED_STAGING_RESULT_USED = true;
export const SECOND_MANIFEST_CREATED = false;
export const SECOND_STAGEARTIFACTS_CALL = false;
export const DOUBLE_STAGING_REMOVED = true;

// TEMPORARY C11 pre-import diagnostic; remove after master adjudication.
const TEMPORARY_SUPPRESS_CATALOG_IMPORT_AT_PRE_IMPORT_BOUNDARY = false;

const DIRECTORY_FALLBACK_ACTIONS = new Set([
  'handshake', 'get_vod_streams', 'get_series', 'get_live_categories',
  'get_live_streams', 'get_vod_categories', 'get_series_categories', 'normalize',
]);
const DIRECTORY_FALLBACK_CODES = new Set([
  'DIRECTORY_JSON_TOO_LARGE', 'DIRECTORY_JSON_FETCH_FAILED', 'DIRECTORY_JSON_INVALID',
  'DIRECTORY_STREAM_INVALID', 'DIRECTORY_SOURCE_UNSUPPORTED', 'DIRECTORY_ACTION_INVALID',
  'XTREAM_LIST_INVALID', 'XTREAM_LIST_FETCH_FAILED', 'HANDSHAKE_AUTH_REJECTED',
  'STREAMED_VOD_RAW_LIMIT', 'STREAMED_VOD_ROW_LIMIT', 'STREAMED_VOD_PROJECTED_LIMIT',
  'STREAMED_VOD_COUNT_LIMIT', 'STREAMED_VOD_DEPTH_LIMIT', 'STREAMED_VOD_ROW_INVALID',
  'STREAMED_VOD_JSON_INVALID', 'STREAMED_VOD_FETCH_FAILED', 'STREAMED_VOD_CLEANUP_FAILED',
  'STREAMED_DIR_RAW_LIMIT', 'STREAMED_DIR_ROW_LIMIT', 'STREAMED_DIR_PROJECTED_LIMIT',
  'STREAMED_DIR_COUNT_LIMIT', 'STREAMED_DIR_DEPTH_LIMIT', 'STREAMED_DIR_ROW_INVALID',
  'STREAMED_DIR_JSON_INVALID', 'STREAMED_DIR_FETCH_FAILED', 'STREAMED_DIR_CLEANUP_FAILED',
]);

const DIRECTORY_FALLBACK_DETAILS = new Set([
  'NOT_ARRAY', 'ROW_NOT_OBJECT', 'INVALID_ID', 'INVALID_TITLE', 'DUPLICATE_ID',
  'DUPLICATE_SAME_CATEGORY', 'DUPLICATE_CONFLICT',
]);

interface SanitizedDirectoryFallbackEntry {
  action: string;
  errorCode: string;
  detail?: string;
  rowCount?: number;
  rawBytes?: number;
  badCount?: number;
  detailCounts?: Record<string, number>;
}

function sanitizeSafeInt(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

function sanitizeDetailCounts(raw: unknown): Record<string, number> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = sanitizeSafeInt(v);
    if (DIRECTORY_FALLBACK_DETAILS.has(k) && n !== undefined && n > 0) out[k] = n;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeDirectoryFallbackCode(code: unknown): string {
  return typeof code === 'string' && DIRECTORY_FALLBACK_CODES.has(code) ? code : 'UNKNOWN_DIRECTORY_ERROR';
}

function sanitizeDirectoryFallbackEntry(raw: {
  directoryAction?: unknown;
  action?: unknown;
  message?: unknown;
  errorCode?: unknown;
  directoryDetail?: unknown;
  detail?: unknown;
  directoryRowCount?: unknown;
  rowCount?: unknown;
  directoryRawBytes?: unknown;
  rawBytes?: unknown;
  directoryBadCount?: unknown;
  badCount?: unknown;
  directoryDetailCounts?: unknown;
  detailCounts?: unknown;
} | null | undefined): SanitizedDirectoryFallbackEntry {
  const rawAction = raw?.directoryAction ?? raw?.action;
  const action = typeof rawAction === 'string' && DIRECTORY_FALLBACK_ACTIONS.has(rawAction) ? rawAction : 'unknown';
  const errorCode = sanitizeDirectoryFallbackCode(raw?.message ?? raw?.errorCode);
  const rawDetail = raw?.directoryDetail ?? raw?.detail;
  const detail = typeof rawDetail === 'string' && DIRECTORY_FALLBACK_DETAILS.has(rawDetail) ? rawDetail : undefined;
  const rowCount = sanitizeSafeInt(raw?.directoryRowCount ?? raw?.rowCount);
  const rawBytes = sanitizeSafeInt(raw?.directoryRawBytes ?? raw?.rawBytes);
  const badCount = sanitizeSafeInt(raw?.directoryBadCount ?? raw?.badCount);
  const detailCounts = sanitizeDetailCounts(raw?.directoryDetailCounts ?? raw?.detailCounts);
  return {
    action,
    errorCode,
    ...(detail ? { detail } : {}),
    ...(rowCount !== undefined ? { rowCount } : {}),
    ...(rawBytes !== undefined ? { rawBytes } : {}),
    ...(badCount !== undefined ? { badCount } : {}),
    ...(detailCounts ? { detailCounts } : {}),
  };
}

function sanitizeDirectoryFallbackTelemetry(error: unknown): SanitizedDirectoryFallbackEntry & { failures?: SanitizedDirectoryFallbackEntry[] } {
  const err = error as Record<string, unknown> | null;
  const base = sanitizeDirectoryFallbackEntry(err);
  const rawFailures = err?.directoryFailures;
  const failures = Array.isArray(rawFailures)
    ? rawFailures.slice(0, 6).map(item => sanitizeDirectoryFallbackEntry(item as Record<string, unknown>))
    : undefined;
  return { ...base, ...(failures && failures.length > 0 ? { failures } : {}) };
}

function recordSanitizedDirectoryFallback(payload: { hasDirectoryConfig: boolean } & SanitizedDirectoryFallbackEntry & { failures?: SanitizedDirectoryFallbackEntry[] }): void {
  const safe = { ...payload, at: new Date().toISOString() };
  console.warn('[DIRECTORY_ROOTS_FALLBACK]', JSON.stringify(safe));
  void Filesystem.writeFile({
    path: 'prebuilt/last_directory_fallback.json',
    directory: Directory.Data,
    data: JSON.stringify(safe),
    encoding: Encoding.UTF8,
    recursive: true,
  }).catch(() => {});
}

export type ManagedStagingErrorCode =
  | 'SOURCE_MODE_NOT_MANAGED'
  | 'SOURCE_AUTHORITY_NOT_READY'
  | 'SOURCE_CONFIG_NOT_FOUND'
  | 'SOURCE_CONFIG_MISMATCH'
  | 'SOURCE_CONFIG_INVALID'
  | 'REAL_SOURCE_FETCH_FAILED'
  | 'SOURCE_PROCESSING_FAILED'
  | 'PACKAGE_BUILD_FAILED'
  | 'STAGING_FAILED'
  | 'CATALOG_IMPORT_SUPPRESSED_DIAGNOSTIC';

export interface ManagedStagingResult {
  success: boolean;
  contentDigest?: string;
  status: 'STAGED' | 'ALREADY_ACTIVE' | 'REJECTED';
  errorCode?: ManagedStagingErrorCode;
  errorStage?: RealImportErrorStage;
  sanitizedErrorClass?: 'SOURCE_FETCH_FAILED' | 'SOURCE_PROCESSING_FAILED' | 'STAGING_FAILED';
  sourceId?: string;
  sourceVersion?: number;
  protocol?: 'M3U' | 'XTREAM';
  snapshotId?: string;
  previousSnapshotId?: string;
  rawItemCount: number;
  movieCount: number;
  seriesCount: number;
  liveCount: number;
  unresolvedCount: number;
  sourcePayloadSizeBytes?: number;
  transport?: SanitizedTransportObservation;
}

type SecureSourceStore = Pick<LocalSecureSourceStore, 'get'>;
type SourceImporter = Pick<typeof RealSourceImporterService, 'importM3u' | 'importXtream'>;
type ManagedAuthorityResolver = () => Promise<ResolvedSourceResult>;
type CatalogPackageBuilder = Pick<PackageBuilder, 'build'>;
type StagingBootstrap = Pick<BootstrapService, 'stagePackage'> & Partial<Pick<BootstrapService, 'stageArtifacts' | 'getStorage' | 'getActivePointer'>>;

import { installWebViewBufferCompatibility } from '../debug/webview-buffer-compatibility.ts';

installWebViewBufferCompatibility();

export interface ManagedSourceStagingOrchestratorOptions {
  resolveAuthorization?: ManagedAuthorityResolver;
  secureSourceStore?: SecureSourceStore;
  importer?: SourceImporter;
  packageBuilder?: CatalogPackageBuilder;
  bootstrapService?: StagingBootstrap;
  allowSelfServiceBoundSource?: boolean;
}

export interface ManagedSourceInventoryOptions {
  /** PREFER only on first import; REQUIRE prevents provider IDs reverting to M3U ordinals. */
  directoryRoots?: 'PREFER' | 'REQUIRE';
}

function emptyResult(): ManagedStagingResult {
  return {
    success: false,
    status: 'REJECTED',
    rawItemCount: 0,
    movieCount: 0,
    seriesCount: 0,
    liveCount: 0,
    unresolvedCount: 0,
  };
}

function isManagedAuthorityReady(authority: ResolvedSourceResult, allowSelfService = false): boolean {
  const isModeAllowed = authority.mode === 'MANAGED' || (allowSelfService && authority.mode === 'SELF_SERVICE');
  return (
    isModeAllowed &&
    (authority.status === 'SOURCE_READY' || authority.remoteResultCode === 'SOURCE_READY') &&
    authority.sourceStatus === 'ACTIVE' &&
    typeof authority.sourceId === 'string' &&
    authority.sourceId.length > 0 &&
    Number.isSafeInteger(authority.sourceVersion) &&
    (authority.protocol === 'M3U' || authority.protocol === 'XTREAM')
  );
}

function toRuntimeConfig(record: LocalSecureSourceRecord): SourceRuntimeConfig | undefined {
  if (record.protocol === 'M3U') {
    return typeof record.sourceConfig.playlistUrl === 'string' && record.sourceConfig.playlistUrl.trim()
      ? { type: 'M3U', playlistUrl: record.sourceConfig.playlistUrl }
      : undefined;
  }

  const { endpoint, username, password } = record.sourceConfig;
  if (
    typeof endpoint !== 'string' || !endpoint.trim() ||
    typeof username !== 'string' || !username.trim() ||
    typeof password !== 'string' || !password.trim()
  ) {
    return undefined;
  }

  return { type: 'XTREAM', host: endpoint, username, password };
}

function toTransientRequestOptions(
  record: LocalSecureSourceRecord,
  provenance?: SegmentedCatalogProvenance,
  storage?: import('../bootstrap/storage/storage.interface.ts').LocalCatalogStorage,
): RealSourceImportOptions {
  const token = record.sourceConfig.token?.trim();
  return {
    sourceId: provenance?.sourceId,
    provenance,
    storage,
    persistLiveCatalog: false,
    ...(token ? { requestHeaders: { Authorization: `Bearer ${token}` } } : {}),
  };
}

function applyImportMetrics(result: ManagedStagingResult, imported: RealImportResult): void {
  const metrics = imported.metrics;
  if (!metrics) return;
  result.rawItemCount = metrics.rawItemCount;
  result.movieCount = metrics.canonicalMovieCount;
  result.seriesCount = metrics.canonicalSeriesCount;
  result.liveCount = metrics.canonicalLiveChannelCount;
  result.unresolvedCount = metrics.rawUnresolvedCount ?? Math.max(0, result.rawItemCount - result.movieCount - result.seriesCount - result.liveCount);
}

export class ManagedSourceStagingOrchestrator {
  private readonly resolveAuthorization: ManagedAuthorityResolver;
  private readonly secureSourceStore: SecureSourceStore;
  private readonly importer: SourceImporter;
  private readonly packageBuilder: CatalogPackageBuilder;
  private readonly bootstrapService: StagingBootstrap;
  private readonly allowSelfServiceBoundSource: boolean;
  private preImportDiagnosticSuppressionConsumed = false;

  constructor(options?: ManagedSourceStagingOrchestratorOptions) {
    this.resolveAuthorization = options?.resolveAuthorization || (() => AuthorizedSourceResolver.resolve());
    this.secureSourceStore = options?.secureSourceStore || new LocalSecureSourceStore();
    this.importer = options?.importer || RealSourceImporterService;
    this.packageBuilder = options?.packageBuilder || new PackageBuilder();
    this.bootstrapService = options?.bootstrapService || getClientBootstrapService();
    this.allowSelfServiceBoundSource = Boolean(options?.allowSelfServiceBoundSource);
  }

  /**
   * Resolve a autoridade Managed, lê o registro seguro, importa e materializa
   * o pacote em staging. Esta função não possui caminho de promoção.
   */
  async stageManagedSource(
    check?: { sourceId: string; sourceVersion: number; unchangedContentDigest: string },
    inventory?: ManagedSourceInventoryOptions,
  ): Promise<ManagedStagingResult> {
    const result = emptyResult();
    let authority: ResolvedSourceResult;

    console.info('REMOTE_AUTHORITY_STARTED_DIAGNOSTIC');
    console.info('SOURCE_RESOLUTION_STARTED_DIAGNOSTIC');
    try {
      authority = await this.resolveAuthorization();
      console.info('REMOTE_AUTHORITY_COMPLETED_DIAGNOSTIC');
      console.info(
        `REMOTE_AUTHORITY_RESULT_DIAGNOSTIC status=${authority.status} code=${authority.remoteResultCode || authority.status} authorityAvailable=${authority.remoteAuthorityAvailable === true}`,
      );
      console.info('SOURCE_RESOLUTION_COMPLETED_DIAGNOSTIC');
    } catch {
      console.info('REMOTE_AUTHORITY_COMPLETED_DIAGNOSTIC', { result: 'UNAVAILABLE' });
      console.info('SOURCE_RESOLUTION_COMPLETED_DIAGNOSTIC', { result: 'UNAVAILABLE' });
      result.errorCode = 'SOURCE_AUTHORITY_NOT_READY';
      return result;
    }

    result.sourceId = authority.sourceId;
    result.sourceVersion = authority.sourceVersion;
    result.protocol = authority.protocol;

    const isModeAllowed =
      authority.mode === 'MANAGED' ||
      (this.allowSelfServiceBoundSource && authority.mode === 'SELF_SERVICE');
    if (!isModeAllowed) {
      result.errorCode = 'SOURCE_MODE_NOT_MANAGED';
      return result;
    }
    if (!isManagedAuthorityReady(authority, this.allowSelfServiceBoundSource)) {
      result.errorCode = 'SOURCE_AUTHORITY_NOT_READY';
      return result;
    }
    console.info('SOURCE_READY_REACHED_DIAGNOSTIC');

    let record: LocalSecureSourceRecord | undefined;
    try {
      record = await this.secureSourceStore.get(authority.sourceId!);
    } catch {
      result.errorCode = 'SOURCE_CONFIG_NOT_FOUND';
      return result;
    }

    if (!record) {
      result.errorCode = 'SOURCE_CONFIG_NOT_FOUND';
      return result;
    }
    if (
      record.sourceId !== authority.sourceId ||
      record.sourceVersion !== authority.sourceVersion ||
      record.protocol !== authority.protocol
    ) {
      result.errorCode = 'SOURCE_CONFIG_MISMATCH';
      return result;
    }

    const runtimeConfig = toRuntimeConfig(record);
    if (!runtimeConfig) {
      result.errorCode = 'SOURCE_CONFIG_INVALID';
      return result;
    }

    console.info('PRE_IMPORT_BOUNDARY_REACHED_DIAGNOSTIC');
    if (
      TEMPORARY_SUPPRESS_CATALOG_IMPORT_AT_PRE_IMPORT_BOUNDARY &&
      this.allowSelfServiceBoundSource &&
      !this.preImportDiagnosticSuppressionConsumed
    ) {
      this.preImportDiagnosticSuppressionConsumed = true;
      console.info('CATALOG_IMPORT_SUPPRESSED_DIAGNOSTIC');
      result.errorCode = 'CATALOG_IMPORT_SUPPRESSED_DIAGNOSTIC';
      return result;
    }

    let imported: RealImportResult;
    try {
      const storage = typeof this.bootstrapService.getStorage === 'function'
        ? this.bootstrapService.getStorage()
        : undefined;
      const provenance: SegmentedCatalogProvenance = {
        kind: 'REAL',
        sourceId: authority.sourceId!,
        sourceVersion: authority.sourceVersion!,
      };
      const requestOptions = toTransientRequestOptions(record, provenance, storage);
      if (check?.sourceId === authority.sourceId && check.sourceVersion === authority.sourceVersion) {
        requestOptions.unchangedContentDigest = check.unchangedContentDigest;
      }
      const directoryConfig = inventory?.directoryRoots
        ? deriveDirectoryRuntimeConfig(runtimeConfig)
        : undefined;
      if (directoryConfig) {
        // The sealed protocol/configuration and public provenance remain unchanged.
        // Only this authorized device uses an equivalent inventory endpoint.
        try {
          imported = await this.importer.importXtream(directoryConfig, {
            ...requestOptions, directoryRoots: true,
          });
          if (!imported.success) {
            recordSanitizedDirectoryFallback({
              hasDirectoryConfig: true,
              action: 'handshake',
              errorCode: sanitizeDirectoryFallbackCode(imported.error),
            });
          }
        } catch (directoryError) {
          const telemetry = sanitizeDirectoryFallbackTelemetry(directoryError);
          recordSanitizedDirectoryFallback({ hasDirectoryConfig: true, ...telemetry });
          imported = { success: false, error: 'REAL_SOURCE_FETCH_FAILED', errorStage: 'FETCH' };
        }
        if (!imported.success && inventory?.directoryRoots === 'PREFER') {
          imported = record.protocol === 'M3U'
            ? await this.importer.importM3u(runtimeConfig, requestOptions)
            : await this.importer.importXtream(runtimeConfig, requestOptions);
        }
      } else if (inventory?.directoryRoots === 'REQUIRE') {
        imported = { success: false, error: 'REAL_SOURCE_FETCH_FAILED', errorStage: 'FETCH' };
      } else {
        if (inventory?.directoryRoots === 'PREFER') {
          recordSanitizedDirectoryFallback({
            hasDirectoryConfig: false,
            action: 'derive',
            errorCode: 'DIRECTORY_SOURCE_UNSUPPORTED',
          });
        }
        imported = record.protocol === 'M3U'
          ? await this.importer.importM3u(runtimeConfig, requestOptions)
          : await this.importer.importXtream(runtimeConfig, requestOptions);
      }
    } catch (stageError) {
      console.info('[STAGE_MANAGED_SOURCE_ERROR]', { result: 'SOURCE_FETCH_FAILED' });
      result.errorCode = 'REAL_SOURCE_FETCH_FAILED';
      result.errorStage = 'FETCH';
      result.sanitizedErrorClass = 'SOURCE_FETCH_FAILED';
      if (runtimeConfig.type === 'M3U') {
        result.transport = createSanitizedTransportFailureObservation(
          runtimeConfig.playlistUrl ?? '',
          { headers: toTransientRequestOptions(record).requestHeaders },
        );
      }
      return result;
    }

    result.transport = imported.transport;
    result.sourcePayloadSizeBytes = imported.sourcePayloadSizeBytes;
    result.contentDigest = imported.contentDigest;
    applyImportMetrics(result, imported);
    if (imported.success && imported.notModified && requestOptionsDigestMatches(check, authority, imported)) {
      result.success = true;
      result.status = 'ALREADY_ACTIVE';
      return result;
    }
    if (!imported.success || !imported.catalog || !imported.liveCatalog) {
      if (imported.error === 'SOURCE_PROCESSING_FAILED') {
        result.errorCode = 'SOURCE_PROCESSING_FAILED';
        result.errorStage = imported.errorStage || 'SERIALIZE';
        result.sanitizedErrorClass = 'SOURCE_PROCESSING_FAILED';
      } else {
        result.errorCode = 'REAL_SOURCE_FETCH_FAILED';
        result.errorStage = imported.errorStage || 'FETCH';
        result.sanitizedErrorClass = 'SOURCE_FETCH_FAILED';
      }
      return result;
    }

    // BLOCKER C FIX: SINGLE SEGMENTED STAGING
    // importM3u already produced and persisted the canonical segmented staging
    // (manifest with segments table, sha256, counts, segments, catalogHeader).
    // DO NOT create a second manifest.
    // DO NOT call stageArtifacts (which would re-materialize the full catalog).
    // DO NOT replace segmented manifest.
    if (imported.segmentedStaging) {
      let previousSnapshotId: string | undefined;
      try {
        if (typeof this.bootstrapService.getActivePointer === 'function') {
          const ptr = await this.bootstrapService.getActivePointer();
          previousSnapshotId = ptr?.snapshotId;
        } else if (typeof this.bootstrapService.getStorage === 'function') {
          const ptr = await this.bootstrapService.getStorage()?.readActivePointer?.();
          previousSnapshotId = ptr?.snapshotId;
        }
      } catch {
        // pointer read optional
      }
      result.status = 'STAGED';
      result.snapshotId = imported.segmentedStaging.snapshotId;
      result.previousSnapshotId = previousSnapshotId;
      result.success = true;
      return result;
    }

    // DIRECT DEVICE STAGING: se stageArtifacts estiver disponível no serviço de bootstrap,
    // materializa diretamente em staging eliminando o JSZip monolítico e a pressão de heap
    if (typeof this.bootstrapService.stageArtifacts === 'function') {
      try {
        // O importer já produziu a representação canônica uma única vez.
        // Reutilizá-la evita uma segunda cópia integral do catálogo no pico.
        const catalogJson = imported.catalogJson || JSON.stringify(imported.catalog, null, 2);
        const digest = calculateArtifactDigest(catalogJson);
        const manifest = createManifest(imported.catalog, undefined, {
          packageFormatVersion: 2,
          allowSensitiveRuntimeLocators: true,
          generator: 'XandeflixPrebuilt/R2F8L-ManagedStaging',
          liveCatalog: imported.liveCatalog,
          searchIndexBuffer: imported.searchIndexBuffer as Buffer,
          compression: 'STORE',
          catalogSha256: digest.sha256,
          catalogSizeBytes: digest.sizeBytes,
          metadata: {
            kind: 'REAL',
            sourceId: authority.sourceId,
            sourceVersion: authority.sourceVersion,
          },
        });

        const staged = await this.bootstrapService.stageArtifacts(
          manifest,
          imported.catalog,
          imported.searchIndexBuffer as Buffer,
          imported.liveCatalog,
          undefined,
          catalogJson,
        );

        result.status = staged.status;
        result.snapshotId = staged.snapshotId;
        result.previousSnapshotId = staged.previousSnapshotId;
        if (!staged.success) {
          result.errorCode = 'STAGING_FAILED';
          result.errorStage = 'STAGE';
          result.sanitizedErrorClass = 'STAGING_FAILED';
          return result;
        }
        result.success = true;
        return result;
      } catch (stagingErr) {
        console.info('[DIRECT_STAGING_ERROR]', stagingErr);
        result.errorCode = 'STAGING_FAILED';
        result.errorStage = 'STAGE';
        result.sanitizedErrorClass = 'STAGING_FAILED';
        return result;
      }
    }

    let built: Awaited<ReturnType<CatalogPackageBuilder['build']>>;
    try {
      built = await this.packageBuilder.build(imported.catalog, {
        packageFormatVersion: 2,
        allowSensitiveRuntimeLocators: true,
        generator: 'XandeflixPrebuilt/R2F8L-ManagedStaging',
        liveCatalog: imported.liveCatalog,
        searchIndexBuffer: imported.searchIndexBuffer as Buffer,
        compression: 'STORE',
        metadata: {
          kind: 'REAL',
          sourceId: authority.sourceId,
          sourceVersion: authority.sourceVersion,
        },
      });
    } catch (buildError) {
      console.info('[PACKAGE_BUILD_CATCH_ERROR]', buildError);
      result.errorCode = 'PACKAGE_BUILD_FAILED';
      result.errorStage = 'STAGE';
      return result;
    }

    if (!built.success || !built.packageBuffer) {
      console.info('[PACKAGE_BUILD_BUILT_FAIL]', built?.errors, built?.success, !built?.packageBuffer);
      result.errorCode = 'PACKAGE_BUILD_FAILED';
      result.errorStage = 'STAGE';
      return result;
    }

    try {
      const staged = await this.bootstrapService.stagePackage(built.packageBuffer);
      result.status = staged.status;
      result.snapshotId = staged.snapshotId;
      result.previousSnapshotId = staged.previousSnapshotId;
      if (!staged.success) {
        result.errorCode = 'STAGING_FAILED';
        result.errorStage = 'STAGE';
        result.sanitizedErrorClass = 'STAGING_FAILED';
        return result;
      }
      result.success = true;
      return result;
    } catch {
      result.errorCode = 'STAGING_FAILED';
      result.errorStage = 'STAGE';
      result.sanitizedErrorClass = 'STAGING_FAILED';
      return result;
    }
  }
}

function requestOptionsDigestMatches(
  check: { sourceId: string; sourceVersion: number; unchangedContentDigest: string } | undefined,
  authority: ResolvedSourceResult,
  imported: RealImportResult,
): boolean {
  return !!check && check.sourceId === authority.sourceId && check.sourceVersion === authority.sourceVersion &&
    /^[a-f0-9]{64}$/.test(check.unchangedContentDigest) && imported.contentDigest === check.unchangedContentDigest;
}


