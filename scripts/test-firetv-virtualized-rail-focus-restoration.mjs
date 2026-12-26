import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function transpileModule(rel) {
  const src = read(rel);
  const out = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
    fileName: path.join(ROOT, rel),
  });
  return out.outputText;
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
  const fn = new Function('require', 'module', 'exports', code);
  fn(localRequire, mod, mod.exports);
  return mod.exports;
}

// 1. Load firetv-rail-window.ts and verify RailLayoutMemory supports card identity + index + scrollLeft + snapshot invalidation
const railWin = loadTs('src/ui/firetv-rail-window.ts');
const { RailLayoutMemory, resolveRestoredRailCardTarget, resolveInitialRailFocusIndex } = railWin;

assert.equal(typeof resolveRestoredRailCardTarget, 'function', 'resolveRestoredRailCardTarget must be exported');
assert.equal(typeof resolveInitialRailFocusIndex, 'function', 'resolveInitialRailFocusIndex must be exported');

// Helper mock card/track DOM
function makeTrack(cardsSpec) {
  const cards = cardsSpec.map((c, idx) => ({
    tagName: 'BUTTON',
    classList: { contains: (cls) => cls === 'focusable-item' || cls === 'media-card' },
    disabled: Boolean(c.disabled),
    dataset: {
      cardPreviewIdentity: c.identity,
      railIndex: String(c.railIndex ?? idx),
    },
    getAttribute(attr) {
      if (attr === 'aria-hidden') return c.hidden ? 'true' : null;
      if (attr === 'data-card-preview-identity') return c.identity;
      if (attr === 'data-rail-index') return String(c.railIndex ?? idx);
      return null;
    },
    hasAttribute(attr) {
      return attr === 'data-rail-index' || attr === 'data-card-preview-identity';
    },
    matches(sel) {
      return sel.includes('.media-card') || sel.includes('.focusable-item');
    },
  }));
  return {
    cards,
    querySelectorAll(sel) {
      if (sel.includes('media-card') || sel.includes('focusable-item')) return cards;
      return [];
    },
    querySelector(sel) {
      const idMatch = sel.match(/data-card-preview-identity="([^"]+)"/);
      if (idMatch) return cards.find((c) => c.dataset.cardPreviewIdentity === idMatch[1]) || null;
      const idxMatch = sel.match(/data-rail-index="(\d+)"/);
      if (idxMatch) return cards.find((c) => c.dataset.railIndex === idxMatch[1]) || null;
      return cards[0] || null;
    },
  };
}

// Case 1: Unmount & remount of the same rail (exact scenario from NAVIGATION_VALIDATION_D.json: rail-cat-cat:vod:4744-movie, scrollLeft=870)
{
  const mem = new RailLayoutMemory();
  mem.syncSnapshot('snap-1');
  const railId = 'rail-cat-cat:vod:4744-movie';
  mem.recordFocusState(railId, {
    cardIdentity: 'movie:movie:5088467',
    cardIndex: 5,
    scrollLeft: 870,
  });

  const saved = mem.getFocusState(railId);
  assert.ok(saved, 'Focus state must be persisted for rail');
  assert.equal(saved.cardIdentity, 'movie:movie:5088467');
  assert.equal(saved.cardIndex, 5);
  assert.equal(saved.scrollLeft, 870);
  assert.equal(mem.getScrollLeft(railId), 870);

  // Remount rail with same items: must restore exact card identity (index 5), NOT card 0
  const track = makeTrack([
    { identity: 'movie:movie:5089707', railIndex: 0 },
    { identity: 'movie:movie:5089708', railIndex: 1 },
    { identity: 'movie:movie:5089709', railIndex: 2 },
    { identity: 'movie:movie:5089710', railIndex: 3 },
    { identity: 'movie:movie:5089711', railIndex: 4 },
    { identity: 'movie:movie:5088467', railIndex: 5 },
    { identity: 'movie:movie:5089712', railIndex: 6 },
  ]);
  const target = resolveRestoredRailCardTarget(track, saved);
  assert.ok(target, 'Restored card target must be found');
  assert.equal(target.dataset.cardPreviewIdentity, 'movie:movie:5088467');
  assert.equal(target.dataset.railIndex, '5');
  console.log('PASS UNMOUNT_REMOUNT_RESTORES_EXACT_CARD_IDENTITY_AND_SCROLL');
}

// Case 2: Card reordering — same card moved from index 5 to index 8
{
  const items = Array.from({ length: 12 }, (_, i) => ({
    kind: 'movie',
    id: i === 8 ? 'movie:5088467' : `movie:${100 + i}`,
  }));
  const initIdx = resolveInitialRailFocusIndex(items, {
    cardIdentity: 'movie:movie:5088467',
    cardIndex: 5,
    scrollLeft: 870,
  });
  assert.equal(initIdx, 8, 'Initial focus index must follow reordered card identity');

  const track = makeTrack(items.map((it, idx) => ({ identity: `${it.kind}:${it.id}`, railIndex: idx })));
  const target = resolveRestoredRailCardTarget(track, {
    cardIdentity: 'movie:movie:5088467',
    cardIndex: 5,
    scrollLeft: 870,
  });
  assert.equal(target?.dataset.cardPreviewIdentity, 'movie:movie:5088467');
  assert.equal(target?.dataset.railIndex, '8');
  console.log('PASS REORDERED_CARDS_FOLLOW_STABLE_IDENTITY');
}

// Case 3: Previously focused card removed from catalog — deterministic index fallback (clamped)
{
  const items = Array.from({ length: 4 }, (_, i) => ({
    kind: 'movie',
    id: `movie:${200 + i}`,
  }));
  const initIdx = resolveInitialRailFocusIndex(items, {
    cardIdentity: 'movie:movie:5088467',
    cardIndex: 5,
    scrollLeft: 870,
  });
  assert.equal(initIdx, 3, 'Removed card must deterministically clamp to last valid index');

  const track = makeTrack(items.map((it, idx) => ({ identity: `${it.kind}:${it.id}`, railIndex: idx })));
  const target = resolveRestoredRailCardTarget(track, {
    cardIdentity: 'movie:movie:5088467',
    cardIndex: 5,
    scrollLeft: 870,
  });
  assert.equal(target?.dataset.railIndex, '3');
  console.log('PASS REMOVED_CARD_DETERMINISTIC_INDEX_FALLBACK');
}

// Case 4: Catalog snapshot change invalidates stale rail focus & scroll memory
{
  const mem = new RailLayoutMemory();
  mem.syncSnapshot('snap-A');
  mem.recordFocusState('rail-1', { cardIdentity: 'movie:1', cardIndex: 4, scrollLeft: 640 });
  assert.equal(mem.getFocusState('rail-1')?.cardIndex, 4);
  mem.syncSnapshot('snap-B');
  assert.equal(mem.getFocusState('rail-1'), null, 'Catalog change must invalidate stale focus memory');
  assert.equal(mem.getScrollLeft('rail-1'), 0, 'Catalog change must invalidate stale scrollLeft');
  console.log('PASS CATALOG_SNAPSHOT_CHANGE_INVALIDATES_STALE_MEMORY');
}

// Case 5: Mount-time zero scroll does not clobber saved scrollLeft when guard is used, while explicit card-0 focus updates it
{
  const mem = new RailLayoutMemory();
  mem.syncSnapshot('snap-1');
  mem.recordFocusState('rail-1', { cardIdentity: 'movie:5', cardIndex: 5, scrollLeft: 870 });
  // Simulate mount-time scroll event with 0 while saved index is 5 (guarded)
  mem.recordScrollLeft('rail-1', 0, { preserveNonZeroUnlessZeroIndex: true });
  assert.equal(mem.getScrollLeft('rail-1'), 870, 'Mount-time 0 scroll must not clobber saved 870px');
  // Explicit user focus on index 0 updates state cleanly
  mem.recordFocusState('rail-1', { cardIdentity: 'movie:0', cardIndex: 0, scrollLeft: 0 });
  assert.equal(mem.getScrollLeft('rail-1'), 0, 'Explicit focus on index 0 must update scrollLeft to 0');
  console.log('PASS MOUNT_ZERO_SCROLL_GUARD_AND_EXPLICIT_RESET');
}

// Case 6: Static integration & Fire TV profile isolation checks
{
  const virtSrc = read('src/ui/components/VirtualizedHomeRails.tsx');
  const dpadSrc = read('src/ui/hooks/useDpadNavigation.ts');
  const mediaRailSrc = read('src/ui/components/MediaRail.tsx');

  assert.match(virtSrc, /data-virtual-rail-saved-identity/, 'VirtualizedHomeRails must expose saved card identity');
  assert.match(virtSrc, /data-virtual-rail-saved-index/, 'VirtualizedHomeRails must expose saved card index');
  assert.match(virtSrc, /recordFocusState/, 'VirtualizedHomeRails must record focus state per rail');
  assert.match(dpadSrc, /virtualRailSavedIdentity|data-virtual-rail-saved-identity/, 'useDpadNavigation must restore virtualized rail card target before falling back to column 0');
  assert.match(mediaRailSrc, /__xandeflixResolveFireTvRailInitialIndex/, 'MediaRail must initialize horizontal window around saved Fire TV rail card');
  // Verify Fire TV isolation: non-FireTV profiles do not enable VirtualizedHomeRails
  assert.equal(railWin.shouldEnableFireTvRailVirtualization('desktop', 'Mozilla/5.0'), false);
  assert.equal(railWin.shouldEnableFireTvRailVirtualization('tablet', 'Android SM-X610'), false);
  assert.equal(railWin.shouldEnableFireTvRailVirtualization('phone', 'Android SM-S926B'), false);
  assert.equal(railWin.shouldEnableFireTvRailVirtualization('android_tv', 'Android TV'), false);
  assert.equal(railWin.shouldEnableFireTvRailVirtualization('fire_tv', 'AFTSSS'), true);
  console.log('PASS STATIC_INTEGRATION_AND_FIRETV_PROFILE_ISOLATION');
}

console.log('FIRETV_VIRTUALIZED_RAIL_FOCUS_RESTORATION_01=PASS CASES=6');
