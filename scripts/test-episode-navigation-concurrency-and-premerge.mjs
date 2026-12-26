import assert from 'node:assert/strict';
import fs from 'node:fs';
import { installUnconfiguredParentalFixture } from './lib/parental-fixture-bindings.mjs';
import { CatalogReadModel } from '../src/catalog/catalog-read-model.ts';
import { PlaybackService } from '../src/playback/playback.service.ts';

installUnconfiguredParentalFixture();

function createSeriesFixture() {
  const ep1 = {
    id: 'ep-conc-s1e1', seriesId: 'ser-conc', seasonId: 'sea-conc-1', episodeNumber: 1,
    title: 'Episodio 1', streamIds: ['str-s1e1'], artworkIds: [], durationSeconds: 2400,
  };
  const ep2 = {
    id: 'ep-conc-s1e2', seriesId: 'ser-conc', seasonId: 'sea-conc-1', episodeNumber: 2,
    title: 'Episodio 2', streamIds: ['str-s1e2'], artworkIds: [], durationSeconds: 2400,
  };
  const epS2E1 = {
    id: 'ep-conc-s2e1', seriesId: 'ser-conc', seasonId: 'sea-conc-2', episodeNumber: 1,
    title: 'Episodio S2E1', streamIds: ['str-s2e1'], artworkIds: [], durationSeconds: 2400,
  };
  const allEpisodes = [ep1, ep2, epS2E1];
  const model = new CatalogReadModel({
    metadata: { snapshotId: 'snap-conc-1', catalogVersion: 1, counts: {} },
    categories: [{ id: 'cat-1', label: 'Drama', kind: 'series' }],
    genres: [{ id: 'gen-1', label: 'Drama' }],
    artworks: [],
    movies: [],
    series: [{
      id: 'ser-conc', title: 'Serie Teste Concorrencia', year: 2026, ageRating: 0,
      categoryIds: ['cat-1'], genreIds: ['gen-1'], artworkIds: [],
      seasonIds: ['sea-conc-1', 'sea-conc-2'],
      episodeIds: ['ep-conc-s1e1', 'ep-conc-s1e2', 'ep-conc-s2e1'],
      externalIds: {},
    }],
    seasons: [
      { id: 'sea-conc-1', seriesId: 'ser-conc', seasonNumber: 1, title: 'Temporada 1', episodeIds: ['ep-conc-s1e1', 'ep-conc-s1e2'] },
      { id: 'sea-conc-2', seriesId: 'ser-conc', seasonNumber: 2, title: 'Temporada 2', episodeIds: ['ep-conc-s2e1'] },
    ],
    episodes: allEpisodes,
    streams: [
      { id: 'str-s1e1', sourceItemId: 'ep-conc-s1e1', contentKind: 'episode', containerExtension: 'mp4', directStreamUrl: 'https://cdn.example.test/s1e1.mp4' },
      { id: 'str-s1e2', sourceItemId: 'ep-conc-s1e2', contentKind: 'episode', containerExtension: 'mp4', directStreamUrl: 'https://cdn.example.test/s1e2.mp4' },
      { id: 'str-s2e1', sourceItemId: 'ep-conc-s2e1', contentKind: 'episode', containerExtension: 'mp4', directStreamUrl: 'https://cdn.example.test/s2e1.mp4' },
    ],
  });

  const evictLru = () => {
    model.episodesBySeasonId.set('sea-conc-1', []);
    model.episodesBySeasonId.set('sea-conc-2', []);
  };
  const restoreLru = () => {
    model.episodesBySeasonId.set('sea-conc-1', [ep1, ep2]);
    model.episodesBySeasonId.set('sea-conc-2', [epS2E1]);
  };
  return { model, evictLru, restoreLru, allEpisodes };
}

// 1 & 2 & 5: LRU eviction + Two concurrent navigateEpisode calls during async reload + Strict C9 release->acquire order
{
  const { model, evictLru, restoreLru, allEpisodes } = createSeriesFixture();
  let resolveReload;
  let reloadCalls = 0;
  model.loadEpisodesForSeries = async () => {
    reloadCalls++;
    if (reloadCalls !== 2) return allEpisodes;
    return new Promise((r) => {
      resolveReload = () => { restoreLru(); r(allEpisodes); };
    });
  };

  const c9Events = [];
  const launches = [];
  const service = new PlaybackService({
    sessionGuard: {
      acquireSession: async (meta) => {
        c9Events.push(`ACQUIRE:${meta?.playbackSessionId?.includes('s1e2') ? 'E2' : 'E1'}`);
        return { allowed: true };
      },
      releaseSession: async (reason) => {
        c9Events.push(`RELEASE:${reason}`);
      },
    },
    resolver: {
      resolve: async (ref, _ctx, opts) => ({
        uri: ref.directStreamUrl, title: opts?.title, contentKind: 'episode', startPositionMs: opts?.startPositionMs ?? 0,
      }),
    },
    playerAdapter: {
      launch: async (req) => { launches.push(req); return { success: true, state: 'NATIVE_PLAYER_OPENED' }; },
    },
    episodeMetadataDeps: {
      peekSeriesMetadata: () => null, resolveSeriesMetadata: async () => null,
      peekSeasonEpisodes: () => null, resolveSeasonEpisodes: async () => null,
      getTitle: () => undefined, setTitle: () => {},
    },
  });

  const startRes = await service.playEpisode('ser-conc', 'ep-conc-s1e1', model);
  assert.equal(startRes.success, true);
  const pb1 = launches[0].playbackId;

  // Simulate background LRU eviction of active series episodes
  evictLru();

  // Fire TWO concurrent navigateEpisode requests while loadEpisodesForSeries is pending
  const nav1Promise = service.navigateEpisode({ playbackId: pb1, requestId: 'req-1', reason: 'next' });
  const nav2Result = await service.navigateEpisode({ playbackId: pb1, requestId: 'req-2', reason: 'next' });

  assert.equal(nav2Result, false, 'Second concurrent navigateEpisode during async LRU reload MUST be rejected immediately');
  assert.equal(reloadCalls, 2, 'loadEpisodesForSeries must be invoked only once for the first navigation');

  resolveReload();
  const nav1Result = await nav1Promise;
  assert.equal(nav1Result, true, 'First navigateEpisode must succeed after LRU reload');
  assert.equal(launches.length, 2, 'Exactly one transition launch must occur');
  assert.equal(launches[1].episodeContext?.currentEpisodeId, 'ep-conc-s1e2');

  // Verify strict C9 ordering: ACQUIRE:E1 -> RELEASE:EPISODE_TRANSITION -> ACQUIRE:E2
  assert.deepEqual(c9Events, ['ACQUIRE:E1', 'RELEASE:EPISODE_TRANSITION', 'ACQUIRE:E2']);
  console.log('PASS_LRU_EVICTION_CONCURRENT_LOCK_AND_C9_ORDER');
}

// 3: Cancellation (stopPlayback) during async loadEpisodesForSeries reload aborts cleanly
{
  const { model, evictLru, restoreLru, allEpisodes } = createSeriesFixture();
  let resolveReload;
  let reloadCalls = 0;
  model.loadEpisodesForSeries = async () => {
    reloadCalls++;
    if (reloadCalls === 1) return allEpisodes;
    return new Promise((r) => {
      resolveReload = () => { restoreLru(); r(allEpisodes); };
    });
  };

  const c9Events = [];
  const launches = [];
  const service = new PlaybackService({
    sessionGuard: {
      acquireSession: async () => { c9Events.push('ACQUIRE'); return { allowed: true }; },
      releaseSession: async (reason) => { c9Events.push(`RELEASE:${reason}`); },
    },
    resolver: {
      resolve: async (ref, _ctx, opts) => ({
        uri: ref.directStreamUrl, title: opts?.title, contentKind: 'episode', startPositionMs: 0,
      }),
    },
    playerAdapter: {
      launch: async (req) => { launches.push(req); return { success: true, state: 'NATIVE_PLAYER_OPENED' }; },
    },
    episodeMetadataDeps: {
      peekSeriesMetadata: () => null, resolveSeriesMetadata: async () => null,
      peekSeasonEpisodes: () => null, resolveSeasonEpisodes: async () => null,
      getTitle: () => undefined, setTitle: () => {},
    },
  });

  await service.playEpisode('ser-conc', 'ep-conc-s1e1', model);
  const pb1 = launches[0].playbackId;
  evictLru();

  const navPromise = service.navigateEpisode({ playbackId: pb1, requestId: 'req-cancel', reason: 'next' });
  await service.stopPlayback('USER_EXIT');
  resolveReload();
  const navResult = await navPromise;

  assert.equal(navResult, false, 'Cancelled navigation during LRU reload must return false');
  assert.equal(launches.length, 1, 'Cancelled navigation must never launch next episode');
  assert.deepEqual(c9Events, ['ACQUIRE', 'RELEASE:USER_EXIT'], 'No duplicate acquire or transition release after cancel');
  console.log('PASS_CANCEL_DURING_LRU_RELOAD_ABORTS_CLEANLY');
}

// 4: Navigation attempted after C9 session termination/invalidation returns false
{
  const { model } = createSeriesFixture();
  let terminateCb;
  const launches = [];
  const service = new PlaybackService({
    sessionGuard: {
      acquireSession: async () => ({ allowed: true }),
      releaseSession: async () => {},
      onTermination: (cb) => { terminateCb = cb; return () => {}; },
    },
    resolver: {
      resolve: async (ref, _ctx, opts) => ({
        uri: ref.directStreamUrl, title: opts?.title, contentKind: 'episode', startPositionMs: 0,
      }),
    },
    playerAdapter: {
      launch: async (req) => { launches.push(req); return { success: true, state: 'NATIVE_PLAYER_OPENED' }; },
    },
    episodeMetadataDeps: {
      peekSeriesMetadata: () => null, resolveSeriesMetadata: async () => null,
      peekSeasonEpisodes: () => null, resolveSeasonEpisodes: async () => null,
      getTitle: () => undefined, setTitle: () => {},
    },
  });

  await service.playEpisode('ser-conc', 'ep-conc-s1e1', model);
  const pb1 = launches[0].playbackId;
  terminateCb('SESSION_REVOKED', 'LICENSE_ACCESS_DENIED');

  const afterTerm = await service.navigateEpisode({ playbackId: pb1, requestId: 'req-after-term', reason: 'next' });
  assert.equal(afterTerm, false, 'Navigation after session invalidation must be rejected');
  assert.equal(launches.length, 1);
  console.log('PASS_NAVIGATION_AFTER_SESSION_INVALIDATION_REJECTED');
}

// 5: Resume threshold boundary (<90%, =90%, >90%) contract on SeriesDetailPage.tsx
{
  const detailSrc = fs.readFileSync('src/ui/pages/SeriesDetailPage.tsx', 'utf8');
  assert.match(detailSrc, /showContinueWatching\s*=\s*resumePosition\s*>\s*0\s*&&\s*\(progressPercent\s*===\s*null\s*\|\|\s*progressPercent\s*<=\s*90\)/);
  const evalBoundary = (resumePosition, progressPercent) =>
    resumePosition > 0 && (progressPercent === null || progressPercent <= 90);
  assert.equal(evalBoundary(1000, 89.9), true, '<90% must show Continue Watching');
  assert.equal(evalBoundary(1000, 90), true, '=90% must show Continue Watching');
  assert.equal(evalBoundary(1000, 90.1), false, '>90% must hide Continue Watching');
  assert.equal(evalBoundary(0, 50), false, 'resumePosition=0 must hide Continue Watching');
  console.log('PASS_RESUME_THRESHOLD_BOUNDARY_90');
}

console.log('EPISODE_NAVIGATION_CONCURRENCY_PREMERGE_01=PASS');
