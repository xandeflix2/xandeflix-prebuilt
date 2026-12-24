/**
 * Xandeflix Prebuilt — CategoryCarouselRail Component
 *
 * Carrossel horizontal de categorias clicáveis (Filmes ou Séries),
 * com limpeza de símbolos/emojis, marca d'água real de cada categoria
 * e integração nativa ao motor de navegação D-pad (.media-rail / .media-rail-track).
 */

import React, { useEffect, useRef, useState } from 'react';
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

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section className="media-rail category-carousel-rail" aria-labelledby={`rail-title-${id}`}>
      <div className="media-rail-header">
        <h2 id={`rail-title-${id}`} className="media-rail-title">
          {cleanCategoryLabel(title)}
        </h2>
      </div>
      <div ref={trackRef} className="media-rail-track category-carousel-track">
        {categories.map((cat) => {
          const label = cleanCategoryLabel(cat.name);
          const rawBg = cat.backdropUri || resolvedBgs[cat.id] || (kind ? resolvedBgCache.get(`${kind}:${cat.id}`) : '') || '';
          const bgUri = rawBg ? displayArtworkUri(rawBg, 'backdrop') : '';
          return (
            <button
              key={cat.id}
              type="button"
              className="focusable-item category-carousel-card"
              data-has-bg={Boolean(bgUri) || undefined}
              onClick={() => onSelectCategory(cat.id)}
              onFocus={onFocusCategory ? () => onFocusCategory(cat.id) : undefined}
              aria-label={`Abrir categoria ${label}`}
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
        })}
      </div>
    </section>
  );
});
