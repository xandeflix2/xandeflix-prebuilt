/**
 * Xandeflix Prebuilt — Fire TV Vertical Rail Windowing Engine
 *
 * Mantém montada uma janela restrita (padrão 5–7 rails: 2 acima + ativa + 3 abaixo)
 * ao redor da rail focada/visível no Fire TV, preservando todas as categorias,
 * alturas medidas (sem saltos de scroll), posições horizontais de cada carrossel
 * e exceções obrigatórias para a rail focada e rail com card expandido.
 */

import { isFireTvLowRamArtworkProfile } from '../artwork/artwork-uri.ts';

export type VirtualRailKind = 'carousel' | 'top10' | 'media' | 'compact';

export const DEFAULT_FIRETV_WINDOW_BEFORE = 2;
export const DEFAULT_FIRETV_WINDOW_AFTER = 3; // 2 + 1 + 3 = 6 rails montadas (faixa alvo 5–7)

const DEFAULT_HEIGHT_BY_KIND: Record<VirtualRailKind, number> = {
  carousel: 250,
  top10: 340,
  media: 320,
  compact: 280,
};

export interface RailWindowInput {
  totalCount: number;
  activeIndex: number;
  radiusBefore?: number;
  radiusAfter?: number;
  pinnedIndices?: Iterable<number>;
}

export interface RailWindowResult {
  windowStart: number;
  windowEnd: number;
  mountedSet: Set<number>;
  mountedCount: number;
}

export function shouldEnableFireTvRailVirtualization(
  deviceModel?: string | null,
  userAgent?: string | null,
): boolean {
  return isFireTvLowRamArtworkProfile(deviceModel, userAgent);
}

export function computeMountedRailIndices({
  totalCount,
  activeIndex,
  radiusBefore = DEFAULT_FIRETV_WINDOW_BEFORE,
  radiusAfter = DEFAULT_FIRETV_WINDOW_AFTER,
  pinnedIndices = [],
}: RailWindowInput): RailWindowResult {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  if (safeTotal === 0) {
    return { windowStart: 0, windowEnd: -1, mountedSet: new Set<number>(), mountedCount: 0 };
  }

  const clampedActive = Math.max(0, Math.min(safeTotal - 1, Math.floor(activeIndex)));
  const desiredSpan = Math.max(1, radiusBefore + 1 + radiusAfter);

  let start = Math.max(0, clampedActive - radiusBefore);
  let end = Math.min(safeTotal - 1, start + desiredSpan - 1);
  // Shift start backward near the bottom so the window size stays consistent
  if (end - start + 1 < desiredSpan && start > 0) {
    start = Math.max(0, end - desiredSpan + 1);
  }

  const mountedSet = new Set<number>();
  for (let i = start; i <= end; i++) {
    mountedSet.add(i);
  }
  for (const rawIdx of pinnedIndices) {
    if (Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < safeTotal) {
      mountedSet.add(rawIdx);
    }
  }

  return {
    windowStart: start,
    windowEnd: end,
    mountedSet,
    mountedCount: mountedSet.size,
  };
}

export interface RailFocusState {
  cardIdentity: string | null;
  cardIndex: number;
  scrollLeft: number;
  snapshotId: string;
}

export interface RailFocusUpdate {
  cardIdentity?: string | null;
  cardIndex?: number;
  scrollLeft?: number;
}

export function resolveInitialRailFocusIndex(
  items: ReadonlyArray<{ kind: string; id: string }>,
  savedState: Pick<RailFocusState, 'cardIdentity' | 'cardIndex'> | null | undefined,
): number {
  if (!savedState || !items.length) return 0;
  if (savedState.cardIdentity) {
    const byIdentity = items.findIndex((item) => `${item.kind}:${item.id}` === savedState.cardIdentity);
    if (byIdentity >= 0) return byIdentity;
  }
  if (Number.isInteger(savedState.cardIndex) && savedState.cardIndex >= 0) {
    return Math.min(items.length - 1, savedState.cardIndex);
  }
  return 0;
}

function isFocusableCard(el: Element | null): el is HTMLElement {
  if (!el) return false;
  const candidate = el as HTMLElement & { disabled?: boolean };
  if (typeof candidate.classList?.contains === 'function' && !candidate.classList.contains('focusable-item')) {
    return false;
  }
  if (candidate.disabled) return false;
  if (typeof candidate.getAttribute === 'function' && candidate.getAttribute('aria-hidden') === 'true') {
    return false;
  }
  return true;
}

export function resolveRestoredRailCardTarget(
  track: Pick<Element, 'querySelector' | 'querySelectorAll'> | null | undefined,
  savedState: Pick<RailFocusState, 'cardIdentity' | 'cardIndex'> | null | undefined,
): HTMLElement | null {
  if (!track || !savedState) return null;
  const cards = Array.from(track.querySelectorAll('.media-card, .focusable-item')).filter(isFocusableCard);
  if (cards.length === 0) return null;

  if (savedState.cardIdentity) {
    const exact = cards.find((card) => {
      const previewId =
        card.dataset?.cardPreviewIdentity || card.getAttribute?.('data-card-preview-identity') || null;
      if (previewId && previewId === savedState.cardIdentity) return true;
      const categoryId = card.dataset?.categoryId || card.getAttribute?.('data-category-id') || null;
      if (categoryId && `category:${categoryId}` === savedState.cardIdentity) return true;
      return false;
    });
    if (exact) return exact;
  }

  if (Number.isInteger(savedState.cardIndex) && savedState.cardIndex >= 0) {
    const byAttr = cards.find((card) => {
      const raw = card.dataset?.railIndex ?? card.getAttribute?.('data-rail-index');
      return raw !== undefined && raw !== null && Number(raw) === savedState.cardIndex;
    });
    if (byAttr) return byAttr;
    const clamped = Math.min(cards.length - 1, savedState.cardIndex);
    if (cards[clamped]) return cards[clamped];
  }

  return cards[0] || null;
}

export interface VerticalRailScrollInput {
  startTop: number;
  maxTop: number;
  topNavBottom: number;
  vh: number;
  railTop: number;
  railHeight: number;
  cardTop: number;
  cardBottom: number;
}

export function computeVerticalRailScrollTarget(input: VerticalRailScrollInput): number {
  const { startTop, maxTop, topNavBottom, vh, railTop, railHeight, cardTop, cardBottom } = input;
  const safeTopMargin = topNavBottom + 10;
  const safeBottomMargin = Math.max(safeTopMargin + 40, vh - 8);
  const visibleHeight = Math.max(200, vh - topNavBottom);
  const desiredCenter = topNavBottom + visibleHeight / 2;
  const currentCenter = railTop + railHeight / 2;

  let delta = currentCenter - desiredCenter;

  // Ensure neither the rail title nor the focused card ends up occluded by the fixed top header
  const minElemTop = Math.min(railTop, cardTop);
  if (minElemTop - delta < safeTopMargin) {
    delta = minElemTop - safeTopMargin;
  }

  // Ensure the bottom of the focused card stays inside the viewport when the rail fits
  if (cardBottom - delta > safeBottomMargin) {
    const bottomDelta = cardBottom - safeBottomMargin;
    if (minElemTop - bottomDelta >= safeTopMargin) {
      delta = bottomDelta;
    }
  }

  const rawTarget = startTop + delta;
  return Math.round(Math.min(Math.max(0, maxTop), Math.max(0, rawTarget)));
}

export class RailLayoutMemory {
  private readonly heights = new Map<string, number>();
  private readonly preparedHeights = new Set<string>();
  private readonly emptyRails = new Set<string>();
  private readonly scrollLefts = new Map<string, number>();
  private readonly focusStates = new Map<string, RailFocusState>();
  private readonly seeds = new Map<string, number>();
  private snapshotKey = '';

  syncSnapshot(snapshotId: string): void {
    if (snapshotId && snapshotId !== this.snapshotKey) {
      this.heights.clear();
      this.preparedHeights.clear();
      this.emptyRails.clear();
      this.scrollLefts.clear();
      this.focusStates.clear();
      this.seeds.clear();
      this.snapshotKey = snapshotId;
    }
  }

  getOrCreateSeed(railId: string, factory: () => number): number {
    if (!railId) return factory();
    const existing = this.seeds.get(railId);
    if (existing !== undefined) return existing;
    const created = factory();
    this.seeds.set(railId, created);
    return created;
  }

  recordHeight(railId: string, heightPx: number, options?: { prepared?: boolean }): void {
    if (!railId || !Number.isFinite(heightPx) || heightPx < 40 || heightPx > 2000) return;
    const rounded = Math.round(heightPx);
    const prev = this.heights.get(railId);
    if (!options?.prepared && this.preparedHeights.has(railId) && prev !== undefined && rounded < prev) {
      return;
    }
    this.emptyRails.delete(railId);
    this.heights.set(railId, rounded);
    if (options?.prepared) {
      this.preparedHeights.add(railId);
    }
  }

  recordEmptyHeight(railId: string): void {
    if (!railId || this.heights.has(railId)) return;
    this.emptyRails.add(railId);
  }

  hasMeasuredHeight(railId: string): boolean {
    return this.heights.has(railId);
  }

  hasPreparedHeight(railId: string): boolean {
    return this.preparedHeights.has(railId) && this.heights.has(railId);
  }

  getHeight(railId: string, kind: VirtualRailKind = 'media'): number {
    const measured = this.heights.get(railId);
    if (measured !== undefined) return measured;
    if (this.emptyRails.has(railId)) return 0;
    return DEFAULT_HEIGHT_BY_KIND[kind];
  }

  recordScrollLeft(
    railId: string,
    scrollLeft: number,
    options?: { preserveNonZeroUnlessZeroIndex?: boolean },
  ): void {
    if (!railId || !Number.isFinite(scrollLeft) || scrollLeft < 0) return;
    const rounded = Math.round(scrollLeft);
    const existing = this.focusStates.get(railId);
    if (
      options?.preserveNonZeroUnlessZeroIndex &&
      rounded === 0 &&
      (this.scrollLefts.get(railId) ?? 0) > 0 &&
      existing &&
      existing.cardIndex > 0
    ) {
      return;
    }
    this.scrollLefts.set(railId, rounded);
    if (existing) {
      this.focusStates.set(railId, { ...existing, scrollLeft: rounded });
    }
  }

  getScrollLeft(railId: string): number {
    return this.scrollLefts.get(railId) ?? this.focusStates.get(railId)?.scrollLeft ?? 0;
  }

  recordFocusState(railId: string, update: RailFocusUpdate): void {
    if (!railId) return;
    const prev = this.focusStates.get(railId);
    const cardIndex =
      typeof update.cardIndex === 'number' && Number.isInteger(update.cardIndex) && update.cardIndex >= 0
        ? update.cardIndex
        : prev?.cardIndex ?? 0;
    const cardIdentity =
      update.cardIdentity !== undefined ? update.cardIdentity : prev?.cardIdentity ?? null;
    const scrollLeft =
      typeof update.scrollLeft === 'number' && Number.isFinite(update.scrollLeft) && update.scrollLeft >= 0
        ? Math.round(update.scrollLeft)
        : this.scrollLefts.get(railId) ?? prev?.scrollLeft ?? 0;

    this.scrollLefts.set(railId, scrollLeft);
    this.focusStates.set(railId, {
      cardIdentity,
      cardIndex,
      scrollLeft,
      snapshotId: this.snapshotKey,
    });
  }

  getFocusState(railId: string): RailFocusState | null {
    if (!railId) return null;
    return this.focusStates.get(railId) ?? null;
  }

  clear(): void {
    this.heights.clear();
    this.preparedHeights.clear();
    this.emptyRails.clear();
    this.scrollLefts.clear();
    this.focusStates.clear();
    this.seeds.clear();
    this.snapshotKey = '';
  }
}

let activeFireTvRailMemory: RailLayoutMemory | null = null;

type GlobalRailFocusBridge = typeof globalThis & {
  __xandeflixResolveFireTvRailInitialIndex?: (
    railId: string,
    items: ReadonlyArray<{ kind: string; id: string }>,
  ) => number;
  __xandeflixResolveFireTvRailSeed?: (railId: string, factory: () => number) => number;
};

export function setActiveFireTvRailMemory(memory: RailLayoutMemory | null): void {
  activeFireTvRailMemory = memory;
  const g = globalThis as GlobalRailFocusBridge;
  if (memory) {
    g.__xandeflixResolveFireTvRailInitialIndex = (railId, items) => {
      const saved = getFireTvVirtualRailFocusState(railId);
      return resolveInitialRailFocusIndex(items, saved);
    };
    g.__xandeflixResolveFireTvRailSeed = (railId, factory) =>
      memory.getOrCreateSeed(railId, factory);
  } else {
    delete g.__xandeflixResolveFireTvRailInitialIndex;
    delete g.__xandeflixResolveFireTvRailSeed;
  }
}

export function getFireTvVirtualRailFocusState(railId: string): RailFocusState | null {
  if (!activeFireTvRailMemory || !railId) return null;
  return (
    activeFireTvRailMemory.getFocusState(railId) ??
    activeFireTvRailMemory.getFocusState(`rail-${railId}`) ??
    null
  );
}
