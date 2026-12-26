/**
 * Adaptive TMDB image resolution selection proportional to visual element size
 * and device memory profile.
 *
 * Exclusively tightens decoded bitmap dimensions on the Fire TV Stick low-RAM
 * profile while keeping Desktop, Tablet, Smartphone, and conventional Android TV
 * resolutions untouched, and preserving all non-TMDB URLs and fallback contracts.
 */

export type AdaptiveArtworkRole =
  | 'poster'
  | 'rail-card'
  | 'top10'
  | 'expanded-card'
  | 'hero-backdrop'
  | 'backdrop'
  | 'thumbnail';

export type TmdbImageTier = 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280';

export interface AdaptiveImageRequest {
  role: AdaptiveArtworkRole;
  lowRamProfile: boolean;
  high?: boolean;
  preview?: boolean;
  displayWidthPx?: number;
  dpr?: number;
}

const TMDB_PATH_RE = /^\/t\/p\/[^/]+(\/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp))$/i;

/**
 * Selects the smallest sharp TMDB tier proportional to the rendered element.
 */
export function selectAdaptiveTmdbSize(request: AdaptiveImageRequest): TmdbImageTier {
  const { role, lowRamProfile, high = false, preview = false, displayWidthPx, dpr = 1 } = request;
  const effectivePx =
    Number.isFinite(displayWidthPx) && (displayWidthPx as number) > 0
      ? (displayWidthPx as number) * Math.max(1, Math.min(2, Number.isFinite(dpr) ? dpr : 1))
      : undefined;

  if (!lowRamProfile) {
    if (role === 'backdrop' || role === 'hero-backdrop' || role === 'expanded-card') {
      return preview || role === 'expanded-card' ? 'w780' : 'w1280';
    }
    if (high && (role === 'poster' || role === 'rail-card' || role === 'top10')) {
      return 'w780';
    }
    return 'w342';
  }

  // Fire TV Stick low-RAM profile (900 MB RAM, PowerVR GE8300)
  switch (role) {
    case 'thumbnail':
      return 'w185';
    case 'expanded-card':
      return 'w300';
    case 'backdrop':
      if (preview) return 'w300';
      return high ? 'w1280' : 'w780';
    case 'hero-backdrop':
      return effectivePx !== undefined && effectivePx <= 640 ? 'w500' : 'w1280';
    case 'top10':
    case 'rail-card':
    case 'poster':
      if (high) return 'w342';
      if (effectivePx !== undefined && effectivePx > 360) return 'w342';
      return 'w185';
  }
}

/**
 * Rewrites ONLY public `image.tmdb.org/t/p/<size>/<file>` URLs to the proportional tier.
 * Non-TMDB URLs, query strings, filenames, and fallback contracts remain completely intact.
 */
export function resolveAdaptiveArtworkUri(
  normalizedUri: string | undefined,
  request: AdaptiveImageRequest,
): string | undefined {
  if (!normalizedUri) return undefined;
  let url: URL;
  try {
    url = new URL(normalizedUri);
  } catch {
    return undefined;
  }
  const match = url.pathname.match(TMDB_PATH_RE);
  if (url.hostname === 'image.tmdb.org' && match) {
    const tier = selectAdaptiveTmdbSize(request);
    url.pathname = `/t/p/${tier}${match[1]}`;
  }
  return url.href;
}
