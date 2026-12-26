/**
 * Xandeflix Prebuilt — CategoryCarouselRail Component
 *
 * Carrossel horizontal de categorias clicáveis (Filmes ou Séries),
 * com limpeza de símbolos/emojis, marca d'água real de cada categoria
 * e integração nativa ao motor de navegação D-pad (.media-rail / .media-rail-track).
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { displayArtworkUri } from '../../artwork/artwork-uri.ts';
import type { BrowseKind } from '../../catalog/segmented-browse.service.ts';
import type { CategoryPreviewIndex } from '../../catalog/category-preview-index.ts';

export interface CategoryCarouselItem {
  id: string;
  name: string;
  itemCount?: number;
  backdropUri?: string;
}

const resolvedBgCache = new Map<string, string>();

export function cleanCategoryLabel(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/[\uFE0E\uFE0F\u200D]/g, '')
    .replace(/[\p{Extended_Pictographic}\p{So}\p{Sk}]/gu, '')
    .replace(/[★☆✦✧✩✪✫✬✭✮✯✰♥♡❤❥♠♣♦✔✓☑✅✖✗✘•·▪▫►◄▸◂➤➢➣❖◆◇■□●○※⚡🔥🎬📺🍿🎭🎵⚽🏆👑💎🌟⭐|]/g, ' ')
    .replace(/^[\s:/\-–—_.,;!?]+|[\s:/\-–—_.,;!?]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || String(raw || '').trim();
}

interface CategoryCarouselRailProps {
  id: string;
  title: string;
  categories: CategoryCarouselItem[];
  kind?: BrowseKind;
  previewIndex?: CategoryPreviewIndex;
  onSelectCategory: (categoryId: string) => void;
  onFocusCategory?: (categoryId: string) => void;
}

export const CategoryCarouselRail = React.memo<CategoryCarouselRailProps>(function CategoryCarouselRail({
  id,
  title,
  categories,
  kind,
  previewIndex,
  onSelectCategory,
  onFocusCategory,
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const recenteringRef = useRef(false);
  const loopEnabled = categories.length >= 2;
  const [resolvedBgs, setResolvedBgs] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (kind) {
      for (const cat of categories) {
        const cached = resolvedBgCache.get(`${kind}:${cat.id}`);
        if (cached) initial[cat.id] = cached;
      }
    }
    return initial;
  });

  useEffect(() => {
    if (!kind || !previewIndex || !categories.length) return;
    const missing = categories.filter((cat) => !cat.backdropUri && !resolvedBgCache.has(`${kind}:${cat.id}`));
    if (!missing.length) return;

    let cancelled = false;
    const controller = new AbortController();

    void (async () => {
      const BATCH_SIZE = 4;
      for (let i = 0; i < missing.length; i += BATCH_SIZE) {
        if (cancelled || controller.signal.aborted) return;
        const batch = missing.slice(i, i + BATCH_SIZE);
        const updates: Record<string, string> = {};
        await Promise.all(
          batch.map(async (cat) => {
            if (cancelled || controller.signal.aborted) return;
            try {
              const items = await previewIndex.load(kind, cat.id, controller.signal);
              if (cancelled || controller.signal.aborted) return;
              const sample = items.find((it) => Boolean(it.backdropUri || it.posterUri));
              const uri = sample?.backdropUri || sample?.posterUri || '';
              if (uri) {
                resolvedBgCache.set(`${kind}:${cat.id}`, uri);
                updates[cat.id] = uri;
              }
            } catch {
              // Ignore individual category preview misses
            }
          })
        );
        if (!cancelled && Object.keys(updates).length > 0) {
          setResolvedBgs((prev) => ({ ...prev, ...updates }));
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [kind, previewIndex, categories]);

  // Measure cycle width and center initial scroll on the main (middle) copy for true infinite circular loop
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !loopEnabled) return;

    const measureAndSync = () => {
      const firstBefore = track.querySelector<HTMLElement>('[data-carousel-copy="clone-before"]');
      const firstMain = track.querySelector<HTMLElement>('[data-carousel-copy="main"]');
      const firstAfter = track.querySelector<HTMLElement>('[data-carousel-copy="clone-after"]');
      if (!firstBefore || !firstMain || !firstAfter) return;
      const cycleW = firstAfter.offsetLeft - firstMain.offsetLeft;
      if (cycleW <= 0) return;
      track.dataset.infiniteCycleWidth = String(cycleW);
      // Position at the start of the middle copy on initial mount (or if scrollLeft is outside middle band)
      if (track.scrollLeft < cycleW * 0.25 || track.scrollLeft > cycleW * 2.25) {
        recenteringRef.current = true;
        track.scrollLeft = Math.max(0, firstMain.offsetLeft - 4);
        recenteringRef.current = false;
      }
    };

    measureAndSync();
    window.addEventListener('resize', measureAndSync, { passive: true });
    return () => {
      window.removeEventListener('resize', measureAndSync);
    };
  }, [loopEnabled, categories.length]);

  // Seamless circular wrap when dragging freely with touch/pointer (Tablet) or wheel
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !loopEnabled) return;
    let rafId = 0;

    const wrapIfNeeded = () => {
      rafId = 0;
      if (recenteringRef.current || track.dataset.dpadAnimating === 'true') return;
      const cycleW = Number(track.dataset.infiniteCycleWidth || 0);
      if (cycleW <= 0) return;
      const sl = track.scrollLeft;
      if (sl < cycleW * 0.2) {
        recenteringRef.current = true;
        track.scrollLeft = sl + cycleW;
        recenteringRef.current = false;
      } else if (sl >= cycleW * 2.05) {
        recenteringRef.current = true;
        track.scrollLeft = sl - cycleW;
        recenteringRef.current = false;
      }
    };

    const onScroll = () => {
      if (recenteringRef.current || track.dataset.dpadAnimating === 'true') return;
      if (!rafId) rafId = window.requestAnimationFrame(wrapIfNeeded);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', onScroll);
    };
  }, [loopEnabled, categories.length]);

  if (!categories || categories.length === 0) {
    return null;
  }

  const copies: Array<{ copyKey: 'clone-before' | 'main' | 'clone-after'; isMain: boolean }> = loopEnabled
    ? [
        { copyKey: 'clone-before', isMain: false },
        { copyKey: 'main', isMain: true },
        { copyKey: 'clone-after', isMain: false },
      ]
    : [{ copyKey: 'main', isMain: true }];

  return (
    <section className="media-rail category-carousel-rail" aria-labelledby={`rail-title-${id}`}>
      <div className="media-rail-header">
        <h2 id={`rail-title-${id}`} className="media-rail-title">
          {cleanCategoryLabel(title)}
        </h2>
      </div>
      <div
        ref={trackRef}
        className="media-rail-track category-carousel-track"
        data-infinite-loop={loopEnabled ? 'true' : undefined}
      >
        {copies.map(({ copyKey, isMain }) =>
          categories.map((cat, idx) => {
            const label = cleanCategoryLabel(cat.name);
            const rawBg = cat.backdropUri || resolvedBgs[cat.id] || (kind ? resolvedBgCache.get(`${kind}:${cat.id}`) : '') || '';
            const bgUri = rawBg ? displayArtworkUri(rawBg, 'backdrop') : '';
            return (
              <button
                key={`${copyKey}:${cat.id}`}
                type="button"
                className={isMain ? 'focusable-item category-carousel-card' : 'category-carousel-card category-carousel-card--clone'}
                data-category-id={cat.id}
                data-carousel-copy={copyKey}
                data-rail-index={isMain ? String(idx) : undefined}
                data-has-bg={Boolean(bgUri) || undefined}
                tabIndex={isMain ? undefined : -1}
                aria-hidden={isMain ? undefined : true}
                onClick={() => onSelectCategory(cat.id)}
                onFocus={isMain && onFocusCategory ? () => onFocusCategory(cat.id) : undefined}
                aria-label={isMain ? `Abrir categoria ${label}` : undefined}
              >
                {bgUri && (
                  <span
                    className="category-carousel-card__bg"
                    style={{ backgroundImage: `url("${bgUri.replace(/"/g, '%22')}")` }}
                    aria-hidden="true"
                  />
                )}
                <span className="category-carousel-card__scrim" aria-hidden="true" />
                <span className="category-carousel-card__name">{label}</span>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
});
