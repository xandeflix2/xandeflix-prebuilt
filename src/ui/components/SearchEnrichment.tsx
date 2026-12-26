import React from 'react';
import type { SearchResultItem } from '../../search/search-index.types.ts';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import { Artwork } from './Artwork.tsx';
import { buildSearchDedupeKey, isSubtitledTitle } from './SearchResults.tsx';
import { useParentalControl } from '../hooks/useParentalControl.ts';
import { canShowParentalItem } from '../../parental/parental-content.ts';
import { artworkCategoryContext, tmdbMetadataService, tmdbPosterPath } from '../../artwork/tmdb-metadata.service.ts';
import { tmdbSimilarService, similarGenreLookup, similarRankLookup } from '../../artwork/tmdb-similar.service.ts';
import { loadRelatedTitles } from '../../catalog/related-titles.service.ts';
import { getClientBootstrapService } from '../../bootstrap/client.ts';
import { isAdultCatalogItem } from '../../playback/content-adult-policy.ts';
import { watchHistory, watchFingerprint, type RecentWatch } from '../../playback/watch-history.ts';
import {
  buildEpisodeLabelCacheScope,
  loadScopedEpisodeLabels,
  saveScopedEpisodeLabels,
  type EpisodeLabelEntry,
} from '../recent-episode-label-cache.ts';

function parseSearchSeasonEpisode(
  entry: RecentWatch,
  readModel: CatalogReadModel,
  loadedEpisodes?: readonly { id: string; seasonId: string; episodeNumber: number }[],
): { season: number; episode: number } | undefined {
  if (entry.kind !== 'series' || !entry.episodeId) return undefined;
  const ep = readModel.episodesById?.get(entry.episodeId) || loadedEpisodes?.find(e => e.id === entry.episodeId);
  if (ep) {
    const seasonObj = readModel.seasonsById?.get(ep.seasonId);
    const season = seasonObj?.seasonNumber && seasonObj.seasonNumber > 0 ? seasonObj.seasonNumber : 1;
    const episode = ep.episodeNumber > 0 ? ep.episodeNumber : 1;
    return { season, episode };
  }
  const m = entry.episodeId.match(/:s(\d+):e(\d+)$/i);
  if (m) {
    const season = Number(m[1]), episode = Number(m[2]);
    if (season > 0 && episode > 0) return { season, episode };
  }
  return undefined;
}

function extractMovieYear(item: CatalogItemViewModel): string | undefined {
  if (item.yearFormatted && /^\d{4}$/.test(item.yearFormatted.trim())) return item.yearFormatted.trim();
  const m = item.title?.match(/\b(19\d{2}|20\d{2})\b/);
  return m ? m[1] : undefined;
}

export interface SearchEnrichmentResult {
  seriesSeasonCounts: Record<string, number>;
  watchedEpLabelsBySeriesId: Record<string, { season: number; episode: number }>;
  relatedSection: React.ReactElement | null;
}

export function useSearchEnrichment(
  results: SearchResultItem[],
  readModel: CatalogReadModel,
  tabletLayout: boolean,
  parentalEditor: boolean,
  onSelectItem: (item: CatalogItemViewModel) => void,
): SearchEnrichmentResult {
  const parental = useParentalControl();
  const parentalReady = parental.status === 'ready' || parental.status === 'unconfigured';
  const editor = parentalEditor && parental.admin;

  const cacheScope = buildEpisodeLabelCacheScope(readModel, {
    parentalStatus: parental.status,
    lockRevision: parental.lockRevision,
    contentRevision: parental.contentRevision,
    adultSession: parental.adultSession,
    admin: parental.admin,
  });

  const [seriesSeasonCounts, setSeriesSeasonCounts] = React.useState<{ scope: string; counts: Record<string, number> }>({
    scope: '',
    counts: {},
  });
  const [watchedEpLabels, setWatchedEpLabels] = React.useState<{ scope: string; entries: Record<string, EpisodeLabelEntry> }>(() => ({
    scope: cacheScope,
    entries: parentalReady ? loadScopedEpisodeLabels(cacheScope) : {},
  }));
  const [relatedState, setRelatedState] = React.useState<{ scope: string; anchorTitle: string; items: CatalogItemViewModel[] }>({
    scope: '',
    anchorTitle: '',
    items: [],
  });

  // Invalida caches em memória sincronamente ao mudar escopo (catálogo, perfil, relock ou erro parental)
  React.useEffect(() => {
    setWatchedEpLabels({
      scope: cacheScope,
      entries: parentalReady ? loadScopedEpisodeLabels(cacheScope) : {},
    });
    setSeriesSeasonCounts({ scope: cacheScope, counts: {} });
  }, [cacheScope, parentalReady]);

  const primaryVodResult = results.find(r => r.kind === 'movie' || r.kind === 'series');
  const relatedScope = primaryVodResult
    ? `${cacheScope}:${primaryVodResult.kind}:${primaryVodResult.id}:${editor}`
    : '';

  // Busca conteúdos relacionados (franquia/sequências > TMDB recommendations/similar > gênero principal + categoria)
  React.useEffect(() => {
    if (!tabletLayout || !parentalReady || !primaryVodResult || typeof loadRelatedTitles !== 'function') {
      setRelatedState({ scope: '', anchorTitle: '', items: [] });
      return;
    }
    let active = true;
    const controller = new AbortController();
    const kind = primaryVodResult.kind as 'movie' | 'series';

    void (async () => {
      try {
        const reference = kind === 'movie'
          ? (readModel.moviesById.get(primaryVodResult.id) || await readModel.resolveMovieById?.(primaryVodResult.id))
          : (readModel.seriesById.get(primaryVodResult.id) || await readModel.resolveSeriesById?.(primaryVodResult.id));
        if (!active || controller.signal.aborted || !reference) return;

        // Fail-closed: nunca buscar relacionados se a referência estiver bloqueada pelo controle parental
        if (!editor && typeof isAdultCatalogItem === 'function' && isAdultCatalogItem(reference, readModel)) {
          setRelatedState({ scope: relatedScope, anchorTitle: '', items: [] });
          return;
        }
        const vm = kind === 'movie'
          ? movieToViewModel(readModel, reference as Parameters<typeof movieToViewModel>[1])
          : seriesToViewModel(readModel, reference as Parameters<typeof seriesToViewModel>[1]);
        if (!editor && !canShowParentalItem(vm)) {
          setRelatedState({ scope: relatedScope, anchorTitle: '', items: [] });
          return;
        }

        const identity = {
          kind,
          title: reference.title,
          year: vm.yearFormatted,
          tmdbId: reference.externalIds?.tmdbId,
          ...(kind === 'series' && typeof artworkCategoryContext === 'function'
            ? artworkCategoryContext(vm.categoryLabels, vm.hasEpisodes)
            : {}),
        };
        const metadata = typeof tmdbMetadataService?.resolve === 'function'
          ? await tmdbMetadataService.resolve(identity).catch(() => undefined)
          : undefined;
        if (!active || controller.signal.aborted) return;

        const referenceGenres = (metadata?.genres?.length ? metadata.genres : vm.genreLabels || [])
          .filter(g => g && g.trim().toLowerCase() !== 'geral');
        const similar = metadata && typeof tmdbSimilarService?.resolve === 'function'
          ? await tmdbSimilarService.resolve(kind, metadata.tmdbId).catch(() => [])
          : [];
        if (!active || controller.signal.aborted) return;

        const lookup = typeof similarGenreLookup === 'function' ? similarGenreLookup(similar) : () => undefined;
        const rankLookup = typeof similarRankLookup === 'function' ? similarRankLookup(similar) : () => undefined;
        const view = (row: Parameters<typeof movieToViewModel>[1] | Parameters<typeof seriesToViewModel>[1]) =>
          kind === 'movie'
            ? movieToViewModel(readModel, row as Parameters<typeof movieToViewModel>[1])
            : seriesToViewModel(readModel, row as Parameters<typeof seriesToViewModel>[1]);
        const genresFor = (row: typeof reference) => {
          const matched = lookup({
            kind,
            tmdbId: row.externalIds?.tmdbId,
            title: row.title,
            year: row.year,
            posterPath: typeof tmdbPosterPath === 'function' ? tmdbPosterPath(row.posterUri) : undefined,
          });
          if (matched?.length) return matched;
          return (view(row).genreLabels || []).filter(g => g && g.trim().toLowerCase() !== 'geral');
        };
        const similarRankFor = (row: typeof reference) => rankLookup({
          kind,
          tmdbId: row.externalIds?.tmdbId,
          title: row.title,
          year: row.year,
          posterPath: typeof tmdbPosterPath === 'function' ? tmdbPosterPath(row.posterUri) : undefined,
        });

        const storage = typeof getClientBootstrapService === 'function' ? getClientBootstrapService().getStorage() : undefined;
        if (!storage) return;
        const rows = await loadRelatedTitles(readModel, kind, reference, storage, controller.signal, {
          referenceGenres,
          genresFor,
          similarRankFor,
          requireSameCategoryWhenNotSimilar: true,
          prioritizeFranchise: true,
          requirePrimaryGenreWhenNotSimilar: true,
        });
        if (!active || controller.signal.aborted) return;

        const existingIds = new Set(results.map(r => `${r.kind}:${r.id}`));
        const existingDedupe = new Set<string>();
        existingDedupe.add(buildSearchDedupeKey(vm));
        const relatedItems: CatalogItemViewModel[] = [];
        for (const row of rows) {
          if (existingIds.has(`${kind}:${row.id}`)) continue;
          if (!editor && typeof isAdultCatalogItem === 'function' && isAdultCatalogItem(row, readModel)) continue;
          const rowVm = view(row);
          if (!editor && !canShowParentalItem(rowVm)) continue;
          const dk = buildSearchDedupeKey(rowVm);
          if (existingDedupe.has(dk)) continue;
          existingDedupe.add(dk);
          relatedItems.push(rowVm);
          if (relatedItems.length >= 12) break;
        }
        setRelatedState({ scope: relatedScope, anchorTitle: vm.title, items: relatedItems });

        if (kind === 'series' && typeof readModel.loadEpisodesForSeries === 'function') {
          for (const rel of relatedItems.slice(0, 8)) {
            if (!active || controller.signal.aborted) return;
            const existingSeasons = readModel.seasonsBySeriesId?.get(rel.id)?.length || 0;
            if (existingSeasons > 0) {
              setSeriesSeasonCounts(prev => {
                const base = prev.scope === cacheScope ? prev.counts : {};
                return base[rel.id] === existingSeasons ? prev : { scope: cacheScope, counts: { ...base, [rel.id]: existingSeasons } };
              });
              continue;
            }
            try {
              const eps = await readModel.loadEpisodesForSeries(rel.id);
              if (!active || controller.signal.aborted) return;
              const cnt = readModel.seasonsBySeriesId?.get(rel.id)?.length || new Set(eps.map(e => e.seasonId).filter(Boolean)).size;
              if (cnt > 0) {
                setSeriesSeasonCounts(prev => {
                  const base = prev.scope === cacheScope ? prev.counts : {};
                  return base[rel.id] === cnt ? prev : { scope: cacheScope, counts: { ...base, [rel.id]: cnt } };
                });
              }
            } catch { /* best-effort */ }
          }
        }
      } catch {
        if (active) setRelatedState({ scope: relatedScope, anchorTitle: '', items: [] });
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [tabletLayout, parentalReady, relatedScope, cacheScope, readModel, results, editor, primaryVodResult]);

  // Hidrata quantidade de temporadas e último episódio assistido no layout de lista (Tablet/Celular)
  React.useEffect(() => {
    if (!tabletLayout || !parentalReady || typeof readModel.loadEpisodesForSeries !== 'function') return;
    let active = true;
    const recentList: RecentWatch[] = typeof watchHistory?.list === 'function' ? watchHistory.list() : [];
    const seriesResults = results.filter(r => r.kind === 'series').slice(0, 12);
    if (seriesResults.length === 0) return;

    void (async () => {
      for (const r of seriesResults) {
        if (!active) return;
        const seriesObj = readModel.seriesById?.get(r.id);
        if (seriesObj && !editor && typeof isAdultCatalogItem === 'function' && isAdultCatalogItem(seriesObj, readModel)) {
          continue;
        }
        const existingSeasons = readModel.seasonsBySeriesId?.get(r.id)?.length || 0;
        const recentEntry = recentList.find(rec => rec.kind === 'series' && rec.itemId === r.id);
        const alreadyHaveEp = !recentEntry?.episodeId || Boolean(parseSearchSeasonEpisode(recentEntry, readModel));
        if (existingSeasons > 0 && alreadyHaveEp) {
          if (active) {
            setSeriesSeasonCounts(prev => {
              const base = prev.scope === cacheScope ? prev.counts : {};
              return base[r.id] === existingSeasons ? prev : { scope: cacheScope, counts: { ...base, [r.id]: existingSeasons } };
            });
          }
          if (recentEntry?.episodeId) {
            const parsed = parseSearchSeasonEpisode(recentEntry, readModel);
            if (parsed && active) {
              setWatchedEpLabels(prev => {
                const base = prev.scope === cacheScope ? prev.entries : {};
                const merged = saveScopedEpisodeLabels(cacheScope, {
                  ...base,
                  [`series:${r.id}:${recentEntry.episodeId}`]: { ...parsed, updatedAt: Date.now() },
                });
                return { scope: cacheScope, entries: merged };
              });
            }
          }
          continue;
        }
        try {
          const loadedEpisodes = await readModel.loadEpisodesForSeries(r.id);
          if (!active) return;
          const count = readModel.seasonsBySeriesId?.get(r.id)?.length
            || new Set(loadedEpisodes.map(ep => ep.seasonId).filter(Boolean)).size;
          if (count > 0) {
            setSeriesSeasonCounts(prev => {
              const base = prev.scope === cacheScope ? prev.counts : {};
              return base[r.id] === count ? prev : { scope: cacheScope, counts: { ...base, [r.id]: count } };
            });
          }
          if (recentEntry?.episodeId) {
            const parsed = parseSearchSeasonEpisode(recentEntry, readModel, loadedEpisodes);
            if (parsed) {
              setWatchedEpLabels(prev => {
                const base = prev.scope === cacheScope ? prev.entries : {};
                const merged = saveScopedEpisodeLabels(cacheScope, {
                  ...base,
                  [`series:${r.id}:${recentEntry.episodeId}`]: { ...parsed, updatedAt: Date.now() },
                });
                return { scope: cacheScope, entries: merged };
              });
            }
          }
        } catch {
          // Best-effort metadata hydration
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [tabletLayout, parentalReady, results, readModel, cacheScope, editor]);

  // Calcula mapas síncronos respeitando fail-closed parental + escopo atual
  const activeSeasonCounts = parentalReady && seriesSeasonCounts.scope === cacheScope ? seriesSeasonCounts.counts : {};
  const activeEpEntries = parentalReady && watchedEpLabels.scope === cacheScope ? watchedEpLabels.entries : {};

  const watchedEpLabelsBySeriesId: Record<string, { season: number; episode: number }> = {};
  if (parentalReady && tabletLayout) {
    const recentList: RecentWatch[] = typeof watchHistory?.list === 'function' ? watchHistory.list() : [];
    const resolveWatchedForSeries = (seriesId: string) => {
      const seriesObj = readModel.seriesById?.get(seriesId);
      if (seriesObj && !editor && typeof isAdultCatalogItem === 'function' && isAdultCatalogItem(seriesObj, readModel)) {
        return undefined;
      }
      const fp = seriesObj && typeof watchFingerprint === 'function' ? watchFingerprint('series', seriesObj) : undefined;
      const entry = recentList.find(rec => rec.kind === 'series' && (rec.itemId === seriesId || (fp && rec.fingerprint === fp)));
      if (!entry?.episodeId) return undefined;
      const hit = activeEpEntries[`series:${seriesId}:${entry.episodeId}`]
        || activeEpEntries[`series:${entry.itemId}:${entry.episodeId}`]
        || parseSearchSeasonEpisode(entry, readModel);
      return hit ? { season: hit.season, episode: hit.episode } : undefined;
    };
    for (const r of results) {
      if (r.kind !== 'series') continue;
      const info = resolveWatchedForSeries(r.id);
      if (info) watchedEpLabelsBySeriesId[r.id] = info;
    }
    if (relatedState.scope === relatedScope) {
      for (const rel of relatedState.items) {
        if (rel.kind !== 'series') continue;
        const info = resolveWatchedForSeries(rel.id);
        if (info) watchedEpLabelsBySeriesId[rel.id] = info;
      }
    }
  }

  // Revalida controle parental sincronamente no render (fail-closed antes de qualquer effect)
  const visibleRelatedItems =
    tabletLayout && parentalReady && relatedScope && relatedState.scope === relatedScope
      ? relatedState.items.filter(relItem => {
          if (editor) return true;
          const raw = relItem.kind === 'movie'
            ? readModel.moviesById?.get(relItem.id)
            : readModel.seriesById?.get(relItem.id);
          if (raw && typeof isAdultCatalogItem === 'function' && isAdultCatalogItem(raw, readModel)) return false;
          return canShowParentalItem(relItem);
        })
      : [];

  const relatedSection = visibleRelatedItems.length > 0 ? (
    <div className="tablet-search-related-section" aria-label="Conteúdos relacionados">
      <h3 className="tablet-search-related-heading">Relacionados a {relatedState.anchorTitle}</h3>
      <div className="tablet-search-results-list">
        {visibleRelatedItems.map((relItem) => {
          const watchedInfo = relItem.kind === 'series' ? watchedEpLabelsBySeriesId[relItem.id] : undefined;
          const seasonCount = relItem.kind === 'series'
            ? (activeSeasonCounts[relItem.id] || readModel.seasonsBySeriesId?.get(relItem.id)?.length || 0)
            : 0;
          const secondaryMeta = relItem.kind === 'series'
            ? (seasonCount > 0 ? `${seasonCount} ${seasonCount === 1 ? 'temporada' : 'temporadas'}` : undefined)
            : extractMovieYear(relItem);

          return (
            <button
              key={`rel:${relItem.kind}:${relItem.id}`}
              type="button"
              className="focusable-item tablet-search-result-row"
              onClick={() => onSelectItem(relItem)}
              aria-label={relItem.title}
            >
              <div className="tablet-search-result-thumb">
                <Artwork
                  uri={relItem.backdropUri}
                  fallbackUri={relItem.posterUri}
                  title={relItem.title}
                  kind="backdrop"
                  tmdbBackdropOnly
                  className="tablet-search-result-img"
                  prepare={false}
                  identity={{
                    kind: relItem.kind,
                    title: relItem.title,
                    year: relItem.yearFormatted,
                    tmdbId: relItem.externalIds?.tmdbId,
                    ...(relItem.kind === 'series' && typeof artworkCategoryContext === 'function'
                      ? artworkCategoryContext(relItem.categoryLabels, relItem.hasEpisodes)
                      : {}),
                  }}
                />
                <span className="tablet-search-result-play" aria-hidden="true">▶</span>
              </div>
              <div className="tablet-search-result-meta">
                <h3 className="tablet-search-result-title">{relItem.title}</h3>
                <div className="tablet-search-result-sub">
                  <span className="tablet-search-result-type">
                    {relItem.kind === 'movie' ? 'Filme' : 'Série'}
                  </span>
                  {isSubtitledTitle(relItem.title) && (
                    <span className="tablet-search-result-badge">LEG</span>
                  )}
                </div>
                {secondaryMeta && (
                  <p className="tablet-search-result-genres">{secondaryMeta}</p>
                )}
                {watchedInfo && (
                  <p className="tablet-search-result-watched">
                    Último assistido: Temporada {watchedInfo.season} · Episódio {watchedInfo.episode}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  ) : null;

  return {
    seriesSeasonCounts: activeSeasonCounts,
    watchedEpLabelsBySeriesId,
    relatedSection,
  };
}
