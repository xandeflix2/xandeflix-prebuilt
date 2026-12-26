import {CardExpansionHost} from '../components/CardExpansion.tsx';
/**
 * Xandeflix Prebuilt — HomePage Component (Pre-Gate B Dynamic Expansion)
 *
 * Tela inicial com suporte a expansão dinâmica de todas as categorias de filmes e séries,
 * combinando renderização imediata do first-fold e carregamento assíncrono em fila com parada rápida.
 *
 * Princípios:
 * - BOUNDED MEMORY: Limite estrito de 20 itens por faixa horizontal (evita sobrecarga de heap).
 * - NON-BLOCKING IO: Concorrência controlada de I/O em fila para hardware restrito (1 GB RAM).
 * - ZERO REDE: Consumo estritamente local do catálogo segmentado.
 * - FOCUS SAFETY: Sem focus traps; classes .focusable-item preservadas em todas as faixas carregadas.
 */

import React, { useMemo, useRef, useState } from 'react';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import { SegmentedBrowseService, type BrowseKind } from '../../catalog/segmented-browse.service.ts';
import { getClientBootstrapService } from '../../bootstrap/client.ts';
import { HomeHero } from '../components/HomeHero.tsx';
import { useHeroPlayback } from '../hooks/useHeroPlayback.ts';
import { RecentTitles } from '../components/RecentTitles.tsx';
import { FavoriteTitles } from '../components/FavoriteTitles.tsx';
import { useHomeHero } from '../hooks/useHomeHero.ts';
import { MediaRail } from '../components/MediaRail.tsx';
import { CategoryCarouselRail } from '../components/CategoryCarouselRail.tsx';
import { Top10BrazilRail } from '../components/Top10BrazilRail.tsx';
import { AsyncCategoryRail, SimpleRailQueue } from '../components/AsyncCategoryRail.tsx';
import { VirtualizedHomeRails, type VirtualRailSlot } from '../components/VirtualizedHomeRails.tsx';
import { shouldEnableFireTvRailVirtualization } from '../firetv-rail-window.ts';
import { EmptyState } from '../components/EmptyState.tsx';
import { useCategoryPreviews } from '../hooks/useCategoryPreviews.ts';
import { StartupArtworkPreparation } from '../components/StartupArtworkPreparation.tsx';
import { isReleaseCategory, curateInitialItemsSync } from '../../catalog/category-presentation.ts';
import type { HomeCollectionId } from './HomeCollectionPage.tsx';
import { useSeriesHighlights } from '../hooks/useSeriesHighlights.ts';
import { prioritizeSeries } from '../../catalog/series-content-updates.ts';
import { useFeaturedRotation } from '../hooks/useFeaturedRotation.ts';
import { selectStartupPosters } from '../../artwork/startup-catalog-preview.ts';

interface HomePageProps {
  readModel: CatalogReadModel;
  onSelectItem: (item: CatalogItemViewModel) => void;
  onSelectCategory: (kind: BrowseKind, id: string) => void;
  onSelectCollection: (id: HomeCollectionId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ readModel, onSelectItem, onSelectCategory, onSelectCollection: _onSelectCollection }) => {
  const root = useRef<HTMLElement>(null);
  const [preparingArtwork, setPreparingArtwork] = useState(false);
  const browseService = useMemo(
    () => new SegmentedBrowseService(getClientBootstrapService().getStorage(), readModel.catalog.metadata.snapshotId),
    [readModel.catalog.metadata.snapshotId]
  );

  const queue = useMemo(() => new SimpleRailQueue(2), []);

  const storage = getClientBootstrapService().getStorage();
  const previewIndex = useCategoryPreviews(readModel, storage);
  const hero = useHomeHero(readModel, storage);
  const heroPlayback = useHeroPlayback(readModel);
  const recentSeries = useSeriesHighlights();

  // Faixas em destaque (first-fold imediato)
  const featured = useFeaturedRotation(readModel, storage, browseService);
  const featuredMovies = featured.movies;
  const startupPosters = useMemo(() => selectStartupPosters(readModel.catalog.movies.slice(0, 100).map(movie => {
    const item = movieToViewModel(readModel, movie);
    return { id: item.id, title: item.title, posterUri: item.posterUri, category: item.categoryLabels.join(' ') };
  })), [readModel]);

  const featuredSeries = useMemo(
    () => prioritizeSeries(recentSeries.slice(0, 4), featured.series, 20),
    [featured.series, recentSeries]
  );

  // Categorias canônicas por tipo
  const movieCategories = useMemo(
    () => {
      const categories = readModel.getCategoriesForKind('movie');
      return [
        ...categories.filter(category => isReleaseCategory(category.name)),
        ...categories.filter(category => !isReleaseCategory(category.name)),
      ];
    },
    [readModel]
  );

  const seriesCategories = useMemo(
    () => readModel.getCategoriesForKind('series'),
    [readModel]
  );

  const movieCategoryCards = useMemo(
    () => movieCategories.map((cat) => {
      const sample = readModel.moviesByCategoryId.get(cat.id)?.find((m) => {
        const vm = movieToViewModel(readModel, m);
        return Boolean(vm.backdropUri || vm.posterUri);
      });
      const vm = sample ? movieToViewModel(readModel, sample) : null;
      return { id: cat.id, name: cat.name, backdropUri: vm?.backdropUri || vm?.posterUri };
    }),
    [movieCategories, readModel]
  );

  const seriesCategoryCards = useMemo(
    () => seriesCategories.map((cat) => {
      const sample = readModel.seriesByCategoryId.get(cat.id)?.find((s) => {
        const vm = seriesToViewModel(readModel, s);
        return Boolean(vm.backdropUri || vm.posterUri);
      });
      const vm = sample ? seriesToViewModel(readModel, sample) : null;
      return { id: cat.id, name: cat.name, backdropUri: vm?.backdropUri || vm?.posterUri };
    }),
    [seriesCategories, readModel]
  );

  const renderMovieCategory = (cat: (typeof movieCategories)[number], index: number) => {
    const rawCatMovies = readModel.moviesByCategoryId.get(cat.id);
    const initial = rawCatMovies
      ? (isReleaseCategory(cat.name) ? rawCatMovies.slice(0, 20) : curateInitialItemsSync('movies', cat.name, rawCatMovies, 20))
          .map((m) => movieToViewModel(readModel, m))
      : undefined;
    return (
      <AsyncCategoryRail
        key={`${readModel.catalog.metadata.snapshotId}-cat-movie-${cat.id}`}
        id={`rail-cat-${cat.id}-movie`}
        title={cat.name}
        expansionContext="home"
        kind="movies"
        categoryId={cat.id}
        initialItems={initial}
        readModel={readModel}
        browseService={browseService}
        queue={queue}
        loadWhenVisible
        progressive
        previewIndex={previewIndex}
        onItemClick={onSelectItem}
        startupArtworkCount={preparingArtwork && index === 0 ? 8 : 0}
      />
    );
  };

  const isEmpty =
    readModel.catalog.movies.length === 0 &&
    readModel.catalog.series.length === 0;

  if (isEmpty) {
    return (
      <main className="page-container">
        <EmptyState message="Nenhum filme ou série disponível no catálogo ativo atual." />
      </main>
    );
  }

  const fireTvVirtualized = useMemo(() => {
    if (typeof document === 'undefined' || typeof navigator === 'undefined') return false;
    return shouldEnableFireTvRailVirtualization(
      document.documentElement.dataset.deviceModel ?? null,
      navigator.userAgent ?? '',
    );
  }, []);

  const homeRailSlots: VirtualRailSlot[] = [
    {
      id: 'rail-movie-categories-carousel',
      kind: 'carousel',
      render: () => (
        <CategoryCarouselRail
          id="rail-movie-categories-carousel"
          title="Categorias de Filmes"
          categories={movieCategoryCards}
          kind="movies"
          previewIndex={previewIndex}
          onSelectCategory={(categoryId) => onSelectCategory('movies', categoryId)}
        />
      ),
    },
    ...movieCategories
      .map((cat, index) => (isReleaseCategory(cat.name) ? {
        id: `rail-cat-${cat.id}-movie`,
        kind: 'media' as const,
        render: () => renderMovieCategory(cat, index),
      } : null))
      .filter((s): s is NonNullable<typeof s> => s !== null),
    {
      id: 'rail-top10-brazil',
      kind: 'top10',
      render: () => (
        <Top10BrazilRail
          readModel={readModel}
          storage={storage}
          onItemClick={onSelectItem}
        />
      ),
    },
    {
      id: 'rail-recent-titles',
      kind: 'compact',
      render: () => <RecentTitles readModel={readModel} />,
    },
    ...(featuredMovies.length > 0 ? [{
      id: 'rail-movies',
      kind: 'media' as const,
      render: () => (
        <MediaRail expansionContext="home"
          id="rail-movies"
          title="Filmes em Destaque"
          items={featuredMovies}
          preserveOrder
          onItemClick={onSelectItem}
          startupArtworkCount={preparingArtwork ? 8 : 0}
        />
      ),
    }] : []),
    {
      id: 'rail-series-categories-carousel',
      kind: 'carousel',
      render: () => (
        <CategoryCarouselRail
          id="rail-series-categories-carousel"
          title="Categorias de Séries"
          categories={seriesCategoryCards}
          kind="series"
          previewIndex={previewIndex}
          onSelectCategory={(categoryId) => onSelectCategory('series', categoryId)}
        />
      ),
    },
    ...(featuredSeries.length > 0 ? [{
      id: 'rail-series',
      kind: 'media' as const,
      render: () => (
        <MediaRail expansionContext="home"
          id="rail-series"
          title="Séries em Destaque"
          items={featuredSeries}
          preserveOrder
          onItemClick={onSelectItem}
          startupArtworkCount={preparingArtwork ? 8 : 0}
        />
      ),
    }] : []),
    {
      id: 'rail-favorite-titles',
      kind: 'compact',
      render: () => <FavoriteTitles readModel={readModel} onSelectItem={onSelectItem} />,
    },
    ...movieCategories
      .map((cat, index) => (!isReleaseCategory(cat.name) ? {
        id: `rail-cat-${cat.id}-movie`,
        kind: 'media' as const,
        render: () => renderMovieCategory(cat, index),
      } : null))
      .filter((s): s is NonNullable<typeof s> => s !== null),
    ...seriesCategories.map((cat, index) => ({
      id: `rail-cat-${cat.id}-series`,
      kind: 'media' as const,
      render: () => {
        const initial = readModel.seriesByCategoryId
          .get(cat.id)
          ?.slice(0, 20)
          .map((s) => seriesToViewModel(readModel, s));
        return (
          <AsyncCategoryRail
            key={`${readModel.catalog.metadata.snapshotId}-cat-series-${cat.id}`}
            id={`rail-cat-${cat.id}-series`}
            title={cat.name}
            expansionContext="home"
            kind="series"
            categoryId={cat.id}
            initialItems={initial}
            readModel={readModel}
            browseService={browseService}
            queue={queue}
            loadWhenVisible
            progressive
            previewIndex={previewIndex}
            onItemClick={onSelectItem}
            startupArtworkCount={preparingArtwork && index === 0 ? 8 : 0}
          />
        );
      },
    })),
  ];

  return (
    <main ref={root} className="page-container home-page" data-card-expansion-page="home">
      <CardExpansionHost view="home"/>
      <StartupArtworkPreparation root={root} snapshot={readModel.catalog.metadata.snapshotId} posters={startupPosters} onPreparing={setPreparingArtwork}/>
      <HomeHero {...hero} {...heroPlayback} options={hero.candidates} onSelect={onSelectItem} />

      <VirtualizedHomeRails
        enabled={fireTvVirtualized}
        snapshotId={readModel.catalog.metadata.snapshotId}
        rails={homeRailSlots}
      />
    </main>
  );
};
