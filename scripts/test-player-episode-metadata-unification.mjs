import assert from 'node:assert/strict';
import fs from 'node:fs';
import { installUnconfiguredParentalFixture } from './lib/parental-fixture-bindings.mjs';
import { CatalogReadModel } from '../src/catalog/catalog-read-model.ts';
import { PlaybackService } from '../src/playback/playback.service.ts';
import { resumeRecentWatch, watchFingerprint } from '../src/playback/watch-history.ts';
import {
  peekUnifiedEpisodeTitle,
  resolveUnifiedEpisodeTitleAsync,
} from '../src/playback/episode-metadata-resolver.ts';
import { setEnrichedEpisodeTitle } from '../src/ui/episode-display-title.ts';

installUnconfiguredParentalFixture();

function buildFixtureReadModel() {
  const posterUri = 'https://image.tmdb.org/t/p/w500/ranchoPoster12345.jpg';
  const model = new CatalogReadModel({
    metadata: { snapshotId: 'snap-unif-1', catalogVersion: 1, counts: {} },
    categories: [{ id: 'cat-drama', label: 'Drama', kind: 'series' }],
    genres: [{ id: 'gen-drama', label: 'Drama' }],
    artworks: [{ id: 'art-rancho-poster', kind: 'poster', uri: posterUri }],
    movies: [],
    series: [{
      id: 'ser-rancho',
      title: 'Rancho Dutton',
      year: 2026,
      ageRating: 0,
      posterUri,
      categoryIds: ['cat-drama'],
      genreIds: ['gen-drama'],
      artworkIds: ['art-rancho-poster'],
      seasonIds: ['sea-rancho-1', 'sea-rancho-2'],
      episodeIds: ['ep-rancho-s1e4', 'ep-rancho-s1e5', 'ep-rancho-s2e1'],
      externalIds: {},
    }],
    seasons: [
      { id: 'sea-rancho-1', seriesId: 'ser-rancho', seasonNumber: 1, title: 'Temporada 1', episodeIds: ['ep-rancho-s1e4', 'ep-rancho-s1e5'] },
      { id: 'sea-rancho-2', seriesId: 'ser-rancho', seasonNumber: 2, title: 'Temporada 2', episodeIds: ['ep-rancho-s2e1'] },
    ],
    episodes: [
      {
        id: 'ep-rancho-s1e4',
        seriesId: 'ser-rancho',
        seasonId: 'sea-rancho-1',
        episodeNumber: 4,
        title: 'Rancho Dutton S01E04',
        streamIds: ['str-s1e4'],
        artworkIds: [],
        durationSeconds: 2820,
      },
      {
        id: 'ep-rancho-s1e5',
        seriesId: 'ser-rancho',
        seasonId: 'sea-rancho-1',
        episodeNumber: 5,
        title: 'Rancho Dutton S01E05',
        streamIds: ['str-s1e5'],
        artworkIds: [],
        durationSeconds: 3180,
      },
      {
        id: 'ep-rancho-s2e1',
        seriesId: 'ser-rancho',
        seasonId: 'sea-rancho-2',
        episodeNumber: 1,
        title: 'Rancho Dutton S02E01',
        streamIds: ['str-s2e1'],
        artworkIds: [],
        durationSeconds: 3000,
      },
    ],
    streams: [
      { id: 'str-s1e4', sourceItemId: 'ep-rancho-s1e4', contentKind: 'episode', containerExtension: 'mp4', directStreamUrl: 'https://cdn.example.test/s1e4.mp4' },
      { id: 'str-s1e5', sourceItemId: 'ep-rancho-s1e5', contentKind: 'episode', containerExtension: 'mp4', directStreamUrl: 'https://cdn.example.test/s1e5.mp4' },
      { id: 'str-s2e1', sourceItemId: 'ep-rancho-s2e1', contentKind: 'episode', containerExtension: 'mp4', directStreamUrl: 'https://cdn.example.test/s2e1.mp4' },
    ],
  });
  return model;
}

const tmdbSeriesMeta = {
  kind: 'series',
  tmdbId: 99001,
  title: 'Rancho Dutton',
  originalTitle: 'Dutton Ranch',
  year: 2026,
  posterUri: 'https://image.tmdb.org/t/p/w500/ranchoPoster12345.jpg',
  backdropUri: 'https://image.tmdb.org/t/p/w780/ranchoBackdrop.jpg',
  genres: ['Drama'],
};

const tmdbSeason1 = {
  seriesId: 99001,
  id: 5001,
  seasonNumber: 1,
  language: 'pt-BR',
  episodes: [
    { id: 1004, episodeNumber: 4, seasonNumber: 1, name: 'Comece com uma Bala', runtimeMinutes: 47, nameLanguage: 'pt-BR', overviewLanguage: 'pt-BR' },
    { id: 1005, episodeNumber: 5, seasonNumber: 1, name: 'Encontre a Paz em Paz', runtimeMinutes: 53, nameLanguage: 'pt-BR', overviewLanguage: 'pt-BR' },
  ],
};

const tmdbSeason2 = {
  seriesId: 99001,
  id: 5002,
  seasonNumber: 2,
  language: 'pt-BR',
  episodes: [
    { id: 2001, episodeNumber: 1, seasonNumber: 2, name: 'Novo Horizonte', runtimeMinutes: 50, nameLanguage: 'pt-BR', overviewLanguage: 'pt-BR' },
  ],
};

// 1. Cold Continue Watching: non-blocking fallback -> async TMDB enrichment -> in-place updateMetadata (no player restart)
{
  const readModel = buildFixtureReadModel();
  const titleMap = new Map();
  let resolveSeasonDeferred;
  const seasonPromise = new Promise((r) => { resolveSeasonDeferred = r; });
  let remoteSeriesCalls = 0;
  let remoteSeasonCalls = 0;
  const launchedRequests = [];
  const metadataUpdates = [];

  const deps = {
    peekSeriesMetadata: () => null,
    resolveSeriesMetadata: async () => { remoteSeriesCalls++; return tmdbSeriesMeta; },
    peekSeasonEpisodes: () => null,
    resolveSeasonEpisodes: async () => { remoteSeasonCalls++; return seasonPromise; },
    getTitle: (id) => titleMap.get(id),
    setTitle: (id, t) => { titleMap.set(id, t); setEnrichedEpisodeTitle(id, t); },
  };

  const service = new PlaybackService({
    resolver: {
      resolve: async (ref, _ctx, opts) => ({
        uri: ref.directStreamUrl,
        title: opts?.title,
        contentKind: 'episode',
        startPositionMs: opts?.startPositionMs ?? 0,
      }),
    },
    playerAdapter: {
      launch: async (req) => {
        launchedRequests.push(req);
        return { success: true, state: 'NATIVE_PLAYER_OPENED' };
      },
    },
    episodeMetadataDeps: deps,
    metadataUpdater: async (upd) => {
      metadataUpdates.push(upd);
      return true;
    },
  });

  const entry = {
    kind: 'series',
    itemId: 'ser-rancho',
    episodeId: 'ep-rancho-s1e4',
    fingerprint: watchFingerprint('series', readModel.seriesById.get('ser-rancho')),
    positionMs: 120000,
    durationMs: 2820000,
    updatedAt: Date.now(),
    completed: false,
  };

  const launchRes = await resumeRecentWatch(entry, readModel, service);
  assert.equal(launchRes.success, true, `Continue Watching playback must open without waiting for TMDB: ${JSON.stringify(launchRes)}`);
  assert.equal(launchedRequests.length, 1);
  assert.equal(
    launchedRequests[0].title,
    'Rancho Dutton — EP 4: Rancho Dutton S01E04',
    'Initial launch uses immediate fallback without blocking on TMDB',
  );
  assert.equal(metadataUpdates.length, 0, 'No update before TMDB resolves');

  resolveSeasonDeferred(tmdbSeason1);
  await new Promise((r) => setTimeout(r, 20));

  assert.equal(remoteSeriesCalls, 1);
  assert.equal(remoteSeasonCalls, 1);
  assert.equal(metadataUpdates.length, 1, 'Active player header must be updated in-place once TMDB resolves');
  assert.equal(metadataUpdates[0].title, 'Rancho Dutton — EP 4: Comece com uma Bala');
  assert.equal(metadataUpdates[0].kind, 'series');
  assert.equal(
    metadataUpdates[0].episodeContext?.episodes?.find((e) => e.id === 'ep-rancho-s1e4')?.title,
    'Comece com uma Bala',
    'Updated episodeContext must carry enriched episode title',
  );
  assert.equal(
    readModel.episodesById.get('ep-rancho-s1e4').title,
    'Rancho Dutton S01E04',
    'CatalogReadModel must remain strictly immutable',
  );
  console.log('PASS_CONTINUE_WATCHING_NON_BLOCKING_ASYNC_HEADER_UPDATE');
}

// 2. Warm cache: zero redundant remote calls & immediate unified title on open (Search / Detail / Next / Select / Auto-advance)
{
  const readModel = buildFixtureReadModel();
  const titleMap = new Map();
  let remoteCalls = 0;
  const deps = {
    peekSeriesMetadata: () => tmdbSeriesMeta,
    resolveSeriesMetadata: async () => { remoteCalls++; return tmdbSeriesMeta; },
    peekSeasonEpisodes: (_sid, sn) => (sn === 1 ? tmdbSeason1 : sn === 2 ? tmdbSeason2 : null),
    resolveSeasonEpisodes: async () => { remoteCalls++; return null; },
    getTitle: (id) => titleMap.get(id),
    setTitle: (id, t) => { titleMap.set(id, t); setEnrichedEpisodeTitle(id, t); },
  };

  const peeked4 = peekUnifiedEpisodeTitle(readModel, 'ser-rancho', 'ep-rancho-s1e4', deps);
  assert.equal(peeked4, 'Comece com uma Bala');
  assert.equal(remoteCalls, 0, 'Warm cache must perform zero remote requests');

  const resolved4 = await resolveUnifiedEpisodeTitleAsync(readModel, 'ser-rancho', 'ep-rancho-s1e4', deps);
  assert.equal(resolved4, 'Comece com uma Bala');
  assert.equal(remoteCalls, 0, 'Async resolver must short-circuit when already enriched');

  const peekedS2E1 = peekUnifiedEpisodeTitle(readModel, 'ser-rancho', 'ep-rancho-s2e1', deps);
  assert.equal(peekedS2E1, 'Novo Horizonte', 'Cross-season episode must resolve cleanly');
  console.log('PASS_WARM_CACHE_ZERO_REDUNDANT_REQUESTS_AND_CROSS_SEASON');
}

// 3. Stale async response protection: episode 4 resolves AFTER transitioning to episode 5 -> must NOT overwrite episode 5 header
{
  const readModel = buildFixtureReadModel();
  const titleMap = new Map();
  let resolveSlowEp4;
  const slowEp4Promise = new Promise((r) => { resolveSlowEp4 = r; });
  const metadataUpdates = [];
  const launchedRequests = [];

  const deps = {
    peekSeriesMetadata: () => tmdbSeriesMeta,
    resolveSeriesMetadata: async () => tmdbSeriesMeta,
    peekSeasonEpisodes: () => null,
    resolveSeasonEpisodes: async (_sid, sn) => (sn === 1 ? slowEp4Promise : tmdbSeason2),
    getTitle: (id) => titleMap.get(id),
    setTitle: (id, t) => { titleMap.set(id, t); },
  };

  const service = new PlaybackService({
    resolver: {
      resolve: async (ref, _ctx, opts) => ({
        uri: ref.directStreamUrl,
        title: opts?.title,
        contentKind: 'episode',
        startPositionMs: opts?.startPositionMs ?? 0,
      }),
    },
    playerAdapter: {
      launch: async (req) => {
        launchedRequests.push(req);
        return { success: true, state: 'NATIVE_PLAYER_OPENED' };
      },
    },
    episodeMetadataDeps: deps,
    metadataUpdater: async (upd) => {
      metadataUpdates.push(upd);
      return true;
    },
  });

  await service.playEpisode('ser-rancho', 'ep-rancho-s1e4', readModel);
  const ep4PlaybackId = launchedRequests[0].playbackId;
  // User immediately switches to S2E1 before S1E4's async metadata resolves
  await service.playEpisode('ser-rancho', 'ep-rancho-s2e1', readModel);
  await new Promise((r) => setTimeout(r, 20));
  const updatesBeforeStale = metadataUpdates.length;
  assert.equal(updatesBeforeStale, 1, 'S2E1 should update its own header');
  assert.equal(metadataUpdates[0].title, 'Rancho Dutton — EP 1: Novo Horizonte');

  // Now the slow S1E4 response arrives late
  resolveSlowEp4(tmdbSeason1);
  await new Promise((r) => setTimeout(r, 20));

  assert.equal(metadataUpdates.length, updatesBeforeStale, 'Stale S1E4 response must NOT overwrite S2E1 header');
  assert.equal(
    metadataUpdates.some((u) => u.playbackId === ep4PlaybackId),
    false,
    'No metadata update may ever be sent for superseded playbackId',
  );
  console.log('PASS_STALE_ASYNC_METADATA_PROTECTION');
}

// 4. Native Android contracts verification (in-place update without ExoPlayer restart + native stale guards)
{
  const controlsJava = fs.readFileSync('android/app/src/main/java/com/xandeflix/prebuilt/player/PlayerControls.java', 'utf8');
  const activityJava = fs.readFileSync('android/app/src/main/java/com/xandeflix/prebuilt/player/NativePlayerActivity.java', 'utf8');
  const pluginJava = fs.readFileSync('android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java', 'utf8');

  assert.match(controlsJava, /void updateHeader\(String title, String kind, JSONObject context\)/);
  assert.match(controlsJava, /"T"\s*\+\s*seasonNum\s*\+\s*":E"\s*\+\s*epNum\s*\+\s*" · "\s*\+\s*epName/);
  assert.match(activityJava, /public static void updatePlaybackMetadata\(/);
  assert.match(activityJava, /!expectedPlaybackId\.equals\(activity\.watchPlaybackId\)/);
  assert.match(activityJava, /activity\.episodeNavigation\.pending\(\)/);
  assert.match(activityJava, /!activeEpId\.equals\(nextEpId\)/);
  assert.match(activityJava, /activity\.controls\.updateHeader\(/);
  assert.match(pluginJava, /public void updateMetadata\(PluginCall call\)/);
  console.log('PASS_NATIVE_ANDROID_IN_PLACE_HEADER_CONTRACT');
}

console.log('PLAYER_EPISODE_METADATA_UNIFICATION_01=PASS');
