/**
 * Xandeflix Prebuilt � Real Source Importer Service (Gate R7C / C11 Bounded Memory)
 *
 * Executa a importa��o direta, parse streaming, normaliza��o e indexa��o diferida
 * do cat�logo real (Filmes, S�ries e Canais ao Vivo) a partir da fonte autorizada.
 */

import type { SourceRuntimeConfig } from '../debug/source/source-runtime-config.ts';
import { normalizeArtworkUri } from '../artwork/artwork-uri.ts';
import type {
  PrebuiltCatalog,
  Movie,
  Series,
  Season,
  Episode,
  Category,
  Genre,
  ArtworkRef,
  StreamRef,
} from '../contracts/catalog.ts';
import type { LiveCatalog, LiveGroup, LiveChannel } from '../catalog/live/live-tv.types.ts';
import {
  fetchDeviceDirectM3uStream,
  type FetchDiagnosticsOptions,
  type SanitizedTransportObservation,
} from './device-direct-fetch.ts';
export { classifyCanonicalSourceContent } from './content-kind-classifier.ts';
import {
  classifySourceItemWithProfile,
  getManagedSourceClassificationProfile,
} from './source-classification-profile.ts';
import { iterateUtf8Lines } from './m3u-line-stream.ts';
import { parseM3uEpisodeIdentity, parseM3uExtInfLine } from './m3u-extinf-parser.ts';
import { bootTelemetry } from '../diagnostics/boot-telemetry.ts';
import { isStartupPreviewObserved, offerStartupPoster, resetStartupCatalogPreview } from '../artwork/startup-catalog-preview.ts';
import { yieldToEventLoop } from '../diagnostics/boot-telemetry.ts';
import { createSha256Stream } from '../security/artifact-hash.ts';
import { DIRECTORY_ROOTS_MODE, deriveDirectoryRuntimeConfig, fetchDirectoryJson, buildDirectoryStreamUrl } from './source-directory-api.ts';
import { fetchStreamedVodInventory } from './source-streamed-vod-inventory.ts';
import { fetchStreamedDirectoryInventory } from './source-streamed-directory-inventory.ts';
import { XuiM3uKindResolver, XuiM3uResolutionError, opaqueXuiTransport } from './xui-m3u-kind-resolver.ts';
import type {
  LocalCatalogStorage,
  SegmentedCatalogManifest,
  SegmentedCatalogProvenance,
} from '../bootstrap/storage/storage.interface.ts';
import {
  M3uBoundedStagingWriter,
  IMPORT_BATCH_SIZE,
  SERIES_MEMORY_STRATEGY,
  FULL_CATALOG_JSON_STRINGIFY_REMOVED,
  FULL_STAGING_JSON_PARSE_REMOVED,
  STREAMING_HASH_USED,
  SEARCH_BUILD_DEFERRED_AFTER_PROMOTION,
  SEARCH_BUILD_BATCHED,
  EVENT_LOOP_YIELD_PRESENT,
  MAX_SINGLE_STORAGE_WRITE_ESTIMATE,
  GLOBAL_ALL_EPISODE_IDS_REMOVED,
  SERIES_RELATIONSHIP_STORAGE_BOUNDED,
  FULL_ALLSERIES_ALLSEASONS_PEAK_REMOVED,
} from './m3u-bounded-staging-writer.ts';

export {
  IMPORT_BATCH_SIZE,
  SERIES_MEMORY_STRATEGY,
  FULL_CATALOG_JSON_STRINGIFY_REMOVED,
  FULL_STAGING_JSON_PARSE_REMOVED,
  STREAMING_HASH_USED,
  SEARCH_BUILD_DEFERRED_AFTER_PROMOTION,
  SEARCH_BUILD_BATCHED,
  EVENT_LOOP_YIELD_PRESENT,
  MAX_SINGLE_STORAGE_WRITE_ESTIMATE,
  GLOBAL_ALL_EPISODE_IDS_REMOVED,
  SERIES_RELATIONSHIP_STORAGE_BOUNDED,
  FULL_ALLSERIES_ALLSEASONS_PEAK_REMOVED,
};

const PLAYLIST_ACCEPT_HEADER = [
  'application/vnd.apple.mpegurl',
  'application/x-mpegURL',
  'audio/mpegurl',
  'text/plain',
  '*/*',
].join(', ');

function canonicalCategoryId(groupName: string): string {
  const slug = groupName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'geral';
  return `cat:m3u:${slug}`;
}

function toSafeArtworkUri(rawUri: string | undefined): string | null {
  return normalizeArtworkUri(rawUri) || null;
}

export interface RealImportMetrics {
  sourceDetectionMs: number;
  sourceConnectionMs: number;
  moviesFetchMs: number;
  seriesFetchMs: number;
  liveFetchMs: number;
  parseMs: number;
  normalizationMs: number;
  catalogBuildMs: number;
  searchIndexBuildMs: number;
  searchIndexSerializeMs: number;
  searchIndexPersistMs: number;
  totalColdImportMs: number;
  firstUsableContentMs: number;
  searchReadyMs: number;

  rawItemCount: number;
  rawMovieCount: number;
  rawSeriesCount: number;
  rawLiveCount: number;
  rawUnresolvedCount?: number;

  canonicalMovieCount: number;
  canonicalSeriesCount: number;
  canonicalSeasonCount: number;
  canonicalEpisodeCount: number;
  canonicalLiveGroupCount: number;
  canonicalLiveChannelCount: number;

  searchDocumentCount: number;
  searchDocumentsMovies: number;
  searchDocumentsSeries: number;
  searchDocumentsLive: number;
  searchTokenCount: number;

  catalogBytes: number;
  liveCatalogBytes: number;
  searchIndexBytes: number;
  activeGenerationBytes: number;
  totalAppDataBytes: number;
}

export interface RealImportResult {
  success: boolean;
  notModified?: boolean;
  contentDigest?: string;
  error?: string;
  errorStage?: RealImportErrorStage;
  transport?: SanitizedTransportObservation;
  sourcePayloadSizeBytes?: number;
  catalog?: PrebuiltCatalog;
  catalogJson?: string;
  liveCatalog?: LiveCatalog;
  metrics?: RealImportMetrics;
  searchIndexBuffer?: Buffer | Uint8Array;
  segmentedStaging?: {
    snapshotId: string;
    manifest: SegmentedCatalogManifest;
    catalogHeader: PrebuiltCatalog;
  };
}

export type RealImportErrorStage =
  | 'FETCH'
  | 'DOWNLOAD'
  | 'STREAM_READ'
  | 'PARSE'
  | 'SERIALIZE'
  | 'STAGE';

function errorStageForTransport(observation: SanitizedTransportObservation): RealImportErrorStage {
  switch (observation.transportStage) {
    case 'FILE_READ':
      return 'STREAM_READ';
    case 'FILE_CREATE':
    case 'FILE_WRITE':
    case 'FILE_SIZE_GUARD':
    case 'DOWNLOAD_COMPLETE':
      return 'DOWNLOAD';
    default:
      return 'FETCH';
  }
}

export type RealImportMemoryCheckpointName =
  | 'MEM01_START'
  | 'MEM02_25_PERCENT'
  | 'MEM03_50_PERCENT'
  | 'MEM04_75_PERCENT'
  | 'MEM05_PARSE_COMPLETE'
  | 'MEM06_NORMALIZATION_COMPLETE'
  | 'MEM07_SEARCH_COMPLETE';

export interface RealImportMemoryCheckpoint {
  name: RealImportMemoryCheckpointName;
  rawItemCount: number;
  rawMovieCount: number;
  rawSeriesCount: number;
  rawLiveCount: number;
  rawUnresolvedCount: number;
}

interface CompactSeasonMetadata {
  seasonId: string;
  seasonNumber: number;
  episodeCount: number;
  seenEpisodeNumbers: Map<number, number>;
  seenStreams: Set<string>;
}

interface CompactSeriesAccumulator {
  seriesId: string;
  seriesIndex: number;
  title: string;
  group: string;
  logo?: string;
  seasons: Map<number, CompactSeasonMetadata>;
}

export interface RealSourceImportOptions {
  directoryRoots?: boolean;
  unchangedContentDigest?: string;
  sourceId?: string;
  provenance?: SegmentedCatalogProvenance;
  persistLiveCatalog?: boolean;
  requestHeaders?: Record<string, string>;
  fetchImpl?: typeof fetch;
  nativeTransport?: FetchDiagnosticsOptions['nativeTransport'];
  maxSourceFileBytes?: number;
  onMemoryCheckpoint?: (checkpoint: RealImportMemoryCheckpoint) => void;
  expectedSourceRecordCount?: number;
  storage?: LocalCatalogStorage;
  snapshotId?: string;
  deferSearchIndex?: boolean;
}

function emitMemoryCheckpoint(
  options: RealSourceImportOptions | undefined,
  emitted: Set<RealImportMemoryCheckpointName>,
  name: RealImportMemoryCheckpointName,
  counts: Omit<RealImportMemoryCheckpoint, 'name'>,
): void {
  if (!options?.onMemoryCheckpoint || emitted.has(name)) return;
  emitted.add(name);
  try {
    options.onMemoryCheckpoint({ name, ...counts });
  } catch {
    // Observabilidade nunca pode interromper o import real.
  }
}

type DirectoryListDetail = 'NOT_ARRAY' | 'ROW_NOT_OBJECT' | 'INVALID_ID' | 'INVALID_TITLE' | 'DUPLICATE_ID'
  | 'DUPLICATE_SAME_CATEGORY' | 'DUPLICATE_CONFLICT';

const SERIES_MERGE_CONFLICT_KEYS = ['name', 'cover', 'year'] as const;
const SERIES_MERGE_MAX_MEMBERSHIPS = 512;

interface DirectoryFailureSummary {
  action: string;
  errorCode: string;
  detail?: DirectoryListDetail;
  rowCount?: number;
  rawBytes?: number;
  badCount?: number;
  detailCounts?: Partial<Record<DirectoryListDetail, number>>;
}

function tagDirectoryAction(
  action: string,
  error: unknown,
  meta?: {
    detail?: DirectoryListDetail;
    rowCount?: number;
    rawBytes?: number;
    badCount?: number;
    detailCounts?: Partial<Record<DirectoryListDetail, number>>;
    failures?: DirectoryFailureSummary[];
  },
): never {
  if (error instanceof Error) {
    const target = error as Error & {
      directoryAction?: string;
      directoryDetail?: DirectoryListDetail;
      directoryRowCount?: number;
      directoryRawBytes?: number;
      directoryBadCount?: number;
      directoryDetailCounts?: Partial<Record<DirectoryListDetail, number>>;
      directoryFailures?: DirectoryFailureSummary[];
    };
    target.directoryAction = action;
    if (meta?.detail !== undefined) target.directoryDetail = meta.detail;
    if (meta?.rowCount !== undefined) target.directoryRowCount = meta.rowCount;
    if (meta?.rawBytes !== undefined) target.directoryRawBytes = meta.rawBytes;
    if (meta?.badCount !== undefined) target.directoryBadCount = meta.badCount;
    if (meta?.detailCounts !== undefined) target.directoryDetailCounts = meta.detailCounts;
    if (meta?.failures !== undefined) target.directoryFailures = meta.failures;
  }
  throw error;
}

/** Structural proof of an Xtream M3U live stream URL matching the playlist credentials (3-segment /<user>/<pass>/<id>[.ts]). */
function isXtreamM3uLiveStreamUrl(streamUrl: string, xuiRuntime: SourceRuntimeConfig): boolean {
  if (!xuiRuntime.username || !xuiRuntime.password) return false;
  try {
    const media = new URL(streamUrl);
    if ((media.protocol !== 'http:' && media.protocol !== 'https:') || media.username || media.password) return false;
    const parts = media.pathname.replace(/^\/+/, '').split('/');
    if (parts.length !== 3) return false;
    if (decodeURIComponent(parts[0]) !== xuiRuntime.username || decodeURIComponent(parts[1]) !== xuiRuntime.password) return false;
    return /^[1-9]\d{0,18}(?:\.(?:ts|mpegts))?$/i.test(parts[2]);
  } catch {
    return false;
  }
}

export class RealSourceImporterService {
  private static normalizeHost(host: string): string {
    let clean = host.trim();
    if (!/^https?:\/\//i.test(clean)) {
      clean = `http://${clean}`;
    }
    clean = clean.replace(/\/+$/, '');
    clean = clean.replace(/\/player_api\.php.*$/i, '');
    clean = clean.replace(/\/get\.php.*$/i, '');
    return clean;
  }

  static async importXtream(
    config: SourceRuntimeConfig,
    options?: RealSourceImportOptions,
  ): Promise<RealImportResult> {
    resetStartupCatalogPreview();
    const t0 = performance.now();
    const directoryConfig = options?.directoryRoots ? deriveDirectoryRuntimeConfig(config) : undefined;
    if (options?.directoryRoots && !directoryConfig) throw new Error('DIRECTORY_SOURCE_UNSUPPORTED');
    const directoryLiveOutput = directoryConfig?.playlistUrl && new URL(directoryConfig.playlistUrl).searchParams.get('output');
    const directoryLiveExtension = /^(?:ts|mpegts)$/i.test(directoryLiveOutput?.trim() || '') ? 'ts' : 'm3u8';
    const apiConfig = directoryConfig || config;
    const host = this.normalizeHost(apiConfig.host!);
    const username = encodeURIComponent(apiConfig.username!.trim());
    const password = encodeURIComponent(apiConfig.password!.trim());

    const baseApi = `${host}/player_api.php?username=${username}&password=${password}`;

    const tDetectStart = performance.now();
    const handshakeUrl = `${baseApi}`;
    const requestHeaders = {
      Accept: 'application/json',
      ...options?.requestHeaders,
    };
    const fetchApi = options?.fetchImpl || fetch;
    let handshake: any;
    if (directoryConfig) {
      try {
        handshake = await fetchDirectoryJson(directoryConfig, undefined, undefined,
          { headers: requestHeaders, fetchImpl: options?.fetchImpl });
      } catch (err) {
        tagDirectoryAction('handshake', err);
      }
    } else {
      const handshakeRes = await fetchApi(handshakeUrl, { headers: requestHeaders });
      if (!handshakeRes.ok) {
        return { success: false, error: `HANDSHAKE_FAILED_HTTP_${handshakeRes.status}` };
      }
      handshake = await handshakeRes.json();
    }
    if (String(handshake?.user_info?.auth) !== '1') return { success: false, error: 'HANDSHAKE_AUTH_REJECTED', errorStage: 'FETCH' };
    if (directoryConfig && handshake?.user_info?.status !== undefined
        && String(handshake.user_info.status).toLowerCase() !== 'active') {
      return { success: false, error: 'HANDSHAKE_AUTH_REJECTED', errorStage: 'FETCH' };
    }
    const sourceDetectionMs = Math.round(performance.now() - tDetectStart);
    const sourceConnectionMs = sourceDetectionMs;

    let streamedVodInventory = false;
    let streamedSeriesInventory = false;
    let streamedLiveInventory = false;
    let mergedSeriesCategories = false;
    const fetchJson = async (action: string) => {
      if (directoryConfig) {
        let data: unknown;
        let rawBytes: number | undefined;
        try {
          if (action === 'get_vod_streams') {
            const inventory = await fetchStreamedVodInventory(directoryConfig,
              { headers: requestHeaders, fetchImpl: options?.fetchImpl, nativeTransport: options?.nativeTransport })
              .catch((error: unknown) => {
                if (error instanceof Error && error.message === 'STREAMED_VOD_FETCH_FAILED') throw new Error('DIRECTORY_JSON_FETCH_FAILED');
                throw error;
              });
            data = inventory.rows;
            rawBytes = inventory.rawBytes;
            streamedVodInventory = inventory.usedProjection;
            if (streamedVodInventory) console.info('DIRECTORY_STREAMED_VOD_VERIFIED', { records: inventory.rows.length, rawRows: inventory.rawRows, duplicateRows: inventory.duplicateRows, rawBytes: inventory.rawBytes, projectedBytes: inventory.projectedBytes });
          } else if (action === 'get_series' || action === 'get_live_streams') {
            const inventory = await fetchStreamedDirectoryInventory(directoryConfig, action,
              { headers: requestHeaders, fetchImpl: options?.fetchImpl, nativeTransport: options?.nativeTransport })
              .catch((error: unknown) => {
                if (error instanceof Error && error.message === 'STREAMED_DIR_FETCH_FAILED') throw new Error('DIRECTORY_JSON_FETCH_FAILED');
                throw error;
              });
            data = inventory.rows;
            rawBytes = inventory.rawBytes;
            if (action === 'get_series') streamedSeriesInventory = inventory.usedProjection;
            if (action === 'get_live_streams') streamedLiveInventory = inventory.usedProjection;
            if (inventory.usedProjection) console.info('DIRECTORY_STREAMED_INVENTORY_VERIFIED', { action, records: inventory.rows.length, rawRows: inventory.rawRows, duplicateRows: inventory.duplicateRows, rawBytes: inventory.rawBytes, projectedBytes: inventory.projectedBytes });
          } else {
            data = await fetchDirectoryJson(directoryConfig, action, undefined,
              { headers: requestHeaders, fetchImpl: options?.fetchImpl });
          }
          if (!Array.isArray(data)) {
            const err = new Error('XTREAM_LIST_INVALID');
            tagDirectoryAction(action, err, { detail: 'NOT_ARRAY', rawBytes });
          }
          const categoryList = action.endsWith('_categories');
          const idField = categoryList ? 'category_id' : action === 'get_series' ? 'series_id' : 'stream_id';
          const titleField = categoryList ? 'category_name' : 'name';
          const ids = new Set<string>();
          // Small get_series lists: the same provider series listed in another
          // category with identical content is merged (as the streamed reader does).
          // Identical same-category rows and conflicting content still fail closed.
          const mergeSeries = action === 'get_series';
          const firstById = new Map<string, Record<string, unknown>>();
          const mergedRows = new Set<unknown>();
          let firstDetail: DirectoryListDetail | undefined;
          let badCount = 0;
          const detailCounts: Partial<Record<DirectoryListDetail, number>> = {};
          const bump = (reason: DirectoryListDetail) => {
            if (!firstDetail) firstDetail = reason;
            badCount++;
            detailCounts[reason] = (detailCounts[reason] ?? 0) + 1;
          };
          for (const row of data) {
            if (!row || typeof row !== 'object' || Array.isArray(row)) {
              bump('ROW_NOT_OBJECT');
              continue;
            }
            const id = String(row?.[idField] ?? '');
            const validId = categoryList ? /^\d+$/.test(id) : /^[1-9]\d{0,18}$/.test(id);
            if (!validId) {
              bump('INVALID_ID');
              continue;
            }
            if (typeof row[titleField] !== 'string' || !row[titleField].trim()) {
              bump('INVALID_TITLE');
              continue;
            }
            if (ids.has(id)) {
              if (!mergeSeries) {
                bump('DUPLICATE_ID');
                continue;
              }
              const previous = firstById.get(id)!;
              if (SERIES_MERGE_CONFLICT_KEYS.some(key => (previous[key] ?? null) !== (row[key] ?? null))) {
                bump('DUPLICATE_CONFLICT');
                continue;
              }
              const oldCategory = String(previous.category_id ?? ''), newCategory = String(row.category_id ?? '');
              if (!/^\d{1,19}$/.test(oldCategory) || !/^\d{1,19}$/.test(newCategory)) {
                bump('DUPLICATE_CONFLICT');
                continue;
              }
              const memberships = Array.isArray(previous.__directoryCategoryIds)
                ? previous.__directoryCategoryIds as string[] : [oldCategory];
              if (memberships.includes(newCategory)) {
                bump('DUPLICATE_SAME_CATEGORY');
                continue;
              }
              if (memberships.length >= SERIES_MERGE_MAX_MEMBERSHIPS) {
                bump('DUPLICATE_CONFLICT');
                continue;
              }
              previous.__directoryCategoryIds = [...memberships, newCategory];
              mergedRows.add(row);
              continue;
            }
            ids.add(id);
            if (mergeSeries) firstById.set(id, row);
          }
          if (firstDetail) {
            tagDirectoryAction(action, new Error('XTREAM_LIST_INVALID'), {
              detail: firstDetail,
              rowCount: data.length,
              rawBytes,
              badCount,
              detailCounts,
            });
          }
          if (mergedRows.size > 0) {
            mergedSeriesCategories = true;
            console.info('DIRECTORY_SERIES_CATEGORY_MERGE', { mergedRows: mergedRows.size, records: data.length - mergedRows.size });
            return data.filter(row => !mergedRows.has(row));
          }
          return data;
        } catch (err) {
          const already = err as { directoryAction?: string };
          if (already?.directoryAction === action) throw err;
          tagDirectoryAction(action, err, rawBytes !== undefined ? { rawBytes } : undefined);
        }
      }
      const url = `${baseApi}&action=${action}`;
      const res = await fetchApi(url, { headers: requestHeaders });
      if (!res.ok) throw new Error('XTREAM_LIST_FETCH_FAILED');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('XTREAM_LIST_INVALID');
      return data;
    };

    let prefetchedVod: any[] | undefined, prefetchedSeries: any[] | undefined;
    let vodPrefetchMs = 0, seriesPrefetchMs = 0;
    if (directoryConfig) {
      const started = performance.now();
      // Only these two requests overlap. Drain both before error/fallback so no
      // candidate download remains running alongside a legacy M3U import.
      const roots = await Promise.allSettled([
        fetchJson('get_vod_streams').then(rows => { vodPrefetchMs = Math.round(performance.now() - started); return rows; }),
        fetchJson('get_series').then(rows => { seriesPrefetchMs = Math.round(performance.now() - started); return rows; }),
      ]);
      const rejected = roots.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
      if (rejected.length > 0) {
        const summaries: DirectoryFailureSummary[] = rejected.map(r => {
          const e = r.reason as {
            message?: unknown;
            directoryAction?: string;
            directoryDetail?: DirectoryListDetail;
            directoryRowCount?: number;
            directoryRawBytes?: number;
            directoryBadCount?: number;
            directoryDetailCounts?: Partial<Record<DirectoryListDetail, number>>;
          } | null;
          return {
            action: e?.directoryAction ?? 'unknown',
            errorCode: typeof e?.message === 'string' ? e.message : 'UNKNOWN_DIRECTORY_ERROR',
            ...(e?.directoryDetail ? { detail: e.directoryDetail } : {}),
            ...(e?.directoryRowCount !== undefined ? { rowCount: e.directoryRowCount } : {}),
            ...(e?.directoryRawBytes !== undefined ? { rawBytes: e.directoryRawBytes } : {}),
            ...(e?.directoryBadCount !== undefined ? { badCount: e.directoryBadCount } : {}),
            ...(e?.directoryDetailCounts ? { detailCounts: e.directoryDetailCounts } : {}),
          };
        });
        const firstReason = rejected[0].reason;
        if (firstReason instanceof Error) {
          (firstReason as Error & { directoryFailures?: DirectoryFailureSummary[] }).directoryFailures = summaries;
        }
        throw firstReason;
      }
      if (roots[0].status === 'fulfilled' && roots[1].status === 'fulfilled') {
        prefetchedVod = roots[0].value; prefetchedSeries = roots[1].value;
      }
    }

    const tLiveStart = performance.now();
    const [liveCategories, liveStreams] = await Promise.all([
      fetchJson('get_live_categories'),
      fetchJson('get_live_streams'),
    ]);
    const liveFetchMs = Math.round(performance.now() - tLiveStart);

    const tMoviesStart = performance.now();
    const [vodCategories, vodStreams] = await Promise.all([
      fetchJson('get_vod_categories'),
      prefetchedVod || fetchJson('get_vod_streams'),
    ]);
    const moviesFetchMs = vodPrefetchMs + Math.round(performance.now() - tMoviesStart);

    const tSeriesStart = performance.now();
    const [seriesCategories, seriesStreams] = await Promise.all([
      fetchJson('get_series_categories'),
      prefetchedSeries || fetchJson('get_series'),
    ]);
    const seriesFetchMs = seriesPrefetchMs + Math.round(performance.now() - tSeriesStart);

    const hasher = createSha256Stream(), encoder = new TextEncoder();
    if (streamedVodInventory) hasher.update(encoder.encode('[DIRECTORY_STREAMED_VOD_V1]'));
    if (streamedSeriesInventory) hasher.update(encoder.encode('[DIRECTORY_STREAMED_SERIES_V1]'));
    if (streamedLiveInventory) hasher.update(encoder.encode('[DIRECTORY_STREAMED_LIVE_V1]'));
    if (mergedSeriesCategories) hasher.update(encoder.encode('[DIRECTORY_SERIES_CATEGORY_MERGE_V1]'));
    // Rebuild old TS directory checkpoints once; HLS/legacy digests stay compatible.
    if (directoryConfig && directoryLiveExtension === 'ts') hasher.update(encoder.encode('[DIRECTORY_LIVE_TS_V1]'));
    for (const list of [liveCategories, liveStreams, vodCategories, vodStreams, seriesCategories, seriesStreams]) {
      hasher.update(encoder.encode('['));
      for (let i = 0; i < list.length; i++) {
        hasher.update(encoder.encode(JSON.stringify(list[i]) + '\n'));
        if (i % 200 === 199) await yieldToEventLoop();
      }
      hasher.update(encoder.encode(']'));
    }
    const contentDigest = hasher.digest();
    if (contentDigest === options?.unchangedContentDigest) return { success: true, notModified: true, contentDigest };

    const tParseStart = performance.now();
    const rawLiveCount = liveStreams.length;
    const rawMovieCount = vodStreams.length;
    const rawSeriesCount = seriesStreams.length;
    const rawItemCount = rawLiveCount + rawMovieCount + rawSeriesCount;
    const parseMs = Math.round(performance.now() - tParseStart);

    const tNormStart = performance.now();
    const snapshotId = options?.snapshotId || `real-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();
    const writer = new M3uBoundedStagingWriter({ snapshotId, storage: options?.storage, batchSize: IMPORT_BATCH_SIZE });

    try {

    const categories: Category[] = [];
    const genres: Genre[] = [{ id: 'genre:1', name: 'Geral' }];

    for (const cat of vodCategories) {
      categories.push({
        id: `cat:vod:${cat.category_id}`,
        name: String(cat.category_name || 'VOD').trim(),
        contentKinds: ['movie'],
      });
    }

    for (const cat of seriesCategories) {
      categories.push({
        id: `cat:series:${cat.category_id}`,
        name: String(cat.category_name || 'S�ries').trim(),
        contentKinds: ['series'],
      });
    }

    const firstFoldSeries: Series[] = [];

    const movieCategoryNames = new Map(categories.map(category => [category.id, category.name]));
    let countM = 0;
    for (const m of vodStreams) {
      countM++;
      {
        const movieId = `movie:${m.stream_id}`;
        const title = String(m.name || 'Sem T�tulo').trim();
        const catId = `cat:vod:${m.category_id}`;
        const movieCategoryIds = streamedVodInventory && Array.isArray(m.__directoryCategoryIds)
          ? m.__directoryCategoryIds.map((id: string) => `cat:vod:${id}`) : [catId];
        const artworkId = `art:movie:${m.stream_id}`;
        const streamId = `str:movie:${m.stream_id}`;

        let year: number | undefined = undefined;
        if (m.year) {
          const y = parseInt(String(m.year), 10);
          if (!isNaN(y) && y > 1900 && y < 2100) year = y;
        }

        const containerExtension = String(m.container_extension || 'mp4').trim().replace(/^\./, '') || 'mp4';
        const stream: StreamRef = {
          id: streamId,
          sourceItemId: String(m.stream_id),
          contentKind: 'movie',
          containerExtension,
          ...(directoryConfig ? { directStreamUrl: buildDirectoryStreamUrl(directoryConfig, 'movie', String(m.stream_id), containerExtension) } : {}),
        };

        const movieObj: Movie = {
          id: movieId,
          title,
          year,
          genreIds: ['genre:1'],
          categoryIds: movieCategoryIds,
          artworkIds: m.stream_icon ? [artworkId] : [],
          streamIds: [streamId],
          externalIds: { sourceItemId: String(m.stream_id) },
        };
        if (m.stream_icon) {
          (movieObj as any).posterUrl = String(m.stream_icon);
          (movieObj as any).posterUri = String(m.stream_icon);
          (movieObj as any).cover = String(m.stream_icon);
        }
        if (isStartupPreviewObserved()) offerStartupPoster({ id: movieId, title, posterUri: m.stream_icon ? String(m.stream_icon) : undefined, category: movieCategoryIds.map((id: string) => movieCategoryNames.get(id)).filter(Boolean).join(' / ') });
        writer.addMovie(movieObj, stream);
        if (writer.shouldFlush()) await writer.flushBatch(countM);
      }
    }
    if (directoryConfig) vodStreams.length = 0;

    let countS = 0;
    let seriesBatch: Series[] = [];
    for (const s of seriesStreams) {
      countS++;
      {
        const seriesId = `series:${s.series_id}`;
        const title = String(s.name || 'Sem T�tulo').trim();
        const catId = `cat:series:${s.category_id}`;
        const seriesCategoryIds = (streamedSeriesInventory || mergedSeriesCategories) && Array.isArray(s.__directoryCategoryIds)
          ? s.__directoryCategoryIds.map((id: string) => `cat:series:${id}`) : [catId];

        let year: number | undefined = undefined;
        if (s.year) {
          const y = parseInt(String(s.year), 10);
          if (!isNaN(y) && y > 1900 && y < 2100) year = y;
        }

        const seriesObj: Series = {
          id: seriesId,
          title,
          year,
          genreIds: ['genre:1'],
          categoryIds: seriesCategoryIds,
          artworkIds: [],
          seasonIds: [],
          externalIds: { sourceItemId: String(s.series_id) },
        };
        if (s.cover) {
          (seriesObj as any).posterUrl = String(s.cover);
          (seriesObj as any).posterUri = String(s.cover);
          (seriesObj as any).cover = String(s.cover);
        }
        if (countS <= 100) firstFoldSeries.push(seriesObj);
        seriesBatch.push(seriesObj);
        if (seriesBatch.length >= IMPORT_BATCH_SIZE) {
          await writer.writeSeriesBatch(seriesBatch);
          seriesBatch = [];
          await yieldToEventLoop();
        }
      }
    }

    if (seriesBatch.length) await writer.writeSeriesBatch(seriesBatch);
    if (directoryConfig) seriesStreams.length = 0;

    const liveGroups: LiveGroup[] = [];
    for (const g of liveCategories) {
      liveGroups.push({
        id: String(g.category_id),
        name: String(g.category_name || 'Geral').trim(),
      });
    }

    let countL = 0;
    for (const ch of liveStreams) {
      countL++;
      {
        const channel: LiveChannel = {
          id: `live:${ch.stream_id}`,
          name: String(ch.name || 'Canal').trim(),
          groupId: String(ch.category_id || '0'),
          streamId: String(ch.stream_id),
          streamRef: {
            sourceItemId: String(ch.stream_id),
            containerExtension: directoryConfig ? directoryLiveExtension : 'm3u8',
            ...(directoryConfig ? { directStreamUrl: buildDirectoryStreamUrl(directoryConfig, 'live', String(ch.stream_id), directoryLiveExtension) } : {}),
          },
          logoUrl: ch.stream_icon ? String(ch.stream_icon) : undefined,
          num: ch.num ? parseInt(String(ch.num), 10) : undefined,
          epgChannelId: ch.epg_channel_id ? String(ch.epg_channel_id) : undefined,
        };
        writer.addLiveChannel(channel);
        if (writer.shouldFlush()) await writer.flushBatch(rawMovieCount + countL);
      }
    }
    if (directoryConfig) liveStreams.length = 0;

    const normalizationMs = Math.round(performance.now() - tNormStart);

    await writer.flushBatch(rawItemCount);
    const finalized = await writer.finalizeStaging({
      provenance: options?.provenance, nowIso, rawItemCount,
      movieCount: rawMovieCount, seriesCount: rawSeriesCount, seasonCount: 0,
      episodeCount: 0, liveCount: rawLiveCount, categories, genres, liveGroups,
      categoryProvenance: [], firstFoldSeries, firstFoldSeasons: [],
      ...(directoryConfig ? { extensions: { sourceInventoryMode: DIRECTORY_ROOTS_MODE } } : {}),
    });

    const catalogBuildMs = 10;
    const totalColdImportMs = Math.round(performance.now() - t0);

    const metrics: RealImportMetrics = {
      sourceDetectionMs,
      sourceConnectionMs,
      moviesFetchMs,
      seriesFetchMs,
      liveFetchMs,
      parseMs,
      normalizationMs,
      catalogBuildMs,
      searchIndexBuildMs: 0,
      searchIndexSerializeMs: 0,
      searchIndexPersistMs: 0,
      totalColdImportMs,
      firstUsableContentMs: moviesFetchMs + parseMs,
      searchReadyMs: totalColdImportMs,

      rawItemCount,
      rawMovieCount,
      rawSeriesCount,
      rawLiveCount,

      canonicalMovieCount: rawMovieCount,
      canonicalSeriesCount: rawSeriesCount,
      canonicalSeasonCount: 0,
      canonicalEpisodeCount: 0,
      canonicalLiveGroupCount: liveGroups.length,
      canonicalLiveChannelCount: rawLiveCount,

      searchDocumentCount: rawMovieCount + rawSeriesCount + rawLiveCount,
      searchDocumentsMovies: rawMovieCount,
      searchDocumentsSeries: rawSeriesCount,
      searchDocumentsLive: rawLiveCount,
      searchTokenCount: 0,

      catalogBytes: 1024,
      liveCatalogBytes: 1024,
      searchIndexBytes: 0,
      activeGenerationBytes: 2048,
      totalAppDataBytes: 2048,
    };

    return {
      success: true,
      contentDigest,
      catalog: finalized.catalogHeader,
      liveCatalog: finalized.liveCatalog,
      metrics,
      segmentedStaging: { snapshotId, manifest: finalized.manifest, catalogHeader: finalized.catalogHeader },
    };
    } catch (error) {
      await options?.storage?.cleanupStaging(snapshotId).catch(() => {});
      throw error;
    }
  }

  static async importM3u(
    config: SourceRuntimeConfig,
    options?: RealSourceImportOptions,
  ): Promise<RealImportResult> {
    resetStartupCatalogPreview();
    const t0 = performance.now();
    bootTelemetry.mark('IMPORT_FETCH_STARTED');

    const xuiRuntime = deriveDirectoryRuntimeConfig(config);
    const checkpointDigest = (raw: string): string => {
      if (!xuiRuntime) return raw;
      const hash = createSha256Stream();
      hash.update(new TextEncoder().encode(`M3U_XUI_TYPES_V2:${raw}`));
      return hash.digest();
    };
    const xuiKinds = new XuiM3uKindResolver(xuiRuntime ? (action, params) =>
      fetchDirectoryJson(xuiRuntime, action, params, { headers: options?.requestHeaders, fetchImpl: options?.fetchImpl }) : undefined);

    let transportObservation: SanitizedTransportObservation | undefined;
    let chunkIterator: AsyncIterable<Uint8Array | string>;
    let getSourcePayloadSizeBytes: (() => number | undefined) | undefined;
    let nativeContentDigest: string | undefined;
    let cleanupTransport = async (): Promise<void> => {};
    const tFetchStart = performance.now();

    if (options?.fetchImpl) {
      const response = await options.fetchImpl(config.playlistUrl!, {
        headers: { Accept: PLAYLIST_ACCEPT_HEADER, ...options?.requestHeaders },
      });
      if (!response.ok) {
        return {
          success: false,
          error: `FETCH_FAILED_HTTP_${response.status}`,
          errorStage: 'FETCH',
        };
      }
      let fetchImplBytes = 0;
      async function* responseBodyChunks(res: Response): AsyncIterable<Uint8Array> {
        if (!res.body) {
          // Mocked fetch implementations and a few WebView bridges expose only
          // text(). Preserve the streaming contract while keeping the fallback
          // bounded to the response payload rather than dropping the source.
          const text = typeof (res as any).text === 'function' ? await (res as any).text() : '';
          if (text) {
            const bytes = new TextEncoder().encode(text);
            fetchImplBytes += bytes.byteLength;
            yield bytes;
          }
          return;
        }
        if ((res.body as any)[Symbol.asyncIterator]) {
          for await (const value of res.body as any) {
            if (value) {
              fetchImplBytes += value.byteLength;
              yield value;
            }
          }
          return;
        }
        const reader = res.body.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              fetchImplBytes += value.byteLength;
              yield value;
            }
          }
        } finally {
          reader.releaseLock();
        }
      }
      chunkIterator = responseBodyChunks(response);
      getSourcePayloadSizeBytes = () => fetchImplBytes || undefined;
    } else {
      const fetched = await fetchDeviceDirectM3uStream(
        config.playlistUrl!,
        { headers: options?.requestHeaders },
        {
          maxSourceFileBytes: options?.maxSourceFileBytes,
          progressiveDownload: !options?.unchangedContentDigest,
          nativeTransport: options?.nativeTransport,
        },
      );
      transportObservation = fetched.observation;
      if (!fetched.success || !fetched.stream) {
        return {
          success: false,
          error: fetched.observation.sanitizedFetchErrorCode || 'FETCH_DIRECT_FAILED',
          errorStage: transportObservation ? errorStageForTransport(transportObservation) : 'FETCH',
          transport: transportObservation,
        };
      }
      chunkIterator = fetched.stream.readChunks();
      getSourcePayloadSizeBytes = fetched.getSourcePayloadSizeBytes;
      nativeContentDigest = fetched.sourceContentDigest;
      cleanupTransport = () => fetched.stream!.cleanup();
    }

    if (nativeContentDigest && checkpointDigest(nativeContentDigest) === options?.unchangedContentDigest) {
      await cleanupTransport();
      return { success: true, notModified: true, contentDigest: checkpointDigest(nativeContentDigest), sourcePayloadSizeBytes: getSourcePayloadSizeBytes?.() };
    }
    const sourceHasher = createSha256Stream();
    async function* hashingChunks(chunks: AsyncIterable<Uint8Array | string>): AsyncIterable<Uint8Array | string> {
      const encoder = new TextEncoder();
      for await (const chunk of chunks) {
        if (!nativeContentDigest) sourceHasher.update(typeof chunk === 'string' ? encoder.encode(chunk) : chunk);
        yield chunk;
      }
    }

    const moviesFetchMs = Math.round(performance.now() - tFetchStart);
    const snapshotId = options?.snapshotId || `snap-${Date.now().toString(36)}`;
    const writer = new M3uBoundedStagingWriter({
      snapshotId,
      storage: options?.storage,
      batchSize: IMPORT_BATCH_SIZE,
    });

    try {

    const expectedTotal = options?.expectedSourceRecordCount || 0;
    const memoryCheckpointsEmitted = new Set<RealImportMemoryCheckpointName>();
    const classificationProfile = getManagedSourceClassificationProfile(options?.sourceId);

    let rawItemCount = 0;
    let rawMovieCount = 0;
    let rawSeriesCount = 0;
    let rawLiveCount = 0;
    let rawUnresolvedCount = 0;
    let movieOrdinal = 0;
    let legacySeriesRecordOrdinal = 0;

    const seriesMap = new Map<string, CompactSeriesAccumulator>();
    const reservedSeriesOrdinals = new Map<string, number>();
    let seriesSeq = 0;

    const categoriesMap = new Map<string, Category>();
    const genresMap = new Map<string, Genre>();
    const liveGroupsMap = new Map<string, LiveGroup>();

    const categoryKindsMap = new Map<string, Set<'movie' | 'series'>>();

    function getOrCreateCategory(groupName: string, kind?: 'movie' | 'series'): Category {
      const catId = canonicalCategoryId(groupName);
      let kinds = categoryKindsMap.get(catId);
      if (!kinds) {
        kinds = new Set();
        categoryKindsMap.set(catId, kinds);
      }
      if (kind) kinds.add(kind);

      let cat = categoriesMap.get(catId);
      if (!cat) {
        cat = { id: catId, name: groupName.trim() || 'Geral', contentKinds: kind ? [kind] : ['movie', 'series'] };
        categoriesMap.set(catId, cat);
      } else if (kind && !cat.contentKinds.includes(kind)) {
        cat.contentKinds.push(kind);
      }
      return cat;
    }

    function getOrCreateGenre(name: string): Genre {
      const genreId = `genre:${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      let genre = genresMap.get(genreId);
      if (!genre) {
        genre = { id: genreId, name };
        genresMap.set(genreId, genre);
      }
      return genre;
    }

    emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM01_START', {
      rawItemCount: 0,
      rawMovieCount: 0,
      rawSeriesCount: 0,
      rawLiveCount: 0,
      rawUnresolvedCount: 0,
    });
    bootTelemetry.mark('IMPORT_STREAM_PARSE');

    const tParseStart = performance.now();
    let currentExtInf: ReturnType<typeof parseM3uExtInfLine> | undefined;

    for await (const line of iterateUtf8Lines(hashingChunks(chunkIterator))) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === '#EXTM3U') continue;

      if (trimmed.startsWith('#EXTINF:')) {
        currentExtInf = parseM3uExtInfLine(trimmed);
        continue;
      }

      if (trimmed.startsWith('#')) {
        continue;
      }

      if (!currentExtInf) continue;

      const extInf = currentExtInf;
      currentExtInf = undefined;
      const streamUrl = trimmed;

      rawItemCount++;
      const groupTitle = extInf.groupTitle || 'Geral';
      const displayTitle = extInf.displayTitle;
      const safeLogo = toSafeArtworkUri(extInf.tvgLogo);

      let classification = classifySourceItemWithProfile({
        sourceId: options?.sourceId,
        profile: classificationProfile,
        title: displayTitle,
        groupName: groupTitle,
        streamUrl,
      });
      const initialSeries = classification.canonicalKind === 'series';
      if (initialSeries) legacySeriesRecordOrdinal++;
      // Chapter/season words and NxN may be film titles. Only exact provider
      // membership can override them; compact episode identifiers stay intact.
      const weakSeriesTitle = initialSeries && xuiRuntime
        && extInf.attributes['xui-id'] !== undefined && opaqueXuiTransport(streamUrl)
        && !/\b(?:s\d{1,2}\s*e\d{1,3}|t\d{1,2}\s*(?:ep?|cap?)\d{1,3})\b/i.test(displayTitle);
      let recoveredMovieId: string | undefined;
      if ((classification.canonicalKind === 'unresolved' || weakSeriesTitle) && opaqueXuiTransport(streamUrl)
          && (xuiRuntime || extInf.attributes['xui-id'] !== undefined)) {
        const explicitKind = await xuiKinds.resolve(extInf.attributes['xui-id'], groupTitle);
        if (explicitKind && (!initialSeries || explicitKind === 'movie')) {
          classification = classifySourceItemWithProfile({ explicitKind, title: displayTitle, groupName: groupTitle, streamUrl });
          if (initialSeries) {
            recoveredMovieId = extInf.attributes['xui-id'];
            const legacyKey = (parseM3uEpisodeIdentity(displayTitle)?.rootTitle || displayTitle).toLowerCase();
            if (!seriesMap.has(legacyKey) && !reservedSeriesOrdinals.has(legacyKey)) {
              reservedSeriesOrdinals.set(legacyKey, seriesSeq++);
            }
          }
        }
      } else if (classification.canonicalKind === 'unresolved' && xuiRuntime && isXtreamM3uLiveStreamUrl(streamUrl, xuiRuntime)) {
        classification = classifySourceItemWithProfile({ explicitKind: 'live', title: displayTitle, groupName: groupTitle, streamUrl });
      }

      if (classification.canonicalKind === 'live') {
        rawLiveCount++;
        const groupId = canonicalCategoryId(groupTitle || 'Ao Vivo');
        let liveGroup = liveGroupsMap.get(groupId);
        if (!liveGroup) {
          liveGroup = { id: groupId, name: groupTitle || 'Ao Vivo', order: liveGroupsMap.size };
          liveGroupsMap.set(groupId, liveGroup);
        }

        const channelId = extInf.tvgId ? `live:${extInf.tvgId}` : `live:ch:${rawLiveCount}`;
        const channel: LiveChannel = {
          id: channelId,
          name: displayTitle,
          groupId: liveGroup.id,
          groupName: liveGroup.name,
          logoUrl: safeLogo || undefined,
          tvgId: extInf.tvgId,
          tvgName: extInf.tvgName,
          streamId: channelId,
          streamRef: {
            sourceItemId: channelId,
            containerExtension: streamUrl.endsWith('.m3u8') || opaqueXuiTransport(streamUrl) === 'm3u8' ? 'm3u8' : 'ts',
            directStreamUrl: streamUrl,
          },
        };
        writer.addLiveChannel(channel);
      } else if (classification.canonicalKind === 'series') {
        rawSeriesCount++;
        const parsedEpisode = parseM3uEpisodeIdentity(displayTitle);
        const rootTitle = parsedEpisode?.rootTitle || displayTitle;
        const seasonNumber = parsedEpisode?.seasonNumber || 1;
        const episodeNumber = parsedEpisode?.episodeNumber || 1;
        const seriesKey = rootTitle.toLowerCase();

        let seriesAcc = seriesMap.get(seriesKey);
        if (!seriesAcc) {
          const ordinal = reservedSeriesOrdinals.get(seriesKey) ?? seriesSeq++;
          const seriesId = `ser:m3u:${ordinal}`;
          seriesAcc = {
            seriesId,
            seriesIndex: ordinal + 1,
            title: rootTitle,
            group: groupTitle,
            logo: safeLogo || undefined,
            seasons: new Map(),
          };
          seriesMap.set(seriesKey, seriesAcc);
        } else if (!seriesAcc.logo && safeLogo) {
          seriesAcc.logo = safeLogo;
        }

        let seasonMeta = seriesAcc.seasons.get(seasonNumber);
        if (!seasonMeta) {
          const seasonId = `${seriesAcc.seriesId}:s${seasonNumber}`;
          seasonMeta = {
            seasonId,
            seasonNumber,
            episodeCount: 0,
            seenEpisodeNumbers: new Map(),
            seenStreams: new Set(),
          };
          seriesAcc.seasons.set(seasonNumber, seasonMeta);
        }

        const episodeId = `${seasonMeta.seasonId}:e${episodeNumber}`;
        seasonMeta.episodeCount++;

        const streamId = `str:m3u:ep:${legacySeriesRecordOrdinal}`;
        const stream: StreamRef = {
          id: streamId,
          sourceItemId: episodeId,
          contentKind: 'episode',
          directStreamUrl: streamUrl,
        };

        const artId = `art:m3u:ep:${legacySeriesRecordOrdinal}`;
        const artwork: ArtworkRef | undefined = safeLogo
          ? {
              id: artId,
              kind: 'thumbnail',
              uri: safeLogo,
            }
          : undefined;

        const episode: Episode = {
          id: episodeId,
          seriesId: seriesAcc.seriesId,
          seasonId: seasonMeta.seasonId,
          episodeNumber,
          title: displayTitle,
          artworkIds: artwork ? [artId] : [],
          streamIds: [streamId],
        };
        if (safeLogo) {
          (episode as any).posterUrl = safeLogo;
          (episode as any).posterUri = safeLogo;
          (episode as any).thumbnailUri = safeLogo;
          (episode as any).thumbnailUrl = safeLogo;
          (episode as any).logo = safeLogo;
        }

        writer.addEpisode(episode, stream, artwork);
      } else if (classification.canonicalKind === 'movie') {
        rawMovieCount++;
        const cat = getOrCreateCategory(groupTitle, 'movie');
        const genre = getOrCreateGenre(groupTitle);

        const ordinal = recoveredMovieId ? `xui:${recoveredMovieId}` : String(++movieOrdinal);
        const movieId = `mov:m3u:${ordinal}`;
        const streamId = `str:m3u:mov:${ordinal}`;
        const stream: StreamRef = {
          id: streamId,
          sourceItemId: movieId,
          contentKind: 'movie',
          directStreamUrl: streamUrl,
        };

        const artId = `art:m3u:mov:${ordinal}`;
        const artwork: ArtworkRef | undefined = safeLogo
          ? {
              id: artId,
              kind: 'poster',
              uri: safeLogo,
            }
          : undefined;

        const movie: Movie = {
          id: movieId,
          title: displayTitle,
          categoryIds: [cat.id],
          genreIds: [genre.id],
          artworkIds: artwork ? [artId] : [],
          streamIds: [streamId],
          durationSeconds: extInf.duration > 0 ? extInf.duration : undefined,
        };
        if (safeLogo) {
          (movie as any).posterUrl = safeLogo;
          (movie as any).posterUri = safeLogo;
          (movie as any).backdropUrl = safeLogo;
          (movie as any).backdropUri = safeLogo;
          (movie as any).logo = safeLogo;
          (movie as any).cover = safeLogo;
        }

        if (isStartupPreviewObserved()) offerStartupPoster({ id: movieId, title: displayTitle, posterUri: safeLogo || undefined, category: cat.name });
        writer.addMovie(movie, stream, artwork);
      } else if (classification.canonicalKind === 'unresolved') {
        rawUnresolvedCount++;
      }

      if (writer.shouldFlush()) {
        await writer.flushBatch(rawItemCount);
      }

      if (expectedTotal > 0) {
        if (rawItemCount >= expectedTotal * 0.25) {
          emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM02_25_PERCENT', {
            rawItemCount,
            rawMovieCount,
            rawSeriesCount,
            rawLiveCount,
            rawUnresolvedCount,
          });
        }
        if (rawItemCount >= expectedTotal * 0.5) {
          emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM03_50_PERCENT', {
            rawItemCount,
            rawMovieCount,
            rawSeriesCount,
            rawLiveCount,
            rawUnresolvedCount,
          });
        }
        if (rawItemCount >= expectedTotal * 0.75) {
          emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM04_75_PERCENT', {
            rawItemCount,
            rawMovieCount,
            rawSeriesCount,
            rawLiveCount,
            rawUnresolvedCount,
          });
        }
      }
    }

    const contentDigest = checkpointDigest(nativeContentDigest || sourceHasher.digest());
    if (contentDigest === options?.unchangedContentDigest) {
      await options?.storage?.cleanupStaging(snapshotId);
      return { success: true, notModified: true, contentDigest, sourcePayloadSizeBytes: getSourcePayloadSizeBytes?.() };
    }
    await writer.flushBatch(rawItemCount);
    const parseMs = Math.round(performance.now() - tParseStart);

    emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM05_PARSE_COMPLETE', {
      rawItemCount,
      rawMovieCount,
      rawSeriesCount,
      rawLiveCount,
      rawUnresolvedCount,
    });

    const tNormStart = performance.now();
    const BATCH_SIZE = 2500;
    let currentSeriesBatch: Series[] = [];
    let currentSeasonsBatch: Season[] = [];
    const firstFoldSeries: Series[] = [];
    const firstFoldSeasons: Season[] = [];

    let totalSeriesCount = 0;
    let totalSeasonCount = 0;

    for (const s of seriesMap.values()) {
      totalSeriesCount++;
      const seasonIds: string[] = [];
      for (const sn of s.seasons.values()) {
        totalSeasonCount++;
        seasonIds.push(sn.seasonId);
        const seasonObj: Season = {
          id: sn.seasonId,
          seriesId: s.seriesId,
          seasonNumber: sn.seasonNumber,
          episodeIds: [],
        };
        currentSeasonsBatch.push(seasonObj);
        if (firstFoldSeasons.length < 100) {
          firstFoldSeasons.push(seasonObj);
        }
        if (currentSeasonsBatch.length >= BATCH_SIZE) {
          await writer.writeSeasonsBatch(currentSeasonsBatch);
          currentSeasonsBatch = [];
        }
      }

      const cat = getOrCreateCategory(s.group, 'series');
      const seriesObj: Series = {
        id: s.seriesId,
        title: s.title,
        categoryIds: [cat.id],
        genreIds: [],
        artworkIds: [],
        seasonIds,
      };
      if (s.logo) {
        (seriesObj as any).posterUrl = s.logo;
        (seriesObj as any).posterUri = s.logo;
        (seriesObj as any).backdropUrl = s.logo;
        (seriesObj as any).backdropUri = s.logo;
        (seriesObj as any).cover = s.logo;
        (seriesObj as any).logo = s.logo;
      }
      currentSeriesBatch.push(seriesObj);
      if (firstFoldSeries.length < 100) {
        firstFoldSeries.push(seriesObj);
      }
      if (currentSeriesBatch.length >= BATCH_SIZE) {
        await writer.writeSeriesBatch(currentSeriesBatch);
        currentSeriesBatch = [];
      }
    }

    if (currentSeriesBatch.length > 0) {
      await writer.writeSeriesBatch(currentSeriesBatch);
      currentSeriesBatch = [];
    }
    if (currentSeasonsBatch.length > 0) {
      await writer.writeSeasonsBatch(currentSeasonsBatch);
      currentSeasonsBatch = [];
    }

    const normalizationMs = Math.round(performance.now() - tNormStart);

    emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM06_NORMALIZATION_COMPLETE', {
      rawItemCount,
      rawMovieCount,
      rawSeriesCount,
      rawLiveCount,
      rawUnresolvedCount,
    });

    const categories = Array.from(categoriesMap.values());
    const genres = Array.from(genresMap.values());
    const liveGroups = Array.from(liveGroupsMap.values());
    const nowIso = new Date().toISOString();

    const finalized = await writer.finalizeStaging({
      provenance: options?.provenance,
      nowIso,
      rawItemCount,
      movieCount: rawMovieCount,
      seriesCount: totalSeriesCount,
      seasonCount: totalSeasonCount,
      episodeCount: rawSeriesCount,
      liveCount: rawLiveCount,
      categories,
      genres,
      liveGroups,
      categoryProvenance: Array.from(categoryKindsMap.entries())
        .filter(([_, kinds]) => kinds.size === 1)
        .map(([categoryId, kinds]) => ({
          categoryId,
          canonicalKind: [...kinds][0],
        }))
        .sort((a, b) => a.categoryId.localeCompare(b.categoryId)),
      firstFoldSeries,
      firstFoldSeasons,
    });

    emitMemoryCheckpoint(options, memoryCheckpointsEmitted, 'MEM07_SEARCH_COMPLETE', {
      rawItemCount,
      rawMovieCount,
      rawSeriesCount,
      rawLiveCount,
      rawUnresolvedCount,
    });

    const totalColdImportMs = Math.round(performance.now() - t0);

    const metrics: RealImportMetrics = {
      sourceDetectionMs: 0,
      sourceConnectionMs: 0,
      moviesFetchMs,
      seriesFetchMs: 0,
      liveFetchMs: 0,
      parseMs,
      normalizationMs,
      catalogBuildMs: 10,
      searchIndexBuildMs: 0,
      searchIndexSerializeMs: 0,
      searchIndexPersistMs: 0,
      totalColdImportMs,
      firstUsableContentMs: moviesFetchMs + parseMs,
      searchReadyMs: totalColdImportMs,

      rawItemCount,
      rawMovieCount,
      rawSeriesCount,
      rawLiveCount,
      rawUnresolvedCount,

      canonicalMovieCount: rawMovieCount,
      canonicalSeriesCount: totalSeriesCount,
      canonicalSeasonCount: totalSeasonCount,
      canonicalEpisodeCount: rawSeriesCount,
      canonicalLiveGroupCount: liveGroups.length,
      canonicalLiveChannelCount: rawLiveCount,

      searchDocumentCount: rawMovieCount + totalSeriesCount + rawLiveCount,
      searchDocumentsMovies: rawMovieCount,
      searchDocumentsSeries: totalSeriesCount,
      searchDocumentsLive: rawLiveCount,
      searchTokenCount: 0,

      catalogBytes: finalized.totalCatalogBytes,
      liveCatalogBytes: 1024,
      searchIndexBytes: 0,
      activeGenerationBytes: finalized.totalCatalogBytes,
      totalAppDataBytes: finalized.totalCatalogBytes + 4096,
    };

    return {
      success: true,
      contentDigest,
      sourcePayloadSizeBytes: getSourcePayloadSizeBytes?.(),
      catalog: finalized.catalogHeader,
      catalogJson: JSON.stringify(finalized.catalogHeader),
      liveCatalog: finalized.liveCatalog,
      metrics,
      segmentedStaging: {
        snapshotId,
        manifest: finalized.manifest,
        catalogHeader: finalized.catalogHeader,
      },
    };
    } catch (error) {
      await options?.storage?.cleanupStaging(snapshotId).catch(() => {});
      if (error instanceof XuiM3uResolutionError) {
        return { success: false, error: 'XUI_M3U_KIND_UNCONFIRMED', errorStage: 'PARSE',
          sourcePayloadSizeBytes: getSourcePayloadSizeBytes?.() };
      }
      throw error;
    } finally {
      await cleanupTransport();
    }
  }
}
