import assert from 'node:assert/strict';
import { SourceDirectoryDetailsResolver } from '../src/source/source-directory-details.ts';
import { DIRECTORY_ROOTS_MODE } from '../src/source/source-directory-api.ts';
import { createActiveCatalogReadModel } from '../src/ui/hooks/useActiveCatalog.ts';

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

const rootSeries = (id) => ({
  id: `series:${id}`,
  title: `Série ${id}`,
  genreIds: [],
  categoryIds: ['cat:series:1'],
  artworkIds: [],
  seasonIds: [],
  externalIds: { sourceItemId: String(id) },
});

function createHarness(opts = {}) {
  let snapshotId = opts.snapshotId || 'snap-a';
  let sourceId = opts.sourceId || 'csrc_fontea123456';
  let sourceVersion = opts.sourceVersion ?? 1;
  let protocol = opts.protocol || 'XTREAM';
  let mode = opts.mode || 'SELF_SERVICE';
  let authStatus = opts.authStatus || 'SOURCE_READY';
  let sourceStatus = opts.sourceStatus || 'ACTIVE';
  let sealedRecord = opts.sealedRecord !== undefined ? opts.sealedRecord : {
    sourceId,
    sourceVersion,
    protocol,
    sourceConfig: protocol === 'M3U'
      ? { playlistUrl: 'https://provider-a.synthetic.invalid/get.php?username=u1&password=p1&type=m3u_plus' }
      : { endpoint: 'https://provider-a.synthetic.invalid', username: 'u1', password: 'p1' },
  };
  let fetchCalls = 0;
  let recoveryCalls = 0;
  let response = opts.response || {
    info: { series_id: '10' },
    seasons: [{ season_number: 1, name: 'Temporada 1', episode_count: 1 }],
    episodes: {
      1: [{ id: 1001, episode_num: 1, season: 1, title: 'Piloto', container_extension: 'mp4', info: { duration: '00:45:00', tmdb_id: 55501 } }],
    },
  };
  let fetchHandler = opts.fetchHandler || null;
  const includeDirectoryMode = opts.includeDirectoryMode !== false;

  const catalog = {
    metadata: {
      schemaVersion: 1,
      catalogVersion: '1.0.0',
      snapshotId,
      generatedAt: '2026-12-30T00:00:00Z',
      counts: { movies: 10, series: 2, seasons: 0, episodes: 0, categories: 1, genres: 0, streams: 0, artworks: 0 },
    },
    categories: [{ id: 'cat:series:1', name: 'Séries', contentKinds: ['series'] }],
    genres: [],
    movies: [],
    series: [rootSeries(10), rootSeries(20)],
    seasons: [],
    episodes: [],
    streams: [],
    artworks: [],
    ...(includeDirectoryMode ? { extensions: { sourceInventoryMode: DIRECTORY_ROOTS_MODE } } : {}),
  };

  const storage = {
    async readActivePointer() {
      return { snapshotId, sourceId, sourceVersion, kind: 'REAL', catalogVersion: '1.0.0', schemaVersion: 1, packageContentHash: 'h', promotedAt: '2026-12-30T00:00:00Z' };
    },
    async readActiveManifest() {
      return { snapshotId, metadata: { kind: 'REAL', sourceId, sourceVersion }, segments: [{ kind: 'series', fileName: 'series_000001.json' }] };
    },
    async readActiveCatalog() {
      return { ...catalog, metadata: { ...catalog.metadata, snapshotId } };
    },
    async readActiveSegment(path) {
      if (path.endsWith('series_000001.json')) return JSON.stringify([rootSeries(10), rootSeries(20)]);
      return null;
    },
  };

  const directoryOptions = {
    allowLegacyXtreamOnDemand: !includeDirectoryMode,
    async resolveAuthorization() {
      return {
        status: authStatus,
        remoteResultCode: authStatus,
        remoteAuthorityAvailable: true,
        mode,
        sourceStatus,
        sourceId,
        sourceVersion,
        protocol,
        licenseStatus: authStatus === 'SOURCE_READY' ? 'ACTIVE' : 'REVOKED',
      };
    },
    secureSourceStore: {
      async get() { return sealedRecord; },
    },
    ...(opts.onRecover ? {
      recoverSecureSource: async () => {
        recoveryCalls++;
        sealedRecord = await opts.onRecover(sealedRecord);
      },
    } : {}),
    async fetchImpl(url) {
      fetchCalls++;
      if (fetchHandler) return await fetchHandler(new URL(url));
      return Response.json(response);
    },
  };

  const resolver = new SourceDirectoryDetailsResolver(storage, snapshotId, directoryOptions);
  const bootstrapService = {
    getStorage: () => storage,
    getActivePointer: () => storage.readActivePointer(),
  };

  return {
    catalog,
    storage,
    resolver,
    directoryOptions,
    bootstrapService,
    counts: () => ({ fetchCalls, recoveryCalls }),
    setState(next) {
      if ('snapshotId' in next) snapshotId = next.snapshotId;
      if ('sourceId' in next) sourceId = next.sourceId;
      if ('sourceVersion' in next) sourceVersion = next.sourceVersion;
      if ('protocol' in next) protocol = next.protocol;
      if ('mode' in next) mode = next.mode;
      if ('authStatus' in next) authStatus = next.authStatus;
      if ('sourceStatus' in next) sourceStatus = next.sourceStatus;
      if ('sealedRecord' in next) sealedRecord = next.sealedRecord;
      if ('response' in next) response = next.response;
      if ('fetchHandler' in next) fetchHandler = next.fetchHandler;
    },
  };
}

const origFetch = globalThis.fetch;
globalThis.fetch = async () => { throw new Error('Live network forbidden in REV01 series tests'); };

try {
  await test('SELF_SERVICE_XTREAM_AND_MANAGED_M3U_BOTH_RESOLVE', async () => {
    const hXtream = createHarness({ mode: 'SELF_SERVICE', protocol: 'XTREAM', sourceId: 'csrc_self123' });
    const d1 = await hXtream.resolver.resolveSeriesDetails('series:10');
    assert.equal(d1.seasons.length, 1);
    assert.equal(d1.episodes.length, 1);
    assert.equal(d1.episodes[0].durationSeconds, 2700);
    assert.equal(d1.episodes[0].externalIds.tmdbId, '55501');

    const hM3u = createHarness({ mode: 'MANAGED', protocol: 'M3U', sourceId: 'src_managed456' });
    const d2 = await hM3u.resolver.resolveSeriesDetails('series:10');
    assert.equal(d2.seasons.length, 1);
    assert.equal(d2.episodes.length, 1);
  });

  await test('MISSING_LOCAL_CONFIG_TRIGGERS_REV05_RECOVERY_AND_SUCCEEDS', async () => {
    const h = createHarness({
      sealedRecord: null,
      onRecover: async () => ({
        sourceId: 'csrc_fontea123456',
        sourceVersion: 1,
        protocol: 'XTREAM',
        sourceConfig: { endpoint: 'https://provider-a.synthetic.invalid', username: 'u1', password: 'p1' },
      }),
    });
    const details = await h.resolver.resolveSeriesDetails('series:10');
    assert.equal(h.counts().recoveryCalls, 1);
    assert.equal(details.episodes.length, 1);
  });

  await test('OUTDATED_LOCAL_VERSION_TRIGGERS_RECOVERY_OR_FAILS_CLOSED', async () => {
    const recovered = createHarness({
      sourceVersion: 3,
      sealedRecord: {
        sourceId: 'csrc_fontea123456',
        sourceVersion: 2,
        protocol: 'XTREAM',
        sourceConfig: { endpoint: 'https://provider-a.synthetic.invalid', username: 'u1', password: 'p1' },
      },
      onRecover: async (prev) => ({ ...prev, sourceVersion: 3 }),
    });
    assert.equal((await recovered.resolver.resolveSeriesDetails('series:10')).episodes.length, 1);
    assert.equal(recovered.counts().recoveryCalls, 1);

    const stillOutdated = createHarness({
      sourceVersion: 3,
      sealedRecord: {
        sourceId: 'csrc_fontea123456',
        sourceVersion: 2,
        protocol: 'XTREAM',
        sourceConfig: { endpoint: 'https://provider-a.synthetic.invalid', username: 'u1', password: 'p1' },
      },
      onRecover: async (prev) => prev,
    });
    await assert.rejects(stillOutdated.resolver.resolveSeriesDetails('series:10'), /DIRECTORY_SOURCE_CONFIGURATION_MISMATCH/);
  });

  await test('LEGACY_XTREAM_CATALOG_WITHOUT_DIRECTORY_MODE_RESOLVES_ON_DEMAND', async () => {
    const h = createHarness({ includeDirectoryMode: false, sourceId: 'csrc_pzzvs1xag8an7f76', protocol: 'XTREAM' });
    const readModel = createActiveCatalogReadModel(h.bootstrapService, h.catalog, h.directoryOptions);
    const episodes = await readModel.loadEpisodesForSeries('series:10');
    assert.equal(episodes.length, 1);
    assert.equal(episodes[0].title, 'Piloto');
    assert.equal(readModel.seasonsBySeriesId.get('series:10')?.length, 1);
    const stream = readModel.streamsById.get(episodes[0].streamIds[0]);
    assert.ok(stream?.directStreamUrl?.endsWith('/1001.mp4'));
  });

  await test('DIVERSE_PROVIDER_JSON_STRUCTURES_PARSED_SAFELY', async () => {
    // 1. Missing seasons array + string season key + object map of episodes + empty container_extension
    const h1 = createHarness({
      response: {
        info: { series_id: '' },
        episodes: {
          'Season 1': {
            e1: { id: '2001', episode_num: '1', season: 'Season 1', title: 'Ep 1', container_extension: '' },
            e2: { id: '2002', episode_num: '2', season: '1', title: 'Ep 2', container_extension: ' .mkv ' },
          },
        },
      },
    });
    const d1 = await h1.resolver.resolveSeriesDetails('series:10');
    assert.equal(d1.seasons.length, 1);
    assert.equal(d1.episodes.length, 2);
    assert.ok(d1.streams[0].directStreamUrl.endsWith('/2001.mp4'));
    assert.ok(d1.streams[1].directStreamUrl.endsWith('/2002.mkv'));

    // 2. Flat array of episodes
    const h2 = createHarness({
      response: {
        seasons: null,
        episodes: [
          { id: 3001, season: 1, episode_num: 1, title: 'Flat 1', container_extension: 'mp4' },
          { id: 3002, season: 2, episode_num: 1, title: 'Flat 2', container_extension: 'mp4' },
        ],
      },
    });
    const d2 = await h2.resolver.resolveSeriesDetails('series:10');
    assert.equal(d2.seasons.length, 2);
    assert.equal(d2.episodes.length, 2);

    // 3. Partial season metadata (Season 2 listed with TMDB episode_count > 0 while Season 1 has real episodes)
    const h3 = createHarness({
      response: {
        info: { series_id: 10 },
        seasons: [
          { season_number: 1, name: 'Temp 1', episode_count: 1 },
          { season_number: 2, name: 'Temp 2 (Em breve)', episode_count: 8 },
        ],
        episodes: {
          1: [{ id: 4001, episode_num: 1, season: 1, title: 'Disponível', container_extension: 'mp4' }],
        },
      },
    });
    const d3 = await h3.resolver.resolveSeriesDetails('series:10');
    assert.equal(d3.seasons.length, 1);
    assert.equal(d3.episodes.length, 1);

    // 4. Series truly with zero episodes (episodes: [])
    const h4 = createHarness({ response: { info: { series_id: 10 }, seasons: [], episodes: [] } });
    const d4 = await h4.resolver.resolveSeriesDetails('series:10');
    assert.deepEqual(d4, { seasons: [], episodes: [], streams: [] });
  });

  await test('SOURCE_SWITCH_A_B_A_ISOLATES_CACHE_AND_DISCARDS_STALE_IN_FLIGHT', async () => {
    const h = createHarness({ sourceId: 'csrc_source_a', snapshotId: 'snap-a' });
    const started = Promise.withResolvers();
    const release = Promise.withResolvers();
    h.setState({
      fetchHandler: async () => {
        started.resolve();
        await release.promise;
        return Response.json({
          info: { series_id: 10 },
          seasons: [{ season_number: 1 }],
          episodes: { 1: [{ id: 9001, episode_num: 1, title: 'From A', container_extension: 'mp4' }] },
        });
      },
    });
    const stalePromise = h.resolver.resolveSeriesDetails('series:10');
    await started.promise;
    // Switch to Source B mid-flight
    h.setState({
      sourceId: 'csrc_source_b',
      snapshotId: 'snap-b',
      sealedRecord: {
        sourceId: 'csrc_source_b',
        sourceVersion: 1,
        protocol: 'XTREAM',
        sourceConfig: { endpoint: 'https://provider-b.synthetic.invalid', username: 'u2', password: 'p2' },
      },
    });
    release.resolve();
    await assert.rejects(stalePromise, /DIRECTORY_GENERATION_CHANGED/);

    // Fresh resolver for Source B succeeds independently, then switch back to A succeeds independently
    const hB = createHarness({ sourceId: 'csrc_source_b', snapshotId: 'snap-b' });
    assert.equal((await hB.resolver.resolveSeriesDetails('series:10')).episodes.length, 1);
    const hA2 = createHarness({ sourceId: 'csrc_source_a', snapshotId: 'snap-a2' });
    assert.equal((await hA2.resolver.resolveSeriesDetails('series:10')).episodes.length, 1);
  });

  await test('CONCURRENT_REQUESTS_ARE_SINGLE_FLIGHT_AND_REVOCATION_FAILS_CLOSED', async () => {
    const h = createHarness();
    const started = Promise.withResolvers();
    const release = Promise.withResolvers();
    h.setState({
      fetchHandler: async () => {
        started.resolve();
        await release.promise;
        return Response.json({
          info: { series_id: 10 },
          seasons: [{ season_number: 1 }],
          episodes: { 1: [{ id: 5001, episode_num: 1, title: 'Single Flight', container_extension: 'mp4' }] },
        });
      },
    });
    const calls = Promise.all([
      h.resolver.resolveSeriesDetails('series:10'),
      h.resolver.resolveSeriesDetails('series:10'),
      h.resolver.resolveSeriesDetails('series:10'),
    ]);
    await started.promise;
    release.resolve();
    const results = await calls;
    assert.equal(h.counts().fetchCalls, 1);
    assert.ok(results.every(r => r.episodes[0].id === 'episode:10:5001'));

    for (const badAuth of [
      { authStatus: 'DEVICE_REVOKED' },
      { authStatus: 'LICENSE_INVALID' },
      { sourceStatus: 'DISABLED' },
    ]) {
      const denied = createHarness(badAuth);
      await assert.rejects(denied.resolver.resolveSeriesDetails('series:10'), /DIRECTORY_SOURCE_NOT_AUTHORIZED/);
      assert.equal(denied.counts().fetchCalls, 0);
    }
  });

  console.log(`SERIES_DETAILS_REV01_TESTS=${passed}/7_PASS`);
} finally {
  globalThis.fetch = origFetch;
}
