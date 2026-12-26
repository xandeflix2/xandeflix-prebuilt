/**
 * Xandeflix Prebuilt — SearchResults Component (Gate G7)
 *
 * Apresenta a grade de resultados de busca locais resolvidos pelo CatalogReadModel.
 */

import React from 'react';
import type { SearchResultItem } from '../../search/search-index.types.ts';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import { MediaCard } from './MediaCard.tsx';
import { Artwork, searchArtworkReadinessRank, prioritizeSearchArtwork } from './Artwork.tsx';
import { useParentalControl } from '../hooks/useParentalControl.ts';
import { canShowParentalItem } from '../../parental/parental-content.ts';
import { LiveCatalogService } from '../../catalog/live/live-catalog.service.ts';

function extractMovieYear(item: CatalogItemViewModel): string | undefined {
  if (item.yearFormatted && /^\d{4}$/.test(item.yearFormatted.trim())) return item.yearFormatted.trim();
  const m = item.title?.match(/\b(19\d{2}|20\d{2})\b/);
  return m ? m[1] : undefined;
}

interface SearchResultsProps {
  parentalEditor?: boolean;
  results: SearchResultItem[];
  readModel: CatalogReadModel;
  tabletLayout?: boolean;
  seriesSeasonCounts?: Record<string, number>;
  watchedEpLabelsBySeriesId?: Record<string, { season: number; episode: number }>;
  relatedSlot?: React.ReactNode;
  onApplyQuery?: (term: string) => void;
  onSelectItem: (item: CatalogItemViewModel) => void;
  onSelectLive?: (channelId: string) => void;
}

const stableOrderByScope = new Map<string, string[]>();

function getStableOrderForScope(scope: string): string[] {
  return stableOrderByScope.get(scope) || [];
}

function setStableOrderForScope(scope: string, keys: string[]): void {
  if (!stableOrderByScope.has(scope) && stableOrderByScope.size >= 8) {
    const oldest = stableOrderByScope.keys().next().value;
    if (oldest !== undefined) stableOrderByScope.delete(oldest);
  }
  stableOrderByScope.set(scope, keys);
}

function normalizeStrictText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function filterStrictSearchResults(
  rawQuery: string,
  results: readonly SearchResultItem[],
): SearchResultItem[] {
  const normQuery = normalizeStrictText(rawQuery);
  if (!normQuery) return [...results];
  const queryTokens = normQuery.split(' ').filter(Boolean);
  if (queryTokens.length <= 1) return [...results];

  return results.filter(item => {
    const haystack = normalizeStrictText(
      `${item.title || ''} ${item.originalTitle || ''} ${item.year ?? ''}`,
    );
    if (!haystack) return false;
    if (haystack.includes(normQuery)) return true;
    const itemTokens = haystack.split(' ').filter(Boolean);
    return queryTokens.every(qt => itemTokens.some(it => it.startsWith(qt)));
  });
}

const SUBTITLED_TAG_RE = /(?:\[\s*(?:l|leg|legendado|sub|subtitled)\s*\]|\(\s*(?:l|leg|legendado|sub|subtitled)\s*\)|\b(?:legendado|subtitled)\b)/i;
const PROVIDER_NOISE_TAG_RE = /(?:\[\s*(?:l|leg|legendado|sub|subtitled|dub|dublado|lancamento|lançamento|4k|uhd|fhd|hd|sd|cam|ts|hdr|dual|nacional|h265|hevc)\s*\]|\(\s*(?:l|leg|legendado|sub|subtitled|dub|dublado|lancamento|lançamento|4k|uhd|fhd|hd|sd|cam|ts|hdr|dual|nacional|\d{1,2})\s*\))/gi;
const TRAILING_NOISE_WORD_RE = /(?:\s+(?:4k|uhd|fhd|hd|sd|dub|dublado|hdr|h265|hevc|dual|nacional|cam|ts|lancamento|lançamento))+$/i;

export function isSubtitledTitle(title: string | undefined): boolean {
  return Boolean(title && SUBTITLED_TAG_RE.test(title));
}

export function buildSearchDedupeKey(item: {
  kind: 'movie' | 'series';
  title: string;
  yearFormatted?: string;
  externalIds?: { tmdbId?: string | number };
}): string {
  const rawTitle = item.title || '';
  const variant = isSubtitledTitle(rawTitle) ? 'sub' : 'default';
  const tmdbId = item.externalIds?.tmdbId;
  if (tmdbId !== undefined && tmdbId !== null && String(tmdbId).trim()) {
    return `${item.kind}:tmdb:${String(tmdbId).trim()}:${variant}`;
  }
  const stripped = rawTitle.replace(PROVIDER_NOISE_TAG_RE, ' ').trim().replace(TRAILING_NOISE_WORD_RE, '');
  const cleaned = normalizeStrictText(stripped);
  const year = item.yearFormatted ? String(item.yearFormatted).trim() : '';
  return `${item.kind}:title:${cleaned || normalizeStrictText(rawTitle)}:${year}:${variant}`;
}

export function deduplicateSearchCards<T extends { kind: 'catalog'; item: { kind: 'movie' | 'series'; title: string; yearFormatted?: string; externalIds?: { tmdbId?: string | number } } } | { kind: 'live' }>(
  cards: readonly T[],
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const card of cards) {
    if (card.kind !== 'catalog') {
      out.push(card);
      continue;
    }
    const dedupeKey = buildSearchDedupeKey(card.item);
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    out.push(card);
  }
  return out;
}

export function prioritizeArtworkReadyOrder<T>(
  cards: readonly T[],
  getRank: (card: T) => number,
): T[] {
  return cards
    .map((card, index) => ({ card, index, rank: getRank(card) }))
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.index - b.index))
    .map(entry => entry.card);
}

export function appendStableSearchOrder<T extends { key: string }>(
  previousOrder: readonly string[],
  availableCards: readonly T[],
  getBucket?: (card: T) => number,
): { order: string[]; cards: T[] } {
  const byKey = new Map<string, T>();
  for (const card of availableCards) byKey.set(card.key, card);
  const previousIndex = new Map<string, number>();
  previousOrder.forEach((key, idx) => {
    if (!previousIndex.has(key)) previousIndex.set(key, idx);
  });
  const ordered = availableCards
    .map((card, idx) => ({
      card,
      bucket: getBucket ? getBucket(card) : 0,
      prev: previousIndex.has(card.key) ? previousIndex.get(card.key)! : Number.MAX_SAFE_INTEGER,
      idx,
    }))
    .sort((a, b) => {
      if (a.bucket !== b.bucket) return a.bucket - b.bucket;
      if (a.prev !== b.prev) return a.prev - b.prev;
      return a.idx - b.idx;
    });
  const nextOrder: string[] = [];
  const cards: T[] = [];
  const seen = new Set<string>();
  for (const entry of ordered) {
    if (!seen.has(entry.card.key)) {
      seen.add(entry.card.key);
      nextOrder.push(entry.card.key);
      cards.push(entry.card);
    }
  }
  return { order: nextOrder, cards };
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  readModel,
  tabletLayout = false,
  seriesSeasonCounts,
  watchedEpLabelsBySeriesId,
  relatedSlot,
  onApplyQuery,
  onSelectItem,
  onSelectLive,
  parentalEditor = false,
}) => {
  const parental = useParentalControl();
  const editor = parentalEditor && parental.admin;
  const scope = `${readModel.catalog.metadata.snapshotId}:${results.map(r => r.kind + ':' + r.id).join('|')}:${editor}:${parental.status}:${parental.contentRevision}:${parental.lockRevision}:${parental.adultSession}`;
  const [liveResolved, setLiveResolved] = React.useState<{ scope: string; ids: Set<string> }>({ scope: '', ids: new Set() });
  const [, setResolvedVersion] = React.useState(0);
  const [hydrationProgress, setHydrationProgress] = React.useState<{ scope: string; processed: number; settled: boolean }>({
    scope: '',
    processed: 0,
    settled: false,
  });

  React.useEffect(() => {
    let active = true;
    const liveIds = new Set<string>();
    const rawPosterRank = (r: SearchResultItem) => {
      const uri = r.posterUri || r.posterUrl || (r as any).logo || (r as any).cover;
      if (!uri) return 3;
      if (typeof searchArtworkReadinessRank === 'function') return searchArtworkReadinessRank(uri);
      return 1;
    };
    const prioritizedResults = prioritizeArtworkReadyOrder(results, rawPosterRank);
    const liveResults = prioritizedResults.filter(r => r.kind === 'live');
    const vodResults = prioritizedResults.filter(r => r.kind !== 'live');
    void (async () => {
      let processed = 0;
      if (liveResults.length > 0) {
        await Promise.all(liveResults.map(async r => {
          try {
            if (await LiveCatalogService.loadChannelById(r.id, { parentalEditor: editor })) liveIds.add(r.id);
          } catch { /* Do not reveal unverified index artwork. */ }
        }));
        processed += liveResults.length;
        if (active) {
          setLiveResolved({ scope, ids: new Set(liveIds) });
          setHydrationProgress({ scope, processed, settled: vodResults.length === 0 });
        }
      }
      const BATCH_SIZE = 6;
      for (let i = 0; i < vodResults.length; i += BATCH_SIZE) {
        if (!active) break;
        const batch = vodResults.slice(i, i + BATCH_SIZE);
        const settled = await Promise.all(batch.map(async r => {
          try {
            return r.kind === 'movie'
              ? await readModel.resolveMovieById(r.id)
              : await readModel.resolveSeriesById(r.id);
          } catch {
            return undefined;
          }
        }));
        processed += batch.length;
        if (active) {
          if (settled.some(Boolean)) setResolvedVersion((v) => v + 1);
          setHydrationProgress({ scope, processed, settled: processed >= prioritizedResults.length });
        }
      }
      if (active) setHydrationProgress({ scope, processed: prioritizedResults.length, settled: true });
    })();
    return () => {
      active = false;
    };
  }, [results, readModel, scope, editor]);

  if (results.length === 0) {
    return null;
  }

  // Hidrata cada SearchResultItem através do CatalogReadModel
  const rawCards: Array<{ key: string; kind: 'catalog'; item: CatalogItemViewModel } | { key: string; kind: 'live'; result: SearchResultItem; posterUri: string }> = [];

  for (const r of results) {
    const rawPoster =
      r.posterUri ||
      r.posterUrl ||
      (r as any).logo ||
      (r as any).cover ||
      '';

    if (r.kind === 'live') {
      if (liveResolved.scope === scope && liveResolved.ids.has(r.id)) rawCards.push({ key: `live:${r.id}`, kind: 'live', result: r, posterUri: rawPoster });
      continue;
    }

    if (r.kind === 'movie') {
      const movie = readModel.moviesById.get(r.id);
      if (movie) {
        const vm = movieToViewModel(readModel, movie);
        if (!vm.posterUri && rawPoster) {
          vm.posterUri = rawPoster;
        }
        if (editor || canShowParentalItem(vm)) rawCards.push({ key: `movie:${vm.id}`, kind: 'catalog', item: vm });
      } else if (editor) {
        rawCards.push({ key: `movie:${r.id}`, kind: 'catalog', item: {
          id: r.id,
          kind: 'movie',
          title: r.title,
          yearFormatted: r.year ? String(r.year) : undefined,
          posterUri: rawPoster,
          genreLabels: [],
          categoryLabels: [],
        } });
      }
    } else {
      const series = readModel.seriesById.get(r.id);
      if (series) {
        const vm = seriesToViewModel(readModel, series);
        if (!vm.posterUri && rawPoster) {
          vm.posterUri = rawPoster;
        }
        if (editor || canShowParentalItem(vm)) rawCards.push({ key: `series:${vm.id}`, kind: 'catalog', item: vm });
      } else if (editor) {
        rawCards.push({ key: `series:${r.id}`, kind: 'catalog', item: {
          id: r.id,
          kind: 'series',
          title: r.title,
          yearFormatted: r.year ? String(r.year) : undefined,
          posterUri: rawPoster,
          genreLabels: [],
          categoryLabels: [],
        } });
      }
    }
  }

  const cardRank = (card: typeof rawCards[number]) => {
    const uri = card.kind === 'live' ? card.posterUri : card.item.posterUri;
    if (typeof searchArtworkReadinessRank === 'function') return searchArtworkReadinessRank(uri);
    return uri ? 1 : 3;
  };
  const rankedCards = prioritizeArtworkReadyOrder(rawCards, cardRank);
  const dedupedCards = editor ? rankedCards : deduplicateSearchCards(rankedCards);

  const stabilized = appendStableSearchOrder(
    getStableOrderForScope(scope),
    dedupedCards,
    card => (cardRank(card) <= 1 ? 0 : 1),
  );
  setStableOrderForScope(scope, stabilized.order);
  const cards = stabilized.cards;

  if (typeof prioritizeSearchArtwork === 'function' && cards.length > 0) {
    prioritizeSearchArtwork(
      cards.slice(0, 15).map(card => (card.kind === 'live' ? card.posterUri : card.item.posterUri)),
      15,
    );
  }

  const totalCandidates = results.length;
  const isCurrentProgress = hydrationProgress.scope === scope;
  const isSettled = isCurrentProgress && hydrationProgress.settled;
  const processedCount = isSettled
    ? totalCandidates
    : Math.max(cards.length, isCurrentProgress ? hydrationProgress.processed : 0);
  const remainingCount = Math.max(0, totalCandidates - processedCount);
  const progressPercent = totalCandidates > 0 ? Math.min(100, Math.round((processedCount / totalCandidates) * 100)) : 100;
  const isHydrating = !isSettled && totalCandidates > 0;
  const isSearching = cards.length === 0 && isHydrating;

  return (
    <section className="search-results-section" aria-label="Resultados da Busca">
      <div className="search-results-header">
        <div className="search-results-header-row">
          <h2 className="search-results-count">
            {isSearching
              ? 'Buscando conteúdos...'
              : `${cards.length} ${cards.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}`}
          </h2>
          {isHydrating && (
            <span className="search-results-progress-meta" role="status" aria-live="polite">
              {cards.length} {cards.length === 1 ? 'carregado' : 'carregados'} • {remainingCount} {remainingCount === 1 ? 'restante' : 'restantes'}
            </span>
          )}
        </div>
        {isHydrating && (
          <div
            className="search-results-progress-track"
            role="progressbar"
            aria-label="Progresso da busca"
            aria-valuemin={0}
            aria-valuemax={totalCandidates}
            aria-valuenow={processedCount}
          >
            <div className="search-results-progress-fill" style={{ width: `${Math.max(8, progressPercent)}%` }} />
          </div>
        )}
      </div>

      {isSearching ? (
        <div className="search-results-loading" role="status" aria-live="polite">
          <div className="search-results-spinner" aria-hidden="true" />
          <p className="search-results-loading-text">
            Carregando capas ({processedCount}/{totalCandidates})...
          </p>
        </div>
      ) : tabletLayout ? (
        <div className="tablet-search-results-wrap">
          {onApplyQuery && cards.length > 1 && (
            <div className="tablet-search-suggestions" role="list" aria-label="Sugestões de busca">
              {cards.slice(0, 5).map((card) => {
                const title = card.kind === 'live' ? card.result.title : card.item.title;
                const key = card.kind === 'live' ? `sug:live:${card.result.id}` : `sug:${card.item.kind}:${card.item.id}`;
                return (
                  <button
                    key={key}
                    type="button"
                    className="focusable-item tablet-search-suggestion-row"
                    onClick={() => onApplyQuery(title)}
                  >
                    {title}
                  </button>
                );
              })}
            </div>
          )}
          <div className="tablet-search-results-list">
            {cards.map((card) => card.kind === 'live' ? (
              <button
                key={`live:${card.result.id}`}
                type="button"
                className="focusable-item tablet-search-result-row"
                onClick={() => onSelectLive?.(card.result.id)}
                disabled={!onSelectLive}
                aria-label={`${card.result.title} - Canal ao vivo`}
              >
                <div className="tablet-search-result-thumb">
                  <Artwork uri={card.posterUri} title={card.result.title} kind="poster" className="tablet-search-result-img" prepare={false} />
                  <span className="tablet-search-result-play" aria-hidden="true">▶</span>
                </div>
                <div className="tablet-search-result-meta">
                  <h3 className="tablet-search-result-title">{card.result.title}</h3>
                  <div className="tablet-search-result-sub">
                    <span className="tablet-search-result-badge">AO VIVO</span>
                  </div>
                </div>
              </button>
            ) : (() => {
              const watchedInfo = card.item.kind === 'series' ? watchedEpLabelsBySeriesId?.[card.item.id] : undefined;
              const seasonCount = card.item.kind === 'series'
                ? (seriesSeasonCounts?.[card.item.id] || readModel.seasonsBySeriesId?.get(card.item.id)?.length || 0)
                : 0;
              const secondaryMeta = card.item.kind === 'series'
                ? (seasonCount > 0 ? `${seasonCount} ${seasonCount === 1 ? 'temporada' : 'temporadas'}` : undefined)
                : extractMovieYear(card.item);

              return (
              <button
                key={`${card.item.kind}:${card.item.id}`}
                type="button"
                className="focusable-item tablet-search-result-row"
                onClick={() => onSelectItem(card.item)}
                aria-label={card.item.title}
              >
                <div className="tablet-search-result-thumb">
                  <Artwork
                    uri={card.item.backdropUri}
                    fallbackUri={card.item.posterUri}
                    title={card.item.title}
                    kind="backdrop"
                    tmdbBackdropOnly
                    className="tablet-search-result-img"
                    prepare={false}
                    identity={{
                      kind: card.item.kind,
                      title: card.item.title,
                      year: card.item.yearFormatted,
                      tmdbId: card.item.externalIds?.tmdbId,
                    }}
                  />
                  <span className="tablet-search-result-play" aria-hidden="true">▶</span>
                </div>
                <div className="tablet-search-result-meta">
                  <h3 className="tablet-search-result-title">{card.item.title}</h3>
                  <div className="tablet-search-result-sub">
                    <span className="tablet-search-result-type">
                      {card.item.kind === 'movie' ? 'Filme' : 'Série'}
                    </span>
                    {isSubtitledTitle(card.item.title) && (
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
            })())}
          </div>
          {relatedSlot}
        </div>
      ) : (
        <div className="catalog-grid search-results-grid">
          {cards.map((card, index) => card.kind === 'live' ? (
            <button
              key={`live:${card.result.id}`}
              type="button"
              className="focusable-item media-card search-result-card"
              onClick={() => onSelectLive?.(card.result.id)}
              disabled={!onSelectLive}
              aria-label={`${card.result.title} - Canal ao vivo`}
            >
              <div className="media-card-poster-wrapper">
                <Artwork uri={card.posterUri} title={card.result.title} kind="poster" className="media-card-poster" prepare={false} />
                <div className="media-card-badge">AO VIVO</div>
              </div>
              <div className="media-card-info">
                <h3 className="media-card-title">{card.result.title}</h3>
              </div>
            </button>
          ) : (
            <MediaCard
              parentalEditor={editor}
              key={`${card.item.kind}:${card.item.id}`}
              item={card.item}
              onClick={onSelectItem}
              className={`search-result-card${isSubtitledTitle(card.item.title) ? ' search-result-card--subtitled' : ''}`}
              startupArtwork={index < 15}
            />
          ))}
        </div>
      )}
    </section>
  );
};
