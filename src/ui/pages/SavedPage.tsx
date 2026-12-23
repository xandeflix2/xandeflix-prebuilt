/**
 * Xandeflix Prebuilt — SavedPage (Salvos / Favoritos)
 *
 * Exibe rapidamente todos os filmes, séries e canais ao vivo marcados como
 * Favoritos pelo usuário, reutilizando os stores locais existentes sem rede.
 */

import React, { useEffect, useMemo, useState } from 'react';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import type { LiveChannel } from '../../catalog/live/live-tv.types.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import { getClientBootstrapService } from '../../bootstrap/client.ts';
import { LiveCatalogService } from '../../catalog/live/live-catalog.service.ts';
import { liveFavorites, liveFavoriteScope } from '../../playback/live-favorites.ts';
import { resolveLiveFavoriteCategory } from '../../playback/live-favorite-category.ts';
import { seriesPersonalStore } from '../series-personal.store.ts';
import {
  residentFavoriteTitles,
  resolveFavoriteTitles,
  type FavoriteTitleBinding,
} from '../favorite-title-resolution.ts';
import { CatalogGrid } from '../components/CatalogGrid.tsx';
import { Artwork } from '../components/Artwork.tsx';

type SavedTab = 'all' | 'movie' | 'series' | 'live';

interface SavedPageProps {
  readModel: CatalogReadModel;
  onSelectItem: (item: CatalogItemViewModel) => void;
  onSelectLive?: (channelId: string) => void;
}

const itemKey = (item: CatalogItemViewModel) => `${item.kind}:${item.id}`;

export const SavedPage: React.FC<SavedPageProps> = ({
  readModel,
  onSelectItem,
  onSelectLive,
}) => {
  const [tab, setTab] = useState<SavedTab>('all');
  const [records, setRecords] = useState(() => seriesPersonalStore.favorites());
  const [bindings, setBindings] = useState<FavoriteTitleBinding[]>(() =>
    residentFavoriteTitles(records, readModel),
  );
  const [loadingTitles, setLoadingTitles] = useState(() => records.length > 0);
  const [failedTitles, setFailedTitles] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [liveChannels, setLiveChannels] = useState<LiveChannel[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(
    () => seriesPersonalStore.subscribe(() => setRecords(seriesPersonalStore.favorites())),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    setBindings(residentFavoriteTitles(records, readModel));
    setFailedTitles(false);
    setLoadingTitles(records.length > 0);
    if (!records.length) return () => controller.abort();

    const timer = window.setTimeout(() => {
      void resolveFavoriteTitles(
        records,
        readModel,
        getClientBootstrapService().getStorage(),
        controller.signal,
      )
        .then((resolved) => {
          if (!controller.signal.aborted) setBindings(resolved);
        })
        .catch(() => {
          if (!controller.signal.aborted) setFailedTitles(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingTitles(false);
        });
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [readModel, records, retryToken]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingLive(true);
    void LiveCatalogService.loadLiveCatalog(false, true)
      .then(async (liveCatalog) => {
        if (controller.signal.aborted || !liveCatalog) return;
        const manifest = await getClientBootstrapService().getStorage().readActiveManifest();
        const sourceId = (manifest as { metadata?: { sourceId?: string } } | null)?.metadata?.sourceId;
        if (controller.signal.aborted || !sourceId) return;
        const scope = liveFavoriteScope(sourceId);
        const keys = liveFavorites.keys(scope);
        if (!keys.size) {
          setLiveChannels([]);
          return;
        }
        const port = {
          loadPage: (id: string, offset: number, size: number) =>
            LiveCatalogService.loadChannelPageForGroup(id, offset, size),
          activeSnapshot: async () => (await LiveCatalogService.loadLiveCatalog())?.snapshotId,
        };
        const resolved = await resolveLiveFavoriteCategory(
          liveCatalog,
          keys,
          port,
          controller.signal,
        );
        if (!controller.signal.aborted) setLiveChannels(resolved);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLiveChannels([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingLive(false);
      });
    return () => controller.abort();
  }, [readModel.catalog.metadata.snapshotId]);

  const allVodItems = useMemo(
    () =>
      bindings.map((binding) =>
        binding.kind === 'movie'
          ? movieToViewModel(readModel, binding.item as Parameters<typeof movieToViewModel>[1])
          : seriesToViewModel(readModel, binding.item as Parameters<typeof seriesToViewModel>[1]),
      ),
    [bindings, readModel],
  );

  const movieItems = useMemo(
    () => allVodItems.filter((item) => item.kind === 'movie'),
    [allVodItems],
  );
  const seriesItems = useMemo(
    () => allVodItems.filter((item) => item.kind === 'series'),
    [allVodItems],
  );

  const visibleVodItems =
    tab === 'movie' ? movieItems : tab === 'series' ? seriesItems : tab === 'all' ? allVodItems : [];
  const showLiveSection = (tab === 'all' || tab === 'live') && liveChannels.length > 0;
  const totalCount = allVodItems.length + liveChannels.length;
  const isLoading = (loadingTitles && allVodItems.length === 0) || (tab === 'live' && loadingLive);
  const isEmpty = !isLoading && visibleVodItems.length === 0 && !showLiveSection;

  return (
    <main className="page-container saved-page" aria-label="Conteúdos Salvos">
      <header className="saved-page-header">
        <div className="saved-page-title-row">
          <h1 className="saved-page-heading">Salvos</h1>
          {totalCount > 0 && (
            <span className="saved-page-count">
              {totalCount} {totalCount === 1 ? 'item' : 'itens'}
            </span>
          )}
        </div>

        <div className="saved-page-tabs" role="tablist" aria-label="Filtrar salvos">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`focusable-item saved-tab-chip${tab === 'all' ? ' active' : ''}`}
            onClick={() => setTab('all')}
          >
            Todos ({totalCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'movie'}
            className={`focusable-item saved-tab-chip${tab === 'movie' ? ' active' : ''}`}
            onClick={() => setTab('movie')}
          >
            Filmes ({movieItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'series'}
            className={`focusable-item saved-tab-chip${tab === 'series' ? ' active' : ''}`}
            onClick={() => setTab('series')}
          >
            Séries ({seriesItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'live'}
            className={`focusable-item saved-tab-chip${tab === 'live' ? ' active' : ''}`}
            onClick={() => setTab('live')}
          >
            TV ao vivo ({liveChannels.length})
          </button>
        </div>
      </header>

      {failedTitles && (
        <p className="saved-page-notice" role="alert">
          Não foi possível consultar todos os favoritos.{' '}
          <button
            type="button"
            className="focusable-item btn-secondary"
            onClick={() => setRetryToken((v) => v + 1)}
          >
            Tentar novamente
          </button>
        </p>
      )}

      {isLoading ? (
        <div className="saved-page-empty" role="status" aria-live="polite">
          <div className="search-results-spinner" aria-hidden="true" />
          <p className="saved-page-empty-title">Carregando seus conteúdos salvos...</p>
        </div>
      ) : isEmpty ? (
        <div className="saved-page-empty" role="status">
          <span className="saved-page-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21z" />
            </svg>
          </span>
          <h2 className="saved-page-empty-title">Nenhum conteúdo salvo</h2>
          <p className="saved-page-empty-subtitle">
            Abra um filme, série ou canal ao vivo e clique em <strong>Favoritos</strong> para acessá-lo rapidamente por aqui.
          </p>
        </div>
      ) : (
        <div className="saved-page-sections">
          {visibleVodItems.length > 0 && (
            <section className="saved-page-section" aria-label="Filmes e Séries salvos">
              {showLiveSection && (
                <h2 className="saved-section-title">Filmes e Séries</h2>
              )}
              <CatalogGrid
                items={visibleVodItems}
                getItemKey={itemKey}
                onItemClick={onSelectItem}
                autoLoadMore
              />
            </section>
          )}

          {showLiveSection && (
            <section className="saved-page-section" aria-label="Canais ao vivo salvos">
              <h2 className="saved-section-title">Canais ao vivo</h2>
              <div className="saved-live-grid">
                {liveChannels.map((channel) => (
                  <button
                    key={channel.id}
                    type="button"
                    className="focusable-item saved-live-card"
                    onClick={() => onSelectLive?.(channel.id)}
                    disabled={!onSelectLive}
                  >
                    <div className="saved-live-logo-wrap">
                      <Artwork
                        uri={channel.logo}
                        title={channel.name}
                        kind="poster"
                        className="saved-live-logo"
                        prepare={false}
                      />
                      <span className="saved-live-badge">AO VIVO</span>
                    </div>
                    <span className="saved-live-name">{channel.name}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
};
