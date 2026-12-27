import type { CatalogReadModel } from '../catalog/catalog-read-model.ts';
import type { LiveCatalog } from '../catalog/live/live-tv.types.ts';
import { isAdultCatalogItem, isAdultLiveChannel } from '../playback/content-adult-policy.ts';
import { liveChannelFingerprint } from '../playback/last-live-channel.ts';
import { liveFavoriteScope } from '../playback/live-favorites.ts';
import { watchFingerprint, type RecentWatch } from '../playback/watch-history.ts';
import {
  SOURCE_REPLACEMENT_KEY,
  type SourceBinding,
  type SourcePointer,
} from './source-replacement.ts';

/**
 * Selective, one-shot, idempotent and recoverable migration of legacy (1.0.37) personal records
 * into the first activation epoch of a verified identical source.
 *
 * Security & Isolation Guarantees:
 * - Preserves CANON-01-SOURCE-SWITCH-ISOLATION: NEVER migrates across different sources,
 *   ambiguous identities, or subsequent source switches (only when no prior epoch existed).
 * - NEVER migrates sessions (`xandeflix:watch-sessions:v1`), tokens, credentials, temp URLs,
 *   heartbeats, or presentation caches.
 * - NEVER deletes or modifies the original `legacy` namespace keys.
 * - NEVER overwrites newer records already present in the destination epoch (`updatedAt` wins).
 * - Validates every individual record against both catalog IDs and canonical `watchFingerprint`.
 */

export const LEGACY_MIGRATION_STATE_KEY = '__xandeflix_legacy_migration_v1__';
export const LEGACY_WATCH_HISTORY_KEY = 'xandeflix:recent-watched:v1';
export const LEGACY_WATCH_POSITIONS_KEY = 'xandeflix:watch-positions:v1';
export const LEGACY_WATCH_SESSIONS_KEY = 'xandeflix:watch-sessions:v1'; // Explicitly NEVER migrated
export const LEGACY_SERIES_PERSONAL_KEY = 'xandeflix:series-personal:v1';
export const LEGACY_LIVE_FAVORITES_KEY = 'xandeflix.live-favorites.v1';
export const LEGACY_LAST_LIVE_KEY = 'xandeflix:last-safe-live:v1';

export type LegacyMigrationPhase =
  | 'ARMED_PRE_PREPARE'
  | 'PREPARED'
  | 'WRITTEN'
  | 'VERIFIED'
  | 'COMPLETED'
  | 'ABORTED_SOURCE_MISMATCH';

export interface LegacyMigrationClaim {
  schema: 1;
  phase: LegacyMigrationPhase;
  legacySourceId: string;
  legacySourceVersion: number;
  legacySnapshotId: string;
  targetEpoch?: string;
  targetSourceId: string;
  targetSourceVersion: number;
  targetProtocol: 'M3U' | 'XTREAM';
  updatedAt: number;
  writtenKeys?: string[];
}

export interface LegacyMigrationResult {
  status:
    | 'COMPLETED'
    | 'ALREADY_COMPLETED'
    | 'NO_PENDING_CLAIM'
    | 'SKIPPED_AMBIGUOUS_OR_MISMATCH'
    | 'ABORTED_SOURCE_CHANGED'
    | 'FAILED_VERIFICATION';
  migratedWatchHistory: number;
  migratedWatchPositions: number;
  migratedFavorites: number;
  migratedLiveFavorites: number;
  migratedLastLive: boolean;
  rejectedRecords: number;
}

type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;

const bytes = (value: string): number => new TextEncoder().encode(value).byteLength;
const opaque = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 256 && /^[A-Za-z0-9_-]+$/.test(v);
const itemOpaqueId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 512 && !/[/?#]/.test(v);
const digest16 = /^[0-9a-f]{16}$/;
const epochValid = (v: unknown): v is string => typeof v === 'string' && /^s_[A-Za-z0-9_-]{8,80}$/.test(v);
const validRating = (v: unknown): v is 'dislike' | 'like' | 'love' => v === 'dislike' || v === 'like' || v === 'love';

function scopedKey(base: string, epoch: string): string {
  return `${base}:scope:${epoch}`;
}

function parseClaim(raw: string | null): LegacyMigrationClaim | null {
  if (!raw || raw.length > 4096) return null;
  try {
    const c = JSON.parse(raw) as Partial<LegacyMigrationClaim>;
    const validPhase = ['ARMED_PRE_PREPARE', 'PREPARED', 'WRITTEN', 'VERIFIED', 'COMPLETED', 'ABORTED_SOURCE_MISMATCH'].includes(String(c?.phase));
    const epochOk = (c?.phase === 'ARMED_PRE_PREPARE' || c?.phase === 'ABORTED_SOURCE_MISMATCH')
      ? (c.targetEpoch === undefined || epochValid(c.targetEpoch))
      : epochValid(c?.targetEpoch);
    if (
      !c ||
      c.schema !== 1 ||
      !validPhase ||
      !opaque(c.legacySourceId) ||
      !Number.isSafeInteger(c.legacySourceVersion) ||
      (c.legacySourceVersion as number) <= 0 ||
      !opaque(c.legacySnapshotId) ||
      !epochOk ||
      !opaque(c.targetSourceId) ||
      !Number.isSafeInteger(c.targetSourceVersion) ||
      (c.targetSourceVersion as number) <= 0 ||
      (c.targetProtocol !== 'M3U' && c.targetProtocol !== 'XTREAM') ||
      !Number.isFinite(c.updatedAt)
    ) {
      return null;
    }
    return {
      schema: 1,
      phase: c.phase as LegacyMigrationPhase,
      legacySourceId: c.legacySourceId,
      legacySourceVersion: c.legacySourceVersion as number,
      legacySnapshotId: c.legacySnapshotId,
      ...(c.targetEpoch ? { targetEpoch: c.targetEpoch } : {}),
      targetSourceId: c.targetSourceId,
      targetSourceVersion: c.targetSourceVersion as number,
      targetProtocol: c.targetProtocol,
      updatedAt: c.updatedAt as number,
      ...(Array.isArray(c.writtenKeys) ? { writtenKeys: c.writtenKeys.filter((k): k is string => typeof k === 'string') } : {}),
    };
  } catch {
    return null;
  }
}

function parseRecentWatchRecord(value: unknown): RecentWatch | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const r = value as Record<string, unknown>;
  if ((r.kind !== 'movie' && r.kind !== 'series') || !itemOpaqueId(r.itemId)) return undefined;
  if (r.kind === 'series' && !itemOpaqueId(r.episodeId)) return undefined;
  if (typeof r.fingerprint !== 'string' || !digest16.test(r.fingerprint)) return undefined;
  if (![r.positionMs, r.durationMs, r.updatedAt].every((n) => typeof n === 'number' && Number.isFinite(n))) return undefined;
  if ((r.positionMs as number) < 0 || (r.durationMs as number) < 0 || (r.updatedAt as number) <= 0) return undefined;
  return {
    kind: r.kind,
    itemId: r.itemId,
    ...(r.kind === 'series' ? { episodeId: r.episodeId as string } : {}),
    fingerprint: r.fingerprint,
    positionMs: Math.min(r.positionMs as number, 604800000),
    durationMs: Math.min(r.durationMs as number, 604800000),
    updatedAt: r.updatedAt as number,
    completed: r.completed === true,
  };
}

function validateWatchRecordAgainstCatalog(
  rec: RecentWatch,
  readModel: CatalogReadModel,
): boolean {
  if (!rec.fingerprint) return false;
  if (rec.kind === 'movie') {
    const movie = readModel.moviesById.get(rec.itemId);
    if (!movie || isAdultCatalogItem(movie, readModel)) return false;
    return watchFingerprint('movie', movie) === rec.fingerprint;
  }
  const series = readModel.seriesById.get(rec.itemId);
  if (!series || isAdultCatalogItem(series, readModel)) return false;
  if (watchFingerprint('series', series) !== rec.fingerprint) return false;
  if (!rec.episodeId) return false;
  const ep = readModel.episodesById.get(rec.episodeId);
  if (readModel.episodesById.size > 0 && (!ep || ep.seriesId !== series.id)) return false;
  if (ep && ep.seriesId !== series.id) return false;
  return true;
}

function parseWatchList(raw: string | null, maxBytes: number, maxItems: number): RecentWatch[] {
  if (!raw || raw.length > maxBytes || bytes(raw) > maxBytes) return [];
  try {
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || !Array.isArray(data.records)) return [];
    return data.records
      .slice(0, maxItems)
      .map(parseRecentWatchRecord)
      .filter((r: RecentWatch | undefined): r is RecentWatch => Boolean(r));
  } catch {
    return [];
  }
}

type SeriesPersonalEntry = {
  favorite: boolean;
  rating?: 'dislike' | 'like' | 'love';
  updatedAt: number;
  target?: { kind: 'movie' | 'series'; itemId: string };
};

function parseSeriesPersonalEntries(raw: string | null): Map<string, SeriesPersonalEntry> {
  const out = new Map<string, SeriesPersonalEntry>();
  if (!raw || bytes(raw) > 65536) return out;
  try {
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || !Array.isArray(data.entries)) return out;
    for (const row of data.entries.slice(-256)) {
      if (!Array.isArray(row) || typeof row[0] !== 'string' || !digest16.test(row[0])) continue;
      const val = row[1];
      if (!val || typeof val !== 'object' || !Number.isFinite(val.updatedAt) || val.updatedAt <= 0) continue;
      const t = val.target;
      const target = t && (t.kind === 'movie' || t.kind === 'series') && itemOpaqueId(t.itemId) && !/\s/.test(t.itemId)
        ? { kind: t.kind as 'movie' | 'series', itemId: t.itemId as string }
        : undefined;
      if (val.favorite !== true && !validRating(val.rating)) continue;
      out.set(row[0], {
        favorite: val.favorite === true,
        ...(validRating(val.rating) ? { rating: val.rating } : {}),
        updatedAt: val.updatedAt,
        ...(target ? { target } : {}),
      });
    }
  } catch {
    return new Map();
  }
  return out;
}

function defaultStorage(): StoragePort | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

export class LegacyPersonalMigrationService {
  private readonly getStorage: () => StoragePort | undefined;
  private readonly onMigrated?: () => void;

  constructor(options?: { storage?: StoragePort; onMigrated?: () => void }) {
    this.getStorage = () => options?.storage ?? defaultStorage();
    this.onMigrated = options?.onMigrated;
  }

  private readClaim(storage: StoragePort): LegacyMigrationClaim | null {
    return parseClaim(storage.getItem(LEGACY_MIGRATION_STATE_KEY));
  }

  getPendingClaim(): LegacyMigrationClaim | null {
    const storage = this.getStorage();
    if (!storage) return null;
    const claim = this.readClaim(storage);
    if (!claim || claim.phase === 'COMPLETED' || claim.phase === 'ABORTED_SOURCE_MISMATCH') return null;
    return claim;
  }

  private writeClaim(storage: StoragePort, claim: LegacyMigrationClaim): void {
    const serialized = JSON.stringify(claim);
    storage.setItem(LEGACY_MIGRATION_STATE_KEY, serialized);
    if (storage.getItem(LEGACY_MIGRATION_STATE_KEY) !== serialized) {
      throw new Error('LEGACY_MIGRATION_STATE_WRITE_FAILED');
    }
  }

  /**
   * Phase 1 (crash-safe): Persists legacy migration eligibility BEFORE `sourceReplacement.prepare()`
   * creates `__xandeflix_source_replacement_v1__`. If the app crashes between `prepare()` and
   * `bindPreparedEpoch()`, the `ARMED_PRE_PREPARE` claim survives restart and resumes safely.
   */
  armBeforePrepare(
    hadPriorEpoch: boolean,
    existingRealPointer: SourcePointer | null | undefined,
    binding: SourceBinding,
  ): boolean {
    const storage = this.getStorage();
    if (!storage) return false;
    // Never arm on subsequent source switches (A -> B or A -> B -> A)
    if (hadPriorEpoch) return false;
    const existingClaim = this.readClaim(storage);
    if (existingClaim?.phase === 'COMPLETED' || existingClaim?.phase === 'ABORTED_SOURCE_MISMATCH') return false;
    if (
      !existingRealPointer ||
      existingRealPointer.kind !== 'REAL' ||
      !opaque(existingRealPointer.sourceId) ||
      !Number.isSafeInteger(existingRealPointer.sourceVersion) ||
      (existingRealPointer.sourceVersion as number) <= 0 ||
      !opaque(existingRealPointer.snapshotId)
    ) {
      return false;
    }
    // Strict same-source AND same-generation proof: reject different sourceId or sourceVersion immediately
    if (
      existingRealPointer.sourceId !== binding.sourceId ||
      existingRealPointer.sourceVersion !== binding.sourceVersion
    ) {
      return false;
    }
    const legacyProtocol = (existingRealPointer as SourcePointer & { protocol?: unknown }).protocol;
    if (legacyProtocol !== undefined && legacyProtocol !== binding.protocol) {
      return false;
    }
    const claim: LegacyMigrationClaim = {
      schema: 1,
      phase: 'ARMED_PRE_PREPARE',
      legacySourceId: existingRealPointer.sourceId,
      legacySourceVersion: existingRealPointer.sourceVersion as number,
      legacySnapshotId: existingRealPointer.snapshotId,
      targetSourceId: binding.sourceId,
      targetSourceVersion: binding.sourceVersion,
      targetProtocol: binding.protocol,
      updatedAt: Date.now(),
    };
    this.writeClaim(storage, claim);
    return true;
  }

  /**
   * Phase 2 (crash-safe): Binds the `plan.epoch` returned by `sourceReplacement.prepare()` to an
   * `ARMED_PRE_PREPARE` claim. Safe to resume after a crash between `prepare()` and this call.
   * Aborts fail-closed if the binding changed before epoch binding.
   */
  bindPreparedEpoch(targetEpoch: string, binding: SourceBinding): boolean {
    const storage = this.getStorage();
    if (!storage || !epochValid(targetEpoch)) return false;
    const claim = this.readClaim(storage);
    if (!claim || claim.phase !== 'ARMED_PRE_PREPARE') return false;
    if (
      claim.targetSourceId !== binding.sourceId ||
      claim.legacySourceId !== binding.sourceId ||
      claim.targetSourceVersion !== binding.sourceVersion ||
      claim.legacySourceVersion !== binding.sourceVersion ||
      claim.targetProtocol !== binding.protocol
    ) {
      this.writeClaim(storage, {
        ...claim,
        phase: 'ABORTED_SOURCE_MISMATCH',
        updatedAt: Date.now(),
      });
      return false;
    }
    this.writeClaim(storage, {
      ...claim,
      phase: 'PREPARED',
      targetEpoch,
      updatedAt: Date.now(),
    });
    return true;
  }

  /**
   * Convenience helper combining `armBeforePrepare` + `bindPreparedEpoch`.
   */
  captureIfEligibleUpgrade(
    hadPriorEpoch: boolean,
    existingRealPointer: SourcePointer | null | undefined,
    binding: SourceBinding,
    targetEpoch: string,
  ): boolean {
    if (!epochValid(targetEpoch)) return false;
    if (!this.armBeforePrepare(hadPriorEpoch, existingRealPointer, binding)) return false;
    return this.bindPreparedEpoch(targetEpoch, binding);
  }

  /** Helper used before `sourceReplacement.prepare()` to inspect whether an epoch already exists. */
  hasExistingSourceEpoch(): boolean {
    const storage = this.getStorage();
    if (!storage) return false;
    return storage.getItem(SOURCE_REPLACEMENT_KEY) !== null;
  }

  /**
   * Executes or resumes the selective, verified, non-destructive migration once the target
   * catalog and active epoch are confirmed.
   */
  executeIfPending(params: {
    binding: SourceBinding;
    promotedPointer: SourcePointer | null | undefined;
    activeEpoch: string;
    readModel: CatalogReadModel;
    liveCatalog?: LiveCatalog | null;
    simulateFailAfterPhase?: 'PREPARED' | 'WRITTEN' | 'VERIFIED';
  }): LegacyMigrationResult {
    const empty: LegacyMigrationResult = {
      status: 'NO_PENDING_CLAIM',
      migratedWatchHistory: 0,
      migratedWatchPositions: 0,
      migratedFavorites: 0,
      migratedLiveFavorites: 0,
      migratedLastLive: false,
      rejectedRecords: 0,
    };
    const storage = this.getStorage();
    if (!storage) return empty;
    const claim = this.readClaim(storage);
    if (!claim) return empty;
    if (claim.phase === 'COMPLETED') {
      return { ...empty, status: 'ALREADY_COMPLETED' };
    }
    if (claim.phase === 'ABORTED_SOURCE_MISMATCH') {
      return { ...empty, status: 'SKIPPED_AMBIGUOUS_OR_MISMATCH' };
    }

    const { binding, promotedPointer, activeEpoch, readModel, liveCatalog } = params;
    // Strict identity & ownership proof before touching destination
    if (
      !epochValid(activeEpoch) ||
      claim.targetEpoch !== activeEpoch ||
      claim.targetSourceId !== binding.sourceId ||
      claim.legacySourceId !== binding.sourceId ||
      claim.legacySourceVersion !== binding.sourceVersion ||
      claim.targetSourceVersion !== binding.sourceVersion ||
      claim.targetProtocol !== binding.protocol ||
      !promotedPointer ||
      promotedPointer.kind !== 'REAL' ||
      promotedPointer.sourceId !== binding.sourceId ||
      promotedPointer.sourceVersion !== binding.sourceVersion ||
      !opaque(promotedPointer.snapshotId) ||
      readModel.catalog.metadata?.snapshotId !== promotedPointer.snapshotId
    ) {
      this.writeClaim(storage, {
        ...claim,
        phase: 'ABORTED_SOURCE_MISMATCH',
        updatedAt: Date.now(),
      });
      return { ...empty, status: 'ABORTED_SOURCE_CHANGED' };
    }

    // Detect potentially mixed multi-source legacy storage (foreign live-favorite scopes) -> fail-closed
    const rawMixedCheck = storage.getItem(LEGACY_LIVE_FAVORITES_KEY);
    if (rawMixedCheck && rawMixedCheck.length <= 40000) {
      try {
        const parsedMixed = JSON.parse(rawMixedCheck);
        if (parsedMixed?.version === 1 && parsedMixed?.sources && typeof parsedMixed.sources === 'object' && !Array.isArray(parsedMixed.sources)) {
          const expectedScope = liveFavoriteScope(binding.sourceId);
          const foreignScopes = Object.keys(parsedMixed.sources).filter((k) => k !== expectedScope);
          if (foreignScopes.length > 0) {
            this.writeClaim(storage, {
              ...claim,
              phase: 'ABORTED_SOURCE_MISMATCH',
              updatedAt: Date.now(),
            });
            return { ...empty, status: 'SKIPPED_AMBIGUOUS_OR_MISMATCH' };
          }
        }
      } catch {
        // Malformed live-favorites JSON is handled safely below without blocking valid keys
      }
    }

    let rejectedRecords = 0;
    const writes = new Map<string, string>();

    // 1. Watch History (xandeflix:recent-watched:v1)
    let migratedWatchHistory = 0;
    const legacyHistory = parseWatchList(storage.getItem(LEGACY_WATCH_HISTORY_KEY), 65536, 60);
    const destHistoryKey = scopedKey(LEGACY_WATCH_HISTORY_KEY, activeEpoch);
    const destHistory = parseWatchList(storage.getItem(destHistoryKey), 65536, 60);
    const mergedHistoryMap = new Map<string, RecentWatch>();
    for (const row of destHistory) mergedHistoryMap.set(`${row.kind}:${row.itemId}`, row);
    for (const row of legacyHistory) {
      if (!validateWatchRecordAgainstCatalog(row, readModel)) {
        rejectedRecords++;
        continue;
      }
      const key = `${row.kind}:${row.itemId}`;
      const existing = mergedHistoryMap.get(key);
      if (!existing || row.updatedAt > existing.updatedAt) {
        mergedHistoryMap.set(key, row);
        migratedWatchHistory++;
      }
    }
    if (migratedWatchHistory > 0) {
      const merged = [...mergedHistoryMap.values()].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 60);
      let serialized = JSON.stringify({ version: 1, records: merged });
      while (bytes(serialized) > 65536 && merged.length > 0) {
        merged.pop();
        serialized = JSON.stringify({ version: 1, records: merged });
      }
      writes.set(destHistoryKey, serialized);
    }

    // 2. Watch Positions & Episode Completion Markers (xandeflix:watch-positions:v1)
    let migratedWatchPositions = 0;
    const legacyPositions = parseWatchList(storage.getItem(LEGACY_WATCH_POSITIONS_KEY), 262144, 1000);
    const destPositionsKey = scopedKey(LEGACY_WATCH_POSITIONS_KEY, activeEpoch);
    const destPositions = parseWatchList(storage.getItem(destPositionsKey), 262144, 1000);
    const posKey = (r: RecentWatch) => `${r.kind}:${r.itemId}:${r.episodeId || ''}:${r.fingerprint || ''}`;
    const mergedPosMap = new Map<string, RecentWatch>();
    for (const row of destPositions) mergedPosMap.set(posKey(row), row);
    for (const row of legacyPositions) {
      if (!validateWatchRecordAgainstCatalog(row, readModel)) {
        rejectedRecords++;
        continue;
      }
      const k = posKey(row);
      const existing = mergedPosMap.get(k);
      if (!existing || row.updatedAt > existing.updatedAt) {
        mergedPosMap.set(k, row);
        migratedWatchPositions++;
      }
    }
    if (migratedWatchPositions > 0) {
      const merged = [...mergedPosMap.values()].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 1000);
      let serialized = JSON.stringify({ version: 1, records: merged });
      while (bytes(serialized) > 262144 && merged.length > 0) {
        merged.pop();
        serialized = JSON.stringify({ version: 1, records: merged });
      }
      writes.set(destPositionsKey, serialized);
    }

    // NOTE: LEGACY_WATCH_SESSIONS_KEY (`xandeflix:watch-sessions:v1`) is EXPLICITLY NEVER MIGRATED.

    // 3. Movie & Series Favorites / Ratings (xandeflix:series-personal:v1)
    let migratedFavorites = 0;
    const legacyPersonal = parseSeriesPersonalEntries(storage.getItem(LEGACY_SERIES_PERSONAL_KEY));
    if (legacyPersonal.size > 0) {
      const validByFingerprint = new Map<string, { kind: 'movie' | 'series'; itemId: string }>();
      for (const m of readModel.moviesById.values()) {
        if (!isAdultCatalogItem(m, readModel)) {
          validByFingerprint.set(watchFingerprint('movie', m), { kind: 'movie', itemId: m.id });
        }
      }
      for (const s of readModel.seriesById.values()) {
        if (!isAdultCatalogItem(s, readModel)) {
          validByFingerprint.set(watchFingerprint('series', s), { kind: 'series', itemId: s.id });
        }
      }
      const destPersonalKey = scopedKey(LEGACY_SERIES_PERSONAL_KEY, activeEpoch);
      const destPersonal = parseSeriesPersonalEntries(storage.getItem(destPersonalKey));
      for (const [fp, entry] of legacyPersonal) {
        const match = validByFingerprint.get(fp);
        if (!match) {
          rejectedRecords++;
          continue;
        }
        // If legacy entry declares a target, require both kind and itemId to match target catalog
        if (entry.target && (entry.target.kind !== match.kind || entry.target.itemId !== match.itemId)) {
          rejectedRecords++;
          continue;
        }
        const existing = destPersonal.get(fp);
        if (!existing || entry.updatedAt > existing.updatedAt) {
          destPersonal.set(fp, { ...entry, target: match });
          migratedFavorites++;
        }
      }
      if (migratedFavorites > 0) {
        while (destPersonal.size > 256) destPersonal.delete(destPersonal.keys().next().value!);
        let serialized = JSON.stringify({ version: 1, entries: [...destPersonal] });
        while (bytes(serialized) > 65536 && destPersonal.size > 0) {
          destPersonal.delete(destPersonal.keys().next().value!);
          serialized = JSON.stringify({ version: 1, entries: [...destPersonal] });
        }
        writes.set(destPersonalKey, serialized);
      }
    }

    // 4. Live Favorites (xandeflix.live-favorites.v1) — strictly scoped to authorized sourceId digest
    //    and validated against non-adult channels present in the target liveCatalog
    let migratedLiveFavorites = 0;
    const rawLegacyLiveFav = storage.getItem(LEGACY_LIVE_FAVORITES_KEY);
    if (rawLegacyLiveFav && rawLegacyLiveFav.length <= 40000 && liveCatalog) {
      try {
        const parsed = JSON.parse(rawLegacyLiveFav);
        const expectedScope = liveFavoriteScope(binding.sourceId);
        const legacySourceFavs = parsed?.version === 1 && parsed?.sources && Array.isArray(parsed.sources[expectedScope])
          ? parsed.sources[expectedScope].filter((v: unknown): v is string => typeof v === 'string' && digest16.test(v))
          : [];
        const validLiveFingerprints = new Set<string>();
        for (const ch of liveCatalog.channels || []) {
          if (isAdultLiveChannel(ch, liveCatalog)) continue;
          validLiveFingerprints.add(liveChannelFingerprint(ch, liveCatalog));
        }
        if (legacySourceFavs.length > 0) {
          const destLiveFavKey = scopedKey(LEGACY_LIVE_FAVORITES_KEY, activeEpoch);
          let destSources: Record<string, string[]> = {};
          const rawDest = storage.getItem(destLiveFavKey);
          if (rawDest && rawDest.length <= 40000) {
            const parsedDest = JSON.parse(rawDest);
            if (parsedDest?.version === 1 && parsedDest?.sources && typeof parsedDest.sources === 'object') {
              destSources = { ...parsedDest.sources };
            }
          }
          const mergedSet = new Set<string>(Array.isArray(destSources[expectedScope]) ? destSources[expectedScope] : []);
          const beforeSize = mergedSet.size;
          for (const chFp of legacySourceFavs) {
            if (!validLiveFingerprints.has(chFp)) {
              rejectedRecords++;
              continue;
            }
            if (mergedSet.size >= 200) break;
            mergedSet.add(chFp);
          }
          migratedLiveFavorites = mergedSet.size - beforeSize;
          if (migratedLiveFavorites > 0) {
            destSources[expectedScope] = [...mergedSet];
            const serialized = JSON.stringify({ version: 1, sources: destSources });
            if (serialized.length <= 40000) writes.set(destLiveFavKey, serialized);
          }
        }
      } catch {
        rejectedRecords++;
      }
    }

    // 5. Last Safe Live Channel (xandeflix:last-safe-live:v1) — only when liveCatalog confirms exact channel & non-adult
    let migratedLastLive = false;
    const rawLegacyLastLive = storage.getItem(LEGACY_LAST_LIVE_KEY);
    if (rawLegacyLastLive && bytes(rawLegacyLastLive) <= 2048 && liveCatalog) {
      try {
        const data = JSON.parse(rawLegacyLastLive);
        const p = data?.value;
        if (
          data?.version === 1 &&
          itemOpaqueId(p?.channelId) &&
          itemOpaqueId(p?.groupId) &&
          typeof p?.fingerprint === 'string' &&
          digest16.test(p.fingerprint) &&
          Number.isFinite(p?.updatedAt) &&
          p.updatedAt > 0
        ) {
          const matchingChannel = (liveCatalog.channels || []).find(
            (ch) =>
              ch.id === p.channelId &&
              ch.groupId === p.groupId &&
              !isAdultLiveChannel(ch, liveCatalog) &&
              liveChannelFingerprint(ch, liveCatalog) === p.fingerprint,
          );
          if (matchingChannel) {
            const destLastLiveKey = scopedKey(LEGACY_LAST_LIVE_KEY, activeEpoch);
            const rawDest = storage.getItem(destLastLiveKey);
            let destUpdatedAt = 0;
            if (rawDest) {
              try { destUpdatedAt = Number(JSON.parse(rawDest)?.value?.updatedAt || 0); } catch { /* ignore */ }
            }
            if (p.updatedAt > destUpdatedAt) {
              const serialized = JSON.stringify({
                version: 1,
                value: {
                  channelId: p.channelId,
                  groupId: p.groupId,
                  fingerprint: p.fingerprint,
                  updatedAt: p.updatedAt,
                },
              });
              if (bytes(serialized) <= 2048) {
                writes.set(destLastLiveKey, serialized);
                migratedLastLive = true;
              }
            }
          } else {
            rejectedRecords++;
          }
        }
      } catch {
        rejectedRecords++;
      }
    }

    // Recoverable Write -> Verify -> Complete state machine
    if (params.simulateFailAfterPhase === 'PREPARED') {
      throw new Error('LEGACY_MIGRATION_INTERRUPTED_AFTER_PREPARED');
    }
    const writtenKeys: string[] = [];
    for (const [k, v] of writes) {
      storage.setItem(k, v);
      writtenKeys.push(k);
    }
    this.writeClaim(storage, {
      ...claim,
      phase: 'WRITTEN',
      writtenKeys,
      updatedAt: Date.now(),
    });
    if (params.simulateFailAfterPhase === 'WRITTEN') {
      throw new Error('LEGACY_MIGRATION_INTERRUPTED_AFTER_WRITTEN');
    }

    // Verify persistence of every written key before marking VERIFIED / COMPLETED
    for (const [k, expectedValue] of writes) {
      if (storage.getItem(k) !== expectedValue) {
        return {
          status: 'FAILED_VERIFICATION',
          migratedWatchHistory: 0,
          migratedWatchPositions: 0,
          migratedFavorites: 0,
          migratedLiveFavorites: 0,
          migratedLastLive: false,
          rejectedRecords,
        };
      }
    }
    this.writeClaim(storage, {
      ...claim,
      phase: 'VERIFIED',
      writtenKeys,
      updatedAt: Date.now(),
    });
    if (params.simulateFailAfterPhase === 'VERIFIED') {
      throw new Error('LEGACY_MIGRATION_INTERRUPTED_AFTER_VERIFIED');
    }

    this.writeClaim(storage, {
      ...claim,
      phase: 'COMPLETED',
      writtenKeys,
      updatedAt: Date.now(),
    });

    this.onMigrated?.();

    return {
      status: 'COMPLETED',
      migratedWatchHistory,
      migratedWatchPositions,
      migratedFavorites,
      migratedLiveFavorites,
      migratedLastLive,
      rejectedRecords,
    };
  }
}
