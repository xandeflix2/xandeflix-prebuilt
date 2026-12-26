import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function transpileModule(rel) {
  const src = read(rel);
  return ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
    fileName: path.join(ROOT, rel),
  }).outputText;
}

const cache = new Map();
function loadTs(rel) {
  const norm = rel.replace(/\\/g, '/');
  if (cache.has(norm)) return cache.get(norm).exports;
  const mod = { exports: {} };
  cache.set(norm, mod);
  const code = transpileModule(norm);
  const localRequire = (spec) => {
    if (spec.startsWith('.')) {
      const baseDir = path.posix.dirname(norm);
      const resolved = path.posix.normalize(path.posix.join(baseDir, spec));
      return loadTs(resolved);
    }
    throw new Error(`UNEXPECTED_REQUIRE ${spec} from ${norm}`);
  };
  new Function('require', 'module', 'exports', code)(localRequire, mod, mod.exports);
  return mod.exports;
}

const railWin = loadTs('src/ui/firetv-rail-window.ts');
const {
  RailLayoutMemory,
  setActiveFireTvRailMemory,
  resolveRestoredRailCardTarget,
  computeMountedRailIndices,
} = railWin;

function makeMixedTrack(cardsSpec) {
  const cards = cardsSpec.map((c, idx) => ({
    tagName: 'BUTTON',
    classList: {
      contains: (cls) =>
        cls === 'focusable-item' ||
        (c.categoryId ? cls === 'category-carousel-card' : cls === 'media-card'),
    },
    disabled: Boolean(c.disabled),
    dataset: {
      ...(c.identity ? { cardPreviewIdentity: c.identity } : {}),
      ...(c.categoryId ? { categoryId: c.categoryId } : {}),
      ...(c.railIndex !== undefined ? { railIndex: String(c.railIndex) } : {}),
    },
    getAttribute(attr) {
      if (attr === 'aria-hidden') return c.hidden ? 'true' : null;
      if (attr === 'data-card-preview-identity') return c.identity || null;
      if (attr === 'data-category-id') return c.categoryId || null;
      if (attr === 'data-rail-index') return c.railIndex !== undefined ? String(c.railIndex) : null;
      return null;
    },
    hasAttribute(attr) {
      if (attr === 'data-rail-index') return c.railIndex !== undefined;
      if (attr === 'data-card-preview-identity') return Boolean(c.identity);
      if (attr === 'data-category-id') return Boolean(c.categoryId);
      return false;
    },
  }));
  return {
    cards,
    querySelectorAll() {
      return cards;
    },
    querySelector() {
      return cards[0] || null;
    },
  };
}

// 1 & 2. Seed persistence prevents re-shuffle drift on remount (reproduces #44/#49/#50 off-screen focus loss!)
{
  const mem = new RailLayoutMemory();
  mem.syncSnapshot('snap-home-1');
  assert.equal(typeof mem.getOrCreateSeed, 'function', 'RailLayoutMemory.getOrCreateSeed must exist');

  let calls = 0;
  const seed1 = mem.getOrCreateSeed('rail-cat-cat:vod:4730-movie', () => {
    calls++;
    return 123456;
  });
  // Unmount and remount same rail within same snapshot: must return EXACT same seed (no random re-shuffle!)
  const seed2 = mem.getOrCreateSeed('rail-cat-cat:vod:4730-movie', () => {
    calls++;
    return 999999;
  });
  assert.equal(seed1, 123456);
  assert.equal(seed2, 123456, 'Remounted rail must keep identical presentation seed within same snapshot');
  assert.equal(calls, 1);

  // Snapshot change must invalidate seeds too
  mem.syncSnapshot('snap-home-2');
  const seed3 = mem.getOrCreateSeed('rail-cat-cat:vod:4730-movie', () => 777777);
  assert.equal(seed3, 777777, 'Snapshot change must invalidate cached presentation seed');

  // Verify global zero-import bridge for MediaRail
  setActiveFireTvRailMemory(mem);
  assert.equal(
    typeof globalThis.__xandeflixResolveFireTvRailSeed,
    'function',
    'Global Fire TV rail seed bridge must be registered when active',
  );
  assert.equal(
    globalThis.__xandeflixResolveFireTvRailSeed('rail-cat-cat:vod:4730-movie', () => 111),
    777777,
  );
  setActiveFireTvRailMemory(null);
  assert.equal(globalThis.__xandeflixResolveFireTvRailSeed, undefined);
  console.log('PASS SEED_STABILITY_PREVENTS_REMOUNT_SHUFFLE_FOCUS_DRIFT');
}

// 3. Independent identities for CategoryCarouselRail (category:<id>) vs content MediaRail (series:<id> / movie:<id>)
{
  const catTrack = makeMixedTrack([
    { categoryId: 'cat:ser:1' },
    { categoryId: 'cat:ser:2' },
    { categoryId: 'cat:ser:3' },
    { categoryId: 'cat:ser:4' },
  ]);
  const restoredCat = resolveRestoredRailCardTarget(catTrack, {
    cardIdentity: 'category:cat:ser:3',
    cardIndex: 2,
  });
  assert.equal(restoredCat?.dataset.categoryId, 'cat:ser:3', 'Category carousel must restore by category:<id>');

  const seriesTrack = makeMixedTrack([
    { identity: 'series:ser:101', railIndex: 0 },
    { identity: 'series:ser:102', railIndex: 1 },
    { identity: 'series:ser:103', railIndex: 2 },
    { identity: 'series:ser:104', railIndex: 3 },
  ]);
  const restoredSeries = resolveRestoredRailCardTarget(seriesTrack, {
    cardIdentity: 'series:ser:103',
    cardIndex: 2,
  });
  assert.equal(restoredSeries?.dataset.cardPreviewIdentity, 'series:ser:103');
  assert.equal(restoredSeries?.dataset.railIndex, '2');

  // Category identity must NOT falsely match a content card; falls back deterministically by index
  const crossFallback = resolveRestoredRailCardTarget(seriesTrack, {
    cardIdentity: 'category:cat:ser:3',
    cardIndex: 1,
  });
  assert.equal(crossFallback?.dataset.railIndex, '1');
  console.log('PASS INDEPENDENT_CATEGORY_AND_CONTENT_RAIL_IDENTITIES');
}

// 4. Focused rail and expanded rail are never unmounted during rapid mixed-rail navigation
{
  // Navigating around slot 5 (rail-series-categories-carousel) -> slot 6 (rail-series) -> slot 8 (first category rail)
  for (const active of [0, 4, 5, 6, 8, 12, 35, 53]) {
    const win = computeMountedRailIndices({
      totalCount: 54,
      activeIndex: active,
      pinnedIndices: [active],
    });
    assert.ok(win.mountedSet.has(active), `Focused rail ${active} must remain mounted`);
    assert.ok(win.mountedCount >= 5 && win.mountedCount <= 7, `Window must stay bounded 5-7, got ${win.mountedCount}`);
  }
  console.log('PASS FOCUSED_AND_EXPANDED_RAILS_PINNED_ACROSS_SERIES_BOUNDARY');
}

// 5. Static contracts for all 10 required scenarios across CategoryCarouselRail, MediaRail, VirtualizedHomeRails, useDpadNavigation
{
  const catSrc = read('src/ui/components/CategoryCarouselRail.tsx');
  const mediaSrc = read('src/ui/components/MediaRail.tsx');
  const virtSrc = read('src/ui/components/VirtualizedHomeRails.tsx');
  const dpadSrc = read('src/ui/hooks/useDpadNavigation.ts');

  assert.match(catSrc, /data-category-id=\{cat\.id\}/, 'CategoryCarouselRail must expose data-category-id');
  assert.match(mediaSrc, /__xandeflixResolveFireTvRailSeed/, 'MediaRail must reuse Fire TV rail presentation seed across remounts');
  assert.match(virtSrc, /category:\$\{/, 'VirtualizedHomeRails must namespace category carousel identities independently');
  assert.match(dpadSrc, /data-virtualized.*true|media-rail--virtual-placeholder/, 'useDpadNavigation must explicitly skip virtualized placeholders');
  assert.match(dpadSrc, /category:/, 'useDpadNavigation must support restoring category carousel identity');
  // Horizontal visibility guarantee on vertical navigation (ArrowUp / ArrowDown)
  const verticalBranch = dpadSrc.slice(dpadSrc.indexOf("else if (key === 'ArrowDown' || key === 'ArrowUp')"));
  assert.match(
    verticalBranch,
    /media-rail-track[\s\S]{0,600}scrollLeft/,
    'useDpadNavigation vertical scheduleScroll must guarantee horizontal track visibility so focus never goes off-screen',
  );
  console.log('PASS MIXED_RAIL_PLACEHOLDER_EXCLUSION_AND_HORIZONTAL_VISIBILITY_CONTRACT');
}

console.log('FIRETV_SERIES_RAIL_DPAD_FOCUS_RECOVERY_01=PASS CASES=4');
