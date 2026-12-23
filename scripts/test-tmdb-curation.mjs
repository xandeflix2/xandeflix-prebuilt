import assert from 'node:assert/strict';
import {
  curateItemsWithTmdb,
  franchiseKey,
  normalizeCuratedTitle,
  resolveTmdbGenreId,
} from '../src/catalog/tmdb-curation.service.ts';

// 1. Genre mapping for PT-BR and EN categories
assert.equal(resolveTmdbGenreId('Filmes | Ação', 'movies'), 28);
assert.equal(resolveTmdbGenreId('Filmes | Comédia', 'movies'), 35);
assert.equal(resolveTmdbGenreId('Filmes | Drama', 'movies'), 18);
assert.equal(resolveTmdbGenreId('Filmes | Terror', 'movies'), 27);
assert.equal(resolveTmdbGenreId('Filmes | Ficção Científica', 'movies'), 878);
assert.equal(resolveTmdbGenreId('Séries | Ação e Aventura', 'series'), 10759);
assert.equal(resolveTmdbGenreId('Séries | Ficção', 'series'), 10765);

// 2. Title normalization & franchise grouping
assert.equal(normalizeCuratedTitle('007 Contra GoldenEye (1995) [L]'), '007 contra goldeneye');
assert.equal(franchiseKey('007 Contra GoldenEye'), '007');
assert.equal(franchiseKey('007 - Cassino Royale'), '007');

// 3. TMDB rank beats alphabetical 007 flood + franchise cap limits 007 to at most 2 in top 20
const catalog = [
  ...Array.from({ length: 18 }, (_, i) => ({ id: `bond-${i}`, title: `007 Filme ${i}`, year: 1970 + i })),
  ...Array.from({ length: 18 }, (_, i) => ({ id: `other-${i}`, title: `Filme Distinto ${i}`, year: 2010 + (i % 10) })),
  { id: 'm-old', title: 'Clássico Antigo', year: 1995 },
  { id: 'm-new-1', title: 'Lançamento 2026 A', year: 2026 },
  { id: 'm-new-2', title: 'Lançamento 2025 B', year: 2025 },
  { id: 'm-tmdb-2', title: 'Duna Parte Dois (2024)', year: 2024, externalIds: { tmdbId: 693134 } },
  { id: 'm-tmdb-1', title: 'Deadpool & Wolverine [L]', year: 2024 },
];

const tmdbList = [
  { id: 533535, title: 'Deadpool & Wolverine', year: 2024, rank: 0 },
  { id: 693134, title: 'Duna: Parte Dois', year: 2024, rank: 1 },
];

const curated = curateItemsWithTmdb(catalog, tmdbList, { maxFranchiseInTop: 2, topWindow: 20 });
assert.equal(curated.length, catalog.length, 'No items may be dropped');
assert.equal(curated[0].id, 'm-tmdb-1', 'TMDB rank #0 must come first');
assert.equal(curated[1].id, 'm-tmdb-2', 'TMDB rank #1 must come second');
assert.equal(curated[2].id, 'm-new-1', 'Most recent non-TMDB year (2026) comes next');
assert.equal(curated[3].id, 'm-new-2', 'Next most recent year (2025) comes next');
const bondCountTop20 = curated.slice(0, 20).filter(item => item.title.startsWith('007')).length;
assert.ok(bondCountTop20 <= 2, `007 must be capped to <=2 in top 20, got ${bondCountTop20}`);

// 4. Preserve exact order when preserveOrderWhenUnranked=true and no TMDB/year
const synthetic = [{ id: 'a', title: 'Alpha' }, { id: 'b', title: 'Beta' }, { id: 'c', title: 'Gamma' }];
assert.deepEqual(
  curateItemsWithTmdb(synthetic, [], { preserveOrderWhenUnranked: true }).map(x => x.id),
  ['a', 'b', 'c']
);

console.log('PASS_TMDB_CURATION_SERVICE (4/4)');
