import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { movieToViewModel, seriesToViewModel, getCachedCuratedFeatured, curateFeaturedFromCatalog, TMDB_CURATION_EVENT } from '../../catalog/catalog-selectors.ts';
import { VirtualCatalogGrid } from '../components/VirtualCatalogGrid.tsx';
import { CategoryHero } from '../components/CategoryHero.tsx';
import { RecentTitles } from '../components/RecentTitles.tsx';
import { FavoriteTitles } from '../components/FavoriteTitles.tsx';
import { useSeriesHighlights } from '../hooks/useSeriesHighlights.ts';
import { prioritizeSeries } from '../../catalog/series-content-updates.ts';

const titles = { 'favorites': 'Favoritos', 'recent-watched': 'Continuar Assistindo', 'featured-movies': 'Filmes em Destaque', 'featured-series': 'Séries em Destaque' } as const;
export type HomeCollectionId = keyof typeof titles;
export function isHomeCollectionId(value: unknown): value is HomeCollectionId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(titles, value);
}

export function HomeCollectionPage({ collection, readModel, onSelectItem, onBack }: {
  collection: HomeCollectionId; readModel: CatalogReadModel;
  onSelectItem: (item: CatalogItemViewModel) => void; onBack: () => void;
}): React.ReactElement {
  const root = useRef<HTMLElement>(null);
  const recentSeries = useSeriesHighlights();
  const snapshotId = readModel.catalog.metadata.snapshotId;
  const featuredKind = collection === 'featured-movies' ? 'movies' : collection === 'featured-series' ? 'series' : null;
  const [curatedFeatured, setCuratedFeatured] = useState<CatalogItemViewModel[] | null>(() =>
    featuredKind && typeof getCachedCuratedFeatured === 'function' ? getCachedCuratedFeatured(snapshotId, featuredKind) : null
  );
  useEffect(() => {
    if (!featuredKind) { setCuratedFeatured(null); return; }
    const cached = typeof getCachedCuratedFeatured === 'function' ? getCachedCuratedFeatured(snapshotId, featuredKind) : null;
    if (cached?.length) { setCuratedFeatured(cached); return; }
    const controller = new AbortController();
    const onReady = () => {
      const next = typeof getCachedCuratedFeatured === 'function' ? getCachedCuratedFeatured(snapshotId, featuredKind) : null;
      if (next?.length) setCuratedFeatured(next);
    };
    window.addEventListener(TMDB_CURATION_EVENT, onReady);
    if (typeof curateFeaturedFromCatalog === 'function') {
      const toVm = (row: any) => featuredKind === 'movies' ? movieToViewModel(readModel, row) : seriesToViewModel(readModel, row);
      void curateFeaturedFromCatalog(featuredKind, readModel, toVm, undefined, controller.signal)
        .then(next => { if (!controller.signal.aborted && next.length) setCuratedFeatured(next); })
        .catch(() => {});
    }
    return () => { controller.abort(); window.removeEventListener(TMDB_CURATION_EVENT, onReady); };
  }, [featuredKind, snapshotId, readModel]);
  const items = useMemo(() => {
    if (collection === 'featured-movies') {
      return curatedFeatured?.length ? curatedFeatured : readModel.catalog.movies.slice(0, 20).map(movie => movieToViewModel(readModel, movie));
    }
    if (collection === 'featured-series') {
      const base = curatedFeatured?.length ? curatedFeatured : readModel.catalog.series.slice(0, 20).map(series => seriesToViewModel(readModel, series));
      return prioritizeSeries(recentSeries, base, 20);
    }
    return [];
  }, [collection, readModel, recentSeries, curatedFeatured]);
  useLayoutEffect(() => {
    const element = root.current; if (!element) return;
    const frame = requestAnimationFrame(() => {
      element.querySelector<HTMLElement>('.catalog-grid .media-card, .home-collection-back')?.focus({ preventScroll: true });
      for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) { ancestor.scrollTop = 0; ancestor.scrollLeft = 0; }
      if (document.scrollingElement) { document.scrollingElement.scrollTop = 0; document.scrollingElement.scrollLeft = 0; }
    });
    return () => cancelAnimationFrame(frame);
  }, [collection, readModel.catalog.metadata.snapshotId]);
  return <main ref={root} className="page-container home-collection-page" data-home-collection={collection}>
    <div className="page-header">
      <button type="button" className="focusable-item btn-secondary home-collection-back" onClick={onBack}>← Voltar</button>
      <h1 className="page-title">{titles[collection]}</h1>
      <p className="page-subtitle">{collection === 'favorites' ? 'Seus filmes e séries favoritos' : collection === 'recent-watched' ? 'Filmes e séries assistidos recentemente' : `${items.length} títulos em destaque`}</p>
    </div>
    {collection === 'favorites' ? <FavoriteTitles readModel={readModel} presentation="collection" onSelectItem={onSelectItem}/>
      : collection === 'recent-watched' ? <RecentTitles readModel={readModel} presentation="collection"/>
      : <><CategoryHero items={items} onSelect={onSelectItem}/><VirtualCatalogGrid items={items} onItemClick={onSelectItem} autoLoadMore/></>}
  </main>;
}
