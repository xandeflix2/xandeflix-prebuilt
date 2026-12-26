/**
 * Centralized multimedia resource budget exclusively for the Fire TV Stick profile.
 *
 * Guarantees:
 * - At most 1 active preview video session (Hero / ExpandedCard cannot compete).
 * - Rapid DPAD navigation suspends and cancels pending/active previews until focus settles.
 * - Off-viewport or hidden document suspends active previews.
 * - Owner-scoped cleanup releases only its own leases (never clears global caches,
 *   never revokes shared object URLs, never interferes with the main video player).
 * - Zero behavioral impact on Desktop, Tablet, Smartphone, or conventional Android TV.
 */

const FIRE_TV_HARDWARE_UA_RE = /\bAFT\w*/i;

export type FireTvPreviewKind = 'hero' | 'card-expanded';

export interface FireTvCardExpansionPolicy {
  readonly fireTvActive: boolean;
  readonly preloadDelayMs: number;
  readonly previewDelayMs: number;
  readonly previewLifetimeMs: number;
  readonly maxDecodedImageCacheEntries: number;
}

export interface FireTvPreviewLease {
  readonly ownerId: string;
  readonly kind: FireTvPreviewKind;
  readonly acquiredAt: number;
  release(): void;
}

interface InternalLease {
  ownerId: string;
  kind: FireTvPreviewKind;
  acquiredAt: number;
  cancel: () => void;
}

export const FIRETV_RAPID_NAV_WINDOW_MS = 650;
export const FIRETV_RAPID_NAV_COOLDOWN_MS = 1200;
export const FIRETV_PREVIEW_DELAY_MS = 350;
export const FIRETV_PRELOAD_DELAY_MS = 100;
export const FIRETV_PREVIEW_LIFETIME_MS = 25000;
export const FIRETV_DECODED_IMAGE_CACHE_LIMIT = 36;
export const DEFAULT_DECODED_IMAGE_CACHE_LIMIT = 96;

export function isFireTvMediaBudgetActive(
  model: string | null | undefined = typeof document !== 'undefined'
    ? document.documentElement?.dataset?.deviceModel
    : undefined,
  userAgent: string | null | undefined = typeof navigator !== 'undefined'
    ? navigator.userAgent
    : undefined,
): boolean {
  const normalized = (model || '').toLowerCase();
  if (normalized === 'fire_tv') return true;
  if (normalized && normalized !== 'fire_tv') return false;
  return FIRE_TV_HARDWARE_UA_RE.test(userAgent || '');
}

export class FireTvMediaBudgetManager {
  private activeLease: InternalLease | null = null;
  private lastDpadAt = 0;
  private rapidNavUntil = 0;
  private documentHidden = false;
  private mainPlayerActive = false;
  private readonly offViewportOwners = new Set<string>();
  private readonly nowFn: () => number;
  private readonly isActiveFn: () => boolean;

  constructor(options?: { now?: () => number; isActive?: () => boolean }) {
    this.nowFn = options?.now ?? (() => Date.now());
    this.isActiveFn = options?.isActive ?? (() => isFireTvMediaBudgetActive());
  }

  isActive(): boolean {
    return this.isActiveFn();
  }

  getCardExpansionPolicy(active = this.isActive()): FireTvCardExpansionPolicy {
    if (!active) {
      return {
        fireTvActive: false,
        preloadDelayMs: 0,
        previewDelayMs: 0,
        previewLifetimeMs: 45000,
        maxDecodedImageCacheEntries: DEFAULT_DECODED_IMAGE_CACHE_LIMIT,
      };
    }
    return {
      fireTvActive: true,
      preloadDelayMs: FIRETV_PRELOAD_DELAY_MS,
      previewDelayMs: FIRETV_PREVIEW_DELAY_MS,
      previewLifetimeMs: FIRETV_PREVIEW_LIFETIME_MS,
      maxDecodedImageCacheEntries: FIRETV_DECODED_IMAGE_CACHE_LIMIT,
    };
  }

  /**
   * Tracks directional DPAD input; two or more presses within FIRETV_RAPID_NAV_WINDOW_MS
   * activate rapid-navigation suspension and immediately cancel any active preview.
   */
  recordDpadInput(now = this.nowFn()): boolean {
    if (!this.isActive()) return false;
    const delta = now - this.lastDpadAt;
    this.lastDpadAt = now;
    if (delta >= 0 && delta <= FIRETV_RAPID_NAV_WINDOW_MS) {
      this.rapidNavUntil = Math.max(this.rapidNavUntil, now + FIRETV_RAPID_NAV_COOLDOWN_MS);
      this.cancelActivePreview();
      return true;
    }
    return false;
  }

  isRapidNavigationSuspended(now = this.nowFn()): boolean {
    if (!this.isActive()) return false;
    return now < this.rapidNavUntil;
  }

  remainingRapidNavigationMs(now = this.nowFn()): number {
    if (!this.isActive()) return 0;
    return Math.max(0, this.rapidNavUntil - now);
  }

  setDocumentHidden(hidden: boolean): void {
    this.documentHidden = hidden;
    if (hidden && this.isActive()) {
      this.cancelActivePreview();
    }
  }

  /** Protects main player playback: never cancels main player, only suspends background previews. */
  setMainPlayerActive(active: boolean): void {
    this.mainPlayerActive = active;
    if (active && this.isActive()) {
      this.cancelActivePreview();
    }
  }

  isMainPlayerActive(): boolean {
    return this.mainPlayerActive;
  }

  setViewportVisibility(ownerId: string, visible: boolean): void {
    if (visible) {
      this.offViewportOwners.delete(ownerId);
      return;
    }
    this.offViewportOwners.add(ownerId);
    if (this.isActive() && this.activeLease?.ownerId === ownerId) {
      this.cancelActivePreview();
    }
  }

  canStartPreview(ownerId: string, now = this.nowFn()): boolean {
    if (!this.isActive()) return true;
    if (this.documentHidden || this.mainPlayerActive) return false;
    if (this.offViewportOwners.has(ownerId)) return false;
    if (this.isRapidNavigationSuspended(now)) return false;
    return true;
  }

  canPreloadBackdrop(now = this.nowFn()): boolean {
    if (!this.isActive()) return true;
    if (this.documentHidden || this.mainPlayerActive) return false;
    return !this.isRapidNavigationSuspended(now);
  }

  /**
   * Acquires the single allowed Fire TV preview lease.
   * Any previous active lease (e.g. Hero vs ExpandedCard) is cancelled first.
   */
  acquirePreviewLease(
    ownerId: string,
    kind: FireTvPreviewKind,
    cancel: () => void,
    now = this.nowFn(),
  ): FireTvPreviewLease | null {
    if (!this.canStartPreview(ownerId, now)) return null;
    if (this.activeLease && this.activeLease.ownerId !== ownerId) {
      this.cancelActivePreview();
    }
    const lease: InternalLease = { ownerId, kind, acquiredAt: now, cancel };
    this.activeLease = lease;
    return {
      ownerId,
      kind,
      acquiredAt: now,
      release: () => {
        if (this.activeLease === lease) {
          this.activeLease = null;
        }
      },
    };
  }

  cancelActivePreview(): void {
    const prev = this.activeLease;
    if (!prev) return;
    this.activeLease = null;
    try {
      prev.cancel();
    } catch {
      /* Preview cleanup must never throw into navigation. */
    }
  }

  releaseOwner(ownerId: string): void {
    this.offViewportOwners.delete(ownerId);
    if (this.activeLease?.ownerId === ownerId) {
      this.cancelActivePreview();
    }
  }

  getActiveLeaseInfo(): { ownerId: string; kind: FireTvPreviewKind; acquiredAt: number } | null {
    if (!this.activeLease) return null;
    return {
      ownerId: this.activeLease.ownerId,
      kind: this.activeLease.kind,
      acquiredAt: this.activeLease.acquiredAt,
    };
  }

  resetForTesting(): void {
    this.activeLease = null;
    this.lastDpadAt = 0;
    this.rapidNavUntil = 0;
    this.documentHidden = false;
    this.mainPlayerActive = false;
    this.offViewportOwners.clear();
  }
}

export const fireTvMediaBudget = new FireTvMediaBudgetManager();
