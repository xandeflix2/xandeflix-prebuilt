import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  computeMountedRailIndices,
  DEFAULT_FIRETV_WINDOW_AFTER,
  DEFAULT_FIRETV_WINDOW_BEFORE,
  RailLayoutMemory,
  setActiveFireTvRailMemory,
  type VirtualRailKind,
} from '../firetv-rail-window.ts';

export interface VirtualRailSlot {
  id: string;
  kind: VirtualRailKind;
  render: () => React.ReactNode;
}

interface VirtualizedHomeRailsProps {
  enabled: boolean;
  snapshotId: string;
  rails: VirtualRailSlot[];
}

export const VirtualizedHomeRails: React.FC<VirtualizedHomeRailsProps> = ({
  enabled,
  snapshotId,
  rails,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const memoryRef = useRef<RailLayoutMemory>(new RailLayoutMemory());
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const focusedIndexRef = useRef<number | null>(null);
  focusedIndexRef.current = focusedIndex;

  memoryRef.current.syncSnapshot(snapshotId);
  if (enabled) {
    setActiveFireTvRailMemory(memoryRef.current);
  }

  useEffect(() => {
    if (!enabled) return;
    setActiveFireTvRailMemory(memoryRef.current);
    return () => {
      setActiveFireTvRailMemory(null);
    };
  }, [enabled]);

  const idToIndex = useMemo(() => {
    const map = new Map<string, number>();
    rails.forEach((r, idx) => map.set(r.id, idx));
    return map;
  }, [rails]);

  const pinnedIndices = useMemo(() => {
    const pins: number[] = [];
    if (focusedIndex !== null) pins.push(focusedIndex);
    if (expandedIndex !== null) pins.push(expandedIndex);
    return pins;
  }, [focusedIndex, expandedIndex]);

  const windowState = useMemo(
    () =>
      enabled
        ? computeMountedRailIndices({
            totalCount: rails.length,
            activeIndex,
            radiusBefore: DEFAULT_FIRETV_WINDOW_BEFORE,
            radiusAfter: DEFAULT_FIRETV_WINDOW_AFTER,
            pinnedIndices,
          })
        : null,
    [enabled, rails.length, activeIndex, pinnedIndices],
  );

  // Measure real heights and horizontal scroll positions of currently mounted rails
  useLayoutEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;
    const wrappers = container.querySelectorAll<HTMLElement>('[data-virtual-rail-slot]');
    wrappers.forEach((el) => {
      const railId = el.dataset.virtualRailSlot;
      if (!railId || el.dataset.virtualized === 'true') return;
      const contentEl = el.firstElementChild as HTMLElement | null;
      const h = contentEl ? contentEl.getBoundingClientRect().height : 0;
      const isPrepared = Boolean(el.querySelector('[data-card-dpad-ready]'));
      if (h >= 40) memoryRef.current.recordHeight(railId, h, { prepared: isPrepared });
      else if (h === 0) memoryRef.current.recordEmptyHeight(railId);
      const track = el.querySelector<HTMLElement>('.media-rail-track, .category-carousel-track');
      if (track) {
        const saved = memoryRef.current.getScrollLeft(railId);
        if (saved > 0 && Math.abs(track.scrollLeft - saved) > 2) {
          track.scrollLeft = saved;
        }
      }
    });
  }, [enabled, windowState]);

  // Track focus, DPAD vertical pre-mount, scroll viewport center, horizontal track scroll, and expanded cards
  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;

    const resolveSlotIndex = (node: EventTarget | null): number | null => {
      if (!(node instanceof Element)) return null;
      const slot = node.closest<HTMLElement>('[data-virtual-rail-slot]');
      if (!slot) return null;
      const id = slot.dataset.virtualRailSlot;
      if (!id) return null;
      return idToIndex.get(id) ?? null;
    };

    const onFocusIn = (e: FocusEvent) => {
      const idx = resolveSlotIndex(e.target);
      if (idx !== null) {
        focusedIndexRef.current = idx;
        setFocusedIndex(idx);
        setActiveIndex(idx);
      }
      if (e.target instanceof HTMLElement) {
        const slot = e.target.closest<HTMLElement>('[data-virtual-rail-slot]');
        const railId = slot?.dataset.virtualRailSlot;
        const card = e.target.closest<HTMLElement>('.media-card, .focusable-item');
        if (railId && card && slot) {
          const track = card.closest<HTMLElement>('.media-rail-track, .category-carousel-track');
          if (track) {
            const cardIdentity =
              card.dataset.cardPreviewIdentity ||
              card.getAttribute('data-card-preview-identity') ||
              (card.dataset.categoryId ? `category:${card.dataset.categoryId}` : null) ||
              card.getAttribute('data-item-id') ||
              null;
            let cardIndex = 0;
            if (card.hasAttribute('data-rail-index')) {
              cardIndex = Number(card.dataset.railIndex || 0);
            } else {
              let pos = 0;
              for (let el = track.firstElementChild; el; el = el.nextElementSibling) {
                if (el === card) { cardIndex = pos; break; }
                if (el.classList.contains('focusable-item') || el.classList.contains('media-card')) pos++;
              }
            }
            const existingScroll = memoryRef.current.getScrollLeft(railId);
            const currentScroll =
              track.scrollLeft === 0 && existingScroll > 0 && cardIndex > 0
                ? existingScroll
                : track.scrollLeft;
            memoryRef.current.recordFocusState(railId, {
              cardIdentity,
              cardIndex,
              scrollLeft: currentScroll,
            });
            if (cardIdentity) {
              if (slot.dataset.virtualRailSavedIdentity !== cardIdentity) {
                slot.dataset.virtualRailSavedIdentity = cardIdentity;
              }
            } else if ('virtualRailSavedIdentity' in slot.dataset) {
              delete slot.dataset.virtualRailSavedIdentity;
            }
            const idxStr = String(cardIndex);
            if (slot.dataset.virtualRailSavedIndex !== idxStr) {
              slot.dataset.virtualRailSavedIndex = idxStr;
            }
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const current = resolveSlotIndex(document.activeElement);
      if (current === null) return;
      const next = e.key === 'ArrowDown'
        ? Math.min(rails.length - 1, current + 1)
        : Math.max(0, current - 1);
      setActiveIndex(next);
    };

    const onTrackScroll = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches('.media-rail-track, .category-carousel-track')) return;
      const slot = target.closest<HTMLElement>('[data-virtual-rail-slot]');
      const id = slot?.dataset.virtualRailSlot;
      if (id) {
        memoryRef.current.recordScrollLeft(id, target.scrollLeft, {
          preserveNonZeroUnlessZeroIndex: true,
        });
      }
    };

    const updateFromViewport = () => {
      rafId = 0;
      const slots = container.querySelectorAll<HTMLElement>('[data-virtual-rail-slot]');
      if (slots.length === 0) return;
      const midY = window.innerHeight * 0.45;
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      slots.forEach((slot, i) => {
        const rect = slot.getBoundingClientRect();
        if (slot.dataset.virtualized !== 'true') {
          const id = slot.dataset.virtualRailSlot;
          if (id) {
            const contentEl = slot.firstElementChild as HTMLElement | null;
            const contentHeight = contentEl ? contentEl.getBoundingClientRect().height : 0;
            if (contentHeight >= 40) {
              const isPrepared = Boolean(slot.querySelector('[data-card-dpad-ready]'));
              memoryRef.current.recordHeight(id, contentHeight, { prepared: isPrepared });
            } else if (contentHeight === 0) {
              memoryRef.current.recordEmptyHeight(id);
            }
          }
        }
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - midY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      // When DPAD focus is actively inside a virtualized rail, never let mid-scroll viewport geometry revert activeIndex away from the focused rail.
      if (focusedIndexRef.current !== null && container.contains(document.activeElement)) {
        return;
      }
      setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onFocusOut = (e: FocusEvent) => {
      const nextTarget = e.relatedTarget;
      if (!(nextTarget instanceof Node) || !container.contains(nextTarget)) {
        focusedIndexRef.current = null;
        setFocusedIndex(null);
      }
    };

    const onViewportScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFromViewport);
    };

    const syncExpanded = () => {
      const exp = container.querySelector<HTMLElement>('[data-card-has-expanded], [data-card-expanded]');
      const idx = exp ? resolveSlotIndex(exp) : null;
      setExpandedIndex((prev) => (prev === idx ? prev : idx));
    };

    const observer = new MutationObserver(syncExpanded);
    observer.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-card-has-expanded', 'data-card-expanded'],
    });

    container.addEventListener('focusin', onFocusIn, true);
    container.addEventListener('focusout', onFocusOut, true);
    container.addEventListener('scroll', onTrackScroll, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', onViewportScroll, { capture: true, passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      container.removeEventListener('focusin', onFocusIn, true);
      container.removeEventListener('focusout', onFocusOut, true);
      container.removeEventListener('scroll', onTrackScroll, true);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', onViewportScroll, true);
    };
  }, [enabled, idToIndex, rails.length]);

  if (!enabled || !windowState) {
    return (
      <div className="home-rails-container">
        {rails.map((slot) => (
          <React.Fragment key={slot.id}>{slot.render()}</React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="home-rails-container home-rails-container--virtualized"
      data-virtualized-rails="true"
      data-mounted-rails-count={String(windowState.mountedCount)}
      data-total-rails-count={String(rails.length)}
    >
      {rails.map((slot, index) => {
        const isMounted = windowState.mountedSet.has(index);
        if (!isMounted) {
          const height = memoryRef.current.getHeight(slot.id, slot.kind);
          return (
            <section
              key={slot.id}
              id={slot.id}
              className="media-rail media-rail--virtual-placeholder"
              data-virtual-rail-slot={slot.id}
              data-virtualized="true"
              style={{ height: `${height}px`, minHeight: `${height}px` }}
              aria-hidden="true"
            />
          );
        }
        const savedFocus = memoryRef.current.getFocusState(slot.id);
        const minMeasuredH =
          slot.kind !== 'carousel' && memoryRef.current.hasPreparedHeight(slot.id)
            ? memoryRef.current.getHeight(slot.id, slot.kind)
            : 0;
        return (
          <div
            key={slot.id}
            className="virtual-rail-slot"
            data-virtual-rail-slot={slot.id}
            data-virtualized="false"
            data-virtual-rail-saved-identity={savedFocus?.cardIdentity ?? undefined}
            data-virtual-rail-saved-index={savedFocus ? String(savedFocus.cardIndex) : undefined}
            style={minMeasuredH >= 40 ? { minHeight: `${minMeasuredH}px` } : undefined}
          >
            {slot.render()}
          </div>
        );
      })}
    </div>
  );
};
