import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Movie, Series } from '../../contracts/catalog.ts';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import { SegmentedBrowseService, type BrowseKind } from '../../catalog/segmented-browse.service.ts';
import { createPresentationSeed, orderCategoryItems, isReleaseCategory, curateFeaturedFromCatalog, curateCategoryFromCatalog, getCachedCuratedFeatured, getCachedCuratedCategory, setCurationStorage, hasTmdbCurationCredential, TMDB_CURATION_EVENT } from '../../catalog/category-presentation.ts';
import { getClientBootstrapService } from '../../bootstrap/client.ts';
import { prefetchCatalogArtwork } from '../../artwork/artwork-preload.service.ts';
import { useSegmentedBrowse } from '../hooks/useSegmentedBrowse.ts';
import { AsyncCategoryRail, SimpleRailQueue } from '../components/AsyncCategoryRail.tsx';
import { MediaRail } from '../components/MediaRail.tsx';
import { CategoryCarouselRail, cleanCategoryLabel } from '../components/CategoryCarouselRail.tsx';
import { CategoryHero } from '../components/CategoryHero.tsx';
import { useHeroPlayback } from '../hooks/useHeroPlayback.ts';
import { BrowseHero } from '../components/BrowseHero.tsx';
import { VirtualCatalogGrid } from '../components/VirtualCatalogGrid.tsx';
import {CardExpansionHost} from '../components/CardExpansion.tsx';
import {categoryGridSeed} from '../catalog-grid-window.ts';
import { useCategoryPreviews } from '../hooks/useCategoryPreviews.ts';
import type { HomeCollectionId } from './HomeCollectionPage.tsx';
import { useSeriesHighlights } from '../hooks/useSeriesHighlights.ts';
import { prioritizeSeries } from '../../catalog/series-content-updates.ts';
import { isAdultClassification } from '../../playback/content-adult-policy.ts';

export interface CatalogBrowsePageProps {
  readModel: CatalogReadModel;
  onSelectItem: (item: CatalogItemViewModel) => void;
  categoryId?: string;
  onSelectCategory: (id: string) => void;
  onSelectCollection?: (id: HomeCollectionId) => void;
}

/** Overview rails and one exact category collection share the same local reader. */
export function CatalogBrowsePage({ kind, readModel, onSelectItem, categoryId, onSelectCategory, onSelectCollection: _onSelectCollection }: CatalogBrowsePageProps & { kind: BrowseKind }): React.ReactElement {
  const movie = kind === 'movies';
  const heroPlayback = useHeroPlayback(readModel);
  const title = movie ? 'Filmes' : 'Séries';
  const snapshot = readModel.catalog.metadata.snapshotId;
  const categories = useMemo(() => readModel.getCategoriesForKind(movie ? 'movie' : 'series')
    .filter(category => !isAdultClassification(category.name)), [readModel, movie]);
  const category = categories.find(row => row.id === categoryId);
  const collection = categoryId !== undefined;
  const latestSourceFirst = movie && Boolean(category && isReleaseCategory(category.name));
  const heading = collection ? cleanCategoryLabel(category?.name || 'Categoria indisponível') : title;
  const [seed] = useState(createPresentationSeed);
  const root = useRef<HTMLElement | null>(null);
  const initial = useMemo(() => latestSourceFirst ? [] : (movie ? readModel.catalog.movies : readModel.catalog.series)
    .filter(row => !collection || row.categoryIds.includes(categoryId!)).slice(0, 48), [readModel, movie, collection, categoryId, latestSourceFirst]);
  const browse = useSegmentedBrowse(kind, categoryId, snapshot, initial, latestSourceFirst ? 'source-desc' : 'source');
  const toViewModel = useCallback((row: Movie | Series) => movie
    ? movieToViewModel(readModel, row as Movie) : seriesToViewModel(readModel, row as Series), [readModel, movie]);
  const gridSeed=categoryGridSeed(snapshot,kind,categoryId);
  const [curatedCategory, setCuratedCategory] = useState<CatalogItemViewModel[] | null>(() =>
    collection && categoryId && typeof getCachedCuratedCategory === 'function'
      ? getCachedCuratedCategory(snapshot, kind, categoryId)
      : null
  );
  useEffect(() => {
    const storage = getClientBootstrapService().getStorage();
    if (typeof setCurationStorage === 'function') setCurationStorage(storage);
    if (!collection || !categoryId || !category) { setCuratedCategory(null); return; }
    if (typeof hasTmdbCurationCredential !== 'function' || !hasTmdbCurationCredential()) return;
    const cached = typeof getCachedCuratedCategory === 'function' ? getCachedCuratedCategory(snapshot, kind, categoryId) : null;
    if (cached?.length) { setCuratedCategory(cached); return; }
    const controller = new AbortController();
    if (typeof curateCategoryFromCatalog === 'function') {
      void curateCategoryFromCatalog(kind, categoryId, category.name, readModel, toViewModel, storage, 48, controller.signal)
        .then(next => { if (!controller.signal.aborted && next.length) setCuratedCategory(next); })
        .catch(() => {});
    }
    return () => controller.abort();
  }, [collection, categoryId, category, snapshot, kind, readModel, toViewModel]);
  const ordered = useMemo(() => {
    const base = orderCategoryItems(browse.items.map(toViewModel), heading, collection ? gridSeed : seed);
    if (!collection || !curatedCategory?.length) return base;
    const curatedIds = new Set(curatedCategory.map(item => item.id));
    return [...curatedCategory, ...base.filter(item => !curatedIds.has(item.id))];
  }, [browse.items, toViewModel, heading, seed, collection, gridSeed, curatedCategory]);
  const [seenOrder,setSeenOrder]=useState<{key:string;ids:string[]}>({key:'',ids:[]});
  const orderKey=JSON.stringify([snapshot,kind,categoryId,Boolean(curatedCategory?.length)]);
  const items=useMemo(()=>{
    if(!collection||seenOrder.key!==orderKey)return ordered;
    const byId=new Map(ordered.map(item=>[item.id,item])),retained=seenOrder.ids.filter(id=>byId.has(id)),known=new Set(retained);
    return [...retained.map(id=>byId.get(id)!),...ordered.filter(item=>!known.has(item.id))];
  },[ordered,collection,seenOrder,orderKey]);
  useEffect(()=>{if(collection)setSeenOrder(previous=>previous.key===orderKey&&previous.ids.length===items.length&&previous.ids.every((id,index)=>id===items[index].id)?previous:{key:orderKey,ids:items.map(item=>item.id)});},[collection,items,orderKey]);
  const recentSeries = useSeriesHighlights();
  const heroItems = useMemo(() => movie ? items : prioritizeSeries(recentSeries, items, 48, category?.name), [movie, recentSeries, items, category?.name]);
  const railService = useMemo(() => new SegmentedBrowseService(getClientBootstrapService().getStorage(), snapshot), [snapshot]);
  const previewIndex = useCategoryPreviews(readModel, getClientBootstrapService().getStorage(), kind);
  const [queue] = useState(() => new SimpleRailQueue(2));
  const disposal = useRef<{ service: SegmentedBrowseService; timer: ReturnType<typeof setTimeout> }>();
  const warming = useRef<AbortController>();
  const warmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    warming.current = controller;
    return () => {
      if (warmTimerRef.current !== null) {
        clearTimeout(warmTimerRef.current);
        warmTimerRef.current = null;
      }
      controller.abort();
    };
  }, [kind, categoryId, snapshot]);
  useEffect(() => {
    if (disposal.current?.service === railService) clearTimeout(disposal.current.timer);
    return () => { disposal.current = { service: railService, timer: setTimeout(() => railService.dispose(), 0) }; };
  }, [railService]);
  const rails = useMemo(() => categories.map(cat => ({
    category: cat,
    initialItems: (movie ? readModel.moviesByCategoryId.get(cat.id) : readModel.seriesByCategoryId.get(cat.id))
      ?.slice(0, 20).map(toViewModel),
  })), [categories, movie, readModel, toViewModel]);
  const categoryCards = useMemo(() => rails.map(({ category: cat, initialItems }) => {
    const sample = initialItems?.find(it => Boolean(it.backdropUri || it.posterUri));
    return { id: cat.id, name: cat.name, backdropUri: sample?.backdropUri || sample?.posterUri };
  }), [rails]);
  const [curatedFeatured, setCuratedFeatured] = useState<CatalogItemViewModel[] | null>(() =>
    !collection && typeof getCachedCuratedFeatured === 'function' ? getCachedCuratedFeatured(snapshot, kind) : null
  );
  useEffect(() => {
    if (collection) return;
    const storage = getClientBootstrapService().getStorage();
    if (typeof setCurationStorage === 'function') setCurationStorage(storage);
    const cached = typeof getCachedCuratedFeatured === 'function' ? getCachedCuratedFeatured(snapshot, kind) : null;
    if (cached?.length) { setCuratedFeatured(cached); return; }
    if (typeof hasTmdbCurationCredential !== 'function' || !hasTmdbCurationCredential()) return;
    const controller = new AbortController();
    const onReady = () => {
      const next = typeof getCachedCuratedFeatured === 'function' ? getCachedCuratedFeatured(snapshot, kind) : null;
      if (next?.length) setCuratedFeatured(next);
    };
    window.addEventListener(TMDB_CURATION_EVENT, onReady);
    if (typeof curateFeaturedFromCatalog === 'function') {
      void curateFeaturedFromCatalog(kind, readModel, toViewModel, storage, controller.signal)
        .then(next => { if (!controller.signal.aborted && next.length) setCuratedFeatured(next); })
        .catch(() => {});
    }
    return () => { controller.abort(); window.removeEventListener(TMDB_CURATION_EVENT, onReady); };
  }, [collection, snapshot, kind, readModel, toViewModel]);
  const featured = useMemo(() => {
    if (collection) return [];
    const base = curatedFeatured?.length
      ? curatedFeatured
      : (movie ? readModel.catalog.movies : readModel.catalog.series).slice(0, 20).map(toViewModel);
    return movie ? base : prioritizeSeries(recentSeries, base, 20);
  }, [collection, movie, readModel, toViewModel, recentSeries, curatedFeatured]);
  const renderRail = ({ category: cat, initialItems }: typeof rails[number]) => <AsyncCategoryRail key={`${snapshot}:${kind}:${cat.id}`}
    id={`browse-${kind}-${cat.id}`} title={cat.name} kind={kind} categoryId={cat.id} initialItems={initialItems}
    readModel={readModel} browseService={railService} queue={queue} maxItems={20} loadWhenVisible
    previewIndex={previewIndex} expansionContext={kind}
    onItemClick={onSelectItem}/>;
  const warmCategory = useCallback((id: string) => {
    if (warmTimerRef.current !== null) clearTimeout(warmTimerRef.current);
    warmTimerRef.current = setTimeout(() => {
      warmTimerRef.current = null;
      const signal = warming.current?.signal;
      if (signal?.aborted) return;
      void browse.prefetchCategory(id, movie && isReleaseCategory(readModel.categoryById.get(id)?.name || '') ? 'source-desc' : 'source').then(rows => {
        if (signal?.aborted) return;
        prefetchCatalogArtwork(orderCategoryItems(rows.map(toViewModel), readModel.categoryById.get(id)?.name || '', seed), signal);
      }).catch(() => {});
    }, 180);
  }, [browse.prefetchCategory, toViewModel, readModel, seed, movie]);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const frame = requestAnimationFrame(() => {
      const target = collection ? element.querySelector<HTMLElement>('.hero-actions .focusable-item, .rail-view-all, .media-card') : element;
      (target || element).focus({ preventScroll: true });
      for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
        ancestor.scrollTop = 0; ancestor.scrollLeft = 0;
      }
      if (document.scrollingElement) { document.scrollingElement.scrollTop = 0; document.scrollingElement.scrollLeft = 0; }
    });
    return () => cancelAnimationFrame(frame);
  }, [kind, categoryId, snapshot]);

  const noun = movie ? 'filme' : 'série';
  const plural = movie ? 'filmes' : 'séries';
  const subtitle = browse.totalIsExact !== false
    ? `${browse.totalAvailable} ${browse.totalAvailable === 1 ? `${noun} disponível` : `${plural} disponíveis`} no catálogo local`
    : items.length ? `${items.length} ${plural} carregados` : 'Carregando categoria…';

  return <main ref={root} tabIndex={-1} className={`page-container ${movie ? 'movies-page' : 'series-page'} ${collection ? `category-collection-page${category ? '' : ' category-collection-page--missing'}` : 'category-rails-page'}`}
    data-card-expansion-page={!collection ? kind : undefined} data-browse-kind={kind} data-category-id={categoryId}>
    {!collection && <CardExpansionHost view={kind}/>}
    <div className="page-header"><h1 className="page-title">{heading}</h1><p className="page-subtitle">{collection && !category ? 'Esta categoria não está disponível no catálogo ativo.' : subtitle}</p></div>
    {!collection ? <BrowseHero key={`${snapshot}:${kind}`} readModel={readModel} storage={getClientBootstrapService().getStorage()}
      contentKind={movie ? 'movie' : 'series'} onSelect={onSelectItem}/>
      : category && <CategoryHero key={`${snapshot}:${categoryId}`} items={heroItems} onSelect={onSelectItem} {...heroPlayback}/>}
    {collection ? category && <VirtualCatalogGrid key={`${snapshot}:${kind}:${categoryId}`} items={items} onItemClick={onSelectItem}
      emptyMessage={browse.failed ? 'Não foi possível carregar esta categoria.' : browse.loading ? 'Preparando catálogo…' : `Nenhum ${noun} encontrado nesta categoria.`}
      hasMoreRemote={browse.hasMore} isLoadingRemote={browse.loading} onLoadMoreRemote={browse.loadNext} autoLoadMore loadMoreFailed={browse.failed}/>
      : <div className="category-rails-container">
        <CategoryCarouselRail
          id={`browse-${kind}-categories-carousel`}
          title={movie ? 'Categorias de Filmes' : 'Categorias de Séries'}
          categories={categoryCards}
          kind={kind}
          previewIndex={previewIndex}
          onSelectCategory={(id) => onSelectCategory(id)}
          onFocusCategory={warmCategory}
        />
        {movie && rails.filter(rail => isReleaseCategory(rail.category.name)).map(renderRail)}
        {featured.length > 0 && <MediaRail expansionContext={movie?'movies':'series'} id={`browse-featured-${kind}`} title={movie ? 'Filmes em Destaque' : 'Séries em Destaque'}
          items={featured} preserveOrder onItemClick={onSelectItem}/>}
        {rails.filter(rail => !movie || !isReleaseCategory(rail.category.name)).map(renderRail)}
        {!categories.length && <p className="catalog-grid-empty">Nenhuma categoria disponível neste catálogo.</p>}
      </div>}
  </main>;
}
