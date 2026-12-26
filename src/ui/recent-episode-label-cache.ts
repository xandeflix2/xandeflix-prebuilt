import type { CatalogReadModel } from '../catalog/catalog-read-model.ts';

export interface EpisodeLabelEntry {
  season: number;
  episode: number;
  updatedAt?: number;
}

export interface EpisodeLabelCacheScopeInput {
  snapshotId?: string;
  sourceId?: string;
  generatedAt?: string;
  parentalStatus?: string;
  lockRevision?: number;
  contentRevision?: number;
  adultSession?: boolean;
  admin?: boolean;
}

interface PersistedEpisodeLabelCache {
  scope: string;
  entries: Record<string, { season: number; episode: number; updatedAt: number }>;
}

export const EPISODE_LABEL_CACHE_KEY = 'xandeflix:recent-ep-labels:v1';
export const EPISODE_LABEL_CACHE_MAX_ENTRIES = 100;

export function buildEpisodeLabelCacheScope(
  readModel: Pick<CatalogReadModel, 'catalog'> | undefined,
  parental?: Pick<EpisodeLabelCacheScopeInput, 'parentalStatus' | 'lockRevision' | 'contentRevision' | 'adultSession' | 'admin'>,
): string {
  const meta = readModel?.catalog?.metadata as
    | { snapshotId?: string; sourceId?: string; generatedAt?: string }
    | undefined;
  const snapshotId = meta?.snapshotId || 'unknown-snapshot';
  const sourceId = meta?.sourceId || '';
  const generatedAt = meta?.generatedAt || '';
  const pStatus = parental?.parentalStatus || 'unknown';
  const lockRev = parental?.lockRevision ?? 0;
  const contentRev = parental?.contentRevision ?? 0;
  const adult = parental?.adultSession ? '1' : '0';
  const admin = parental?.admin ? '1' : '0';
  return `v2:${snapshotId}:${sourceId}:${generatedAt}:p=${pStatus}:${lockRev}:${contentRev}:${adult}:${admin}`;
}

export function clearEpisodeLabelCache(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(EPISODE_LABEL_CACHE_KEY);
    }
  } catch {
    // Best-effort storage cleanup
  }
}

export function loadScopedEpisodeLabels(scope: string): Record<string, EpisodeLabelEntry> {
  if (!scope) return {};
  try {
    if (typeof sessionStorage === 'undefined') return {};
    const raw = sessionStorage.getItem(EPISODE_LABEL_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedEpisodeLabelCache>;
    if (!parsed || typeof parsed !== 'object' || parsed.scope !== scope || !parsed.entries || typeof parsed.entries !== 'object') {
      sessionStorage.removeItem(EPISODE_LABEL_CACHE_KEY);
      return {};
    }
    const clean: Record<string, EpisodeLabelEntry> = {};
    for (const [k, v] of Object.entries(parsed.entries)) {
      if (v && typeof v.season === 'number' && v.season > 0 && typeof v.episode === 'number' && v.episode > 0) {
        clean[k] = { season: v.season, episode: v.episode, updatedAt: typeof v.updatedAt === 'number' ? v.updatedAt : 0 };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveScopedEpisodeLabels(
  scope: string,
  map: Record<string, EpisodeLabelEntry>,
): Record<string, EpisodeLabelEntry> {
  const now = Date.now();
  const normalized: Array<[string, { season: number; episode: number; updatedAt: number }]> = [];
  for (const [k, v] of Object.entries(map)) {
    if (v && typeof v.season === 'number' && v.season > 0 && typeof v.episode === 'number' && v.episode > 0) {
      normalized.push([k, { season: v.season, episode: v.episode, updatedAt: typeof v.updatedAt === 'number' && v.updatedAt > 0 ? v.updatedAt : now }]);
    }
  }
  if (normalized.length > EPISODE_LABEL_CACHE_MAX_ENTRIES) {
    normalized.sort((a, b) => b[1].updatedAt - a[1].updatedAt);
    normalized.length = EPISODE_LABEL_CACHE_MAX_ENTRIES;
  }
  const bounded: Record<string, { season: number; episode: number; updatedAt: number }> = {};
  for (const [k, v] of normalized) bounded[k] = v;
  try {
    if (typeof sessionStorage !== 'undefined' && scope) {
      const payload: PersistedEpisodeLabelCache = { scope, entries: bounded };
      sessionStorage.setItem(EPISODE_LABEL_CACHE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Best-effort storage write
  }
  return bounded;
}
