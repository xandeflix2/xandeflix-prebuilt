/// <reference types="vite/client" />
/**
 * Xandeflix Prebuilt — TMDB Public Curation & Local Catalog Ranking Service
 *
 * Uses ONLY public TMDB list endpoints (popular, top_rated, trending/week, now_playing, discover by genre).
 * Zero source/catalog data ever leaves the device: matching and ranking happen 100% locally.
 * Bounded 24h localStorage + in-memory cache; safe fallback to recency + franchise diversity when offline.
 */

import type { Movie, Series } from '../contracts/catalog.ts';
import type { CatalogReadModel } from './catalog-read-model.ts';
import type { CatalogItemViewModel } from './catalog-view-model.ts';
import type { LocalCatalogStorage } from '../bootstrap/storage/storage.interface.ts';
import { resolveSegmentRelativePath } from '../bootstrap/storage/segment-path-resolver.ts';

function isReleaseCategoryName(name: string): boolean {
  const normalized = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return /\blancamentos?\b/.test(normalized);
}

export type CurationKind = 'movies' | 'series';

export interface TmdbCuratedEntry {
  id: number;
  title: string;
  originalTitle?: string;
  year?: number;
  rank: number;
}

export interface CuratableItem {
  id: string;
  title: string;
  year?: number;
  yearFormatted?: string;
  externalIds?: { tmdbId?: string | number };
}

export const TMDB_CURATION_EVENT = 'xandeflix:tmdb-curation-ready';

const STORAGE_PREFIX = 'xandeflix.tmdb-curation.v1:';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6500;
const MAX_MEMORY_LISTS = 32;
const MAX_CATEGORY_CURATIONS = 48;

const MOVIE_GENRE_RULES: Array<[RegExp, number]> = [
  [/\b(?:acao|action)\b/, 28],
  [/\b(?:aventura|adventure)\b/, 12],
  [/\b(?:animacao|animation|infantil|desenho|anime|kids)\b/, 16],
  [/\b(?:comedia|comedy)\b/, 35],
  [/\b(?:crime|policial)\b/, 80],
  [/\b(?:documentario|documentary)\b/, 99],
  [/\b(?:drama)\b/, 18],
  [/\b(?:familia|family)\b/, 10751],
  [/\b(?:fantasia|fantasy)\b/, 14],
  [/\b(?:historia|history)\b/, 36],
  [/\b(?:terror|horror)\b/, 27],
  [/\b(?:musica|musical|music)\b/, 10402],
  [/\b(?:misterio|mystery)\b/, 9648],
  [/\b(?:romance|romantico)\b/, 10749],
  [/\b(?:ficcao|sci[\s-]?fi|science\s+fiction)\b/, 878],
  [/\b(?:suspense|thriller)\b/, 53],
  [/\b(?:guerra|war)\b/, 10752],
  [/\b(?:faroeste|western)\b/, 37],
];

const TV_GENRE_RULES: Array<[RegExp, number]> = [
  [/\b(?:acao|action|aventura|adventure)\b/, 10759],
  [/\b(?:animacao|animation|anime)\b/, 16],
  [/\b(?:infantil|kids|desenho)\b/, 10762],
  [/\b(?:comedia|comedy)\b/, 35],
  [/\b(?:crime|policial)\b/, 80],
  [/\b(?:documentario|documentary)\b/, 99],
  [/\b(?:drama|novela)\b/, 18],
  [/\b(?:familia|family)\b/, 10751],
  [/\b(?:misterio|mystery|suspense|thriller)\b/, 9648],
  [/\b(?:ficcao|sci[\s-]?fi|fantasia|fantasy)\b/, 10765],
  [/\b(?:guerra|war)\b/, 10768],
  [/\b(?:faroeste|western)\b/, 37],
  [/\b(?:reality)\b/, 10764],
];

export function normalizeCuratedTitle(raw: string): string {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g, ' ')
    .replace(/\s*[\(\[]\s*(?:l|leg|legendado|dub|dublado|4k|uhd|fhd|hd|cam|hdcam|dual|h265|lancamentos?(?:\s+(?:19|20)\d{2})?|estreias?(?:\s+(?:19|20)\d{2})?|novidades?|nacional|nac)\s*[\)\]]/g, ' ')
    .replace(/\s+(?:4k|uhd|fhd|hd|leg|legendado|dub|dublado|dual)$/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractItemYear(item: CuratableItem): number | undefined {
  if (typeof item.year === 'number' && Number.isFinite(item.year) && item.year >= 1900 && item.year <= 2100) {
    return item.year;
  }
  if (typeof item.yearFormatted === 'string') {
    const m = item.yearFormatted.match(/\b((?:19|20)\d{2})\b/);
    if (m) return Number(m[1]);
  }
  const m = String(item.title || '').match(/[\(\[\s]((?:19|20)\d{2})[\)\]\s]*$/);
  if (m) return Number(m[1]);
  return undefined;
}

export function franchiseKey(title: string): string {
  const norm = normalizeCuratedTitle(title);
  if (!norm) return '';
  const tokens = norm.split(' ').filter(Boolean);
  if (!tokens.length) return '';
  // Numeric franchise prefixes like "007", "365"
  if (/^\d{2,4}$/.test(tokens[0])) return tokens[0];
  // Skip Portuguese/English leading articles for franchise grouping
  const skip = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'the', 'de', 'da', 'do']);
  const significant = tokens.filter(t => !skip.has(t));
  if (significant.length >= 2) return `${significant[0]} ${significant[1]}`;
  return significant[0] || tokens[0];
}

export function resolveTmdbGenreId(categoryName: string, kind: CurationKind): number | null {
  const norm = String(categoryName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const rules = kind === 'movies' ? MOVIE_GENRE_RULES : TV_GENRE_RULES;
  for (const [pattern, genreId] of rules) {
    if (pattern.test(norm)) return genreId;
  }
  return null;
}

interface RankLookup {
  byTmdbId: Map<number, number>;
  byTitle: Map<string, Array<{ rank: number; year?: number }>>;
}

function buildRankLookup(entries: readonly TmdbCuratedEntry[]): RankLookup {
  const byTmdbId = new Map<number, number>();
  const byTitle = new Map<string, Array<{ rank: number; year?: number }>>();
  for (const entry of entries) {
    if (!byTmdbId.has(entry.id)) byTmdbId.set(entry.id, entry.rank);
    for (const rawTitle of [entry.title, entry.originalTitle]) {
      if (!rawTitle) continue;
      const key = normalizeCuratedTitle(rawTitle);
      if (!key || key.length < 2) continue;
      const list = byTitle.get(key) || [];
      list.push({ rank: entry.rank, year: entry.year });
      byTitle.set(key, list);
    }
  }
  return { byTmdbId, byTitle };
}

export function matchTmdbRank(item: CuratableItem, lookup: RankLookup): number | undefined {
  const rawTmdb = item.externalIds?.tmdbId;
  const numericTmdb = typeof rawTmdb === 'number' ? rawTmdb : typeof rawTmdb === 'string' && /^\d+$/.test(rawTmdb.trim()) ? Number(rawTmdb.trim()) : undefined;
  if (numericTmdb && lookup.byTmdbId.has(numericTmdb)) {
    return lookup.byTmdbId.get(numericTmdb);
  }
  const key = normalizeCuratedTitle(item.title);
  if (!key) return undefined;
  const candidates = lookup.byTitle.get(key);
  if (!candidates || !candidates.length) return undefined;
  const itemYear = extractItemYear(item);
  if (itemYear) {
    const exact = candidates.find(c => !c.year || Math.abs(c.year - itemYear) <= 1);
    if (exact) return exact.rank;
    return undefined;
  }
  return candidates[0].rank;
}

export interface CurateOptions {
  maxFranchiseInTop?: number;
  topWindow?: number;
  preserveOrderWhenUnranked?: boolean;
}

export function curateItemsWithTmdb<T extends CuratableItem>(
  items: readonly T[],
  tmdbEntries: readonly TmdbCuratedEntry[],
  options: CurateOptions = {}
): T[] {
  if (items.length <= 1) return [...items];
  const { maxFranchiseInTop = 2, topWindow = 20, preserveOrderWhenUnranked = false } = options;
  const lookup = tmdbEntries.length ? buildRankLookup(tmdbEntries) : null;

  const decorated = items.map((item, idx) => ({
    item,
    idx,
    rank: lookup ? matchTmdbRank(item, lookup) : undefined,
    year: extractItemYear(item) ?? 0,
  }));

  const hasAnyRank = decorated.some(d => d.rank !== undefined);
  const hasAnyYear = decorated.some(d => d.year > 0);
  if (preserveOrderWhenUnranked && !hasAnyRank && !hasAnyYear) {
    return [...items];
  }

  decorated.sort((a, b) => {
    const aRanked = a.rank !== undefined;
    const bRanked = b.rank !== undefined;
    if (aRanked && bRanked) return a.rank! - b.rank!;
    if (aRanked !== bRanked) return aRanked ? -1 : 1;
    if (b.year !== a.year) return b.year - a.year;
    return a.idx - b.idx;
  });

  if (maxFranchiseInTop <= 0) {
    return decorated.map(d => d.item);
  }

  const head: T[] = [];
  const deferred: T[] = [];
  const franchiseCounts = new Map<string, number>();

  for (const entry of decorated) {
    if (head.length < topWindow) {
      const fKey = franchiseKey(entry.item.title);
      const count = fKey ? (franchiseCounts.get(fKey) || 0) : 0;
      if (fKey && count >= maxFranchiseInTop) {
        deferred.push(entry.item);
        continue;
      }
      if (fKey) franchiseCounts.set(fKey, count + 1);
      head.push(entry.item);
    } else {
      deferred.push(entry.item);
    }
  }

  return [...head, ...deferred];
}

function getTmdbCredential(): string {
  try {
    return String(import.meta.env?.VITE_TMDB_API_KEY || import.meta.env?.VITE_TMDB_READ_ACCESS_TOKEN || '').trim();
  } catch {
    return '';
  }
}

export function hasTmdbCurationCredential(): boolean {
  return getTmdbCredential().length > 0;
}

const memoryListCache = new Map<string, { until: number; entries: TmdbCuratedEntry[] }>();
const pendingListJobs = new Map<string, Promise<TmdbCuratedEntry[]>>();
let pausedUntil = 0;

function readPersistedList(cacheKey: string, now: number): TmdbCuratedEntry[] | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_PREFIX + cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { until?: number; entries?: TmdbCuratedEntry[] };
    if (typeof parsed.until === 'number' && parsed.until > now && Array.isArray(parsed.entries) && parsed.entries.length > 0) {
      return parsed.entries;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writePersistedList(cacheKey: string, until: number, entries: TmdbCuratedEntry[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_PREFIX + cacheKey, JSON.stringify({ until, entries: entries.slice(0, 80) }));
  } catch {
    // Ignore quota errors
  }
}

async function fetchTmdbListPage(
  path: string,
  params: Record<string, string>,
  credential: string,
  fetchImpl: typeof fetch,
  signal?: AbortSignal
): Promise<Array<{ id: number; title: string; originalTitle?: string; year?: number }>> {
  const url = new URL('https://api.themoviedb.org' + path);
  url.searchParams.set('language', 'pt-BR');
  url.searchParams.set('include_adult', 'false');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: Record<string, string> = { accept: 'application/json' };
  if (/^[a-fA-F0-9]{32}$/.test(credential)) url.searchParams.set('api_key', credential);
  else headers.Authorization = 'Bearer ' + credential;

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const response = await Promise.race([
      fetchImpl(url.href, { headers, signal: controller.signal, referrerPolicy: 'no-referrer' }),
      new Promise<null>(resolve => {
        timer = setTimeout(() => { controller.abort(); resolve(null); }, REQUEST_TIMEOUT_MS);
      }),
    ]);
    if (!response || !response.ok) {
      if (response && [401, 403, 429].includes(response.status)) {
        pausedUntil = Date.now() + (response.status === 429 ? 30000 : 900000);
      }
      return [];
    }
    const json = await response.json() as { results?: unknown[] };
    const rows = Array.isArray(json?.results) ? json.results : [];
    const out: Array<{ id: number; title: string; originalTitle?: string; year?: number }> = [];
    for (const raw of rows) {
      if (!raw || typeof raw !== 'object') continue;
      const r = raw as Record<string, unknown>;
      if (r.adult === true) continue;
      const id = typeof r.id === 'number' && Number.isSafeInteger(r.id) && r.id > 0 ? r.id : 0;
      const title = typeof (r.title || r.name) === 'string' ? String(r.title || r.name).trim() : '';
      if (!id || !title) continue;
      const originalTitle = typeof (r.original_title || r.original_name) === 'string'
        ? String(r.original_title || r.original_name).trim()
        : undefined;
      const dateStr = typeof (r.release_date || r.first_air_date) === 'string'
        ? String(r.release_date || r.first_air_date)
        : '';
      const year = /^\d{4}/.test(dateStr) ? Number(dateStr.slice(0, 4)) : undefined;
      out.push({ id, title, originalTitle, year });
    }
    return out;
  } catch {
    return [];
  } finally {
    if (timer) clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

export type CurationBucket =
  | 'featured-movies'
  | 'releases-movies'
  | 'featured-series'
  | 'top10-brazil-movies'
  | 'top10-brazil-series'
  | `genre-movies:${number}`
  | `genre-series:${number}`;

export async function getTmdbCuratedList(
  bucket: CurationBucket,
  signal?: AbortSignal,
  options?: { credential?: string; fetchImpl?: typeof fetch }
): Promise<TmdbCuratedEntry[]> {
  const now = Date.now();
  const mem = memoryListCache.get(bucket);
  if (mem && mem.until > now) return mem.entries;

  const persisted = readPersistedList(bucket, now);
  if (persisted) {
    memoryListCache.set(bucket, { until: now + CACHE_TTL_MS, entries: persisted });
    return persisted;
  }

  const credential = (options?.credential ?? getTmdbCredential()).trim();
  if (!credential || now < pausedUntil) return [];

  const existing = pendingListJobs.get(bucket);
  if (existing) return existing;

  const fetchImpl = options?.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) return [];

  const job = (async (): Promise<TmdbCuratedEntry[]> => {
    const recentFloor = `${Math.max(2020, new Date().getFullYear() - 4)}-01-01`;
    let pages: Array<{ path: string; params: Record<string, string> }> = [];
    if (bucket === 'featured-movies') {
      pages = [
        { path: '/3/movie/popular', params: { page: '1' } },
        { path: '/3/movie/top_rated', params: { page: '1' } },
        { path: '/3/movie/popular', params: { page: '2' } },
      ];
    } else if (bucket === 'releases-movies') {
      pages = [
        { path: '/3/trending/movie/week', params: { page: '1' } },
        { path: '/3/movie/now_playing', params: { page: '1' } },
        { path: '/3/trending/movie/week', params: { page: '2' } },
      ];
    } else if (bucket === 'featured-series') {
      pages = [
        { path: '/3/trending/tv/week', params: { page: '1' } },
        { path: '/3/tv/popular', params: { page: '1' } },
        { path: '/3/tv/top_rated', params: { page: '1' } },
      ];
    } else if (bucket === 'top10-brazil-movies') {
      pages = [
        { path: '/3/trending/movie/week', params: { page: '1', region: 'BR' } },
        { path: '/3/movie/popular', params: { page: '1', region: 'BR' } },
        { path: '/3/trending/movie/week', params: { page: '2', region: 'BR' } },
      ];
    } else if (bucket === 'top10-brazil-series') {
      pages = [
        { path: '/3/trending/tv/week', params: { page: '1', region: 'BR' } },
        { path: '/3/tv/popular', params: { page: '1', region: 'BR' } },
        { path: '/3/trending/tv/week', params: { page: '2', region: 'BR' } },
      ];
    } else if (bucket.startsWith('genre-movies:')) {
      const gid = bucket.slice('genre-movies:'.length);
      pages = [
        { path: '/3/discover/movie', params: { with_genres: gid, sort_by: 'popularity.desc', 'primary_release_date.gte': recentFloor, page: '1' } },
        { path: '/3/discover/movie', params: { with_genres: gid, sort_by: 'popularity.desc', 'primary_release_date.gte': recentFloor, page: '2' } },
      ];
    } else if (bucket.startsWith('genre-series:')) {
      const gid = bucket.slice('genre-series:'.length);
      pages = [
        { path: '/3/discover/tv', params: { with_genres: gid, sort_by: 'popularity.desc', 'first_air_date.gte': recentFloor, page: '1' } },
        { path: '/3/discover/tv', params: { with_genres: gid, sort_by: 'popularity.desc', 'first_air_date.gte': recentFloor, page: '2' } },
      ];
    }

    const seen = new Set<number>();
    const entries: TmdbCuratedEntry[] = [];
    for (const p of pages) {
      if (signal?.aborted) break;
      const rows = await fetchTmdbListPage(p.path, p.params, credential, fetchImpl, signal);
      for (const row of rows) {
        if (seen.has(row.id)) continue;
        seen.add(row.id);
        entries.push({ ...row, rank: entries.length });
      }
    }

    if (entries.length > 0) {
      const until = Date.now() + CACHE_TTL_MS;
      memoryListCache.set(bucket, { until, entries });
      while (memoryListCache.size > MAX_MEMORY_LISTS) {
        memoryListCache.delete(memoryListCache.keys().next().value!);
      }
      writePersistedList(bucket, until, entries);
    }
    return entries;
  })().finally(() => {
    pendingListJobs.delete(bucket);
  });

  pendingListJobs.set(bucket, job);
  return job;
}

// Shared runtime cache for curated featured & category results per snapshot
let sharedStorage: LocalCatalogStorage | null = null;
const curatedFeaturedCache = new Map<string, CatalogItemViewModel[]>();
const curatedFeaturedJobs = new Map<string, Promise<CatalogItemViewModel[]>>();
const curatedCategoryCache = new Map<string, CatalogItemViewModel[]>();
const curatedCategoryJobs = new Map<string, Promise<CatalogItemViewModel[]>>();

export function setCurationStorage(storage: LocalCatalogStorage | null | undefined): void {
  if (storage) sharedStorage = storage;
}

export function getCachedCuratedFeatured(snapshotId: string, kind: CurationKind): CatalogItemViewModel[] | null {
  return curatedFeaturedCache.get(`${snapshotId}:${kind}`) || null;
}

export function getCachedCuratedCategory(snapshotId: string, kind: CurationKind, categoryId: string): CatalogItemViewModel[] | null {
  return curatedCategoryCache.get(`${snapshotId}:${kind}:${categoryId}`) || null;
}

function emitCurationReady(detail: { snapshotId: string; kind: CurationKind; categoryId?: string }): void {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(TMDB_CURATION_EVENT, { detail }));
    }
  } catch {
    // Ignore in headless/non-DOM tests
  }
}

function enhancePoster(vm: CatalogItemViewModel, record: Movie | Series): CatalogItemViewModel {
  const rec = record as unknown as Record<string, unknown>;
  const resolvedPoster =
    (typeof rec.posterUri === 'string' && rec.posterUri) ||
    (typeof rec.posterUrl === 'string' && rec.posterUrl) ||
    (typeof rec.cover === 'string' && rec.cover) ||
    (typeof rec.stream_icon === 'string' && rec.stream_icon) ||
    vm.posterUri;
  return resolvedPoster && resolvedPoster !== vm.posterUri ? { ...vm, posterUri: resolvedPoster } : vm;
}

async function scanCatalogForCuration(
  kind: CurationKind,
  readModel: CatalogReadModel,
  toViewModel: (record: Movie | Series) => CatalogItemViewModel,
  storage: LocalCatalogStorage | null,
  tmdbEntries: readonly TmdbCuratedEntry[],
  limit: number,
  categoryId?: string,
  signal?: AbortSignal
): Promise<CatalogItemViewModel[]> {
  const lookup = tmdbEntries.length ? buildRankLookup(tmdbEntries) : null;
  const matched = new Map<string, { rank: number; item: CatalogItemViewModel }>();
  const recentPool: Array<{ year: number; order: number; item: CatalogItemViewModel }> = [];
  const seenIds = new Set<string>();
  let orderSeq = 0;

  const consider = (record: Movie | Series) => {
    if (!record || typeof record.id !== 'string' || seenIds.has(record.id)) return;
    if (categoryId && (!Array.isArray(record.categoryIds) || !record.categoryIds.includes(categoryId))) return;
    seenIds.add(record.id);
    const rank = lookup ? matchTmdbRank(record, lookup) : undefined;
    const year = extractItemYear(record) ?? 0;
    const seq = orderSeq++;
    if (rank !== undefined) {
      matched.set(record.id, { rank, item: enhancePoster(toViewModel(record), record) });
      return;
    }
    // Keep a bounded reservoir of the most recent items by year (and latest source order)
    const maxRecent = Math.max(limit * 2, 48);
    if (recentPool.length < maxRecent) {
      recentPool.push({ year, order: seq, item: enhancePoster(toViewModel(record), record) });
    } else if (year > 0 || categoryId) {
      let minIdx = 0;
      for (let i = 1; i < recentPool.length; i++) {
        if (
          recentPool[i].year < recentPool[minIdx].year ||
          (recentPool[i].year === recentPool[minIdx].year && recentPool[i].order < recentPool[minIdx].order)
        ) {
          minIdx = i;
        }
      }
      if (
        year > recentPool[minIdx].year ||
        (year === recentPool[minIdx].year && seq > recentPool[minIdx].order)
      ) {
        recentPool[minIdx] = { year, order: seq, item: enhancePoster(toViewModel(record), record) };
      }
    }
  };

  // First check in-memory catalog rows
  const memRows = kind === 'movies' ? readModel.catalog.movies : readModel.catalog.series;
  for (const row of memRows) consider(row);

  // Then cooperatively scan segments on disk if storage is available
  if (storage?.readActiveManifest && storage?.readActiveSegment) {
    try {
      const manifest = await storage.readActiveManifest() as null | {
        snapshotId?: string;
        segments?: Array<{ kind?: string; fileName?: string }>;
      };
      if (!signal?.aborted && manifest && manifest.snapshotId === readModel.catalog.metadata.snapshotId) {
        const segments = (manifest.segments || []).filter(s => s.kind === kind && s.fileName);
        for (const seg of segments) {
          if (signal?.aborted) break;
          const raw = await storage.readActiveSegment(resolveSegmentRelativePath(seg.fileName!));
          if (signal?.aborted || !raw) continue;
          let rows: Array<Movie | Series> = [];
          try {
            const parsed: unknown = JSON.parse(raw);
            if (Array.isArray(parsed)) rows = parsed;
          } catch {
            continue;
          }
          for (let start = 0; start < rows.length; start += 250) {
            if (signal?.aborted) break;
            const end = Math.min(start + 250, rows.length);
            for (let i = start; i < end; i++) consider(rows[i]);
            await new Promise<void>(resolve => setTimeout(resolve, 0));
          }
          // Early exit once we have enough high-ranked TMDB matches for the rail
          if (tmdbEntries.length > 0 && matched.size >= Math.min(limit, tmdbEntries.length)) break;
        }
      }
    } catch {
      // Fallback gracefully to in-memory rows
    }
  }

  const matchedSorted = [...matched.values()]
    .sort((a, b) => a.rank - b.rank)
    .map(entry => entry.item);

  const recentSorted = recentPool
    .sort((a, b) => (b.year !== a.year ? b.year - a.year : b.order - a.order))
    .map(entry => entry.item);

  const combined = [...matchedSorted, ...recentSorted];
  return curateItemsWithTmdb(combined, tmdbEntries, { maxFranchiseInTop: 2, topWindow: Math.max(limit, 20) }).slice(0, limit);
}

export async function curateFeaturedFromCatalog(
  kind: CurationKind,
  readModel: CatalogReadModel,
  toViewModel: (record: Movie | Series) => CatalogItemViewModel,
  storage?: LocalCatalogStorage | null,
  signal?: AbortSignal
): Promise<CatalogItemViewModel[]> {
  if (storage) sharedStorage = storage;
  const snapshotId = readModel.catalog.metadata.snapshotId;
  const cacheKey = `${snapshotId}:${kind}`;
  const cached = curatedFeaturedCache.get(cacheKey);
  if (cached && cached.length > 0) return cached;

  const existing = curatedFeaturedJobs.get(cacheKey);
  if (existing) return existing;

  const job = (async () => {
    const bucket: CurationBucket = kind === 'movies' ? 'featured-movies' : 'featured-series';
    const tmdbEntries = await getTmdbCuratedList(bucket, signal);
    if (signal?.aborted) return [];
    const curated = await scanCatalogForCuration(kind, readModel, toViewModel, storage ?? sharedStorage, tmdbEntries, 20, undefined, signal);
    if (!signal?.aborted && curated.length > 0) {
      curatedFeaturedCache.set(cacheKey, curated);
      emitCurationReady({ snapshotId, kind });
    }
    return curated;
  })().finally(() => {
    curatedFeaturedJobs.delete(cacheKey);
  });

  curatedFeaturedJobs.set(cacheKey, job);
  return job;
}

export async function curateCategoryFromCatalog(
  kind: CurationKind,
  categoryId: string,
  categoryName: string,
  readModel: CatalogReadModel,
  toViewModel: (record: Movie | Series) => CatalogItemViewModel,
  storage?: LocalCatalogStorage | null,
  limit = 20,
  signal?: AbortSignal
): Promise<CatalogItemViewModel[]> {
  if (storage) sharedStorage = storage;
  const snapshotId = readModel.catalog.metadata.snapshotId;
  const cacheKey = `${snapshotId}:${kind}:${categoryId}`;
  const cached = curatedCategoryCache.get(cacheKey);
  if (cached && cached.length >= Math.min(limit, cached.length) && cached.length > 0) {
    return cached.slice(0, limit);
  }

  const existing = curatedCategoryJobs.get(cacheKey);
  if (existing) return existing.then(items => items.slice(0, limit));

  const job = (async () => {
    let bucket: CurationBucket | null = null;
    if (kind === 'movies' && isReleaseCategoryName(categoryName)) {
      bucket = 'releases-movies';
    } else {
      const genreId = resolveTmdbGenreId(categoryName, kind);
      if (genreId) bucket = `${kind === 'movies' ? 'genre-movies' : 'genre-series'}:${genreId}`;
    }
    const tmdbEntries = bucket ? await getTmdbCuratedList(bucket) : [];
    const curated = await scanCatalogForCuration(kind, readModel, toViewModel, storage ?? sharedStorage, tmdbEntries, Math.min(Math.max(limit, 24), 30), categoryId);
    if (curated.length > 0) {
      curatedCategoryCache.set(cacheKey, curated);
      while (curatedCategoryCache.size > MAX_CATEGORY_CURATIONS) {
        curatedCategoryCache.delete(curatedCategoryCache.keys().next().value!);
      }
      emitCurationReady({ snapshotId, kind, categoryId });
    }
    return curated;
  })().finally(() => {
    curatedCategoryJobs.delete(cacheKey);
  });

  curatedCategoryJobs.set(cacheKey, job);
  return job.then(items => (signal?.aborted ? [] : items.slice(0, limit)));
}

/** Synchronous best-effort curation for initial first-fold items using cached/persisted TMDB lists + recency + franchise cap. */
export function curateInitialItemsSync<T extends CuratableItem>(
  kind: CurationKind,
  categoryName: string,
  items: readonly T[],
  limit = 20
): T[] {
  if (items.length <= 1) return [...items];
  let bucket: CurationBucket | null = null;
  if (!categoryName) {
    bucket = kind === 'movies' ? 'featured-movies' : 'featured-series';
  } else if (kind === 'movies' && isReleaseCategoryName(categoryName)) {
    return items.slice(0, limit);
  } else {
    const genreId = resolveTmdbGenreId(categoryName, kind);
    if (genreId) bucket = `${kind === 'movies' ? 'genre-movies' : 'genre-series'}:${genreId}`;
  }
  const now = Date.now();
  const entries = bucket
    ? (memoryListCache.get(bucket)?.entries ?? readPersistedList(bucket, now) ?? [])
    : [];
  return curateItemsWithTmdb(items, entries, { maxFranchiseInTop: 2, topWindow: Math.max(limit, 20) }).slice(0, limit);
}

const top10BrazilCache = new Map<string, CatalogItemViewModel[]>();
const top10BrazilJobs = new Map<string, Promise<CatalogItemViewModel[]>>();

export function getCachedTop10Brazil(snapshotId: string): CatalogItemViewModel[] | null {
  return top10BrazilCache.get(snapshotId) ?? null;
}

/**
 * Deterministic Top 10 Brazil curation:
 * 1. Fetches official TMDB trending/popular lists for Brazil (movies & series).
 * 2. Matches strictly against the user's real local catalog (including disk segments).
 * 3. Preserves exact TMDB rank order (zero random rotation) so all devices with the same source show the exact same Top 10.
 * 4. Fills any remaining slots deterministically with 2026 catalog titles (stable across devices).
 */
export async function curateTop10BrazilFromCatalog(
  readModel: CatalogReadModel,
  toMovieVm: (record: Movie) => CatalogItemViewModel,
  toSeriesVm: (record: Series) => CatalogItemViewModel,
  storage?: LocalCatalogStorage | null,
  signal?: AbortSignal
): Promise<CatalogItemViewModel[]> {
  if (storage) sharedStorage = storage;
  const snapshotId = readModel.catalog.metadata.snapshotId;
  const cached = top10BrazilCache.get(snapshotId);
  if (cached && cached.length > 0) return cached;

  const existing = top10BrazilJobs.get(snapshotId);
  if (existing) return existing;

  const job = (async (): Promise<CatalogItemViewModel[]> => {
    const [movieEntries, seriesEntries] = await Promise.all([
      getTmdbCuratedList('top10-brazil-movies', signal),
      getTmdbCuratedList('top10-brazil-series', signal),
    ]);
    if (signal?.aborted) return [];

    const activeStorage = storage ?? sharedStorage;
    const [matchedMovies, matchedSeries] = await Promise.all([
      scanCatalogForCuration('movies', readModel, (r) => toMovieVm(r as Movie), activeStorage, movieEntries, 20, undefined, signal),
      scanCatalogForCuration('series', readModel, (r) => toSeriesVm(r as Series), activeStorage, seriesEntries, 20, undefined, signal),
    ]);
    if (signal?.aborted) return [];

    const movieLookup = buildRankLookup(movieEntries);
    const seriesLookup = buildRankLookup(seriesEntries);

    type RankedCandidate = { item: CatalogItemViewModel; tmdbRank: number; isTmdbMatch: boolean; year: number };
    const candidates: RankedCandidate[] = [];

    for (const item of matchedMovies) {
      const rank = matchTmdbRank(item, movieLookup);
      candidates.push({
        item,
        tmdbRank: rank !== undefined ? rank * 2 : Number.MAX_SAFE_INTEGER,
        isTmdbMatch: rank !== undefined,
        year: extractItemYear(item) ?? 0,
      });
    }
    for (const item of matchedSeries) {
      const rank = matchTmdbRank(item, seriesLookup);
      candidates.push({
        item,
        tmdbRank: rank !== undefined ? rank * 2 + 1 : Number.MAX_SAFE_INTEGER,
        isTmdbMatch: rank !== undefined,
        year: extractItemYear(item) ?? 0,
      });
    }

    // Strict deterministic sort: TMDB matches first in exact rank order, then 2026 titles, then newest, then stable title key.
    candidates.sort((a, b) => {
      if (a.isTmdbMatch !== b.isTmdbMatch) return a.isTmdbMatch ? -1 : 1;
      if (a.isTmdbMatch && b.isTmdbMatch && a.tmdbRank !== b.tmdbRank) return a.tmdbRank - b.tmdbRank;
      const a2026 = a.year === 2026 ? 1 : 0;
      const b2026 = b.year === 2026 ? 1 : 0;
      if (a2026 !== b2026) return b2026 - a2026;
      if (a.year !== b.year) return b.year - a.year;
      return normalizeCuratedTitle(a.item.title).localeCompare(normalizeCuratedTitle(b.item.title));
    });

    const selected: CatalogItemViewModel[] = [];
    const seenKeys = new Set<string>();
    const seenTitles = new Set<string>();

    for (const c of candidates) {
      if (selected.length >= 10) break;
      const key = `${c.item.kind}:${c.item.id}`;
      const norm = normalizeCuratedTitle(c.item.title);
      if (seenKeys.has(key) || (norm && seenTitles.has(norm))) continue;
      seenKeys.add(key);
      if (norm) seenTitles.add(norm);
      selected.push(c.item);
    }

    if (!signal?.aborted && selected.length > 0) {
      top10BrazilCache.set(snapshotId, selected);
      emitCurationReady({ snapshotId, kind: 'movies' });
    }
    return selected;
  })().finally(() => {
    top10BrazilJobs.delete(snapshotId);
  });

  top10BrazilJobs.set(snapshotId, job);
  return job;
}
