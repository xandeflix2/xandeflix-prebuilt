import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  FireTvMediaBudgetManager,
  isFireTvMediaBudgetActive,
  FIRETV_PREVIEW_DELAY_MS,
  FIRETV_PRELOAD_DELAY_MS,
  FIRETV_PREVIEW_LIFETIME_MS,
  FIRETV_DECODED_IMAGE_CACHE_LIMIT,
  DEFAULT_DECODED_IMAGE_CACHE_LIMIT,
} from '../src/ui/firetv-media-budget.ts';
import {
  selectAdaptiveTmdbSize,
  resolveAdaptiveArtworkUri,
} from '../src/ui/firetv-image-resolution.ts';
import { displayArtworkUri } from '../src/artwork/artwork-uri.ts';

const root = process.cwd();
let passed = 0;
const pass = (name) => {
  passed++;
  console.log('PASS ' + name);
};

// 1. Profile isolation (Fire TV only; Desktop/Tablet/Phone/Android TV untouched)
assert.equal(isFireTvMediaBudgetActive('fire_tv', 'Mozilla/5.0'), true);
assert.equal(isFireTvMediaBudgetActive(undefined, 'Mozilla/5.0 (Linux; Android 9; AFTSSS Build/PS7718)'), true);
assert.equal(isFireTvMediaBudgetActive('desktop', 'Mozilla/5.0 (Windows NT 10.0)'), false);
assert.equal(isFireTvMediaBudgetActive('tablet', 'Mozilla/5.0 (Linux; Android 13; SM-X610)'), false);
assert.equal(isFireTvMediaBudgetActive('phone', 'Mozilla/5.0 (Linux; Android 14; Pixel 8)'), false);
assert.equal(isFireTvMediaBudgetActive('android_tv', 'Mozilla/5.0 (Linux; Android 11; SHIELD)'), false);
assert.equal(isFireTvMediaBudgetActive('prime_tv', 'Mozilla/5.0 (Linux; Android 11; TV)'), false);
pass('FIRETV_PROFILE_ISOLATION');

// 2. Policy separation between Fire TV and other profiles
const fireTvMgr = new FireTvMediaBudgetManager({ isActive: () => true, now: () => now });
const desktopMgr = new FireTvMediaBudgetManager({ isActive: () => false, now: () => now });
let now = 10000;
const ftPolicy = fireTvMgr.getCardExpansionPolicy();
assert.equal(ftPolicy.fireTvActive, true);
assert.equal(ftPolicy.previewDelayMs, FIRETV_PREVIEW_DELAY_MS);
assert.equal(ftPolicy.preloadDelayMs, FIRETV_PRELOAD_DELAY_MS);
assert.equal(ftPolicy.previewLifetimeMs, FIRETV_PREVIEW_LIFETIME_MS);
assert.equal(ftPolicy.maxDecodedImageCacheEntries, FIRETV_DECODED_IMAGE_CACHE_LIMIT);

const dtPolicy = desktopMgr.getCardExpansionPolicy();
assert.equal(dtPolicy.fireTvActive, false);
assert.equal(dtPolicy.previewDelayMs, 0);
assert.equal(dtPolicy.preloadDelayMs, 0);
assert.equal(dtPolicy.previewLifetimeMs, 45000);
assert.equal(dtPolicy.maxDecodedImageCacheEntries, DEFAULT_DECODED_IMAGE_CACHE_LIMIT);
pass('FIRETV_POLICY_SEPARATION');

// 3. Single concurrent preview lease (Hero vs ExpandedCard exclusivity)
let heroCancelled = 0;
let cardCancelled = 0;
const heroLease = fireTvMgr.acquirePreviewLease('hero:main', 'hero', () => { heroCancelled++; }, now);
assert.ok(heroLease);
assert.equal(fireTvMgr.getActiveLeaseInfo()?.ownerId, 'hero:main');
const cardLease = fireTvMgr.acquirePreviewLease('card:123', 'card-expanded', () => { cardCancelled++; }, now + 50);
assert.ok(cardLease);
assert.equal(heroCancelled, 1, 'Acquiring card preview lease must cancel prior hero preview lease');
assert.equal(cardCancelled, 0);
assert.equal(fireTvMgr.getActiveLeaseInfo()?.ownerId, 'card:123');
pass('SINGLE_CONCURRENT_PREVIEW_EXCLUSIVITY');

// 4. Rapid DPAD navigation suspends and cancels active preview & preloads
now = 20000;
assert.equal(fireTvMgr.recordDpadInput(now), false); // first press
now += 200;
assert.equal(fireTvMgr.recordDpadInput(now), true); // rapid second press within 650ms
assert.equal(cardCancelled, 1, 'Rapid DPAD navigation must immediately cancel active card preview');
assert.equal(fireTvMgr.isRapidNavigationSuspended(now + 100), true);
assert.equal(fireTvMgr.canStartPreview('card:456', now + 100), false);
assert.equal(fireTvMgr.canPreloadBackdrop(now + 100), false);
assert.equal(fireTvMgr.acquirePreviewLease('card:456', 'card-expanded', () => {}, now + 100), null);
// After cooldown expires, previews and preloads resume
assert.equal(fireTvMgr.isRapidNavigationSuspended(now + 1300), false);
assert.equal(fireTvMgr.canStartPreview('card:456', now + 1300), true);
assert.equal(fireTvMgr.canPreloadBackdrop(now + 1300), true);
pass('RAPID_DPAD_SUSPENSION_AND_RECOVERY');

// 5. Off-viewport, document-hidden, main-player protection, and owner-scoped cleanup
now = 30000;
let ownCancelled = 0;
const leaseA = fireTvMgr.acquirePreviewLease('card:A', 'card-expanded', () => { ownCancelled++; }, now);
assert.ok(leaseA);
fireTvMgr.setViewportVisibility('card:A', false);
assert.equal(ownCancelled, 1, 'Off-viewport owner must cancel its active preview');
assert.equal(fireTvMgr.canStartPreview('card:A', now + 10), false);
fireTvMgr.setViewportVisibility('card:A', true);
assert.equal(fireTvMgr.canStartPreview('card:A', now + 20), true);

let hiddenCancelled = 0;
fireTvMgr.acquirePreviewLease('card:B', 'card-expanded', () => { hiddenCancelled++; }, now + 30);
fireTvMgr.setDocumentHidden(true);
assert.equal(hiddenCancelled, 1);
fireTvMgr.setDocumentHidden(false);

let playerProtectedCancelled = 0;
fireTvMgr.acquirePreviewLease('card:C', 'card-expanded', () => { playerProtectedCancelled++; }, now + 40);
fireTvMgr.setMainPlayerActive(true);
assert.equal(playerProtectedCancelled, 1);
assert.equal(fireTvMgr.isMainPlayerActive(), true);
assert.equal(fireTvMgr.canStartPreview('card:C', now + 50), false);
fireTvMgr.setMainPlayerActive(false);

let ownerCleanupCount = 0;
fireTvMgr.acquirePreviewLease('card:D', 'card-expanded', () => { ownerCleanupCount++; }, now + 60);
fireTvMgr.releaseOwner('card:OTHER');
assert.equal(ownerCleanupCount, 0, 'Releasing unrelated owner must not cancel active lease');
fireTvMgr.releaseOwner('card:D');
assert.equal(ownerCleanupCount, 1, 'Releasing owner on unmount must clean up its own lease');
assert.equal(fireTvMgr.getActiveLeaseInfo(), null);
pass('VIEWPORT_HIDDEN_MAIN_PLAYER_AND_OWNER_CLEANUP');

// 6. Adaptive TMDB image resolution for Fire TV vs Desktop + non-TMDB preservation
assert.equal(selectAdaptiveTmdbSize({ role: 'poster', lowRamProfile: true }), 'w185');
assert.equal(selectAdaptiveTmdbSize({ role: 'rail-card', lowRamProfile: true, displayWidthPx: 166, dpr: 2 }), 'w185');
assert.equal(selectAdaptiveTmdbSize({ role: 'top10', lowRamProfile: true, displayWidthPx: 166, dpr: 2 }), 'w185');
assert.equal(selectAdaptiveTmdbSize({ role: 'poster', lowRamProfile: true, high: true }), 'w342');
assert.equal(selectAdaptiveTmdbSize({ role: 'expanded-card', lowRamProfile: true }), 'w300');
assert.equal(selectAdaptiveTmdbSize({ role: 'hero-backdrop', lowRamProfile: true }), 'w1280');
assert.equal(selectAdaptiveTmdbSize({ role: 'backdrop', lowRamProfile: true, high: true }), 'w1280');
assert.equal(selectAdaptiveTmdbSize({ role: 'backdrop', lowRamProfile: true, high: false }), 'w780');
assert.equal(selectAdaptiveTmdbSize({ role: 'hero-backdrop', lowRamProfile: true, displayWidthPx: 480, dpr: 1 }), 'w500');

// Non-FireTV profiles keep full resolution unchanged
assert.equal(selectAdaptiveTmdbSize({ role: 'poster', lowRamProfile: false }), 'w342');
assert.equal(selectAdaptiveTmdbSize({ role: 'poster', lowRamProfile: false, high: true }), 'w780');
assert.equal(selectAdaptiveTmdbSize({ role: 'expanded-card', lowRamProfile: false }), 'w780');
assert.equal(selectAdaptiveTmdbSize({ role: 'hero-backdrop', lowRamProfile: false }), 'w1280');

const sampleTmdb = 'https://image.tmdb.org/t/p/original/abc123.jpg';
assert.equal(
  displayArtworkUri(sampleTmdb, 'poster', false, false, true),
  'https://image.tmdb.org/t/p/w185/abc123.jpg',
);
assert.equal(
  displayArtworkUri(sampleTmdb, 'backdrop', false, true, true),
  'https://image.tmdb.org/t/p/w300/abc123.jpg',
);
assert.equal(
  displayArtworkUri(sampleTmdb, 'backdrop', false, false, false),
  'https://image.tmdb.org/t/p/w1280/abc123.jpg',
);
const nonTmdb = 'https://cdn.example.invalid/posters/movie-1.jpg?token=keep';
assert.equal(resolveAdaptiveArtworkUri(nonTmdb, { role: 'poster', lowRamProfile: true }), nonTmdb);
pass('ADAPTIVE_IMAGE_RESOLUTION_AND_FALLBACK_PRESERVATION');

// 7. Fire TV GPU CSS optimization contract (strictly scoped to fire_tv / app-shell--fire-stick)
const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
assert(css.includes('GATE XANDEFLIX-FIRETV-MEDIA-GPU-OPTIMIZATION-01'), 'Missing Fire TV GPU optimization CSS block');
assert(css.includes('html:is([data-device-model="fire_tv"], [data-firetv-hardware="true"]) #root .app-shell--fire-stick .category-carousel-card-bg'), 'Category card drift disable must be Fire TV scoped');
assert(css.includes('backdrop-filter: none !important;'), 'Fire TV backdrop-filter removal must be present');
assert(css.includes('.media-card:not(:focus):not([data-card-expanded])'), 'Unfocused card shadow removal must preserve focused card highlight');
pass('FIRETV_GPU_CSS_CONTRACT');

console.log(`FIRETV_MEDIA_GPU_TESTS=${passed}/${passed}_PASS`);
console.log('FIRETV_MEDIA_GPU_OPTIMIZATION_01=PASS');
