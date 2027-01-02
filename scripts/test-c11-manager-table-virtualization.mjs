/**
 * Xandeflix Prebuilt — Dedicated Unit & Contract Tests for Virtualized Manager Tables
 * GATE XANDEFLIX-MANAGER-TABLE-VIRTUALIZATION-01
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vtablePath = path.join(root, 'src/debug/manager/VirtualizedManagerTable.tsx');
const vtableSrc = fs.readFileSync(vtablePath, 'utf8');

// Extract pure computeVirtualWindow from VirtualizedManagerTable.tsx for direct Node execution
// (transpile minimal TypeScript annotations via Function constructor)
const fnStart = vtableSrc.indexOf('export function computeVirtualWindow(');
assert.ok(fnStart > 0, 'computeVirtualWindow must be exported');
const fnEnd = vtableSrc.indexOf('\nexport interface VirtualizedManagerTableProps', fnStart);
assert.ok(fnEnd > fnStart, 'computeVirtualWindow block must terminate cleanly');

const pureJs = vtableSrc
  .slice(fnStart, fnEnd)
  .replace('export function computeVirtualWindow(params: VirtualWindowParams): VirtualWindowResult', 'function computeVirtualWindow(params)')
  .replace(/overscan = DEFAULT_OVERSCAN/g, 'overscan = 8')
  .replace(/virtualizeThreshold = DEFAULT_VIRTUALIZE_THRESHOLD/g, 'virtualizeThreshold = 40');

const computeVirtualWindow = new Function(`${pureJs}; return computeVirtualWindow;`)();

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

test('T1_EMPTY_DATASET', () => {
  const res = computeVirtualWindow({
    itemKeys: [],
    scrollTop: 0,
    viewportHeight: 600,
    estimatedItemHeight: 60,
    measuredHeights: new Map(),
  });
  assert.equal(res.virtualized, false);
  assert.equal(res.startIndex, 0);
  assert.equal(res.endIndex, -1);
  assert.equal(res.totalHeight, 0);
});

test('T2_CONVENTIONAL_RENDER_AT_OR_BELOW_THRESHOLD', () => {
  const keys = Array.from({ length: 40 }, (_, i) => `k-${i}`);
  const res = computeVirtualWindow({
    itemKeys: keys,
    scrollTop: 0,
    viewportHeight: 600,
    estimatedItemHeight: 60,
    measuredHeights: new Map(),
  });
  assert.equal(res.virtualized, false);
  assert.equal(res.startIndex, 0);
  assert.equal(res.endIndex, 39);
  assert.equal(res.topSpacerHeight, 0);
  assert.equal(res.bottomSpacerHeight, 0);
  assert.equal(res.totalHeight, 2400);
});

test('T3_VIRTUALIZED_WINDOW_10000_ROWS_TOP_MIDDLE_BOTTOM', () => {
  const keys = Array.from({ length: 10000 }, (_, i) => `cust-${i}`);
  const emptyMap = new Map();

  // Top
  const top = computeVirtualWindow({
    itemKeys: keys,
    scrollTop: 0,
    viewportHeight: 600,
    estimatedItemHeight: 60,
    measuredHeights: emptyMap,
    overscan: 8,
  });
  assert.equal(top.virtualized, true);
  assert.equal(top.startIndex, 0);
  assert.ok(top.endIndex <= 20, `Expected <=20 rendered at top, got ${top.endIndex + 1}`);
  assert.equal(top.topSpacerHeight, 0);
  assert.equal(top.totalHeight, 600000);

  // Middle (scrollTop = 300000 -> row ~5000)
  const mid = computeVirtualWindow({
    itemKeys: keys,
    scrollTop: 300000,
    viewportHeight: 600,
    estimatedItemHeight: 60,
    measuredHeights: emptyMap,
    overscan: 8,
  });
  assert.equal(mid.virtualized, true);
  assert.equal(mid.startIndex, 4992);
  assert.equal(mid.endIndex, 5017);
  assert.equal(mid.topSpacerHeight, 4992 * 60);
  assert.equal(mid.bottomSpacerHeight, (10000 - 5018) * 60);

  // Bottom
  const bot = computeVirtualWindow({
    itemKeys: keys,
    scrollTop: 9999999,
    viewportHeight: 600,
    estimatedItemHeight: 60,
    measuredHeights: emptyMap,
    overscan: 8,
  });
  assert.equal(bot.endIndex, 9999);
  assert.equal(bot.bottomSpacerHeight, 0);
});

test('T4_VARIABLE_HEIGHTS_AND_INLINE_EXPANSION', () => {
  const keys = Array.from({ length: 200 }, (_, i) => `row-${i}`);
  const heights = new Map([
    ['row-2', 420], // Expanded inline inspection drawer
    ['row-5', 140], // Secondary device row expanded
  ]);
  const res = computeVirtualWindow({
    itemKeys: keys,
    scrollTop: 0,
    viewportHeight: 600,
    estimatedItemHeight: 60,
    measuredHeights: heights,
    overscan: 4,
  });
  assert.equal(res.virtualized, true);
  assert.equal(res.totalHeight, 198 * 60 + 420 + 140);
  // Because row-2 is 420px tall, fewer rows fit in the first 600px viewport
  assert.ok(res.endIndex < 12, `Expected tighter window with 420px expanded row, got endIndex=${res.endIndex}`);
});

test('T5_INTEGRATION_CONTRACTS_AND_CSS_HYGIENE', () => {
  const expectedVirtualViews = [
    'src/debug/manager/AdminCustomersView.tsx',
    'src/debug/manager/AdminLicensesView.tsx',
    'src/debug/manager/AdminInstallationsView.tsx',
    'src/debug/manager/AdminCustomerSourcesView.tsx',
    'src/debug/manager/AdminAuditView.tsx',
    'src/debug/manager/ManagerPanelPage.tsx',
    'src/debug/manager/ManagerUsersView.tsx',
  ];
  for (const rel of expectedVirtualViews) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.match(src, /VirtualizedManager(Table|List)/, `${rel} must use VirtualizedManagerTable or VirtualizedManagerList`);
  }

  // ManagerAppUpdates stays conventional (<= 5 mirrors)
  const updatesSrc = fs.readFileSync(path.join(root, 'src/debug/manager/ManagerAppUpdates.tsx'), 'utf8');
  assert.ok(!updatesSrc.includes('VirtualizedManagerTable'), 'ManagerAppUpdates (<=5 rows) must remain conventional');

  // CSS imported via ManagerPanelPage.css, NOT directly in ManagerPanelPage.tsx
  const cssSrc = fs.readFileSync(path.join(root, 'src/debug/manager/ManagerPanelPage.css'), 'utf8');
  assert.match(cssSrc, /@import\s+['"]\.\/VirtualizedManagerTable\.css['"]/, 'ManagerPanelPage.css must import VirtualizedManagerTable.css');
  const panelSrc = fs.readFileSync(path.join(root, 'src/debug/manager/ManagerPanelPage.tsx'), 'utf8');
  assert.ok(!panelSrc.includes("VirtualizedManagerTable.css"), 'ManagerPanelPage.tsx must not add direct CSS imports');
});

console.log(`ALL_MANAGER_TABLE_VIRTUALIZATION_TESTS_PASS=${passed}/${passed}`);
