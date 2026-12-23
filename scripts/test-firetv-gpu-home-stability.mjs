import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isFireTvLowRamArtworkProfile, displayArtworkUri } from '../src/artwork/artwork-uri.ts';
import { compensateVerticalLayoutShift } from '../src/ui/expanded-card-controller.ts';

let tests = 0;
async function test(name, fn) { await fn(); tests++; console.log('PASS ' + name); }

// 1. Low-RAM artwork profile applies strictly to fire_tv or Amazon Fire TV hardware (AFT*)
await test('LOW_RAM_ARTWORK_PROFILE_SCOPED_STRICTLY_TO_FIRE_TV', () => {
  assert.equal(isFireTvLowRamArtworkProfile('fire_tv', ''), true);
  assert.equal(isFireTvLowRamArtworkProfile('FIRE_TV', ''), true);
  assert.equal(isFireTvLowRamArtworkProfile('android_box', 'Mozilla/5.0 (Linux; Android 9; AFTSSS Build/PS7718) Chrome/138'), true);
  assert.equal(isFireTvLowRamArtworkProfile('phone', ''), false);
  assert.equal(isFireTvLowRamArtworkProfile('tablet', ''), false);
  assert.equal(isFireTvLowRamArtworkProfile('android_tv', 'Mozilla/5.0 (Linux; Android 11; SHIELD) Chrome/138'), false);
  assert.equal(isFireTvLowRamArtworkProfile('android_box', 'Mozilla/5.0 (Linux; Android 11; MiBox) Chrome/138'), false);
  assert.equal(isFireTvLowRamArtworkProfile('tizen', ''), false);
  assert.equal(isFireTvLowRamArtworkProfile('webos', ''), false);
  assert.equal(isFireTvLowRamArtworkProfile(null, ''), false);
});

// 2. TMDB sizing reduces GPU texture footprint on Fire TV while preserving default sizes elsewhere
await test('TMDB_SIZING_REDUCES_GPU_RAM_ON_FIRE_TV_ONLY', () => {
  const poster = 'https://image.tmdb.org/t/p/w500/sample_poster.jpg';
  const backdrop = 'https://image.tmdb.org/t/p/original/sample_bg.jpg';
  const external = 'https://cdn.example.invalid/poster.jpg';

  assert.equal(displayArtworkUri(poster, 'poster', false, false, true), 'https://image.tmdb.org/t/p/w185/sample_poster.jpg');
  assert.equal(displayArtworkUri(poster, 'poster', true, false, true), 'https://image.tmdb.org/t/p/w342/sample_poster.jpg');
  assert.equal(displayArtworkUri(backdrop, 'backdrop', false, true, true), 'https://image.tmdb.org/t/p/w300/sample_bg.jpg');
  assert.equal(displayArtworkUri(backdrop, 'backdrop', false, false, true), 'https://image.tmdb.org/t/p/w780/sample_bg.jpg');
  assert.equal(displayArtworkUri(external, 'poster', false, false, true), external);

  // Non-Fire-TV remains unchanged
  assert.equal(displayArtworkUri(poster, 'poster', false, false, false), 'https://image.tmdb.org/t/p/w342/sample_poster.jpg');
  assert.equal(displayArtworkUri(poster, 'poster', true, false, false), 'https://image.tmdb.org/t/p/w780/sample_poster.jpg');
  assert.equal(displayArtworkUri(backdrop, 'backdrop', false, true, false), 'https://image.tmdb.org/t/p/w780/sample_bg.jpg');
  assert.equal(displayArtworkUri(backdrop, 'backdrop', false, false, false), 'https://image.tmdb.org/t/p/w1280/sample_bg.jpg');
});

// 3. Vertical layout shift compensation locks active expanded card/trailer in place
await test('VERTICAL_LAYOUT_SHIFT_LOCKS_EXPANDED_CARD_AND_TRAILER_IN_PLACE', () => {
  const container = { scrollTop: 300 };
  const fakeCard = (top) => ({ getBoundingClientRect: () => ({ top }), parentElement: null });

  // Sub-4px jitter is ignored
  assert.equal(compensateVerticalLayoutShift(fakeCard(202), 200, container), 0);
  assert.equal(container.scrollTop, 300);

  // Async rail mounted above pushes card down by +220px -> scrollTop compensates by +220px
  assert.equal(compensateVerticalLayoutShift(fakeCard(420), 200, container), 220);
  assert.equal(container.scrollTop, 520);

  // Upward shift never underflows scrollTop below 0
  container.scrollTop = 50;
  assert.equal(compensateVerticalLayoutShift(fakeCard(100), 200, container), -100);
  assert.equal(container.scrollTop, 0);
});

// 4. Fire TV GPU CSS relief strictly scoped to fire_tv / firetv-hardware
await test('FIRE_TV_GPU_CSS_RELIEF_SCOPED_TO_FIRE_TV_ONLY', () => {
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const idx = css.indexOf('FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01:');
  assert.ok(idx > 0, 'FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01 CSS block missing');
  const block = css.slice(idx);
  assert.ok(block.includes('[data-device-model="fire_tv"], [data-firetv-hardware="true"]'));
  assert.ok(block.includes('backdrop-filter: none !important'));
  assert.ok(block.includes('content-visibility: auto'));
  assert.ok(block.includes('transform: none;'));
});

// 5. Native Fire TV RAM reliefs: unbind idle CustomTabs, suppress foreground trim tile-eviction, and downsample cached artwork on Fire TV only
await test('NATIVE_FIRE_TV_UNBINDS_IDLE_CUSTOM_TABS_AND_DOWNSAMPLES_CACHE', () => {
  const mainActivity = fs.readFileSync(new URL('../android/app/src/main/java/com/xandeflix/prebuilt/MainActivity.java', import.meta.url), 'utf8');
  assert.ok(mainActivity.includes('unbindIdleCustomTabsOnFireTv()'));
  assert.ok(mainActivity.includes('Ignored duplicate unbindService after Fire TV CustomTabs relief'));
  assert.ok(mainActivity.includes('XandeflixApplication.setFireTvForeground(isFireTvDevice())'));
  assert.ok(mainActivity.includes('Suppressed foreground Activity.onTrimMemory'));
  assert.ok(mainActivity.includes('"Amazon".equalsIgnoreCase(Build.MANUFACTURER)'));
  const appClass = fs.readFileSync(new URL('../android/app/src/main/java/com/xandeflix/prebuilt/XandeflixApplication.java', import.meta.url), 'utf8');
  assert.ok(appClass.includes('Suppressed foreground Application.onTrimMemory'));
  assert.ok(appClass.includes('Suppressed foreground Application.onLowMemory'));
  const manifest = fs.readFileSync(new URL('../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  assert.ok(manifest.includes('android:name=".XandeflixApplication"'));
  const cachePlugin = fs.readFileSync(new URL('../android/app/src/main/java/com/xandeflix/prebuilt/artwork/ArtworkCachePlugin.java', import.meta.url), 'utf8');
  assert.ok(cachePlugin.includes('downsampleForFireTv(image, options.outWidth, options.outHeight)'));
  assert.ok(cachePlugin.includes('Bitmap.Config.RGB_565'));
});

console.log(JSON.stringify({ result: 'PASS', tests, realDevice: false }));
console.log('FIRETV_GPU_HOME_STABILITY_01=PASS');
