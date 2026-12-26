import type { Movie, Series } from '../contracts/catalog.ts';
import type { CatalogReadModel } from './catalog-read-model.ts';
import type { LocalCatalogStorage } from '../bootstrap/storage/storage.interface.ts';
import { resolveSegmentRelativePath } from '../bootstrap/storage/segment-path-resolver.ts';
import { franchiseKey } from './tmdb-curation.service.ts';

type Title = Movie | Series;
export interface RelatedGenreContext {
  referenceGenres: readonly string[];
  genresFor: (candidate: Title) => readonly string[];
  similarRankFor?: (candidate: Title) => number | undefined;
  requireSameCategoryWhenNotSimilar?: boolean;
  prioritizeFranchise?: boolean;
  requirePrimaryGenreWhenNotSimilar?: boolean;
}
export const RELATED_TITLE_LIMIT = 20;
export function relatedTitleScore(reference: Title, candidate: Title, context?: RelatedGenreContext): number {
  if (reference.id === candidate.id) return 0;
  const refCats = new Set(reference.categoryIds || []);
  const sharedCats = (candidate.categoryIds || []).filter(id => refCats.has(id)).length;
  if (context) {
    if (context.prioritizeFranchise) {
      const refFranchise = franchiseKey(reference.title);
      if (refFranchise && refFranchise.length >= 3 && franchiseKey(candidate.title) === refFranchise) {
        return 20000 + (sharedCats > 0 ? 500 : 0);
      }
    }
    const similarRank = context.similarRankFor ? context.similarRankFor(candidate) : undefined;
    if (similarRank !== undefined) {
      return 10000 - Math.min(similarRank, 4000) + (sharedCats > 0 ? 500 : 0);
    }
    if (context.requireSameCategoryWhenNotSimilar && refCats.size > 0 && sharedCats === 0) {
      return 0;
    }
    const key = (s: string) => s.trim().toLocaleLowerCase('pt-BR');
    const orderedWanted = context.referenceGenres.map(key).filter(g => g && g !== 'geral');
    const wanted = new Set(orderedWanted);
    const candidateGenres = context.genresFor(candidate).map(key).filter(g => g && g !== 'geral');
    if (context.requirePrimaryGenreWhenNotSimilar && orderedWanted.length > 0) {
      const primaryGenre = orderedWanted[0];
      if (!candidateGenres.includes(primaryGenre)) return 0;
    }
    const genreOverlap = new Set(candidateGenres.filter(g => wanted.has(g))).size;
    if (genreOverlap > 0) return genreOverlap * 100 + sharedCats * 25;
    return context.requireSameCategoryWhenNotSimilar && sharedCats > 0 ? sharedCats * 25 : 0;
  }
  const genres = new Set(reference.genreIds || []);
  return (candidate.genreIds || []).filter(id => genres.has(id)).length * 100 + sharedCats;
}
export function selectRelatedTitles(reference: Title, candidates: readonly Title[], context?: RelatedGenreContext): Title[] {
  const unique = new Map<string, Title>();
  const scores = new Map<string, number>();
  for (const row of candidates) {
    const score = relatedTitleScore(reference, row, context);
    if (score > 0) { unique.set(row.id, row); scores.set(row.id, score); }
  }
  const sorted = [...unique.values()].sort((a, b) => {
    const diff = scores.get(b.id)! - scores.get(a.id)!;
    if (diff !== 0) return diff;
    const ya = typeof a.year === 'number' ? a.year : 0;
    const yb = typeof b.year === 'number' ? b.year : 0;
    return yb - ya;
  });
  if (!context?.similarRankFor) return sorted.slice(0, RELATED_TITLE_LIMIT);
  const refFranchise = franchiseKey(reference.title);
  const selected: Title[] = [];
  const franchiseCounts = new Map<string, number>();
  for (const row of sorted) {
    if (selected.length >= RELATED_TITLE_LIMIT) break;
    const fKey = franchiseKey(row.title);
    if (fKey && fKey !== refFranchise) {
      const count = franchiseCounts.get(fKey) || 0;
      if (count >= 2) continue;
      franchiseCounts.set(fKey, count + 1);
    }
    selected.push(row);
  }
  return selected;
}
export async function loadRelatedTitles(model: CatalogReadModel, kind: 'movie' | 'series', reference: Title,
  storage: LocalCatalogStorage, signal: AbortSignal, context?: RelatedGenreContext): Promise<Title[]> {
  const snapshot = model.catalog.metadata.snapshotId;
  const check = () => { if (signal.aborted) throw new Error('RELATED_CANCELLED'); };
  check();
  const manifest = await storage.readActiveManifest() as null | { snapshotId?: string; segments?: Array<{kind?:string;fileName?:string}> };
  check();
  if (manifest?.snapshotId && manifest.snapshotId !== snapshot) throw new Error('RELATED_SNAPSHOT_CHANGED');
  let chosen = selectRelatedTitles(reference, [...(kind === 'movie' ? model.moviesById.values() : model.seriesById.values())], context);
  const files = (manifest?.segments || []).filter(s => s.kind === (kind === 'movie' ? 'movies' : 'series') && s.fileName);
  const earlyExitThreshold = context?.similarRankFor ? 5000 : 100;
  for (const file of files) {
    check();
    const raw = await storage.readActiveSegment?.(resolveSegmentRelativePath(file.fileName!));
    check();
    const rows: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(rows)) chosen = selectRelatedTitles(reference, [...chosen, ...rows], context);
    if (chosen.length === RELATED_TITLE_LIMIT && chosen.every(row => relatedTitleScore(reference, row, context) >= earlyExitThreshold)) break;
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  check();
  const active = await storage.readActivePointer();
  check();
  if (active && active.snapshotId !== snapshot) throw new Error('RELATED_SNAPSHOT_CHANGED');
  return chosen;
}
