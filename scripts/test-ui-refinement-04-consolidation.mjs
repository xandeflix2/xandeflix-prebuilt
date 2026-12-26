import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');

function loadTsModule(rel, customRequire = () => ({})) {
  const source = ts.transpileModule(read(rel).replaceAll('import.meta.env', '({})'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
  }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', source)(customRequire, mod, mod.exports);
  return mod.exports;
}

const passed = [];
const check = (name, fn) => {
  fn();
  passed.push(name);
  console.log('PASS ' + name);
};

// 1. Scoped, bounded episode label cache isolation (Bloco 1)
check('EPISODE_LABEL_CACHE_SCOPE_ISOLATION_AND_BOUNDING', () => {
  const store = new Map();
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const cacheMod = loadTsModule('src/ui/recent-episode-label-cache.ts');
  const scopeA = cacheMod.buildEpisodeLabelCacheScope(
    { catalog: { metadata: { snapshotId: 'snap-1', sourceId: 'src-a' } } },
    { parentalStatus: 'ready', lockRevision: 1, contentRevision: 0, adultSession: false, admin: false },
  );
  const scopeB = cacheMod.buildEpisodeLabelCacheScope(
    { catalog: { metadata: { snapshotId: 'snap-2', sourceId: 'src-a' } } },
    { parentalStatus: 'ready', lockRevision: 1, contentRevision: 0, adultSession: false, admin: false },
  );
  const scopeRelock = cacheMod.buildEpisodeLabelCacheScope(
    { catalog: { metadata: { snapshotId: 'snap-1', sourceId: 'src-a' } } },
    { parentalStatus: 'ready', lockRevision: 2, contentRevision: 0, adultSession: false, admin: false },
  );
  assert.notEqual(scopeA, scopeB, 'catalog snapshot switch must change cache scope');
  assert.notEqual(scopeA, scopeRelock, 'parental relock must change cache scope');

  cacheMod.saveScopedEpisodeLabels(scopeA, { 'series:s1:ep1': { season: 2, episode: 5, updatedAt: 100 } });
  assert.deepEqual(cacheMod.loadScopedEpisodeLabels(scopeA)['series:s1:ep1'].season, 2);
  assert.deepEqual(cacheMod.loadScopedEpisodeLabels(scopeB), {}, 'different catalog/user scope must return empty and evict');
  assert.equal(store.has(cacheMod.EPISODE_LABEL_CACHE_KEY), false, 'stale scope must be evicted from sessionStorage');

  // Bounded cache (max 100 entries)
  const many = {};
  for (let i = 1; i <= 140; i++) {
    many[`series:s${i}:ep1`] = { season: 1, episode: i, updatedAt: i };
  }
  const saved = cacheMod.saveScopedEpisodeLabels(scopeA, many);
  assert.equal(Object.keys(saved).length, cacheMod.EPISODE_LABEL_CACHE_MAX_ENTRIES);
  assert.equal(Boolean(saved['series:s140:ep1']), true, 'newest entry retained');
  assert.equal(Boolean(saved['series:s1:ep1']), false, 'oldest entry evicted');
  cacheMod.clearEpisodeLabelCache();
  delete globalThis.sessionStorage;
});

// 2. Continuar Assistindo hardening (Bloco 1 + Bloco 5)
check('RECENT_TITLES_DUPLICATE_CLICK_GUARD_CANCEL_AND_SCOPED_CACHE', () => {
  const src = read('src/ui/components/RecentTitles.tsx');
  assert(src.includes('buildEpisodeLabelCacheScope'), 'RecentTitles must scope episode label cache');
  assert(src.includes('busyRef.current'), 'RecentTitles must guard rapid clicks synchronously with busyRef');
  assert(src.includes('mountedRef.current'), 'RecentTitles must guard unmount cleanup');
  assert(src.includes('controller.signal.aborted'), 'RecentTitles must cancel sequential hydration cleanly');
  assert(src.includes('Temp. ${info.season} · Ep. ${info.episode}'), 'Phone abbreviated format preserved');
  assert(src.includes('Temporada ${info.season} · Episódio ${info.episode}'), 'Tablet/TV full format preserved');
  assert(src.includes('loadingItemKey={loadingItemKey}'), 'Loading item key propagated to MediaRail');
});

// 3. Loading indicator inside MediaCard (Bloco 5)
check('MEDIA_CARD_LOADING_INDICATOR_AND_CSS', () => {
  const cardSrc = read('src/ui/components/MediaCard.tsx');
  const railSrc = read('src/ui/components/MediaRail.tsx');
  const cssSrc = read('src/index.css');
  assert(cardSrc.includes('media-card-loading-state'), 'MediaCard must render loading state block');
  assert(cardSrc.includes('media-card-loading-bar-fill'), 'MediaCard must render animated progress bar');
  assert(cardSrc.includes('Carregando...'), 'MediaCard must render Portuguese loading label');
  assert(railSrc.includes('loadingItemKey'), 'MediaRail must accept loadingItemKey');
  assert(cssSrc.includes('.media-card-loading-bar-fill'), 'CSS must style indeterminate loading bar');
});

// 4. Smartphone category carousel 2:1 proportions (Bloco 2)
check('SMARTPHONE_CATEGORY_CAROUSEL_PROPORTIONS', () => {
  const cssSrc = read('src/index.css');
  assert(cssSrc.includes('@media (max-width: 767px)'), 'Smartphone media query must exist');
  assert(cssSrc.includes('width: 148px;') && cssSrc.includes('height: 76px;'), 'Smartphone category card must be 148x76 (2:1)');
});

// 5. Related titles franchise priority & primary genre enforcement (Bloco 3)
check('RELATED_TITLES_FRANCHISE_AND_PRIMARY_GENRE', () => {
  const curationMod = loadTsModule('src/catalog/tmdb-curation.service.ts');
  const relMod = loadTsModule('src/catalog/related-titles.service.ts', (name) => {
    if (name.includes('tmdb-curation.service')) return curationMod;
    return {};
  });
  const ref = { id: 'm1', title: 'Duna: Parte 1', categoryIds: ['cat-scifi'] };
  const sequel = { id: 'm2', title: 'Duna: Parte 2', categoryIds: ['cat-scifi'] };
  const wrongPrimary = { id: 'm3', title: 'Comédia Aleatória', categoryIds: ['cat-scifi'] };
  const rightPrimary = { id: 'm4', title: 'Interestelar', categoryIds: ['cat-scifi'] };
  const ctx = {
    referenceGenres: ['Ficção científica', 'Aventura'],
    genresFor: (c) => (c.id === 'm3' ? ['Comédia', 'Aventura'] : ['Ficção científica', 'Drama']),
    prioritizeFranchise: true,
    requirePrimaryGenreWhenNotSimilar: true,
    requireSameCategoryWhenNotSimilar: true,
  };
  const sSequel = relMod.relatedTitleScore(ref, sequel, ctx);
  const sRight = relMod.relatedTitleScore(ref, rightPrimary, ctx);
  const sWrong = relMod.relatedTitleScore(ref, wrongPrimary, ctx);
  assert(sSequel >= 20000, 'Franchise sequel must outrank generic genre match');
  assert(sRight > 0, 'Matching primary genre must score positively');
  assert.equal(sWrong, 0, 'Candidate missing primary genre when not TMDB-similar must be excluded');
});

// 6. C126 Parental safety in SearchResults + SearchEnrichment (Etapa C)
check('SEARCH_ENRICHMENT_SEVEN_PARENTAL_INVARIANTS', () => {
  const srSrc = read('src/ui/components/SearchResults.tsx');
  const enrSrc = read('src/ui/components/SearchEnrichment.tsx');
  assert(!srSrc.includes('tmdb-metadata.service'), 'SearchResults must stay free of uncontrolled TMDB imports for C126');
  assert(!srSrc.includes('related-titles.service'), 'SearchResults must stay free of uncontrolled related imports for C126');
  assert(enrSrc.includes("parental.status === 'ready' || parental.status === 'unconfigured'"), 'SearchEnrichment must allow ready/unconfigured and fail closed on loading/error');
  assert(enrSrc.includes('relatedState.scope === relatedScope'), 'SearchEnrichment must synchronously invalidate stale related items on relock/profile change');
  assert(enrSrc.includes('isAdultCatalogItem') && enrSrc.includes('canShowParentalItem'), 'SearchEnrichment must filter adult and parental-blocked items in related titles');
  assert(enrSrc.includes('controller.signal.aborted'), 'SearchEnrichment must discard stale async responses');
  assert(enrSrc.includes('buildEpisodeLabelCacheScope'), 'SearchEnrichment must scope watched episode labels by catalog/profile/parental revision');
});

// 7. Native player 2-line header & CatalogReadModel immutability (Bloco 4)
check('NATIVE_PLAYER_TWO_LINE_HEADER_AND_IMMUTABLE_EPISODE_MAP', () => {
  const mapMod = loadTsModule('src/ui/episode-display-title.ts');
  mapMod.setEnrichedEpisodeTitle('ep-42', 'Ganhe Mais Um Dia');
  assert.equal(mapMod.getEnrichedEpisodeTitle('ep-42'), 'Ganhe Mais Um Dia');
  assert.equal(mapMod.getEnrichedEpisodeTitle('ep-missing'), undefined);

  const javaSrc = read('android/app/src/main/java/com/xandeflix/prebuilt/player/PlayerControls.java');
  const xmlSrc = read('android/app/src/main/res/layout/xandeflix_player_controls.xml');
  const pbSrc = read('src/playback/playback.service.ts');
  assert(xmlSrc.includes('player_subtitle'), 'Player layout must define second header line player_subtitle');
  assert(javaSrc.includes('player_subtitle'), 'PlayerControls must bind player_subtitle');
  assert(javaSrc.includes('Temporada '), 'PlayerControls must format fallback Temporada X · Episódio Y');
  assert(pbSrc.includes('getEnrichedEpisodeTitle'), 'playback.service.ts must only read enriched display title');
});

console.log(JSON.stringify({ result: 'PASS', passed: passed.length }));
console.log('UI_REFINEMENT_04_CONSOLIDATION_01=PASS');
