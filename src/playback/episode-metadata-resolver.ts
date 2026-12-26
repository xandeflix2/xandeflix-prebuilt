import type { CatalogReadModel } from '../catalog/catalog-read-model.ts';
import { getSeriesDetail } from '../catalog/catalog-selectors.ts';
import { confirmEpisodeSeries, projectEpisodeSeason } from '../catalog/episode-presentation.ts';
import {
  artworkCategoryContext,
  tmdbMetadataService,
  tmdbPosterPath,
  type ArtworkIdentity,
  type ArtworkMetadata,
} from '../artwork/tmdb-metadata.service.ts';
import {
  tmdbSeasonEpisodesService,
  type TmdbSeasonMetadata,
} from '../artwork/tmdb-season-episodes.service.ts';
import { getEnrichedEpisodeTitle, setEnrichedEpisodeTitle } from '../ui/episode-display-title.ts';

export interface EpisodeMetadataResolverDeps {
  peekSeriesMetadata?: (identity: ArtworkIdentity) => ArtworkMetadata | null;
  resolveSeriesMetadata?: (identity: ArtworkIdentity) => Promise<ArtworkMetadata | null>;
  peekSeasonEpisodes?: (seriesId: number, seasonNumber: number) => TmdbSeasonMetadata | null;
  resolveSeasonEpisodes?: (seriesId: number, seasonNumber: number) => Promise<TmdbSeasonMetadata | null>;
  getTitle?: (episodeId: string) => string | undefined;
  setTitle?: (episodeId: string, title: string) => void;
}

const defaultDeps: Required<EpisodeMetadataResolverDeps> = {
  peekSeriesMetadata: (identity) => tmdbMetadataService.peek(identity),
  resolveSeriesMetadata: (identity) => tmdbMetadataService.resolve(identity, 'high'),
  peekSeasonEpisodes: (seriesId, seasonNumber) => tmdbSeasonEpisodesService.peek(seriesId, seasonNumber),
  resolveSeasonEpisodes: (seriesId, seasonNumber) => tmdbSeasonEpisodesService.resolve(seriesId, seasonNumber),
  getTitle: getEnrichedEpisodeTitle,
  setTitle: setEnrichedEpisodeTitle,
};

export function formatEpisodePlaybackTitle(
  seriesTitle: string | undefined,
  episodeNumber: number,
  displayEpisodeTitle: string,
): string {
  return seriesTitle
    ? `${seriesTitle} — EP ${episodeNumber}: ${displayEpisodeTitle}`
    : displayEpisodeTitle;
}

/** Pure projection of series identity matching SeriesDetailPage/EpisodeListPresentation. */
export function buildSeriesArtworkIdentity(
  readModel: CatalogReadModel,
  seriesId: string,
): ArtworkIdentity | undefined {
  const detail = getSeriesDetail(readModel, seriesId);
  if (!detail) return undefined;
  return {
    kind: 'series',
    title: detail.title,
    ...artworkCategoryContext(
      detail.categoryLabels,
      detail.seasons.some((season) => season.episodesCount > 0),
    ),
    year: detail.yearFormatted,
    tmdbId: detail.externalIds?.tmdbId,
    posterPath: tmdbPosterPath(detail.posterUri),
    sourcePosterUri: detail.posterUri,
  };
}

function projectAndStoreSeasonTitles(
  readModel: CatalogReadModel,
  seriesId: string,
  episodeId: string,
  identity: ArtworkIdentity,
  metadata: ArtworkMetadata,
  confirmedId: number,
  seasonData: TmdbSeasonMetadata | null,
  setTitle: (episodeId: string, title: string) => void,
): string | undefined {
  if (!seasonData) return undefined;
  const detail = getSeriesDetail(readModel, seriesId);
  if (!detail) return undefined;
  const episode = readModel.episodesById.get(episodeId);
  const season = detail.seasons.find((s) =>
    episode ? s.id === episode.seasonId : s.episodes.some((e) => e.id === episodeId),
  );
  if (!season) return undefined;
  const projected = projectEpisodeSeason(
    readModel,
    season,
    seasonData,
    confirmedId,
    metadata.backdropUri,
    { identity, metadata },
  );
  let resolvedForTarget: string | undefined;
  for (const ep of projected.episodes) {
    if (ep.metadataMatch === 'MATCH_CONFIRMED' && ep.title) {
      setTitle(ep.id, ep.title);
      if (ep.id === episodeId) resolvedForTarget = ep.title;
    }
  }
  return resolvedForTarget;
}

/**
 * Synchronous, zero-latency lookup using existing in-memory / localStorage caches.
 * Never mutates CatalogReadModel and never triggers network calls.
 */
export function peekUnifiedEpisodeTitle(
  readModel: CatalogReadModel,
  seriesId: string,
  episodeId: string,
  overrides?: EpisodeMetadataResolverDeps,
): string | undefined {
  const deps = overrides ? { ...defaultDeps, ...overrides } : defaultDeps;
  const cached = deps.getTitle(episodeId);
  if (cached) return cached;

  const identity = buildSeriesArtworkIdentity(readModel, seriesId);
  if (!identity) return undefined;
  const metadata = deps.peekSeriesMetadata(identity);
  const confirmedId = confirmEpisodeSeries(identity, metadata);
  if (!confirmedId || !metadata) return undefined;

  const episode = readModel.episodesById.get(episodeId);
  const seasonNumber = episode ? readModel.seasonsById.get(episode.seasonId)?.seasonNumber : undefined;
  if (seasonNumber === undefined) return undefined;

  const seasonData = deps.peekSeasonEpisodes(confirmedId, seasonNumber);
  return projectAndStoreSeasonTitles(
    readModel,
    seriesId,
    episodeId,
    identity,
    metadata,
    confirmedId,
    seasonData,
    deps.setTitle,
  );
}

/**
 * Non-blocking asynchronous enrichment reusing tmdbMetadataService + tmdbSeasonEpisodesService caches.
 * Populates presentation-only episode titles without mutating CatalogReadModel.
 */
export async function resolveUnifiedEpisodeTitleAsync(
  readModel: CatalogReadModel,
  seriesId: string,
  episodeId: string,
  overrides?: EpisodeMetadataResolverDeps,
): Promise<string | undefined> {
  const deps = overrides ? { ...defaultDeps, ...overrides } : defaultDeps;
  const immediate = peekUnifiedEpisodeTitle(readModel, seriesId, episodeId, deps);
  if (immediate) return immediate;

  const identity = buildSeriesArtworkIdentity(readModel, seriesId);
  if (!identity) return undefined;
  const metadata = deps.peekSeriesMetadata(identity) ?? await deps.resolveSeriesMetadata(identity);
  const confirmedId = confirmEpisodeSeries(identity, metadata);
  if (!confirmedId || !metadata) return undefined;

  const episode = readModel.episodesById.get(episodeId);
  const seasonNumber = episode ? readModel.seasonsById.get(episode.seasonId)?.seasonNumber : undefined;
  if (seasonNumber === undefined) return undefined;

  const seasonData = deps.peekSeasonEpisodes(confirmedId, seasonNumber)
    ?? await deps.resolveSeasonEpisodes(confirmedId, seasonNumber);
  return projectAndStoreSeasonTitles(
    readModel,
    seriesId,
    episodeId,
    identity,
    metadata,
    confirmedId,
    seasonData,
    deps.setTitle,
  );
}
