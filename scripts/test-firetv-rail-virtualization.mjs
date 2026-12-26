import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import ts from 'typescript';
import { renderToStaticMarkup } from 'react-dom/server';
import * as railWindowMod from '../src/ui/firetv-rail-window.ts';
const {
  computeMountedRailIndices,
  DEFAULT_FIRETV_WINDOW_AFTER,
  DEFAULT_FIRETV_WINDOW_BEFORE,
  RailLayoutMemory,
  shouldEnableFireTvRailVirtualization,
} = railWindowMod;

function loadTsx(relPath, mocks = {}) {
  const src = fs.readFileSync(new URL(relPath, import.meta.url), 'utf8');
  const js = ts.transpileModule(src, {
    fileName: relPath,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
  }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', js)((id) => {
    if (id === 'react') return { ...React, default: React };
    if (id.endsWith('firetv-rail-window.ts')) return railWindowMod;
    if (id in mocks) return mocks[id];
    throw new Error('UNCONTROLLED_IMPORT ' + id);
  }, mod, mod.exports);
  return mod.exports;
}
const { VirtualizedHomeRails } = loadTsx('../src/ui/components/VirtualizedHomeRails.tsx');

let cases = 0;
async function test(name, fn) {
  await fn();
  cases++;
  console.log('PASS ' + name);
}

// 1. Strictly scoped to Fire TV / AFT* hardware
await test('VIRTUALIZATION_SCOPED_STRICTLY_TO_FIRE_TV', () => {
  assert.equal(shouldEnableFireTvRailVirtualization('fire_tv', ''), true);
  assert.equal(shouldEnableFireTvRailVirtualization('android_box', 'Mozilla/5.0 (Linux; Android 9; AFTSSS Build/PS7718) Chrome/138'), true);
  assert.equal(shouldEnableFireTvRailVirtualization('phone', ''), false);
  assert.equal(shouldEnableFireTvRailVirtualization('tablet', ''), false);
  assert.equal(shouldEnableFireTvRailVirtualization('android_tv', 'Mozilla/5.0 (Linux; Android 11; SHIELD) Chrome/138'), false);
  assert.equal(shouldEnableFireTvRailVirtualization(null, ''), false);
});

// 2. Window strictly bounded to 5-7 mounted rails across 52 categories (top, middle, bottom, return to top)
await test('WINDOW_BOUNDED_5_TO_7_ACROSS_52_RAILS_TOP_MIDDLE_BOTTOM', () => {
  assert.equal(DEFAULT_FIRETV_WINDOW_BEFORE + 1 + DEFAULT_FIRETV_WINDOW_AFTER, 6);
  const top = computeMountedRailIndices({ totalCount: 52, activeIndex: 0 });
  assert.equal(top.mountedCount, 6);
  assert.deepEqual([...top.mountedSet], [0, 1, 2, 3, 4, 5]);

  const mid = computeMountedRailIndices({ totalCount: 52, activeIndex: 25 });
  assert.equal(mid.mountedCount, 6);
  assert.deepEqual([...mid.mountedSet], [23, 24, 25, 26, 27, 28]);

  const bottom = computeMountedRailIndices({ totalCount: 52, activeIndex: 51 });
  assert.equal(bottom.mountedCount, 6);
  assert.deepEqual([...bottom.mountedSet], [46, 47, 48, 49, 50, 51]);

  const backTop = computeMountedRailIndices({ totalCount: 52, activeIndex: 0 });
  assert.deepEqual([...backTop.mountedSet], [0, 1, 2, 3, 4, 5]);
});

// 3. Focused rail and expanded-card rail are NEVER unmounted even if active viewport shifts
await test('PINNED_FOCUSED_AND_EXPANDED_RAILS_NEVER_UNMOUNTED', () => {
  const res = computeMountedRailIndices({
    totalCount: 52,
    activeIndex: 30,
    pinnedIndices: [4, 12],
  });
  assert.ok(res.mountedSet.has(4), 'focused rail pinned');
  assert.ok(res.mountedSet.has(12), 'expanded-card rail pinned');
  assert.ok(res.mountedSet.has(30), 'active rail mounted');
  assert.equal(res.mountedCount, 8);
});

// 4. Layout memory preserves measured heights (no scroll jump) and horizontal scrollLeft per rail, resets on snapshot change
await test('LAYOUT_MEMORY_PRESERVES_HEIGHTS_AND_HORIZONTAL_SCROLL_AND_RESETS_ON_SNAPSHOT', () => {
  const mem = new RailLayoutMemory();
  mem.syncSnapshot('snap-1');
  assert.equal(mem.getHeight('rail-1', 'media'), 320);
  assert.equal(mem.getHeight('rail-cat', 'carousel'), 250);
  assert.equal(mem.getHeight('rail-top10', 'top10'), 340);

  mem.recordHeight('rail-1', 356.4);
  mem.recordScrollLeft('rail-1', 640.2);
  assert.equal(mem.getHeight('rail-1', 'media'), 356);
  assert.equal(mem.getScrollLeft('rail-1'), 640);

  // Invalid values rejected
  mem.recordHeight('rail-1', -10);
  mem.recordHeight('rail-1', 99999);
  mem.recordScrollLeft('rail-1', -5);
  assert.equal(mem.getHeight('rail-1', 'media'), 356);
  assert.equal(mem.getScrollLeft('rail-1'), 640);

  // Snapshot change clears stale memory
  mem.syncSnapshot('snap-2');
  assert.equal(mem.getHeight('rail-1', 'media'), 320);
  assert.equal(mem.getScrollLeft('rail-1'), 0);
});

// 5. Real React SSR rendering: 52 rails -> 6 mounted with images, 46 lightweight placeholders with ZERO images/cards
await test('REAL_REACT_VIRTUALIZED_HOME_RAILS_MOUNTS_6_AND_46_LIGHTWEIGHT_PLACEHOLDERS', () => {
  const slots = Array.from({ length: 52 }, (_, i) => ({
    id: `rail-${i}`,
    kind: i === 0 ? 'carousel' : i === 2 ? 'top10' : 'media',
    render: () => React.createElement('section', { className: 'media-rail', id: `rail-${i}` },
      React.createElement('img', { src: `https://image.tmdb.org/t/p/w185/poster_${i}.jpg`, alt: `Item ${i}` }),
      React.createElement('button', { className: 'focusable-item media-card' }, `Card ${i}`),
    ),
  }));

  const htmlVirt = renderToStaticMarkup(React.createElement(VirtualizedHomeRails, {
    enabled: true,
    snapshotId: 'snap-a',
    rails: slots,
  }));
  assert.ok(htmlVirt.includes('data-virtualized-rails="true"'));
  assert.ok(htmlVirt.includes('data-mounted-rails-count="6"'));
  assert.ok(htmlVirt.includes('data-total-rails-count="52"'));
  assert.equal((htmlVirt.match(/<img\b/g) || []).length, 6, 'Only 6 mounted rails should render images');
  assert.equal((htmlVirt.match(/media-rail--virtual-placeholder/g) || []).length, 46, '46 rails should be lightweight placeholders');

  // Non-Fire-TV renders all 52 rails identically without placeholders
  const htmlFull = renderToStaticMarkup(React.createElement(VirtualizedHomeRails, {
    enabled: false,
    snapshotId: 'snap-a',
    rails: slots,
  }));
  assert.equal((htmlFull.match(/<img\b/g) || []).length, 52);
  assert.equal((htmlFull.match(/media-rail--virtual-placeholder/g) || []).length, 0);
});

// 6. Negative boundary tests & static cleanup verification
await test('NEGATIVE_BOUNDARIES_AND_RESOURCE_CLEANUP_VERIFIED', () => {
  const empty = computeMountedRailIndices({ totalCount: 0, activeIndex: 0 });
  assert.equal(empty.mountedCount, 0);
  const clamped = computeMountedRailIndices({ totalCount: 3, activeIndex: 99, pinnedIndices: [-1, 999, 1] });
  assert.equal(clamped.mountedCount, 3);
  assert.deepEqual([...clamped.mountedSet], [0, 1, 2]);

  const src = fs.readFileSync(new URL('../src/ui/components/VirtualizedHomeRails.tsx', import.meta.url), 'utf8');
  assert.ok(src.includes('observer.disconnect()'), 'MutationObserver must disconnect on unmount');
  assert.ok(src.includes('window.cancelAnimationFrame(rafId)'), 'rAF must cancel on unmount');
  assert.ok(src.includes('removeEventListener(\'focusin\''), 'focusin listener must be removed');
  assert.ok(src.includes('removeEventListener(\'keydown\''), 'keydown listener must be removed');
  assert.ok(!src.includes('revokeObjectURL'), 'must not revoke shared object URLs');
});

console.log('FIRETV_RAIL_VIRTUALIZATION_01=PASS CASES=' + cases);
