import React from 'react';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import { Artwork } from './Artwork.tsx';
import { displayArtworkUri } from '../../artwork/artwork-uri.ts';
import { loadImage } from '../../artwork/image-load-queue.ts';
import { useContentBadge } from './NewContentProvider.tsx';
import { useCardGenres } from '../hooks/useCardGenres.ts';
import { useParentalControl } from '../hooks/useParentalControl.ts';
import { canShowParentalItem } from '../../parental/parental-content.ts';
import { artworkCategoryContext } from '../../artwork/tmdb-metadata.service.ts';
import { useParentalClassification } from '../hooks/useParentalClassification.ts';

interface MediaCardProps {
  showKindBadge?: boolean;
  parentalEditor?: boolean;
  item: CatalogItemViewModel;
  onClick: (item: CatalogItemViewModel) => void;
  className?: string;
  onFocus?: () => void;
  prepareArtwork?: boolean;
  startupArtwork?: boolean;
  railIndex?: number;
  horizontal?: boolean;
  subtitleOverride?: string;
  loading?: boolean;
}

export const MediaCard = React.memo<MediaCardProps>(function MediaCard({
  item,
  onClick,
  showKindBadge=false,
  className = '',
  onFocus,
  prepareArtwork=true,
  startupArtwork=false,
  parentalEditor=false,
  railIndex,
  horizontal=false,
  subtitleOverride,
  loading=false,
}) {
  const parental = useParentalControl();
  const badge = useContentBadge(item.kind, item.title);
  const { ref, genres, visible } = useCardGenres(item);
  useParentalClassification(item, visible && !(parentalEditor && parental.admin));
  const posterUri =
    item.posterUri ||
    (item as any).posterUrl ||
    (item as any).logo ||
    (item as any).cover ||
    (item as any).poster ||
    (item as any).stream_icon ||
    '';

  if (!(parentalEditor && parental.admin) && !canShowParentalItem(item)) return null;

  return (
    <button
      ref={ref}
      type="button"
      className={`focusable-item media-card ${horizontal ? 'media-card--horizontal ' : ''}${loading ? 'media-card--loading ' : ''}${className}`}
      aria-busy={loading || undefined}
      onClick={event=>{event?.currentTarget?.dispatchEvent(new CustomEvent('xandeflix:card-leave',{bubbles:true}));onClick(item);}}
      onFocus={event=>{const uri=displayArtworkUri(horizontal?(item.backdropUri||posterUri):posterUri,horizontal?'backdrop':'poster');if(uri)void loadImage(uri,true);onFocus?.();event?.currentTarget?.dispatchEvent(new CustomEvent('xandeflix:card-focus',{bubbles:true,detail:{item}}));}}
      onBlur={event=>event.currentTarget.dispatchEvent(new CustomEvent('xandeflix:card-leave',{bubbles:true}))}
      aria-label={`${item.title}${item.yearFormatted ? ` (${item.yearFormatted})` : ''} - ${item.kind === 'movie' ? 'Filme' : 'Série'}${badge ? ` - ${badge}` : ''}`}
      data-startup-artwork={startupArtwork || undefined}
      data-catalog-item={`${item.kind}:${item.id}`}
      data-rail-index={railIndex}
      data-card-preview-identity={`${item.kind}:${item.id}:${item.externalIds?.tmdbId||''}:${item.title}:${item.yearFormatted||''}`}
    >
      <div className="media-card-poster-wrapper">
        {horizontal ? (
          <Artwork uri={item.backdropUri} fallbackUri={posterUri} title={item.title} kind="backdrop" tmdbBackdropOnly className="media-card-poster"
            prepare={prepareArtwork}
            startup={startupArtwork}
            identity={{ kind: item.kind, title: item.title, year: item.yearFormatted, tmdbId: item.externalIds?.tmdbId,
              ...(item.kind === 'series' ? artworkCategoryContext(item.categoryLabels, item.hasEpisodes) : {}) }} />
        ) : (
          <Artwork uri={posterUri} title={item.title} kind="poster" className="media-card-poster"
            prepare={prepareArtwork}
            startup={startupArtwork}
            identity={{ kind: item.kind, title: item.title, year: item.yearFormatted, tmdbId: item.externalIds?.tmdbId,
              ...(item.kind === 'series' ? artworkCategoryContext(item.categoryLabels, item.hasEpisodes) : {}) }} />
        )}
        {showKindBadge && <span className="media-card-kind-badge">{item.kind==='movie'?'Filme':'Série'}</span>}
        {item.yearFormatted && <div className={`media-card-year${badge ? ' media-card-year--with-new' : ''}`}>{item.yearFormatted}</div>}
        {badge && <span className="media-card-new-badge" aria-hidden="true">{badge}</span>}
      </div>
      <div className="media-card-info">
        {loading ? (
          <div className="media-card-loading-state" role="status" aria-live="polite">
            <span className="media-card-loading-label">
              <span className="media-card-loading-spinner" aria-hidden="true" />
              Carregando...
            </span>
            <span className="media-card-loading-bar" aria-hidden="true">
              <span className="media-card-loading-bar-fill" />
            </span>
          </div>
        ) : (
          <>
            <h3 className="media-card-title">{item.title}</h3>
            {(subtitleOverride || genres.length > 0) && (
              <p className="media-card-genres">{subtitleOverride || genres.slice(0, 2).join(' • ')}</p>
            )}
          </>
        )}
      </div>
    </button>
  );
});
