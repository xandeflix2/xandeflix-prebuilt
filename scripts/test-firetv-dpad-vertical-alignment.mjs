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
const { RailLayoutMemory, computeVerticalRailScrollTarget } = railWin;

assert.equal(typeof computeVerticalRailScrollTarget, 'function', 'computeVerticalRailScrollTarget must be exported');

// Case 1: Placeholder height stability — prepared media rail (338px) must NOT be downgraded to transient unprepared height (234px)
{
  const mem = new RailLayoutMemory();
  mem.syncSnapshot('snap-1');
  mem.recordHeight('rail-movies', 338, { prepared: true });
  assert.equal(mem.getHeight('rail-movies', 'media'), 338);
  // Transient unprepared remount measures 234px -> must keep 338px (prevents -104px vertical shift!)
  mem.recordHeight('rail-movies', 234, { prepared: false });
  assert.equal(mem.getHeight('rail-movies', 'media'), 338, 'Unprepared height must not downgrade prepared height');

  // Empty rail (e.g., rail-favorite-titles with 0 favorites) records 0px without bloating to 280px placeholder!
  mem.recordEmptyHeight('rail-favorite-titles');
  assert.equal(mem.getHeight('rail-favorite-titles', 'compact'), 0, 'Empty rail must keep 0px placeholder height');

  // Previously non-empty rail (rail-recent-titles = 338px) keeps 338px even if transiently empty during remount
  mem.recordHeight('rail-recent-titles', 338, { prepared: true });
  mem.recordEmptyHeight('rail-recent-titles');
  assert.equal(mem.getHeight('rail-recent-titles', 'compact'), 338, 'Previously non-empty rail must not collapse to 0px');

  // Snapshot change resets all heights
  mem.syncSnapshot('snap-2');
  assert.equal(mem.getHeight('rail-favorite-titles', 'compact'), 280);
  console.log('PASS PLACEHOLDER_HEIGHT_STABILITY_AND_EMPTY_RAIL_HANDLING');
}

// Case 2: Vertical alignment computation prevents header occlusion across all mixed rail heights
// (Hero, CategoryCarousel 79px, Top10 257px, MediaRail 338px, Expanded Card 338px, Especial de Natal -> Séries em Destaque)
{
  const scenarios = [
    // Exact bug scenario from APK F (#18 / #22 / #54): Especial de Natal -> Séries em Destaque (railTop=-208, cardTop=-176, topNav=36, vh=540)
    { name: 'christmas_to_series_featured', startTop: 2057, maxTop: 16000, topNavBottom: 36, vh: 540, railTop: -208, railHeight: 338, cardTop: -176, cardBottom: 120 },
    // Séries em Destaque -> Categorias de Séries (79px compact carousel)
    { name: 'series_featured_to_series_cat', startTop: 1707, maxTop: 16000, topNavBottom: 36, vh: 540, railTop: -84, railHeight: 79, cardTop: -56, cardBottom: -11 },
    // Top 10 Brasil (257px)
    { name: 'top10_brazil', startTop: 405, maxTop: 16000, topNavBottom: 36, vh: 540, railTop: 510, railHeight: 257, cardTop: 540, cardBottom: 763 },
    // Cinema & lower rails
    { name: 'cinema_rail', startTop: 2057, maxTop: 16000, topNavBottom: 36, vh: 540, railTop: 469, railHeight: 338, cardTop: 500, cardBottom: 796 },
    // Tall expanded rail near top of viewport
    { name: 'tall_expanded_rail', startTop: 1000, maxTop: 16000, topNavBottom: 48, vh: 540, railTop: -40, railHeight: 420, cardTop: 0, cardBottom: 380 },
  ];

  for (const s of scenarios) {
    const targetTop = computeVerticalRailScrollTarget(s);
    const appliedDelta = targetTop - s.startTop;
    const resultingRailTop = s.railTop - appliedDelta;
    const resultingCardTop = s.cardTop - appliedDelta;
    const resultingCardBottom = s.cardBottom - appliedDelta;
    assert.ok(
      resultingRailTop >= s.topNavBottom + 6,
      `${s.name}: rail title must stay below topNav (${resultingRailTop} < ${s.topNavBottom + 6})`,
    );
    assert.ok(
      resultingCardTop >= s.topNavBottom + 6,
      `${s.name}: focused card must stay below topNav (${resultingCardTop} < ${s.topNavBottom + 6})`,
    );
    assert.ok(
      resultingCardBottom <= s.vh - 4,
      `${s.name}: focused card must stay above viewport bottom (${resultingCardBottom} > ${s.vh - 4})`,
    );
  }
  console.log('PASS VERTICAL_SCROLL_TARGET_PREVENTS_HEADER_OCCLUSION_ACROSS_ALL_RAIL_HEIGHTS');
}

// Case 3: Static contracts verifying anti-race guarantees across VirtualizedHomeRails, useDpadNavigation, expanded-card-controller, and CSS
{
  const virtSrc = read('src/ui/components/VirtualizedHomeRails.tsx');
  const dpadSrc = read('src/ui/hooks/useDpadNavigation.ts');
  const expSrc = read('src/ui/expanded-card-controller.ts');
  const cssSrc = read('src/index.css');

  // 1. VirtualizedHomeRails must NOT let viewport scroll override activeIndex while DPAD focus is inside container
  assert.match(virtSrc, /focusedIndexRef|document\.activeElement/, 'VirtualizedHomeRails must guard updateFromViewport against overriding active DPAD focus');
  assert.match(virtSrc, /recordEmptyHeight/, 'VirtualizedHomeRails must record empty slots so empty Favoritos does not bloat placeholders');

  // 2. useDpadNavigation must use instant ('auto') vertical positioning inside [data-virtualized-rails="true"] so smooth scroll is never aborted mid-flight
  assert.match(dpadSrc, /data-virtualized-rails/, 'useDpadNavigation must apply instant deterministic vertical alignment inside Fire TV virtualized rails');

  // 3. expanded-card-controller must never anchor above topNavBottom (header occlusion guard)
  assert.match(expSrc, /tv-top-nav/, 'expanded-card-controller must respect .tv-top-nav bottom when capturing anchorTop');

  // 4. Fire TV CSS must disable browser scroll-anchoring on virtualized container
  assert.match(cssSrc, /home-rails-container--virtualized[\s\S]{0,200}overflow-anchor:\s*none/, 'CSS must set overflow-anchor: none on virtualized Fire TV container');

  // 5. CategoryCarouselRail must NEVER be inflated to 320px by off-screen content-visibility or mounted slot minHeight
  assert.match(
    cssSrc,
    /\.virtual-rail-slot\s*>\s*\.media-rail\.category-carousel-rail\s*\{[\s\S]{0,160}content-visibility:\s*visible;[\s\S]{0,120}contain-intrinsic-size:\s*auto\s+92px;/,
    'Fire TV CSS must keep .category-carousel-rail content-visibility: visible with compact 92px intrinsic size',
  );
  assert.match(
    virtSrc,
    /slot\.kind\s*!==\s*'carousel'\s*&&\s*memoryRef\.current\.hasPreparedHeight\(slot\.id\)/,
    'VirtualizedHomeRails must never apply minHeight lock to category carousel slots or non-prepared slots',
  );
  assert.match(
    virtSrc,
    /firstElementChild/,
    'VirtualizedHomeRails must measure inner content element height rather than outer wrapper minHeight',
  );

  const memCarousel = new RailLayoutMemory();
  memCarousel.syncSnapshot('snap-carousel');
  memCarousel.recordHeight('rail-series-categories-carousel', 79, { prepared: false });
  assert.equal(memCarousel.hasPreparedHeight('rail-series-categories-carousel'), false, 'Category carousel must not be marked as prepared media height');
  assert.equal(memCarousel.getHeight('rail-series-categories-carousel', 'carousel'), 79, 'Category carousel must preserve compact 79px height');
  memCarousel.recordHeight('rail-series', 338, { prepared: true });
  assert.equal(memCarousel.hasPreparedHeight('rail-series'), true, 'Prepared media rail must report hasPreparedHeight=true');

  console.log('PASS VERTICAL_ALIGNMENT_ANTI_RACE_CONTRACTS');
}

console.log('FIRETV_DPAD_VERTICAL_ALIGNMENT_01=PASS CASES=3');
