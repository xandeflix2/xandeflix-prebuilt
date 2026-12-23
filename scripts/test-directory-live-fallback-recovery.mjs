import assert from 'node:assert/strict';
import { RealSourceImporterService } from '../src/source/real-source-importer.service.ts';
import { classifyCanonicalSourceContent } from '../src/source/content-kind-classifier.ts';
import { DIRECTORY_JSON_MAX_BYTES, DIRECTORY_ROOTS_MODE, deriveDirectoryRuntimeConfig } from '../src/source/source-directory-api.ts';
import { InMemoryCatalogStorage } from '../src/bootstrap/storage/in-memory.storage.ts';
import { PackageImporter } from '../src/bootstrap/package-importer.ts';

const enc = new TextEncoder();
let tests = 0;
async function test(name, fn) { await fn(); tests++; console.log('PASS ' + name); }

const CONFIG = {
  type: 'M3U',
  playlistUrl: 'http://directory-recovery.fixture.invalid:80/get.php?username=fixture-user&password=fixture-pass&type=m3u_plus&output=mpegts',
};
const RUNTIME = deriveDirectoryRuntimeConfig(CONFIG);
const PROVENANCE = { kind: 'REAL', sourceId: 'src_dirrecoveryfixture', sourceVersion: 1 };

// 1. Oversized get_series (> 16 MiB raw) and oversized get_live_streams (> 16 MiB raw)
const bigSeriesRows = Array.from({ length: 8200 }, (_, i) => ({
  series_id: i + 1,
  name: `Série Épica ${i + 1}`,
  category_id: '10',
  cover: 'https://art.fixture.invalid/s.jpg',
  year: '2026',
  plot: 'p'.repeat(2100),
}));
const bigSeriesJson = JSON.stringify([...bigSeriesRows, { ...bigSeriesRows[0], category_id: '11' }]);
assert.ok(enc.encode(bigSeriesJson).byteLength > DIRECTORY_JSON_MAX_BYTES, 'Fixture get_series must exceed 16 MiB');

const bigLiveRows = Array.from({ length: 12000 }, (_, i) => ({
  stream_id: i + 1,
  name: `Canal HD ${i + 1}`,
  category_id: '20',
  stream_icon: 'https://art.fixture.invalid/l.png',
  num: i + 1,
  epg_channel_id: `epg.${i + 1}`,
  extra_noise: 'x'.repeat(1400),
}));
const bigLiveJson = JSON.stringify([...bigLiveRows, { ...bigLiveRows[0] }]);
assert.ok(enc.encode(bigLiveJson).byteLength > DIRECTORY_JSON_MAX_BYTES, 'Fixture get_live_streams must exceed 16 MiB');

await test('OVERSIZE_SERIES_AND_LIVE_RECOVER_IN_DIRECTORY_MODE_WITHOUT_M3U_FALLBACK', async () => {
  const storage = new InMemoryCatalogStorage();
  const fetchImpl = async (input) => {
    const action = new URL(String(input)).searchParams.get('action');
    if (!action) return Response.json({ user_info: { auth: 1, status: 'Active' } });
    if (action === 'get_vod_categories') return Response.json([{ category_id: '1', category_name: 'Filmes' }]);
    if (action === 'get_vod_streams') return Response.json([{ stream_id: 1, name: 'Filme 1', category_id: '1', container_extension: '.mp4 ' }]);
    if (action === 'get_series_categories') return Response.json([{ category_id: '10', category_name: 'Drama' }, { category_id: '11', category_name: 'Destaque' }]);
    if (action === 'get_series') return new Response(bigSeriesJson);
    if (action === 'get_live_categories') return Response.json([{ category_id: '20', category_name: '♦️ Canais | Esportes' }]);
    if (action === 'get_live_streams') return new Response(bigLiveJson);
    throw new Error('UNEXPECTED_ACTION');
  };
  const result = await RealSourceImporterService.importXtream(RUNTIME, {
    directoryRoots: true, snapshotId: 'dir-oversize-series-live', storage, provenance: PROVENANCE, fetchImpl,
  });
  assert.equal(result.success, true);
  assert.equal(result.catalog.extensions.sourceInventoryMode, DIRECTORY_ROOTS_MODE);
  assert.equal(result.metrics.canonicalSeriesCount, 8200);
  assert.equal(result.metrics.canonicalLiveChannelCount, 12000);
  assert.equal(result.metrics.canonicalEpisodeCount, 0);
  const seriesSeg = JSON.parse(await storage.readStagingSegment('dir-oversize-series-live', result.segmentedStaging.manifest.segments.find(s => s.kind === 'series').fileName));
  assert.deepEqual(seriesSeg[0].categoryIds, ['cat:series:10', 'cat:series:11']);
  const liveSeg = JSON.parse(await storage.readStagingSegment('dir-oversize-series-live', result.segmentedStaging.manifest.segments.find(s => s.kind === 'live').fileName));
  assert.equal(liveSeg[0].streamRef.containerExtension, 'ts');
  assert.ok(liveSeg[0].streamRef.directStreamUrl.endsWith('/live/fixture-user/fixture-pass/1.ts'));
  const promoted = await new PackageImporter(storage).promoteStagedPackage('dir-oversize-series-live');
  assert.equal(promoted.success, true);
});

// 2. Sanitized directory action metadata on failure (no secrets/URLs)
await test('DIRECTORY_FAILURE_ATTACHES_SANITIZED_ACTION_AND_CODE', async () => {
  const storage = new InMemoryCatalogStorage();
  const fetchImpl = async (input) => {
    const action = new URL(String(input)).searchParams.get('action');
    if (!action) return Response.json({ user_info: { auth: 1, status: 'Active' } });
    if (action === 'get_series') return new Response('unavailable', { status: 503 });
    if (action === 'get_vod_streams') return Response.json([{ stream_id: 1, name: 'Filme 1', category_id: '1', container_extension: 'mp4' }]);
    return Response.json([]);
  };
  let caught;
  try {
    await RealSourceImporterService.importXtream(RUNTIME, {
      directoryRoots: true, snapshotId: 'dir-fail-action', storage, provenance: PROVENANCE, fetchImpl,
    });
  } catch (err) {
    caught = err;
  }
  assert.ok(caught instanceof Error);
  assert.match(caught.message, /DIRECTORY_JSON_FETCH_FAILED/);
  assert.equal(caught.directoryAction, 'get_series');
});

await test('DIRECTORY_INVALID_LIST_ATTACHES_SANITIZED_DETAIL_COUNTS_AND_ROOT_FAILURES', async () => {
  const storage = new InMemoryCatalogStorage();
  const fetchImpl = async (input) => {
    const action = new URL(String(input)).searchParams.get('action');
    if (!action) return Response.json({ user_info: { auth: 1, status: 'Active' } });
    if (action === 'get_vod_streams') return Response.json([{ stream_id: 1, name: 'Filme 1', category_id: '1' }, { stream_id: 1, name: 'Filme 1', category_id: '2' }]);
    if (action === 'get_series') return Response.json([
      { series_id: 10, name: 'Série A', category_id: '1' },
      { series_id: 10, name: 'Série A', category_id: '2' },
      { series_id: 11, name: '', category_id: '1' },
    ]);
    return Response.json([]);
  };
  let caught;
  try {
    await RealSourceImporterService.importXtream(RUNTIME, {
      directoryRoots: true, snapshotId: 'dir-fail-detail', storage, provenance: PROVENANCE, fetchImpl,
    });
  } catch (err) {
    caught = err;
  }
  assert.ok(caught instanceof Error);
  assert.equal(caught.message, 'XTREAM_LIST_INVALID');
  assert.equal(caught.directoryAction, 'get_vod_streams');
  assert.equal(caught.directoryDetail, 'DUPLICATE_ID');
  assert.equal(caught.directoryBadCount, 1);
  assert.equal(caught.directoryFailures.length, 2);
  assert.equal(caught.directoryFailures[1].action, 'get_series');
  assert.deepEqual(caught.directoryFailures[1].detailCounts, { INVALID_TITLE: 1 });
  assert.equal(caught.directoryFailures[1].rowCount, 3);
  assert.ok(!JSON.stringify(caught.directoryFailures).includes('Série A'));
});

// 2c. Small (<= 16 MiB) get_series: multi-category identical rows merge; same-category or conflicting duplicates fail closed
await test('SMALL_SERIES_MULTI_CATEGORY_MERGES_SAME_CATEGORY_AND_CONFLICTS_FAIL_CLOSED', async () => {
  const baseFetch = (seriesRows) => async (input) => {
    const action = new URL(String(input)).searchParams.get('action');
    if (!action) return Response.json({ user_info: { auth: 1, status: 'Active' } });
    if (action === 'get_vod_categories') return Response.json([{ category_id: '1', category_name: 'Filmes' }]);
    if (action === 'get_vod_streams') return Response.json([{ stream_id: 1, name: 'Filme 1', category_id: '1', container_extension: 'mp4' }]);
    if (action === 'get_series_categories') return Response.json([{ category_id: '10', category_name: 'Drama' }, { category_id: '11', category_name: 'Destaque' }]);
    if (action === 'get_series') return Response.json(seriesRows);
    if (action === 'get_live_categories') return Response.json([{ category_id: '20', category_name: 'Canais' }]);
    if (action === 'get_live_streams') return Response.json([{ stream_id: 5, name: 'Canal 5', category_id: '20' }]);
    throw new Error('UNEXPECTED_ACTION');
  };
  const a = { series_id: 7, name: 'Série Multi', category_id: '10', cover: 'https://art.fixture.invalid/s.jpg', year: '2025' };
  const b = { series_id: 8, name: 'Série Única', category_id: '10', cover: null, year: '2024' };
  const storage = new InMemoryCatalogStorage();
  const ok = await RealSourceImporterService.importXtream(RUNTIME, {
    directoryRoots: true, snapshotId: 'dir-small-series-merge', storage, provenance: PROVENANCE,
    fetchImpl: baseFetch([a, b, { ...a, category_id: '11' }]),
  });
  assert.equal(ok.success, true);
  assert.equal(ok.catalog.extensions.sourceInventoryMode, DIRECTORY_ROOTS_MODE);
  assert.equal(ok.metrics.canonicalSeriesCount, 2);
  const seriesSeg = JSON.parse(await storage.readStagingSegment('dir-small-series-merge', ok.segmentedStaging.manifest.segments.find(s => s.kind === 'series').fileName));
  assert.deepEqual(seriesSeg.find(s => s.id === 'series:7').categoryIds, ['cat:series:10', 'cat:series:11']);
  assert.deepEqual(seriesSeg.find(s => s.id === 'series:8').categoryIds, ['cat:series:10']);
  assert.equal((await new PackageImporter(storage).promoteStagedPackage('dir-small-series-merge')).success, true);

  for (const [rows, detail] of [
    [[a, b, { ...a }], 'DUPLICATE_SAME_CATEGORY'],
    [[a, b, { ...a, category_id: '11', name: 'Outro Nome' }], 'DUPLICATE_CONFLICT'],
    [[a, b, { ...a, category_id: '11', cover: 'https://art.fixture.invalid/other.jpg' }], 'DUPLICATE_CONFLICT'],
  ]) {
    let caught;
    const target = new InMemoryCatalogStorage();
    try {
      await RealSourceImporterService.importXtream(RUNTIME, {
        directoryRoots: true, snapshotId: 'dir-small-series-reject', storage: target, provenance: PROVENANCE, fetchImpl: baseFetch(rows),
      });
    } catch (err) { caught = err; }
    assert.ok(caught instanceof Error, detail);
    assert.equal(caught.message, 'XTREAM_LIST_INVALID');
    assert.equal(caught.directoryAction, 'get_series');
    assert.equal(caught.directoryDetail, detail);
    assert.equal(await target.readStaging('dir-small-series-reject'), null);
  }
});

// 3. Emoji-prefixed channel group names classified as live, ambiguous TS stays unresolved
await test('EMOJI_PREFIXED_CHANNEL_GROUPS_RECOGNIZED_AND_AMBIGUOUS_TS_PRESERVED', async () => {
  assert.equal(classifyCanonicalSourceContent({
    title: 'SportTV HD',
    groupName: '♦️ Canais | Esportes ✔️',
    streamUrl: 'http://directory-recovery.fixture.invalid/fixture-user/fixture-pass/101.ts',
  }), 'live');
  assert.equal(classifyCanonicalSourceContent({
    title: 'Globo SP',
    groupName: '⭐ TV | Abertos',
    streamUrl: 'http://directory-recovery.fixture.invalid/fixture-user/fixture-pass/102',
  }), 'live');
  assert.equal(classifyCanonicalSourceContent({
    title: 'Item sem evidência',
    groupName: 'Series',
    streamUrl: 'https://source.invalid/item.ts',
  }), 'unresolved');
  assert.equal(classifyCanonicalSourceContent({
    title: 'Apple Original',
    groupName: '♦️ Apple TV+',
    streamUrl: 'https://source.invalid/item.ts',
  }), 'unresolved');
});

// 4. BoundedM3U fallback recovers Xtream mpegts/extensionless live URLs (including CDN hosts and non-"CANAIS" groups)
await test('M3U_FALLBACK_RECOVERS_XTREAM_MPEGTS_AND_EXTENSIONLESS_LIVE_CHANNELS', async () => {
  const m3u = [
    '#EXTM3U',
    '#EXTINF:-1 group-title="♦️ Esportes ⭐",ESPN Brasil FHD',
    'http://cdn-edge.fixture.invalid:80/998877/665544/5001.ts',
    '#EXTINF:-1 group-title="♦️ Globo ✔️",Globo RJ HD',
    'http://cdn-edge.fixture.invalid:80/fixture-user/fixture-pass/5002',
    '#EXTINF:-1 group-title="♦️ Ação ✔️",Filme Exemplo (2026)',
    'http://cdn-edge.fixture.invalid:80/movie/998877/665544/6001.mp4',
    '#EXTINF:-1 group-title="♦️ Netflix",Serie Exemplo S01E01',
    'http://cdn-edge.fixture.invalid:80/series/998877/665544/7001.mp4',
    '#EXTINF:-1 group-title="♦️ Estranho",Item Ambiguo',
    'http://cdn-edge.fixture.invalid/item.ts',
    '#EXTINF:-1 group-title="♦️ Estranho",Sem Extensao Credencial Errada',
    'http://other-origin.fixture.invalid/wrong-user/wrong-pass/9999',
  ].join('\n');
  const storage = new InMemoryCatalogStorage();
  const result = await RealSourceImporterService.importM3u(CONFIG, {
    snapshotId: 'm3u-xtream-mpegts-live', provenance: PROVENANCE, storage,
    fetchImpl: async () => new Response(m3u, { status: 200 }),
  });
  assert.equal(result.success, true);
  assert.equal(result.metrics.canonicalLiveChannelCount, 2);
  assert.equal(result.metrics.canonicalMovieCount, 1);
  assert.equal(result.metrics.canonicalSeriesCount, 1);
  assert.equal(result.metrics.rawUnresolvedCount, 2, 'Ambiguous 1-segment TS and wrong-cred extensionless must stay unresolved');
  assert.equal(result.liveCatalog.channels[0].name, 'ESPN Brasil FHD');
  assert.equal(result.liveCatalog.channels[0].streamRef.containerExtension, 'ts');
  assert.equal(result.liveCatalog.channels[1].name, 'Globo RJ HD');
  assert.equal(result.liveCatalog.channels[1].streamRef.containerExtension, 'ts');
});

console.log(JSON.stringify({ result: 'PASS', tests, realDevice: false }));
console.log('DIRECTORY_LIVE_FALLBACK_RECOVERY=PASS');
