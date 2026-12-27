import assert from 'node:assert/strict';
import { CatalogReadModel } from '../src/catalog/catalog-read-model.ts';
import {
  LegacyPersonalMigrationService,
  LEGACY_MIGRATION_STATE_KEY,
  LEGACY_WATCH_HISTORY_KEY,
  LEGACY_WATCH_POSITIONS_KEY,
  LEGACY_WATCH_SESSIONS_KEY,
  LEGACY_SERIES_PERSONAL_KEY,
  LEGACY_LIVE_FAVORITES_KEY,
  LEGACY_LAST_LIVE_KEY,
} from '../src/bootstrap/legacy-personal-migration.ts';
import {
  SourceReplacementLifecycle,
  SOURCE_REPLACEMENT_KEY,
} from '../src/bootstrap/source-replacement.ts';
import { WatchHistory, watchFingerprint } from '../src/playback/watch-history.ts';
import { SeriesPersonalStore } from '../src/ui/series-personal.store.ts';
import { LiveFavorites, liveFavoriteScope } from '../src/playback/live-favorites.ts';
import { LastLiveChannel, liveChannelFingerprint } from '../src/playback/last-live-channel.ts';

class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  get length() { return this.map.size; }
  key(index) { return [...this.map.keys()][index] ?? null; }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(k); }
  clear() { this.map.clear(); }
}

function makeCatalog(variant = 'alpha', snapshotId = 'snap-1054') {
  const movieTitle = variant === 'alpha' ? 'Interestelar' : 'Outro Filme Colidido';
  const movieYear = variant === 'alpha' ? 2014 : 1999;
  const seriesTitle = variant === 'alpha' ? 'Rancho Dutton' : 'Outra Serie Colidida';
  const seriesYear = variant === 'alpha' ? 2026 : 2001;
  return {
    schemaVersion: '1.0',
    generatedAt: '2026-12-26T00:00:00.000Z',
    metadata: { snapshotId, generatedAt: '2026-12-26T00:00:00.000Z' },
    categories: [
      { id: 'cat-movies', name: 'Filmes', kind: 'movie' },
      { id: 'cat-series', name: 'Series', kind: 'series' },
      { id: 'cat-adult', name: 'Adultos +18 XXX', kind: 'movie' },
    ],
    genres: [{ id: 'g-1', name: 'Drama' }],
    artworks: [],
    streams: [],
    movies: [
      { id: 'm-1', title: movieTitle, year: movieYear, categoryIds: ['cat-movies'], genreIds: ['g-1'], streamId: 'st-m1' },
      { id: 'm-adult', title: 'Conteudo XXX Adulto', year: 2020, categoryIds: ['cat-adult'], genreIds: [], streamId: 'st-madult' },
    ],
    series: [
      { id: 's-1', title: seriesTitle, year: seriesYear, categoryIds: ['cat-series'], genreIds: ['g-1'], seasonIds: ['sea-1'] },
    ],
    seasons: [
      { id: 'sea-1', seriesId: 's-1', seasonNumber: 1, title: 'Temporada 1', episodeIds: ['ep-1', 'ep-2'] },
    ],
    episodes: [
      { id: 'ep-1', seriesId: 's-1', seasonId: 'sea-1', seasonNumber: 1, episodeNumber: 1, title: 'Piloto', streamId: 'st-ep1' },
      { id: 'ep-2', seriesId: 's-1', seasonId: 'sea-1', seasonNumber: 1, episodeNumber: 2, title: 'Segundo Ato', streamId: 'st-ep2' },
    ],
  };
}

function makeLiveCatalog(variant = 'alpha') {
  const channelName = variant === 'alpha' ? 'Esporte HD' : 'Outro Canal';
  return {
    schemaVersion: '1.0',
    groups: [
      { id: 'grp-sports', name: 'Esportes', channelIds: ['ch-1'] },
      { id: 'grp-adult', name: 'Adultos +18 XXX', channelIds: ['ch-adult'] },
    ],
    channels: [
      { id: 'ch-1', name: channelName, groupId: 'grp-sports', streamId: 'st-ch1', order: 1 },
      { id: 'ch-adult', name: 'Canal XXX Adulto', groupId: 'grp-adult', streamId: 'st-chadult', order: 2 },
    ],
  };
}

function seedLegacy1037Storage(storage, sourceId, readModel, liveCatalog) {
  const movie = readModel.moviesById.get('m-1');
  const adultMovie = readModel.moviesById.get('m-adult');
  const series = readModel.seriesById.get('s-1');
  const movieFp = watchFingerprint('movie', { title: movie.title, year: movie.year });
  const adultFp = watchFingerprint('movie', { title: adultMovie.title, year: adultMovie.year });
  const seriesFp = watchFingerprint('series', { title: series.title, year: series.year });
  const ch1 = liveCatalog.channels.find((c) => c.id === 'ch-1');
  const chAdult = liveCatalog.channels.find((c) => c.id === 'ch-adult');
  const ch1Fp = liveChannelFingerprint(ch1, liveCatalog);
  const chAdultFp = liveChannelFingerprint(chAdult, liveCatalog);

  // 1.0.37 unscoped watch history
  storage.setItem(
    LEGACY_WATCH_HISTORY_KEY,
    JSON.stringify({
      version: 1,
      records: [
        { kind: 'movie', itemId: 'm-1', fingerprint: movieFp, positionMs: 1200000, durationMs: 3600000, updatedAt: 2000, completed: false },
        { kind: 'series', itemId: 's-1', episodeId: 'ep-1', fingerprint: seriesFp, positionMs: 2600000, durationMs: 2700000, updatedAt: 2100, completed: true },
        { kind: 'movie', itemId: 'm-adult', fingerprint: adultFp, positionMs: 500000, durationMs: 3600000, updatedAt: 2200, completed: false },
      ],
    }),
  );

  // 1.0.37 unscoped watch positions
  storage.setItem(
    LEGACY_WATCH_POSITIONS_KEY,
    JSON.stringify({
      version: 1,
      records: [
        { kind: 'movie', itemId: 'm-1', fingerprint: movieFp, positionMs: 1200000, durationMs: 3600000, updatedAt: 2000, completed: false },
        { kind: 'series', itemId: 's-1', episodeId: 'ep-1', fingerprint: seriesFp, positionMs: 2600000, durationMs: 2700000, updatedAt: 2100, completed: true },
        { kind: 'series', itemId: 's-1', episodeId: 'ep-2', fingerprint: seriesFp, positionMs: 600000, durationMs: 2700000, updatedAt: 2300, completed: false },
      ],
    }),
  );

  // 1.0.37 watch sessions (MUST NEVER BE MIGRATED)
  storage.setItem(
    LEGACY_WATCH_SESSIONS_KEY,
    JSON.stringify({
      version: 1,
      sessions: {
        'movie:m-1': { kind: 'movie', itemId: 'm-1', fingerprint: movieFp, lastActiveAt: 2000, sessionToken: 'legacy-secret-session' },
      },
    }),
  );

  // 1.0.37 series/movie personal favorites & ratings
  storage.setItem(
    LEGACY_SERIES_PERSONAL_KEY,
    JSON.stringify({
      version: 1,
      entries: [
        [movieFp, { favorite: true, rating: 'love', updatedAt: 2000, target: { kind: 'movie', itemId: 'm-1' } }],
        [seriesFp, { favorite: true, rating: 'like', updatedAt: 2100, target: { kind: 'series', itemId: 's-1' } }],
        [adultFp, { favorite: true, rating: 'love', updatedAt: 2200, target: { kind: 'movie', itemId: 'm-adult' } }],
      ],
    }),
  );

  // 1.0.37 live favorites
  const scope = liveFavoriteScope(sourceId);
  storage.setItem(
    LEGACY_LIVE_FAVORITES_KEY,
    JSON.stringify({ version: 1, sources: { [scope]: [ch1Fp, chAdultFp] } }),
  );

  // 1.0.37 last live channel
  storage.setItem(
    LEGACY_LAST_LIVE_KEY,
    JSON.stringify({ version: 1, value: { channelId: 'ch-1', groupId: 'grp-sports', fingerprint: ch1Fp, updatedAt: 2050 } }),
  );

  return { movieFp, adultFp, seriesFp, ch1Fp, chAdultFp, scope };
}

function makePointer(sourceId, sourceVersion = 1, snapshotId = 'snap-1037', kind = 'REAL') {
  return { kind, sourceId, sourceVersion, snapshotId };
}

function makeBinding(sourceId, sourceVersion = 1, protocol = 'XTREAM') {
  return { sourceId, sourceVersion, protocol };
}

function withWindowStorage(storage, fn) {
  const prevWindow = globalThis.window;
  globalThis.window = { localStorage: storage };
  try {
    return fn();
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

// 1. Upgrade realistico 1.0.37 -> nova versao com a mesma fonte comprovada + singleton reload
test('1. realistic 1.0.37 upgrade with proven same source migrates personal data and reloads singletons', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha'));
  const liveCatalog = makeLiveCatalog('alpha');
  const seeded = seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  withWindowStorage(storage, () => {
    const wh = new WatchHistory(storage);
    const sp = new SeriesPersonalStore(storage);
    const lf = new LiveFavorites(() => storage);
    const ll = new LastLiveChannel(storage);

    const lifecycle = new SourceReplacementLifecycle(storage, () => 's_epoch_upgrade_01');
    let reloadCount = 0;
    const migration = new LegacyPersonalMigrationService({
      storage,
      onMigrated: () => {
        reloadCount++;
        wh.reload();
        sp.reload();
        ll.reload();
      },
    });

    const binding = makeBinding('src-alpha', 1, 'XTREAM');
    const legacyPointer = makePointer('src-alpha', 1, 'snap-1037');
    const hadPriorEpoch = migration.hasExistingSourceEpoch();
    assert.equal(hadPriorEpoch, false);

    const plan = lifecycle.prepare(binding, legacyPointer);
    const captured = migration.captureIfEligibleUpgrade(hadPriorEpoch, legacyPointer, binding, plan.epoch);
    assert.equal(captured, true);

    const promotedPointer = makePointer('src-alpha', 1, 'snap-1054');
    lifecycle.complete(binding, promotedPointer, plan.epoch);

    const result = migration.executeIfPending({
      binding,
      promotedPointer,
      activeEpoch: plan.epoch,
      readModel,
      liveCatalog,
    });

    assert.equal(result.status, 'COMPLETED');
    assert.equal(result.migratedWatchHistory, 2); // movie + series (adult excluded)
    assert.equal(result.migratedWatchPositions, 3); // movie + ep-1 (completed) + ep-2
    assert.equal(result.migratedFavorites, 2); // movie + series (adult excluded)
    assert.equal(result.migratedLiveFavorites, 1); // ch-1 only (ch-adult excluded)
    assert.equal(result.migratedLastLive, true);
    assert.equal(reloadCount, 1);

    // Original legacy keys preserved untouched (non-destructive)
    assert.ok(storage.getItem(LEGACY_WATCH_HISTORY_KEY));
    assert.ok(storage.getItem(LEGACY_WATCH_POSITIONS_KEY));
    assert.ok(storage.getItem(LEGACY_SERIES_PERSONAL_KEY));
    assert.ok(storage.getItem(LEGACY_LIVE_FAVORITES_KEY));
    assert.ok(storage.getItem(LEGACY_LAST_LIVE_KEY));

    // Singletons immediately expose migrated data after reload
    const recents = wh.list();
    assert.equal(recents.length, 2);
    const ep1Pos = wh.savedProgress('series', 's-1', seeded.seriesFp, 'ep-1');
    assert.equal(ep1Pos?.completed, true);
    const ep2Pos = wh.savedProgress('series', 's-1', seeded.seriesFp, 'ep-2');
    assert.equal(ep2Pos?.positionMs, 600000);
    assert.equal(sp.get(seeded.movieFp).favorite, true);
    assert.equal(sp.get(seeded.movieFp).rating, 'love');
    assert.equal(sp.get(seeded.seriesFp).favorite, true);
    assert.equal(lf.keys(seeded.scope).has(seeded.ch1Fp), true);
    assert.equal(lf.keys(seeded.scope).has(seeded.chAdultFp), false);
    assert.equal(ll.read()?.channelId, 'ch-1');
  });
});

// 2. Instalacao nova
test('2. fresh install without legacy pointer never arms or executes migration', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha'));
  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');

  assert.equal(migration.captureIfEligibleUpgrade(false, null, binding, 's_fresh_epoch_01'), false);
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-fresh'),
    activeEpoch: 's_fresh_epoch_01',
    readModel,
  });
  assert.equal(res.status, 'NO_PENDING_CLAIM');
  assert.equal(res.migratedWatchHistory, 0);
});

// 3. Fonte diferente
test('3. different sourceId rejects legacy migration completely', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const migration = new LegacyPersonalMigrationService({ storage });
  const captured = migration.captureIfEligibleUpgrade(
    false,
    makePointer('src-alpha', 1, 'snap-1037'),
    makeBinding('src-beta', 1, 'XTREAM'),
    's_epoch_beta_001',
  );
  assert.equal(captured, false);
  assert.equal(storage.getItem(LEGACY_MIGRATION_STATE_KEY), null);
});

// 4. Titularidade ou identidade ambigua
test('4. ambiguous pointer or missing identity rejects legacy migration', () => {
  const storage = new MemoryStorage();
  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');

  assert.equal(migration.captureIfEligibleUpgrade(false, { kind: 'SYNTHETIC', sourceId: 'src-alpha', sourceVersion: 1, snapshotId: 'snap-1' }, binding, 's_epoch_amb_0001'), false);
  assert.equal(migration.captureIfEligibleUpgrade(false, { kind: 'REAL', sourceId: '', sourceVersion: 1, snapshotId: 'snap-1' }, binding, 's_epoch_amb_0001'), false);
  assert.equal(migration.captureIfEligibleUpgrade(false, { kind: 'REAL', sourceId: 'src-alpha', sourceVersion: 0, snapshotId: 'snap-1' }, binding, 's_epoch_amb_0001'), false);
  assert.equal(migration.captureIfEligibleUpgrade(false, { kind: 'REAL', sourceId: 'src-alpha', sourceVersion: 1, snapshotId: '' }, binding, 's_epoch_amb_0001'), false);
});

// 5. Colisao de IDs entre fontes distintas
test('5. ID collision with different catalog titles/years is rejected by fingerprint validation', () => {
  const storage = new MemoryStorage();
  const oldReadModel = new CatalogReadModel(makeCatalog('alpha'));
  const oldLive = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', oldReadModel, oldLive);

  // Destination has same IDs (m-1, s-1, ep-1, ch-1) but completely different titles/years
  const collidingReadModel = new CatalogReadModel(makeCatalog('colliding', 'snap-2'));
  const collidingLive = makeLiveCatalog('colliding');

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  assert.equal(migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, 's_epoch_col_0001'), true);
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: 's_epoch_col_0001',
    readModel: collidingReadModel,
    liveCatalog: collidingLive,
  });

  assert.equal(res.status, 'COMPLETED');
  assert.equal(res.migratedWatchHistory, 0);
  assert.equal(res.migratedWatchPositions, 0);
  assert.equal(res.migratedFavorites, 0);
  assert.equal(res.migratedLiveFavorites, 0);
  assert.equal(res.migratedLastLive, false);
  assert.ok(res.rejectedRecords >= 6);
});

// 6. Fingerprint incompativel
test('6. incompatible fingerprint on valid catalog item is rejected', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  storage.setItem(
    LEGACY_WATCH_HISTORY_KEY,
    JSON.stringify({
      version: 1,
      records: [
        { kind: 'movie', itemId: 'm-1', fingerprint: 'deadbeefdeadbeef', positionMs: 5000, durationMs: 100000, updatedAt: 2000, completed: false },
      ],
    }),
  );
  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, 's_epoch_fp_00001');
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: 's_epoch_fp_00001',
    readModel,
  });
  assert.equal(res.migratedWatchHistory, 0);
  assert.equal(res.rejectedRecords, 1);
});

// 7. Migracao interrompida em cada fase
test('7. interrupted migration at PREPARED, WRITTEN, and VERIFIED resumes safely without duplication', () => {
  for (const failPhase of ['PREPARED', 'WRITTEN', 'VERIFIED']) {
    const storage = new MemoryStorage();
    const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
    const liveCatalog = makeLiveCatalog('alpha');
    seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

    const migration = new LegacyPersonalMigrationService({ storage });
    const binding = makeBinding('src-alpha', 1, 'XTREAM');
    const epoch = `s_epoch_int_${failPhase.toLowerCase()}`;
    migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch);

    assert.throws(() => {
      migration.executeIfPending({
        binding,
        promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
        activeEpoch: epoch,
        readModel,
        liveCatalog,
        simulateFailAfterPhase: failPhase,
      });
    }, /LEGACY_MIGRATION_INTERRUPTED_AFTER_/);

    const claimAfterCrash = JSON.parse(storage.getItem(LEGACY_MIGRATION_STATE_KEY));
    assert.equal(claimAfterCrash.phase, failPhase);

    // Retry resumes cleanly and completes
    const resumed = migration.executeIfPending({
      binding,
      promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
      activeEpoch: epoch,
      readModel,
      liveCatalog,
    });
    assert.equal(resumed.status, 'COMPLETED');
    const persistedHistory = JSON.parse(storage.getItem(`${LEGACY_WATCH_HISTORY_KEY}:scope:${epoch}`));
    assert.equal(persistedHistory.records.length, 2);
    const persistedPositions = JSON.parse(storage.getItem(`${LEGACY_WATCH_POSITIONS_KEY}:scope:${epoch}`));
    assert.equal(persistedPositions.records.length, 3);
    const persistedPersonal = JSON.parse(storage.getItem(`${LEGACY_SERIES_PERSONAL_KEY}:scope:${epoch}`));
    assert.equal(persistedPersonal.entries.length, 2);
  }
});

// 8. Reinicializacoes repetidas (idempotencia)
test('8. repeated restarts after completion are strictly idempotent', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  const epoch = 's_epoch_idem_001';
  migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch);

  const first = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(first.status, 'COMPLETED');

  // Second and third executions must be ALREADY_COMPLETED with zero re-writes
  const second = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(second.status, 'ALREADY_COMPLETED');
  assert.equal(second.migratedWatchHistory, 0);

  // Re-capturing after completion must return false
  assert.equal(migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch), false);
});

// 9. Dados de destino mais recentes nao sao sobrescritos
test('9. newer destination records are never overwritten by older legacy records', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  const seeded = seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const epoch = 's_epoch_newer_01';
  // Pre-seed destination with a NEWER position for movie m-1 (updatedAt=9000, positionMs=3000000)
  storage.setItem(
    `${LEGACY_WATCH_POSITIONS_KEY}:scope:${epoch}`,
    JSON.stringify({
      version: 1,
      records: [
        { kind: 'movie', itemId: 'm-1', fingerprint: seeded.movieFp, positionMs: 3000000, durationMs: 3600000, updatedAt: 9000, completed: false },
      ],
    }),
  );
  // Pre-seed destination with a NEWER rating for movie m-1 (updatedAt=9000, favorite=false, rating='dislike')
  storage.setItem(
    `${LEGACY_SERIES_PERSONAL_KEY}:scope:${epoch}`,
    JSON.stringify({
      version: 1,
      entries: [
        [seeded.movieFp, { favorite: false, rating: 'dislike', updatedAt: 9000, target: { kind: 'movie', itemId: 'm-1' } }],
      ],
    }),
  );

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch);
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'COMPLETED');

  const destPositions = JSON.parse(storage.getItem(`${LEGACY_WATCH_POSITIONS_KEY}:scope:${epoch}`)).records;
  const m1Pos = destPositions.find((r) => r.kind === 'movie' && r.itemId === 'm-1');
  assert.equal(m1Pos.positionMs, 3000000);
  assert.equal(m1Pos.updatedAt, 9000);
  const ep2Pos = destPositions.find((r) => r.kind === 'series' && r.episodeId === 'ep-2');
  assert.equal(ep2Pos.positionMs, 600000);

  const destPersonal = new Map(JSON.parse(storage.getItem(`${LEGACY_SERIES_PERSONAL_KEY}:scope:${epoch}`)).entries);
  assert.equal(destPersonal.get(seeded.movieFp).favorite, false);
  assert.equal(destPersonal.get(seeded.movieFp).rating, 'dislike');
  assert.equal(destPersonal.get(seeded.seriesFp).favorite, true);
});

// 10. Registros invalidos ou corrompidos
test('10. malformed or corrupted legacy JSON is safely skipped without crashing valid keys', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  const seeded = seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  // Corrupt watch history and live favorites; keep watch positions valid
  storage.setItem(LEGACY_WATCH_HISTORY_KEY, '{not-valid-json');
  storage.setItem(LEGACY_LIVE_FAVORITES_KEY, JSON.stringify({ version: 999, sources: 'broken' }));
  storage.setItem(LEGACY_LAST_LIVE_KEY, JSON.stringify({ channelId: 'ch-1', fingerprint: 'bad' }));

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  const epoch = 's_epoch_corrupt1';
  migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch);

  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'COMPLETED');
  assert.equal(res.migratedWatchHistory, 0);
  assert.equal(res.migratedWatchPositions, 3);
  assert.equal(res.migratedFavorites, 2);
  assert.equal(res.migratedLiveFavorites, 0);
  assert.equal(res.migratedLastLive, false);
  assert.ok(seeded.movieFp);
});

// 11. Troca de fonte durante a migracao
test('11. source switch during pending migration aborts safely with zero writes', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const migration = new LegacyPersonalMigrationService({ storage });
  migration.captureIfEligibleUpgrade(
    false,
    makePointer('src-alpha', 1, 'snap-1'),
    makeBinding('src-alpha', 1, 'XTREAM'),
    's_epoch_src_a_01',
  );

  // Source changes to src-beta before execution
  const res = migration.executeIfPending({
    binding: makeBinding('src-beta', 1, 'XTREAM'),
    promotedPointer: makePointer('src-beta', 1, 'snap-beta'),
    activeEpoch: 's_epoch_src_b_01',
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'ABORTED_SOURCE_CHANGED');
  assert.equal(res.migratedWatchHistory, 0);
  assert.equal(storage.getItem(`${LEGACY_WATCH_HISTORY_KEY}:scope:s_epoch_src_b_01`), null);
  assert.equal(storage.getItem(`${LEGACY_WATCH_HISTORY_KEY}:scope:s_epoch_src_a_01`), null);
});

// 12. Impossibilidade de transferir sessoes, credenciais e tokens
test('12. sessions, credentials, tokens, temp URLs and presentation caches are NEVER migrated', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  // Sensitive / excluded keys in legacy storage
  storage.setItem('xandeflix_auth_token', 'secret-token-xyz');
  storage.setItem('xandeflix_credentials', '{"user":"u","pass":"p"}');
  storage.setItem('xandeflix_temp_stream_url', 'http://example.invalid/token=123');
  storage.setItem('xandeflix:recent-ep-labels:v1', '{"s-1":"T1:E1"}');

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  const epoch = 's_epoch_sec_0001';
  migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch);
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'COMPLETED');

  // Verify NO excluded key was copied to the destination epoch
  assert.equal(storage.getItem(`${LEGACY_WATCH_SESSIONS_KEY}:scope:${epoch}`), null);
  assert.equal(storage.getItem(`xandeflix_auth_token:scope:${epoch}`), null);
  assert.equal(storage.getItem(`xandeflix_credentials:scope:${epoch}`), null);
  assert.equal(storage.getItem(`xandeflix_temp_stream_url:scope:${epoch}`), null);
  assert.equal(storage.getItem(`xandeflix:recent-ep-labels:v1:scope:${epoch}`), null);
});

// 13. Preservacao do isolamento historico (A -> B e A -> B -> A com hadPriorEpoch=true)
test('13. historical source switches (A -> B and A -> B -> A) with prior epoch NEVER trigger legacy migration', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  // Simulate an existing epoch already present (post-1.0.54 installation)
  storage.setItem(
    SOURCE_REPLACEMENT_KEY,
    JSON.stringify({
      schema: 1,
      phase: 'COMMITTED',
      epoch: 's_prior_epoch_01',
      target: makeBinding('src-alpha', 1, 'XTREAM'),
      snapshotId: 'snap-prior',
    }),
  );

  const migration = new LegacyPersonalMigrationService({ storage });
  assert.equal(migration.hasExistingSourceEpoch(), true);

  // Returning to src-alpha after a switch must NOT re-import legacy data
  const captured = migration.captureIfEligibleUpgrade(
    true,
    makePointer('src-alpha', 1, 'snap-prior'),
    makeBinding('src-alpha', 1, 'XTREAM'),
    's_epoch_aba_0001',
  );
  assert.equal(captured, false);
  assert.equal(storage.getItem(LEGACY_MIGRATION_STATE_KEY), null);
});

// 14. Controle parental durante e apos a migracao
test('14. parental control rules remain intact and adult items are never migrated', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  const seeded = seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  // Existing parental control configuration must remain untouched
  const parentalKey = 'xandeflix:parental:config:v1';
  const parentalConfig = JSON.stringify({ locked: true, pinHash: 'sha256:test' });
  storage.setItem(parentalKey, parentalConfig);

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  const epoch = 's_epoch_par_0001';
  migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch);
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'COMPLETED');

  // Parental storage untouched
  assert.equal(storage.getItem(parentalKey), parentalConfig);

  // Adult movie & adult live channel strictly excluded from destination epoch
  const destHistory = JSON.parse(storage.getItem(`${LEGACY_WATCH_HISTORY_KEY}:scope:${epoch}`)).records;
  assert.equal(destHistory.some((r) => r.itemId === 'm-adult'), false);
  const destPersonal = JSON.parse(storage.getItem(`${LEGACY_SERIES_PERSONAL_KEY}:scope:${epoch}`)).entries;
  assert.equal(destPersonal.some(([fp]) => fp === seeded.adultFp), false);
  const destLiveFavs = JSON.parse(storage.getItem(`${LEGACY_LIVE_FAVORITES_KEY}:scope:${epoch}`));
  assert.equal(destLiveFavs.sources[seeded.scope].includes(seeded.chAdultFp), false);
});

// 15. Mesmo sourceId com alteracao de geracao (sourceVersion) e rejeitado fail-closed
test('15. same sourceId with changed sourceVersion or protocol is rejected fail-closed', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const migration = new LegacyPersonalMigrationService({ storage });
  // Generation change: sourceVersion 1 -> 2
  assert.equal(
    migration.captureIfEligibleUpgrade(
      false,
      makePointer('src-alpha', 1, 'snap-1037'),
      makeBinding('src-alpha', 2, 'XTREAM'),
      's_epoch_gen_0001',
    ),
    false,
  );
  // Protocol change when legacy pointer carries protocol
  assert.equal(
    migration.captureIfEligibleUpgrade(
      false,
      { ...makePointer('src-alpha', 1, 'snap-1037'), protocol: 'M3U' },
      makeBinding('src-alpha', 1, 'XTREAM'),
      's_epoch_gen_0002',
    ),
    false,
  );
  assert.equal(storage.getItem(LEGACY_MIGRATION_STATE_KEY), null);
});

// 16. Historico legado potencialmente misturado (escopos de multiplas fontes) falha fechado
test('16. mixed multi-source legacy history aborts fail-closed with zero writes', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-2'));
  const liveCatalog = makeLiveCatalog('alpha');
  const seeded = seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  // Inject a second foreign source scope into legacy live favorites -> proves mixed legacy history
  const foreignScope = liveFavoriteScope('src-foreign-other');
  storage.setItem(
    LEGACY_LIVE_FAVORITES_KEY,
    JSON.stringify({ version: 1, sources: { [seeded.scope]: [seeded.ch1Fp], [foreignScope]: [seeded.ch1Fp] } }),
  );

  const migration = new LegacyPersonalMigrationService({ storage });
  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  const epoch = 's_epoch_mix_0001';
  assert.equal(migration.captureIfEligibleUpgrade(false, makePointer('src-alpha', 1, 'snap-1'), binding, epoch), true);
  const res = migration.executeIfPending({
    binding,
    promotedPointer: makePointer('src-alpha', 1, 'snap-2'),
    activeEpoch: epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'SKIPPED_AMBIGUOUS_OR_MISMATCH');
  assert.equal(res.migratedWatchHistory, 0);
  assert.equal(storage.getItem(`${LEGACY_WATCH_HISTORY_KEY}:scope:${epoch}`), null);
  assert.equal(storage.getItem(`${LEGACY_SERIES_PERSONAL_KEY}:scope:${epoch}`), null);
});

// 17. Singletons ja inicializados antes da mudanca de namespace recarregam usando as novas chaves
test('17. pre-initialized singletons switch to new epoch keys on reload with zero stale RAM', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-1054'));
  const liveCatalog = makeLiveCatalog('alpha');
  const seeded = seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  withWindowStorage(storage, () => {
    // Initialize AND read all singletons BEFORE epoch switch (populates RAM from legacy keys)
    const wh = new WatchHistory(storage);
    const sp = new SeriesPersonalStore(storage);
    const lf = new LiveFavorites(() => storage);
    const ll = new LastLiveChannel(storage);
    assert.equal(wh.list().length, 3); // includes m-adult in legacy
    assert.equal(sp.get(seeded.adultFp).favorite, true);
    assert.equal(lf.keys(seeded.scope).has(seeded.chAdultFp), true);
    assert.equal(ll.read()?.channelId, 'ch-1');

    const lifecycle = new SourceReplacementLifecycle(storage, () => 's_epoch_reload01');
    const migration = new LegacyPersonalMigrationService({
      storage,
      onMigrated: () => {
        wh.reload();
        sp.reload();
        ll.reload();
      },
    });
    const binding = makeBinding('src-alpha', 1, 'XTREAM');
    const legacyPointer = makePointer('src-alpha', 1, 'snap-1037');
    const hadPriorEpoch = migration.hasExistingSourceEpoch();
    const plan = lifecycle.prepare(binding, legacyPointer);
    migration.captureIfEligibleUpgrade(hadPriorEpoch, legacyPointer, binding, plan.epoch);
    const promotedPointer = makePointer('src-alpha', 1, 'snap-1054');
    lifecycle.complete(binding, promotedPointer, plan.epoch);
    const res = migration.executeIfPending({
      binding,
      promotedPointer,
      activeEpoch: plan.epoch,
      readModel,
      liveCatalog,
    });
    assert.equal(res.status, 'COMPLETED');

    // Verify every singleton now reads ONLY the new :scope:s_epoch_reload01 key (adult items gone!)
    assert.equal(wh.list().length, 2);
    assert.equal(wh.list().some((r) => r.itemId === 'm-adult'), false);
    assert.equal(sp.get(seeded.adultFp).favorite, false);
    assert.equal(sp.get(seeded.movieFp).favorite, true);
    assert.equal(lf.keys(seeded.scope).has(seeded.chAdultFp), false);
    assert.equal(lf.keys(seeded.scope).has(seeded.ch1Fp), true);
    assert.equal(ll.read()?.channelId, 'ch-1');
  });
});

// 18. Interrupcao entre sourceReplacement.prepare() e bindPreparedEpoch() recupera na reinicializacao
test('18. crash between sourceReplacement.prepare() and bindPreparedEpoch() recovers cleanly on restart', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-1054'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const binding = makeBinding('src-alpha', 1, 'XTREAM');
  const legacyPointer = makePointer('src-alpha', 1, 'snap-1037');
  const lifecycle1 = new SourceReplacementLifecycle(storage, () => 's_epoch_crash_01');
  const migration1 = new LegacyPersonalMigrationService({ storage });

  // Boot 1: arm BEFORE prepare(), then prepare() persists __xandeflix_source_replacement_v1__, then CRASH before bindPreparedEpoch()!
  const hadPrior1 = migration1.hasExistingSourceEpoch();
  assert.equal(hadPrior1, false);
  assert.equal(migration1.armBeforePrepare(hadPrior1, legacyPointer, binding), true);
  const plan1 = lifecycle1.prepare(binding, legacyPointer);
  assert.match(plan1.epoch, /^s_[A-Za-z0-9_-]{8,80}$/);
  assert.equal(JSON.parse(storage.getItem(LEGACY_MIGRATION_STATE_KEY)).phase, 'ARMED_PRE_PREPARE');
  assert.ok(storage.getItem(SOURCE_REPLACEMENT_KEY)); // epoch persisted before crash!

  // Boot 2 (restart after crash): hadPriorEpoch is now TRUE, but ARMED_PRE_PREPARE claim survived!
  const lifecycle2 = new SourceReplacementLifecycle(storage);
  const migration2 = new LegacyPersonalMigrationService({ storage });
  const hadPrior2 = migration2.hasExistingSourceEpoch();
  assert.equal(hadPrior2, true);
  assert.equal(migration2.armBeforePrepare(hadPrior2, legacyPointer, binding), false); // never re-arms
  const plan2 = lifecycle2.prepare(binding, legacyPointer);
  assert.equal(plan2.epoch, plan1.epoch); // resumed same PREPARED epoch
  assert.equal(migration2.bindPreparedEpoch(plan2.epoch, binding), true);
  assert.equal(JSON.parse(storage.getItem(LEGACY_MIGRATION_STATE_KEY)).phase, 'PREPARED');

  const promotedPointer = makePointer('src-alpha', 1, 'snap-1054');
  lifecycle2.complete(binding, promotedPointer, plan2.epoch);
  const res = migration2.executeIfPending({
    binding,
    promotedPointer,
    activeEpoch: plan2.epoch,
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'COMPLETED');
  assert.equal(res.migratedWatchHistory, 2);
  assert.equal(res.migratedWatchPositions, 3);
  assert.equal(res.migratedFavorites, 2);
});

// 19. Interrupcao entre armBeforePrepare() e bindPreparedEpoch() seguida de troca de fonte aborta fail-closed
test('19. crash after armBeforePrepare() followed by source change aborts fail-closed with zero writes', () => {
  const storage = new MemoryStorage();
  const readModel = new CatalogReadModel(makeCatalog('alpha', 'snap-beta'));
  const liveCatalog = makeLiveCatalog('alpha');
  seedLegacy1037Storage(storage, 'src-alpha', readModel, liveCatalog);

  const migration = new LegacyPersonalMigrationService({ storage });
  assert.equal(
    migration.armBeforePrepare(false, makePointer('src-alpha', 1, 'snap-1037'), makeBinding('src-alpha', 1, 'XTREAM')),
    true,
  );
  // Source changes to src-beta before bindPreparedEpoch()
  assert.equal(migration.bindPreparedEpoch('s_epoch_beta_002', makeBinding('src-beta', 1, 'XTREAM')), false);
  assert.equal(JSON.parse(storage.getItem(LEGACY_MIGRATION_STATE_KEY)).phase, 'ABORTED_SOURCE_MISMATCH');
  const res = migration.executeIfPending({
    binding: makeBinding('src-beta', 1, 'XTREAM'),
    promotedPointer: makePointer('src-beta', 1, 'snap-beta'),
    activeEpoch: 's_epoch_beta_002',
    readModel,
    liveCatalog,
  });
  assert.equal(res.status, 'SKIPPED_AMBIGUOUS_OR_MISMATCH');
  assert.equal(storage.getItem(`${LEGACY_WATCH_HISTORY_KEY}:scope:s_epoch_beta_002`), null);
});

assert.equal(passed, 19);
console.log(`LEGACY_DATA_MIGRATION_01=PASS ${passed}`);
