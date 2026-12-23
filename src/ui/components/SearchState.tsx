/**
 * Xandeflix Prebuilt — SearchState Component (Gate G7 / TV-SEARCH-KEYBOARD-01)
 *
 * Apresenta os diferentes estados da busca, diferenciando claramente
 * NO_RESULTS de INDEX_UNAVAILABLE e INDEX_INVALID.
 * Em Fire TV / Fire Stick e TV Box, quando o campo de busca está vazio,
 * exibe sugestões locais de lançamentos e recentemente adicionados (sem rede).
 */

import React, { useEffect, useMemo, useState } from 'react';
import type { SearchStatus } from '../../search/search-index.types.ts';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import { isReleaseCategory } from '../../catalog/category-presentation.ts';
import { canShowParentalItem } from '../../parental/parental-content.ts';
import { useParentalControl } from '../hooks/useParentalControl.ts';
import { formatPersonDepartment, personMetadataService, type PersonSearchResult } from '../../artwork/tmdb-person.service.ts';
import type { CastMember } from '../../artwork/series-presentation.service.ts';
import { ActorDetailPage } from './ActorDetailPage.tsx';
import { MediaCard } from './MediaCard.tsx';
import { isVirtualKeyboardSearchDevice, readTvSearchHistory } from './SearchInput.tsx';

interface SearchStateProps {
  active?: boolean;
  status: SearchStatus;
  query?: string;
  readModel?: CatalogReadModel;
  filterKind?: 'all' | 'movie' | 'series' | 'people';
  parentalEditor?: boolean;
  tabletLayout?: boolean;
  phoneLayout?: boolean;
  historyVersion?: number;
  onApplyQuery?: (term: string) => void;
  onSelectCategory?: (kind: 'movies' | 'series', categoryId: string) => void;
  onSelectItem?: (item: CatalogItemViewModel) => void;
  onSelectPersonName?: (name: string) => void;
}

const MAX_TV_SUGGESTIONS = 24;

export function selectTvSearchSuggestions(
  readModel: CatalogReadModel,
  filterKind: 'all' | 'movie' | 'series',
  allowAllParental: boolean,
): CatalogItemViewModel[] {
  const seen = new Set<string>();
  const releases: CatalogItemViewModel[] = [];
  const recent: CatalogItemViewModel[] = [];

  const pushUnique = (target: CatalogItemViewModel[], vm: CatalogItemViewModel) => {
    if (seen.has(vm.id)) return;
    if (!allowAllParental && !canShowParentalItem(vm)) return;
    seen.add(vm.id);
    target.push(vm);
  };

  if (filterKind === 'all' || filterKind === 'movie') {
    for (const cat of readModel.getCategoriesForKind('movie')) {
      if (!isReleaseCategory(cat.name)) continue;
      for (const m of (readModel.moviesByCategoryId.get(cat.id) || []).slice(0, MAX_TV_SUGGESTIONS)) {
        pushUnique(releases, movieToViewModel(readModel, m));
        if (releases.length >= MAX_TV_SUGGESTIONS) break;
      }
      if (releases.length >= MAX_TV_SUGGESTIONS) break;
    }
  }

  if (filterKind === 'all' || filterKind === 'series') {
    for (const cat of readModel.getCategoriesForKind('series')) {
      if (!isReleaseCategory(cat.name)) continue;
      for (const s of (readModel.seriesByCategoryId.get(cat.id) || []).slice(0, MAX_TV_SUGGESTIONS)) {
        pushUnique(releases, seriesToViewModel(readModel, s));
        if (releases.length >= MAX_TV_SUGGESTIONS) break;
      }
      if (releases.length >= MAX_TV_SUGGESTIONS) break;
    }
  }

  // Intercala lançamentos e recentes do catálogo local para preencher até 24 capas.
  const movies = filterKind === 'series' ? [] : readModel.catalog.movies.slice(0, MAX_TV_SUGGESTIONS * 2);
  const series = filterKind === 'movie' ? [] : readModel.catalog.series.slice(0, MAX_TV_SUGGESTIONS * 2);
  const maxLen = Math.max(movies.length, series.length);
  for (let i = 0; i < maxLen && releases.length + recent.length < MAX_TV_SUGGESTIONS; i++) {
    if (i < movies.length) pushUnique(recent, movieToViewModel(readModel, movies[i]));
    if (releases.length + recent.length >= MAX_TV_SUGGESTIONS) break;
    if (i < series.length) pushUnique(recent, seriesToViewModel(readModel, series[i]));
  }

  return [...releases, ...recent].slice(0, MAX_TV_SUGGESTIONS);
}

export const SearchState: React.FC<SearchStateProps> = ({
  active = true,
  status,
  query = '',
  readModel,
  filterKind = 'all',
  parentalEditor = false,
  tabletLayout = false,
  phoneLayout = false,
  historyVersion = 0,
  onApplyQuery,
  onSelectCategory,
  onSelectItem,
  onSelectPersonName,
}) => {
  const parental = useParentalControl();
  const editor = parentalEditor && parental.admin;
  const isPeopleMode = filterKind === 'people';
  const trimmedQuery = query.trim();
  const [showAllMovieCats, setShowAllMovieCats] = useState(false);
  const [showAllSeriesCats, setShowAllSeriesCats] = useState(false);
  const tabletRecentHistory = useMemo(
    () => (tabletLayout ? readTvSearchHistory() : []),
    [tabletLayout, historyVersion],
  );
  const tabletMovieCategories = useMemo(
    () => (tabletLayout && readModel ? readModel.getCategoriesForKind('movie') : []),
    [tabletLayout, readModel, parental.revision],
  );
  const tabletSeriesCategories = useMemo(
    () => (tabletLayout && readModel ? readModel.getCategoriesForKind('series') : []),
    [tabletLayout, readModel, parental.revision],
  );
  const [peopleState, setPeopleState] = useState<{ query: string; loading: boolean; failed: boolean; items: PersonSearchResult[] }>({
    query: '',
    loading: false,
    failed: false,
    items: [],
  });
  const [selectedPerson, setSelectedPerson] = useState<CastMember | null>(null);

  useEffect(() => {
    if (!active || !isPeopleMode) setSelectedPerson(null);
  }, [active, isPeopleMode]);

  useEffect(() => {
    if (!isPeopleMode || trimmedQuery.length < 2) {
      setPeopleState({ query: trimmedQuery, loading: false, failed: false, items: [] });
      return;
    }
    const controller = new AbortController();
    setPeopleState(prev => ({ query: trimmedQuery, loading: true, failed: false, items: prev.query === trimmedQuery ? prev.items : [] }));
    const timer = window.setTimeout(() => {
      void personMetadataService.search(trimmedQuery, controller.signal).then(res => {
        if (controller.signal.aborted) return;
        if (res === null) setPeopleState({ query: trimmedQuery, loading: false, failed: true, items: [] });
        else setPeopleState({ query: trimmedQuery, loading: false, failed: false, items: res });
      }).catch(() => {
        if (!controller.signal.aborted) setPeopleState({ query: trimmedQuery, loading: false, failed: true, items: [] });
      });
    }, 350);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isPeopleMode, trimmedQuery]);

  const showTvSuggestions =
    !isPeopleMode &&
    isVirtualKeyboardSearchDevice() &&
    !trimmedQuery &&
    Boolean(readModel && onSelectItem) &&
    (status === 'SEARCH_QUERY_EMPTY' || status === 'SEARCH_READY');

  const suggestions = useMemo(() => {
    if (!showTvSuggestions || !readModel || isPeopleMode) return [];
    return selectTvSearchSuggestions(readModel, filterKind as 'all' | 'movie' | 'series', editor);
  }, [showTvSuggestions, readModel, isPeopleMode, filterKind, editor, parental.status, parental.contentRevision, parental.lockRevision, parental.adultSession]);

  if (isPeopleMode) {
    const initials = (name: string) =>
      name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '?';
    return (
      <>
        {trimmedQuery.length < 2 ? (
          <div className="search-state-container search-state-empty-query" role="status">
            <div className="search-state-icon" aria-hidden="true">🎭</div>
            <h2 className="search-state-title">Buscar por elenco ou produção</h2>
            <p className="search-state-subtitle">
              Digite o nome de um ator, atriz, diretor ou produtor para ver seus filmes e séries disponíveis na sua fonte.
            </p>
          </div>
        ) : peopleState.loading && peopleState.items.length === 0 ? (
          <section className="search-results-section" aria-label="Resultados de Elenco e Produção">
            <div className="search-results-header">
              <h2 className="search-results-count">Buscando elenco e produção...</h2>
            </div>
            <div className="search-results-loading" role="status" aria-live="polite">
              <div className="search-results-spinner" aria-hidden="true" />
              <p className="search-results-loading-text">Procurando por &ldquo;{trimmedQuery}&rdquo;...</p>
            </div>
          </section>
        ) : peopleState.failed ? (
          <div className="search-state-container search-state-error" role="alert">
            <div className="search-state-icon" aria-hidden="true">⚠️</div>
            <h2 className="search-state-title">Busca de elenco indisponível</h2>
            <p className="search-state-subtitle">
              Verifique sua conexão com a internet e tente novamente.
            </p>
          </div>
        ) : peopleState.items.length === 0 ? (
          <div className="search-state-container search-state-no-results" role="status">
            <div className="search-state-icon" aria-hidden="true">🎭</div>
            <h2 className="search-state-title">Nenhuma pessoa encontrada</h2>
            <p className="search-state-subtitle">
              Não encontramos atores, diretores ou produtores para &ldquo;{trimmedQuery}&rdquo;.
            </p>
          </div>
        ) : (
          <section className="search-results-section search-people-section" aria-label="Resultados de Elenco e Produção">
            <div className="search-results-header">
              <h2 className="search-results-count">
                {peopleState.items.length} {peopleState.items.length === 1 ? 'pessoa encontrada' : 'pessoas encontradas'}
              </h2>
            </div>
            <div className="catalog-grid search-results-grid search-people-grid">
              {peopleState.items.map(person => (
                <button
                  key={`person:${person.id}`}
                  type="button"
                  className="focusable-item media-card search-result-card search-person-card"
                  aria-label={`${person.name} - ${formatPersonDepartment(person.department)}`}
                  onClick={() => {
                    onSelectPersonName?.(person.name);
                    setSelectedPerson({ id: person.id, name: person.name, profileUri: person.profileUri });
                  }}
                >
                  <div className="media-card-poster-wrapper search-person-photo-wrapper">
                    {person.profileUri ? (
                      <img
                        className="artwork-img artwork-poster media-card-poster search-person-photo"
                        src={person.profileUri}
                        alt={person.name}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="search-person-initials" aria-hidden="true">{initials(person.name)}</div>
                    )}
                    <div className="search-person-overlay">
                      <span className="search-person-name">{person.name}</span>
                      <span className="search-person-role">{formatPersonDepartment(person.department)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
        {selectedPerson && readModel ? (
          <ActorDetailPage
            person={selectedPerson}
            readModel={readModel}
            onClose={() => setSelectedPerson(null)}
            onSelectItem={onSelectItem}
          />
        ) : null}
      </>
    );
  }

  if (tabletLayout && !isPeopleMode && trimmedQuery.length === 0 && readModel && status !== 'SEARCH_NO_ACTIVE_CATALOG') {
    const showMoviesSection = (filterKind === 'all' || filterKind === 'movie') && tabletMovieCategories.length > 0;
    const showSeriesSection = (filterKind === 'all' || filterKind === 'series') && tabletSeriesCategories.length > 0;
    const initialMovieCount = phoneLayout ? 6 : 12;
    const initialSeriesCount = phoneLayout ? 6 : 8;
    const visibleMovieCats = showAllMovieCats ? tabletMovieCategories : tabletMovieCategories.slice(0, initialMovieCount);
    const visibleSeriesCats = showAllSeriesCats ? tabletSeriesCategories : tabletSeriesCategories.slice(0, initialSeriesCount);

    if (showMoviesSection || showSeriesSection) {
      return (
        <div className="tablet-search-browse">
          {tabletRecentHistory.length > 0 && onApplyQuery && (
            <section className="tablet-search-recent" aria-label="Pesquisas recentes">
              {tabletRecentHistory.slice(0, 4).map((term) => (
                <button
                  key={term.toLowerCase()}
                  type="button"
                  className="focusable-item tablet-search-recent-chip"
                  onClick={() => onApplyQuery(term)}
                >
                  <span aria-hidden="true">↺</span>
                  <span>{term}</span>
                </button>
              ))}
            </section>
          )}

          {showMoviesSection && (
            <section className="tablet-search-section" aria-label="Categorias de Filmes">
              <h2 className="tablet-search-section-title">Filmes</h2>
              <div className="tablet-search-genre-grid">
                {visibleMovieCats.map((cat) => (
                  <button
                    key={`movie:${cat.id}`}
                    type="button"
                    className="focusable-item tablet-search-genre-card"
                    onClick={() => onSelectCategory?.('movies', cat.id)}
                  >
                    <span className="tablet-search-genre-label">{cat.name}</span>
                  </button>
                ))}
              </div>
              {tabletMovieCategories.length > initialMovieCount && (
                <div className="tablet-search-more-wrap">
                  <button
                    type="button"
                    className="focusable-item tablet-search-more-btn"
                    onClick={() => setShowAllMovieCats((prev) => !prev)}
                  >
                    {showAllMovieCats ? 'Ver menos' : 'Veja mais'}
                  </button>
                </div>
              )}
            </section>
          )}

          {showSeriesSection && (
            <section className="tablet-search-section" aria-label="Categorias de Séries">
              <h2 className="tablet-search-section-title">Séries</h2>
              <div className="tablet-search-list">
                {visibleSeriesCats.map((cat) => (
                  <button
                    key={`series:${cat.id}`}
                    type="button"
                    className="focusable-item tablet-search-list-row"
                    onClick={() => onSelectCategory?.('series', cat.id)}
                  >
                    <span className="tablet-search-list-label">{cat.name}</span>
                    <span className="tablet-search-list-chevron" aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
              {tabletSeriesCategories.length > initialSeriesCount && (
                <div className="tablet-search-more-wrap">
                  <button
                    type="button"
                    className="focusable-item tablet-search-more-btn"
                    onClick={() => setShowAllSeriesCats((prev) => !prev)}
                  >
                    {showAllSeriesCats ? 'Ver menos' : 'Veja mais'}
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      );
    }
  }

  if (showTvSuggestions && suggestions.length > 0 && onSelectItem) {
    return (
      <section className="search-results-section search-suggestions-section" aria-label="Lançamentos e adicionados recentemente">
        <div className="search-results-header">
          <h2 className="search-results-count">Lançamentos e adicionados recentemente</h2>
        </div>
        <div className="catalog-grid search-results-grid">
          {suggestions.map((item) => (
            <MediaCard
              parentalEditor={editor}
              key={`${item.kind}:${item.id}`}
              item={item}
              className="search-result-card"
              onClick={onSelectItem}
            />
          ))}
        </div>
      </section>
    );
  }

  switch (status) {
    case 'SEARCH_INDEX_LOADING':
      return (
        <div className="search-state-container" role="status" aria-live="polite">
          <div className="search-state-spinner" />
          <p className="search-state-title">Carregando índice de busca local...</p>
          <p className="search-state-subtitle">Preparando estruturas rápidas em memória.</p>
        </div>
      );

    case 'SEARCH_PREPARING':
      return (
        <div className="search-state-container" role="status" aria-live="polite">
          <div className="search-state-spinner" />
          <p className="search-state-title">Preparando busca...</p>
          <p className="search-state-subtitle">Indexando catálogo local...</p>
        </div>
      );

    case 'SEARCH_FAILED':
      return (
        <div className="search-state-container search-state-warning" role="alert">
          <span className="search-state-icon" aria-hidden="true">⚠️</span>
          <p className="search-state-title">Busca temporariamente indisponível</p>
          <p className="search-state-subtitle">O catálogo local continua disponível. Tente novamente mais tarde.</p>
        </div>
      );

    case 'SEARCH_INDEX_UNAVAILABLE':
      return (
        <div className="search-state-container search-state-notice" role="status">
          <span className="search-state-icon" aria-hidden="true">ℹ️</span>
          <p className="search-state-title">Busca indisponível para este catálogo</p>
          <p className="search-state-subtitle">
            O pacote ativo foi provisionado sem índice de busca pré-construído (v1). Você pode navegar normalmente pelas seções de Filmes e Séries.
          </p>
        </div>
      );

    case 'SEARCH_INDEX_INVALID':
      return (
        <div className="search-state-container search-state-warning" role="alert">
          <span className="search-state-icon" aria-hidden="true">⚠️</span>
          <p className="search-state-title">Índice de busca indisponível</p>
          <p className="search-state-subtitle">
            O índice de busca local não pôde ser validado com segurança. O catálogo ativo continua funcionando normalmente nas demais telas.
          </p>
        </div>
      );

    case 'SEARCH_NO_ACTIVE_CATALOG':
      return (
        <div className="search-state-container" role="status">
          <span className="search-state-icon" aria-hidden="true">📦</span>
          <p className="search-state-title">Nenhum catálogo ativo</p>
          <p className="search-state-subtitle">
            Importe um pacote de catálogo no dispositivo para utilizar a busca.
          </p>
        </div>
      );

    case 'SEARCH_QUERY_EMPTY':
      return (
        <div className="search-state-container search-state-hint" role="status">
          <span className="search-state-icon" aria-hidden="true">⌨️</span>
          <p className="search-state-title">O que você gostaria de assistir?</p>
          <p className="search-state-subtitle">
            Pesquise por títulos de filmes, séries, gêneros ou ano de lançamento.
          </p>
        </div>
      );

    case 'SEARCH_NO_RESULTS':
      return (
        <div className="search-state-container search-state-no-results" role="status" aria-live="polite">
          <span className="search-state-icon" aria-hidden="true">🔎</span>
          <p className="search-state-title">Nenhum resultado encontrado</p>
          <p className="search-state-subtitle">
            Não encontramos títulos correspondentes a &ldquo;<strong>{query}</strong>&rdquo;. Tente buscar por outras palavras-chave.
          </p>
        </div>
      );

    default:
      return null;
  }
};
