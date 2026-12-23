import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import React from 'react';
import { searchDpadTarget } from '../src/ui/search-dpad-navigation.ts';

const searchInputMod = { exports: {} };
const searchInputCode = ts.transpileModule(
  fs.readFileSync(new URL('../src/ui/components/SearchInput.tsx', import.meta.url), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 } },
).outputText;
new Function('require', 'module', 'exports', searchInputCode)(
  name => {
    if (name === 'react') return { ...React, default: React };
    if (name.includes('device-presentation')) return { devicePresentationStore: { read: () => null, readModel: () => null, subscribe: () => () => {} } };
    throw new Error('Unexpected dependency ' + name);
  },
  searchInputMod,
  searchInputMod.exports,
);
const { isVirtualKeyboardSearchDevice, TV_VIRTUAL_KEYBOARD_ROWS, resolveVirtualKeyboardMediaShortcut, readTvSearchHistory, recordTvSearchHistory } = searchInputMod.exports;

let tests = 0;
async function test(name, fn) { await fn(); tests++; console.log('PASS ' + name); }

// 1. Device scoping: exclusively Fire TV / Fire Stick and TV Box
await test('VIRTUAL_KEYBOARD_ENABLED_ONLY_ON_FIRE_TV_AND_ANDROID_BOX', () => {
  assert.equal(isVirtualKeyboardSearchDevice('fire_tv', 'tv'), true);
  assert.equal(isVirtualKeyboardSearchDevice('FIRE_TV', 'TV'), true);
  assert.equal(isVirtualKeyboardSearchDevice('android_box', 'tv'), true);
  assert.equal(isVirtualKeyboardSearchDevice('ANDROID_BOX', 'TV'), true);
  assert.equal(isVirtualKeyboardSearchDevice('phone', 'phone'), false);
  assert.equal(isVirtualKeyboardSearchDevice('foldable', 'phone'), false);
  assert.equal(isVirtualKeyboardSearchDevice('tablet', 'tablet'), false);
  assert.equal(isVirtualKeyboardSearchDevice('fire_tv', 'tablet'), false, 'Tablet presentation never gets TV keyboard');
  assert.equal(isVirtualKeyboardSearchDevice('fire_tv', 'phone'), false, 'Phone presentation never gets TV keyboard');
  assert.equal(isVirtualKeyboardSearchDevice('android_tv', 'tv'), false);
  assert.equal(isVirtualKeyboardSearchDevice('tizen', 'tv'), false);
  assert.equal(isVirtualKeyboardSearchDevice('webos', 'tv'), false);
  assert.equal(isVirtualKeyboardSearchDevice(null, null), false);
});

// 2. Netflix-style 6x6 keyboard grid (a-z + 0-9)
await test('NETFLIX_STYLE_6X6_KEYBOARD_GRID_IS_COMPLETE', () => {
  assert.equal(TV_VIRTUAL_KEYBOARD_ROWS.length, 6);
  const flat = TV_VIRTUAL_KEYBOARD_ROWS.flat();
  assert.equal(flat.length, 36);
  assert.equal(new Set(flat).size, 36);
  for (const row of TV_VIRTUAL_KEYBOARD_ROWS) assert.equal(row.length, 6);
  assert.equal(flat[0], 'a');
  assert.equal(flat[25], 'z');
  assert.equal(flat[35], '0');
});

// 3. D-pad navigation: keyboard <-> filters <-> poster grid <-> sidebar
class FakeEl {
  constructor(classes = [], attrs = {}, dataset = {}) {
    this.classes = new Set(classes);
    this.attrs = { ...attrs };
    this.dataset = { ...dataset };
    this.parent = null;
    this.children = [];
  }
  append(...kids) {
    for (const k of kids) { k.parent = this; this.children.push(k); }
    return this;
  }
  matches(selector) {
    return selector.split(',').some(part => {
      const tokens = part.trim().split(/\s+/);
      const last = tokens[tokens.length - 1];
      if (!this._matchSingle(last)) return false;
      if (tokens.length === 1) return true;
      let cur = this.parent;
      for (let i = tokens.length - 2; i >= 0; i--) {
        while (cur && !cur._matchSingle(tokens[i])) cur = cur.parent;
        if (!cur) return false;
        cur = cur.parent;
      }
      return true;
    });
  }
  _matchSingle(s) {
    if (s.includes(':not([disabled])')) {
      if (this.attrs.disabled) return false;
      s = s.replace(':not([disabled])', '');
    }
    const cls = s.match(/\.[a-zA-Z0-9_-]+/g) || [];
    return cls.every(c => this.classes.has(c.slice(1)));
  }
  closest(selector) {
    let cur = this;
    while (cur) { if (cur.matches(selector)) return cur; cur = cur.parent; }
    return null;
  }
  querySelectorAll(selector) {
    const out = [];
    const walk = n => {
      for (const c of n.children) {
        if (c.matches(selector)) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  getAttribute(name) { return this.attrs[name] ?? null; }
}

await test('DPAD_VIRTUAL_KEYBOARD_NAVIGATES_GRID_FILTERS_CARDS_AND_SIDEBAR', () => {
  const prevDoc = globalThis.document;
  const prevGcs = globalThis.getComputedStyle;
  try {
    const shell = new FakeEl(['app-shell', 'app-shell--side-nav']);
    const nav = new FakeEl(['header-nav']);
    const sideBtn = new FakeEl(['focusable-item', 'nav-link', 'active']);
    nav.append(sideBtn);
    const page = new FakeEl(['search-page-container']);
    const fAll = new FakeEl(['focusable-item', 'filter-chip', 'active'], { 'aria-selected': 'true' });
    const fMov = new FakeEl(['focusable-item', 'filter-chip'], { 'aria-selected': 'false' });
    const kSpace = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '0', vkCol: '0', vkKey: ' ' });
    const kDel = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '0', vkCol: '2', vkKey: 'BACKSPACE' });
    const kClear = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '0', vkCol: '4', vkKey: 'CLEAR' });
    const kA = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '1', vkCol: '0', vkKey: 'a' });
    const kB = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '1', vkCol: '1', vkKey: 'b' });
    const kF = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '1', vkCol: '5', vkKey: 'f' });
    const kG = new FakeEl(['focusable-item', 'search-vk-key'], {}, { vkRow: '2', vkCol: '0', vkKey: 'g' });
    const grid = new FakeEl(['catalog-grid', 'search-results-grid']);
    const card0 = new FakeEl(['focusable-item', 'media-card']);
    const card1 = new FakeEl(['focusable-item', 'media-card']);
    const card2 = new FakeEl(['focusable-item', 'media-card']);
    grid.append(card0, card1, card2);
    page.append(fAll, fMov, kSpace, kDel, kClear, kA, kB, kF, kG, grid);
    shell.append(nav, page);

    globalThis.document = { querySelector: sel => shell.querySelector(sel) };
    globalThis.getComputedStyle = () => ({ gridTemplateColumns: '140px 140px 140px' });

    assert.equal(searchDpadTarget(kA, 'ArrowRight'), kB);
    assert.equal(searchDpadTarget(kA, 'ArrowDown'), kG);
    assert.equal(searchDpadTarget(kA, 'ArrowUp'), kSpace);
    assert.equal(searchDpadTarget(kA, 'ArrowLeft'), sideBtn, 'Left from col 0 opens sidebar');
    assert.equal(searchDpadTarget(kF, 'ArrowRight'), card0, 'Right from col 5 jumps to first result card');
    assert.equal(searchDpadTarget(card0, 'ArrowLeft'), kF, 'Left from col 0 of results returns to remembered keyboard key');
    assert.equal(searchDpadTarget(card1, 'ArrowLeft'), undefined, 'Left from col 1 delegates to spatial grid');
    assert.equal(searchDpadTarget(kSpace, 'ArrowUp'), fAll, 'Up from action row focuses active filter chip');
    assert.equal(searchDpadTarget(fAll, 'ArrowDown'), kSpace, 'Down from filter chip returns to remembered keyboard key');
    assert.equal(searchDpadTarget(fAll, 'ArrowLeft'), sideBtn, 'Left from first filter chip focuses sidebar');
    assert.equal(searchDpadTarget(fMov, 'ArrowRight'), card1, 'Right from last filter chip jumps to remembered result');
  } finally {
    globalThis.document = prevDoc;
    globalThis.getComputedStyle = prevGcs;
  }
});

// 4. CSS scoping: strictly fire_tv & android_box, preserving mobile/tablet untouched
await test('CSS_SPLIT_KEYBOARD_SCOPED_ONLY_TO_FIRE_TV_AND_ANDROID_BOX', () => {
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const idx = css.indexOf('TV-SEARCH-KEYBOARD-01:');
  assert.ok(idx > 0, 'TV-SEARCH-KEYBOARD-01 CSS block missing');
  const block = css.slice(idx);
  assert.ok(block.includes('html:is([data-device-model="fire_tv"], [data-device-model="android_box"]) .search-page-container:not([hidden])'));
  assert.ok(block.includes('grid-template-columns: repeat(6, minmax(0, 1fr))'));
  assert.ok(!block.includes('data-device-presentation="phone"'));
  assert.ok(!block.includes('data-device-presentation="tablet"'));
});

// 5. Remote media buttons: Fast Forward -> space, Rewind -> backspace
await test('REMOTE_FF_AND_RW_MEDIA_BUTTONS_MAP_TO_SPACE_AND_BACKSPACE', () => {
  assert.equal(resolveVirtualKeyboardMediaShortcut({ key: 'MediaFastForward' }), 'SPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ key: 'FastFwd' }), 'SPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ keyCode: 228 }), 'SPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ keyCode: 90 }), 'SPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ key: 'MediaRewind' }), 'BACKSPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ key: 'Rewind' }), 'BACKSPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ keyCode: 227 }), 'BACKSPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ keyCode: 89 }), 'BACKSPACE');
  assert.equal(resolveVirtualKeyboardMediaShortcut({ key: 'Enter', keyCode: 13 }), null);
});

// 6. Recent search history: MRU deduplication, min length 2, max 5 entries, recorded ONLY on chosen result title (never partial keystrokes)
await test('RECENT_SEARCH_HISTORY_DEDUPLICATES_AND_CAPS_AT_5', () => {
  const map = new Map();
  const storage = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
  assert.deepEqual(readTvSearchHistory(storage), []);
  assert.deepEqual(recordTvSearchHistory('a', storage), [], 'Single char ignored');
  recordTvSearchHistory('VisionQuest (2026)', storage);
  recordTvSearchHistory('Silo', storage);
  recordTvSearchHistory('Ted Lasso', storage);
  recordTvSearchHistory('Dexter', storage);
  recordTvSearchHistory('Batman', storage);
  recordTvSearchHistory('Matrix', storage);
  assert.deepEqual(readTvSearchHistory(storage), ['Matrix', 'Batman', 'Dexter', 'Ted Lasso', 'Silo']);
  recordTvSearchHistory('SILO', storage);
  assert.deepEqual(readTvSearchHistory(storage), ['SILO', 'Matrix', 'Batman', 'Dexter', 'Ted Lasso']);
  const inputSrc = fs.readFileSync(new URL('../src/ui/components/SearchInput.tsx', import.meta.url), 'utf8');
  assert.ok(!inputSrc.includes('setTimeout(() => {\n      setHistory(recordTvSearchHistory'), 'Must not save partial keystrokes on typing debounce');
  const pageSrc = fs.readFileSync(new URL('../src/ui/pages/SearchPage.tsx', import.meta.url), 'utf8');
  assert.ok(pageSrc.includes('recordTvSearchHistory(item.title)'), 'Must record selected content title on search result click');
});

// 7. Stable append-only search result order: newly resolved items append after already visible items
await test('SEARCH_RESULTS_APPEND_NEWLY_RESOLVED_ITEMS_WITHOUT_SHIFTING_EXISTING_CARDS', () => {
  const resultsMod = { exports: {} };
  const resultsCode = ts.transpileModule(
    fs.readFileSync(new URL('../src/ui/components/SearchResults.tsx', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  new Function('require', 'module', 'exports', resultsCode)(
    name => {
      if (name === 'react') return { ...React, default: React };
      return {};
    },
    resultsMod,
    resultsMod.exports,
  );
  const { appendStableSearchOrder, prioritizeArtworkReadyOrder, filterStrictSearchResults, deduplicateSearchCards } = resultsMod.exports;
  const pass1 = appendStableSearchOrder([], [{ key: 'movie:3' }, { key: 'movie:4' }]);
  assert.deepEqual(pass1.order, ['movie:3', 'movie:4']);
  // Later, movie:1 and movie:2 finish resolving asynchronously (even though they sit earlier in rawCards):
  const pass2 = appendStableSearchOrder(pass1.order, [{ key: 'movie:1' }, { key: 'movie:2' }, { key: 'movie:3' }, { key: 'movie:4' }]);
  assert.deepEqual(pass2.order, ['movie:3', 'movie:4', 'movie:1', 'movie:2']);
  assert.deepEqual(pass2.cards.map(c => c.key), ['movie:3', 'movie:4', 'movie:1', 'movie:2']);

  // Artwork readiness prioritization: already-loaded (0) -> has poster URI (1) -> missing poster (2), preserving order inside each tier
  const ranked = prioritizeArtworkReadyOrder(
    [
      { key: 'missing-1', rank: 2 },
      { key: 'uri-1', rank: 1 },
      { key: 'loaded-1', rank: 0 },
      { key: 'missing-2', rank: 2 },
      { key: 'uri-2', rank: 1 },
      { key: 'loaded-2', rank: 0 },
    ],
    c => c.rank,
  );
  assert.deepEqual(ranked.map(c => c.key), ['loaded-1', 'loaded-2', 'uri-1', 'uri-2', 'missing-1', 'missing-2']);

  // Bucketed stability: valid/loaded posters (bucket 0) always stay above missing/unverified posters (bucket 1),
  // while remaining append-only within each bucket.
  const b1 = appendStableSearchOrder([], [{ key: 'missing-1', b: 1 }, { key: 'valid-1', b: 0 }], c => c.b);
  assert.deepEqual(b1.order, ['valid-1', 'missing-1']);
  const b2 = appendStableSearchOrder(
    b1.order,
    [{ key: 'valid-2', b: 0 }, { key: 'missing-1', b: 1 }, { key: 'valid-1', b: 0 }],
    c => c.b,
  );
  assert.deepEqual(b2.order, ['valid-1', 'valid-2', 'missing-1']);

  // Strict multi-token filtering: "the ch" keeps "The Chosen" / "The Challenge" and drops unrelated "The Batman" / "The Boys"
  const strict = filterStrictSearchResults('the ch', [
    { id: '1', kind: 'series', title: 'The Chosen', score: 500 },
    { id: '2', kind: 'series', title: 'The Batman', score: 100 },
    { id: '3', kind: 'movie', title: 'The Challenge', score: 500 },
    { id: '4', kind: 'series', title: 'The Boys', score: 100 },
    { id: '5', kind: 'movie', title: 'The Last Chapter', score: 250 },
  ]);
  assert.deepEqual(strict.map(r => r.title), ['The Chosen', 'The Challenge', 'The Last Chapter']);
  // Single-token query remains untouched
  assert.equal(filterStrictSearchResults('des', [{ id: '1', kind: 'movie', title: 'Descontrole', score: 500 }]).length, 1);

  // Deduplication: collapses source duplicates ([Lançamento], [4K], (2), same tmdbId) while keeping (L)/[L] subtitled variants
  const deduped = deduplicateSearchCards([
    { kind: 'catalog', item: { kind: 'movie', title: '(Des)controle' } },
    { kind: 'catalog', item: { kind: 'movie', title: '(Des)controle [Lançamento]' } },
    { kind: 'catalog', item: { kind: 'movie', title: '(Des)controle [4K]' } },
    { kind: 'catalog', item: { kind: 'movie', title: '(Des)controle (L)' } },
    { kind: 'catalog', item: { kind: 'movie', title: '(Des)controle [L]' } },
    { kind: 'catalog', item: { kind: 'movie', title: 'DESEJO PROIBIDO [PARTE 1] [DUB]' } },
    { kind: 'catalog', item: { kind: 'movie', title: 'DESEJO PROIBIDO [PARTE 2] [DUB]' } },
    { kind: 'catalog', item: { kind: 'movie', title: 'DESEJO PROIBIDO [PARTE 2] [DUB] (2)' } },
    { kind: 'catalog', item: { kind: 'movie', title: 'Ameaça no Ar' } },
    { kind: 'catalog', item: { kind: 'movie', title: 'Ameaça no Ar [L]' } },
    { kind: 'catalog', item: { kind: 'movie', title: 'Ameaça no Ar 4K' } },
  ]);
  assert.deepEqual(
    deduped.map(c => c.item.title),
    [
      '(Des)controle',
      '(Des)controle (L)',
      'DESEJO PROIBIDO [PARTE 1] [DUB]',
      'DESEJO PROIBIDO [PARTE 2] [DUB]',
      'Ameaça no Ar',
      'Ameaça no Ar [L]',
    ],
  );
});

// 8. People / Cast / Crew search (Elenco filter chip + TMDB person search parser + crew credits)
await test('PEOPLE_ELENCO_FILTER_SUPPORTS_ACTORS_AND_CREW_WITHOUT_ADULT_ITEMS', () => {
  const personMod = { exports: {} };
  const personCode = ts.transpileModule(
    fs.readFileSync(new URL('../src/artwork/tmdb-person.service.ts', import.meta.url), 'utf8').replace(/import\.meta\.env/g, '({})'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  new Function('require', 'module', 'exports', personCode)(() => ({}), personMod, personMod.exports);
  const { parsePersonSearchResults, parsePersonProfile, formatPersonDepartment, selectBestPersonBackdrop } = personMod.exports;

  // Backdrop selection: ignores uncredited cameos (e.g. Venom) and prefers starring lead roles (order <= 2) by popularity
  const bestBg = selectBestPersonBackdrop([
    { id: 1, kind: 'movie', title: 'Venom: Let There Be Carnage', backdropPath: '/venom.jpg', order: 25, popularity: 200, uncredited: true },
    { id: 2, kind: 'movie', title: 'Spider-Man: No Way Home', backdropPath: '/spiderman.jpg', order: 0, popularity: 180, uncredited: false },
    { id: 3, kind: 'movie', title: 'Minor Cameo', backdropPath: '/minor.jpg', order: 14, popularity: 250, uncredited: false },
  ]);
  assert.equal(bestBg, 'https://image.tmdb.org/t/p/w780/spiderman.jpg');

  const people = parsePersonSearchResults({
    results: [
      { id: 525, name: 'Christopher Nolan', known_for_department: 'Directing', profile_path: '/nolan.jpg', adult: false, known_for: [{ title: 'Inception' }] },
      { id: 999, name: 'Blocked Adult', adult: true, profile_path: '/x.jpg' },
      { id: 525, name: 'Christopher Nolan Dup', known_for_department: 'Directing' },
    ],
  });
  assert.equal(people.length, 1);
  assert.equal(people[0].name, 'Christopher Nolan');
  assert.equal(formatPersonDepartment(people[0].department), 'Direção');
  assert.equal(people[0].profileUri, 'https://image.tmdb.org/t/p/w185/nolan.jpg');

  const profile = parsePersonProfile({
    id: 525,
    name: 'Christopher Nolan',
    known_for_department: 'Directing',
    combined_credits: {
      cast: [{ id: 27205, media_type: 'movie', title: 'A Origem', release_date: '2010-07-16', poster_path: '/inc.jpg' }],
      crew: [{ id: 157336, media_type: 'movie', title: 'Interestelar', release_date: '2014-11-05', poster_path: '/int.jpg' }],
    },
  }, 525);
  assert.equal(profile.credits.length, 1);
  assert.equal(profile.credits[0].title, 'A Origem');

  const pageSrc = fs.readFileSync(new URL('../src/ui/pages/SearchPage.tsx', import.meta.url), 'utf8');
  assert.ok(pageSrc.includes("handleFilterChange('people')"), 'SearchPage must include Elenco (people) filter chip');
  assert.ok(pageSrc.includes('Elenco'), 'SearchPage must label Elenco filter chip');
});

console.log(JSON.stringify({ result: 'PASS', tests, realDevice: false }));
console.log('TV_SEARCH_KEYBOARD_01=PASS');
