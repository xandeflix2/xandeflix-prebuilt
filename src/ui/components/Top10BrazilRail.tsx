/**
 * Xandeflix Prebuilt — Top10BrazilRail Component
 *
 * Faixa "Top 10 no Brasil" no formato Prime Video:
 * - Número do ranking (1..10) em silhueta/contorno por trás do canto inferior esquerdo do card horizontal.
 * - Prioriza títulos em alta no TMDB disponíveis no catálogo local.
 * - Preenche slots restantes aleatoriamente (seed estável por sessão) com lançamentos de 2026 (fallback: mais recentes).
 */

import React, { useEffect, useMemo, useState } from 'react';
import type { CatalogReadModel } from '../../catalog/catalog-read-model.ts';
import type { CatalogItemViewModel } from '../../catalog/catalog-view-model.ts';
import type { LocalCatalogStorage } from '../../bootstrap/storage/storage.interface.ts';
import { movieToViewModel, seriesToViewModel } from '../../catalog/catalog-selectors.ts';
import {
  curateTop10BrazilFromCatalog,
  getCachedTop10Brazil,
  extractItemYear,
  normalizeCuratedTitle,
} from '../../catalog/tmdb-curation.service.ts';
import { isSingleEpisodeEntry } from '../../catalog/series-content-updates.ts';
import { heroArtworkIdentity } from '../../artwork/hero-artwork.service.ts';
import { canShowParentalItem } from '../../parental/parental-content.ts';
import { useParentalControl } from '../hooks/useParentalControl.ts';
import { usePhoneLayout } from '../hooks/usePhoneLayout.ts';
import { DetailBackdrop } from './DetailBackdrop.tsx';
import { Artwork } from './Artwork.tsx';

interface Top10BrazilRailProps {
  readModel: CatalogReadModel;
  storage?: LocalCatalogStorage | null;
  onItemClick: (item: CatalogItemViewModel) => void;
}

export const Top10BrazilRail = React.memo<Top10BrazilRailProps>(function Top10BrazilRail({
  readModel,
  storage,
  onItemClick,
}) {
  const parental = useParentalControl();
  const isPhone = usePhoneLayout();
  const snapshotId = readModel.catalog.metadata.snapshotId;
  const [curatedTop10, setCuratedTop10] = useState<CatalogItemViewModel[] | null>(
    () => getCachedTop10Brazil(snapshotId)
  );

  useEffect(() => {
    const cached = getCachedTop10Brazil(snapshotId);
    if (cached && cached.length > 0) {
      setCuratedTop10(cached);
      return;
    }
    const controller = new AbortController();
    void curateTop10BrazilFromCatalog(
      readModel,
      (m) => movieToViewModel(readModel, m),
      (s) => seriesToViewModel(readModel, s),
      storage,
      controller.signal
    )
      .then((items) => {
        if (!controller.signal.aborted && items.length > 0) {
          setCuratedTop10(items);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [readModel, snapshotId, storage]);

  const rankedItems = useMemo(() => {
    const selected: CatalogItemViewModel[] = [];
    const seenIds = new Set<string>();
    const seenTitles = new Set<string>();

    const tryAdd = (item: CatalogItemViewModel): boolean => {
      if (selected.length >= 10) return false;
      if (!canShowParentalItem(item)) return false;
      if (item.kind === 'series' && isSingleEpisodeEntry(item.title)) return false;
      const key = `${item.kind}:${item.id}`;
      const titleKey = normalizeCuratedTitle(item.title);
      if (seenIds.has(key) || (titleKey && seenTitles.has(titleKey))) return false;
      seenIds.add(key);
      if (titleKey) seenTitles.add(titleKey);
      selected.push(item);
      return true;
    };

    // 1. Official TMDB Brazil Top 10 matched strictly against the user's catalog (deterministic order across all devices)
    if (curatedTop10 && curatedTop10.length > 0) {
      for (const item of curatedTop10) {
        if (selected.length >= 10) break;
        tryAdd(item);
      }
    }

    // 2. Deterministic 2026 fallback (identical across phone, tablet and Fire TV) while TMDB loads or if < 10 matches exist
    if (selected.length < 10) {
      const fallbackPool: Array<{ item: CatalogItemViewModel; year: number; titleKey: string }> = [];

      for (const m of readModel.catalog.movies) {
        const vm = movieToViewModel(readModel, m);
        if (!canShowParentalItem(vm)) continue;
        fallbackPool.push({ item: vm, year: extractItemYear(vm) ?? 0, titleKey: normalizeCuratedTitle(vm.title) });
      }
      for (const s of readModel.catalog.series) {
        const vm = seriesToViewModel(readModel, s);
        if (!canShowParentalItem(vm) || isSingleEpisodeEntry(vm.title)) continue;
        fallbackPool.push({ item: vm, year: extractItemYear(vm) ?? 0, titleKey: normalizeCuratedTitle(vm.title) });
      }

      fallbackPool.sort((a, b) => {
        const a2026 = a.year === 2026 ? 1 : 0;
        const b2026 = b.year === 2026 ? 1 : 0;
        if (a2026 !== b2026) return b2026 - a2026;
        if (a.year !== b.year) return b.year - a.year;
        return a.titleKey.localeCompare(b.titleKey);
      });

      for (const entry of fallbackPool) {
        if (selected.length >= 10) break;
        tryAdd(entry.item);
      }
    }

    return selected.slice(0, 10);
  }, [readModel, curatedTop10, parental.revision]);

  if (rankedItems.length === 0) {
    return null;
  }

  return (
    <section
      className={`media-rail top10-brazil-rail${isPhone ? ' top10-brazil-rail--phone' : ''}`}
      aria-labelledby="rail-title-top10-brazil"
    >
      <div className="media-rail-header">
        <h2 id="rail-title-top10-brazil" className="media-rail-title">
          Top 10 no Brasil
        </h2>
      </div>
      <div className="media-rail-track top10-brazil-track">
        {rankedItems.map((item, idx) => {
          const rank = idx + 1;
          const identity = heroArtworkIdentity(item);
          const isDoubleDigit = rank >= 10;
          const year = extractItemYear(item);
          const typeBadge = item.kind === 'movie'
            ? (year === 2026 ? 'Novo filme' : 'Filme')
            : (year === 2026 ? 'Nova série' : 'Série');
          const genres = item.genreLabels
            .filter((g) => g && !/^geral$/i.test(g.trim()))
            .slice(0, 2)
            .join(' · ');

          return (
            <button
              key={`top10-${item.kind}-${item.id}`}
              type="button"
              className="focusable-item top10-brazil-card"
              data-rank={rank}
              onClick={() => onItemClick(item)}
              aria-label={`#${rank} no Brasil: ${item.title}`}
            >
              <div className="top10-brazil-card__stage">
                <span
                  className={`top10-brazil-card__rank${isDoubleDigit ? ' top10-brazil-card__rank--wide' : ''}`}
                  aria-hidden="true"
                >
                  <svg
                    viewBox={isDoubleDigit ? '0 0 116 110' : '0 0 74 110'}
                    className="top10-brazil-card__rank-svg"
                    focusable="false"
                  >
                    <text
                      x={isDoubleDigit ? '58' : '38'}
                      y="96"
                      textAnchor="middle"
                      className="top10-brazil-card__rank-text"
                    >
                      {rank}
                    </text>
                  </svg>
                </span>

                <div className="top10-brazil-card__media">
                  {isPhone ? (
                    <Artwork
                      uri={item.posterUri || ''}
                      title={item.title}
                      kind="poster"
                      className="top10-brazil-card__img top10-brazil-card__img--poster"
                      identity={identity}
                    />
                  ) : (
                    <>
                      <DetailBackdrop
                        title={item.title}
                        identity={identity}
                        backdrop={item.backdropUri}
                        poster={item.posterUri}
                        className="top10-brazil-card__img"
                        preview
                      />
                      <span className="top10-brazil-card__media-scrim" aria-hidden="true" />
                      <span className="top10-brazil-card__media-title">{item.title}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="top10-brazil-card__meta">
                {isPhone && <span className="top10-brazil-card__phone-title">{item.title}</span>}
                <div className="top10-brazil-card__badges">
                  <span className="top10-brazil-card__pill top10-brazil-card__pill--type">
                    {typeBadge}
                  </span>
                  <span className="top10-brazil-card__pill top10-brazil-card__pill--rank">
                    #{rank} no Brasil
                  </span>
                </div>
                {(genres || item.yearFormatted) && (
                  <span className="top10-brazil-card__sub">
                    {[item.yearFormatted, genres].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
});
