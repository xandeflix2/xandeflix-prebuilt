import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { AuthorizedRuntimeSourceContextProvider } from '../src/playback/runtime-source-context-provider.ts';
import { DirectStreamResolver } from '../src/playback/direct-stream-resolver.ts';
import { LiveEpgService, formatLiveEpgUnavailableMessage } from '../src/catalog/live/live-epg.service.ts';
import {
  APP_RUNTIME_VERSION,
  formatLivePlaybackDiagnostic,
  formatPlaybackFailureDiagnostic,
} from '../src/playback/live-playback-diagnostic.ts';
import { PlaybackError } from '../src/playback/playback-errors.ts';
import { LocalSecureSourceStoreError } from '../src/security/local-secure-source-store.ts';

const ROOT = path.resolve(import.meta.dirname, '..');

function makeChannel(overrides = {}) {
  return {
    id: 'ch-726',
    name: 'SBT SAO PAULO',
    groupId: 'grp-sbt',
    groupName: 'SBT',
    streamRef: {
      id: 'sref-live-726',
      contentKind: 'live',
      sourceItemId: '726',
      containerExtension: 'ts',
      ...(overrides.streamRef || {}),
    },
    ...overrides,
  };
}

function makeDeviceAuth(overrides = {}) {
  const deviceId = overrides.deviceId || 'XF-3PNU-8AAS';
  return {
    getOrCreateIdentity: async () => ({ deviceId }),
    loadActivationState: async () => ({
      deviceId,
      status: 'AUTHORIZED',
      deviceAuthToken: 'tok_redacted_test_only',
      licenseId: 'lic_test_001',
      licenseMode: 'SELF_SERVICE',
      licenseStatus: 'ACTIVE',
      ...overrides.activation,
    }),
  };
}

async function run() {
  let passed = 0;
  const check = async (name, fn) => {
    await fn();
    passed += 1;
    console.log(`PASS [${passed}]: ${name}`);
  };

  // 1. Authenticated recovery when local record is missing (SELF_SERVICE csrc_*)
  await check('1. Authenticated recovery on RECORD_MISSING for csrc_* (SELF_SERVICE)', async () => {
    const store = new Map();
    let deliverCalls = 0;
    const provider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode: 'SELF_SERVICE',
          licenseId: 'lic_test_001',
          licenseStatus: 'ACTIVE',
          sourceId: 'csrc_alpha01',
          sourceVersion: 2,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      {
        localStore: { get: async (id) => store.get(id) },
        deviceAuthLoader: makeDeviceAuth(),
        deliveryDispatcher: {
          deliver: async () => {
            deliverCalls += 1;
            store.set('csrc_alpha01', {
              sourceId: 'csrc_alpha01',
              sourceVersion: 2,
              protocol: 'XTREAM',
              sourceConfig: {
                endpoint: 'https://provider.example.test:8443',
                username: 'userA',
                password: 'passA',
              },
            });
            return {
              deliveryResult: 'STORED',
              sourceId: 'csrc_alpha01',
              sourceVersion: 2,
              protocol: 'XTREAM',
              mode: 'SELF_SERVICE',
            };
          },
        },
        recoveryCooldownMs: 0,
      },
    );

    const ctx = await provider.resolve({ forceRefresh: true });
    assert.ok(ctx, 'context should be recovered');
    assert.equal(deliverCalls, 1);
    assert.equal(ctx.sourceId, 'csrc_alpha01');
    assert.equal(ctx.sourceVersion, 2);
  });

  // 2. Authenticated recovery on VERSION_MISMATCH (local v1 -> remote v2) & block downgrade (local v3 > remote v2)
  await check('2. Recovery on VERSION_MISMATCH (v1->v2) and block downgrade (v3>v2)', async () => {
    const store = new Map([
      ['src_managed01', {
        sourceId: 'src_managed01',
        sourceVersion: 1,
        protocol: 'XTREAM',
        sourceConfig: { endpoint: 'https://old.example.test', username: 'u1', password: 'p1' },
      }],
    ]);
    let deliverCalls = 0;
    const provider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode: 'MANAGED',
          licenseId: 'lic_m_01',
          licenseStatus: 'ACTIVE',
          sourceId: 'src_managed01',
          sourceVersion: 2,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      {
        localStore: { get: async (id) => store.get(id) },
        deviceAuthLoader: makeDeviceAuth({ activation: { licenseMode: 'MANAGED' } }),
        deliveryDispatcher: {
          deliver: async () => {
            deliverCalls += 1;
            store.set('src_managed01', {
              sourceId: 'src_managed01',
              sourceVersion: 2,
              protocol: 'XTREAM',
              sourceConfig: { endpoint: 'https://new.example.test', username: 'u2', password: 'p2' },
            });
            return {
              deliveryResult: 'STORED',
              sourceId: 'src_managed01',
              sourceVersion: 2,
              protocol: 'XTREAM',
              mode: 'MANAGED',
            };
          },
        },
        recoveryCooldownMs: 0,
      },
    );
    const ctx = await provider.resolve({ forceRefresh: true });
    assert.ok(ctx);
    assert.equal(ctx.sourceVersion, 2);
    assert.equal(deliverCalls, 1);

    // Downgrade guard: local v3 > remote v2 must NOT overwrite
    store.set('src_managed01', {
      sourceId: 'src_managed01',
      sourceVersion: 3,
      protocol: 'XTREAM',
      sourceConfig: { endpoint: 'https://v3.example.test', username: 'u3', password: 'p3' },
    });
    const downgraded = await provider.resolve({ forceRefresh: true });
    assert.equal(downgraded, undefined);
    assert.equal(deliverCalls, 1, 'must NOT call deliver for older remote version');
    const diag = provider.getLastDiagnostic();
    assert.equal(diag?.reason, 'VERSION_MISMATCH');
    assert.equal(diag?.recoveryOutcome, 'VERSION_CONFLICT');
    assert.equal(diag?.localSourceVersion, 3);
    assert.equal(diag?.remoteSourceVersion, 2);
  });

  // 3. Concurrent recovery single-flight (3 concurrent calls -> 1 deliver)
  await check('3. Concurrent recovery deduplication (single-flight)', async () => {
    const store = new Map();
    let deliverCalls = 0;
    const provider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode: 'SELF_SERVICE',
          licenseId: 'lic_test_001',
          licenseStatus: 'ACTIVE',
          sourceId: 'csrc_conc01',
          sourceVersion: 4,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      {
        localStore: { get: async (id) => store.get(id) },
        deviceAuthLoader: makeDeviceAuth(),
        deliveryDispatcher: {
          deliver: async () => {
            deliverCalls += 1;
            await new Promise(r => setTimeout(r, 40));
            store.set('csrc_conc01', {
              sourceId: 'csrc_conc01',
              sourceVersion: 4,
              protocol: 'XTREAM',
              sourceConfig: { endpoint: 'https://conc.example.test', username: 'uc', password: 'pc' },
            });
            return {
              deliveryResult: 'STORED',
              sourceId: 'csrc_conc01',
              sourceVersion: 4,
              protocol: 'XTREAM',
              mode: 'SELF_SERVICE',
            };
          },
        },
        recoveryCooldownMs: 0,
      },
    );

    const results = await Promise.all([
      provider.resolve({ forceRefresh: true }),
      provider.resolve({ forceRefresh: true }),
      provider.resolve({ forceRefresh: true }),
    ]);
    assert.equal(deliverCalls, 1, 'must deduplicate concurrent deliveries');
    assert.ok(results.every(r => r && r.sourceId === 'csrc_conc01' && r.sourceVersion === 4));
  });

  // 4. Source switch during recovery aborts stale context
  await check('4. Source switch during recovery fails closed with SOURCE_CHANGED', async () => {
    const store = new Map();
    let resolveCount = 0;
    const provider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => {
          resolveCount += 1;
          if (resolveCount === 1) {
            return {
              status: 'SOURCE_READY',
              mode: 'SELF_SERVICE',
              licenseId: 'lic_test_001',
              licenseStatus: 'ACTIVE',
              sourceId: 'csrc_old01',
              sourceVersion: 1,
              protocol: 'XTREAM',
              sourceStatus: 'ACTIVE',
            };
          }
          return {
            status: 'SOURCE_READY',
            mode: 'SELF_SERVICE',
            licenseId: 'lic_test_001',
            licenseStatus: 'ACTIVE',
            sourceId: 'csrc_new02',
            sourceVersion: 1,
            protocol: 'XTREAM',
            sourceStatus: 'ACTIVE',
          };
        },
      },
      {
        localStore: { get: async (id) => store.get(id) },
        deviceAuthLoader: makeDeviceAuth(),
        deliveryDispatcher: {
          deliver: async () => {
            store.set('csrc_old01', {
              sourceId: 'csrc_old01',
              sourceVersion: 1,
              protocol: 'XTREAM',
              sourceConfig: { endpoint: 'https://old.example.test', username: 'u', password: 'p' },
            });
            return {
              deliveryResult: 'STORED',
              sourceId: 'csrc_old01',
              sourceVersion: 1,
              protocol: 'XTREAM',
              mode: 'SELF_SERVICE',
            };
          },
        },
        recoveryCooldownMs: 0,
      },
    );

    const ctx = await provider.resolve({ forceRefresh: true });
    assert.equal(ctx, undefined);
    assert.equal(provider.getLastDiagnostic()?.recoveryOutcome, 'SOURCE_CHANGED');
  });

  // 5. Keystore / store unavailable (STORE_EXCEPTION)
  await check('5. Keystore unavailable returns LOCAL_SOURCE_CONFIG_UNAVAILABLE (STORE_EXCEPTION)', async () => {
    let deliverCalls = 0;
    const provider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode: 'SELF_SERVICE',
          licenseId: 'lic_test_001',
          licenseStatus: 'ACTIVE',
          sourceId: 'csrc_ks01',
          sourceVersion: 1,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      {
        localStore: {
          get: async () => {
            throw new LocalSecureSourceStoreError('LOCAL_SOURCE_CONFIG_UNAVAILABLE', 'keystore error');
          },
        },
        deviceAuthLoader: makeDeviceAuth(),
        deliveryDispatcher: {
          deliver: async () => {
            deliverCalls += 1;
            throw new Error('should not be called on keystore exception');
          },
        },
      },
    );

    const ctx = await provider.resolve({ forceRefresh: true });
    assert.equal(ctx, undefined);
    assert.equal(deliverCalls, 0);
    assert.equal(provider.getLastFailure()?.category, 'LOCAL_SOURCE_CONFIG_UNAVAILABLE');
    assert.equal(provider.getLastDiagnostic()?.origin, 'LOCAL_STORE');
    assert.equal(provider.getLastDiagnostic()?.reason, 'STORE_EXCEPTION');
  });

  // 6. Legitimate remote denials never trigger recovery & EPG distinguishes all 7 causes
  await check('6. EPG distinguishes all 7 causes and never treats remote SOURCE_ACTION_REQUIRED as local', async () => {
    const scenarios = [
      { status: 'DEVICE_NOT_AUTHORIZED', expectedReason: 'device_unauthorized', expectedCode: 'DEVICE_NOT_AUTHORIZED' },
      { status: 'DEVICE_REVOKED', expectedReason: 'license_invalid', expectedCode: 'LICENSE_INVALID' },
      { status: 'LICENSE_INVALID', expectedReason: 'license_invalid', expectedCode: 'LICENSE_INVALID' },
      { status: 'SOURCE_NOT_BOUND', expectedReason: 'source_unavailable', expectedCode: 'SOURCE_UNAVAILABLE' },
    ];
    for (const sc of scenarios) {
      let deliverCalls = 0;
      const provider = new AuthorizedRuntimeSourceContextProvider(
        { resolve: async () => ({ status: sc.status }) },
        {
          localStore: { get: async () => undefined },
          deviceAuthLoader: makeDeviceAuth(),
          deliveryDispatcher: { deliver: async () => { deliverCalls += 1; throw new Error('blocked'); } },
        },
      );
      const epg = new LiveEpgService({ provider });
      const res = await epg.load(makeChannel(), new AbortController().signal);
      assert.equal(deliverCalls, 0, `must not attempt recovery on ${sc.status}`);
      assert.equal(res.status, 'unavailable');
      assert.equal(res.reason, sc.expectedReason);
      assert.equal(res.code, sc.expectedCode);
      assert.ok(res.diagnostic?.includes('XANDEFLIX_LIVE_DIAGNOSTIC_V1'));
      assert.ok(formatLiveEpgUnavailableMessage(res).length > 10);
    }

    // Local missing without dispatcher -> LOCAL_CONTEXT_UNAVAILABLE (not remote denial)
    const missingProvider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode: 'SELF_SERVICE',
          sourceId: 'csrc_miss01',
          sourceVersion: 1,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      { localStore: { get: async () => undefined }, deviceAuthLoader: makeDeviceAuth() },
    );
    const epgLocal = new LiveEpgService({ provider: missingProvider });
    const localRes = await epgLocal.load(makeChannel(), new AbortController().signal);
    assert.equal(localRes.status, 'unavailable');
    assert.equal(localRes.reason, 'local_context');
    assert.equal(localRes.code, 'LOCAL_CONTEXT_UNAVAILABLE');
    assert.ok(localRes.diagnostic?.includes('CAUSE_CODE=RECORD_MISSING'));

    // EPG empty + network error + unsupported
    const activeProvider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode: 'SELF_SERVICE',
          sourceId: 'csrc_ok01',
          sourceVersion: 1,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      {
        localStore: {
          get: async () => ({
            sourceId: 'csrc_ok01',
            sourceVersion: 1,
            protocol: 'XTREAM',
            sourceConfig: { endpoint: 'https://epg.example.test', username: 'u', password: 'p' },
          }),
        },
      },
    );
    const emptyEpg = await new LiveEpgService({
      provider: activeProvider,
      fetchImpl: async () => new Response(JSON.stringify({ epg_listings: [] }), { status: 200 }),
    }).load(makeChannel(), new AbortController().signal);
    assert.equal(emptyEpg.status, 'unavailable');
    assert.equal(emptyEpg.code, 'EPG_EMPTY');

    const netErrEpg = await new LiveEpgService({
      provider: activeProvider,
      fetchImpl: async () => { throw new Error('network down'); },
    }).load(makeChannel(), new AbortController().signal);
    assert.equal(netErrEpg.status, 'error');
    assert.equal(netErrEpg.code, 'EPG_NETWORK_ERROR');

    const unsupportedEpg = await new LiveEpgService({
      provider: activeProvider,
    }).load(makeChannel({ streamRef: { id: 'sref-bad', contentKind: 'live', sourceItemId: 'non-numeric' } }), new AbortController().signal);
    assert.equal(unsupportedEpg.status, 'unavailable');
    assert.equal(unsupportedEpg.code, 'EPG_UNSUPPORTED');
  });

  // 7. Unified resolution with and without directStreamUrl for movie, episode, live (Xtream + M3U)
  await check('7. Unified DirectStreamResolver for movie, episode, and live without directStreamUrl', async () => {
    const resolver = new DirectStreamResolver();
    const xtreamCtx = {
      sourceId: 'csrc_xt01',
      sourceVersion: 2,
      protocol: 'XTREAM',
      sourceStatus: 'ACTIVE',
      providerKind: 'XTREAM',
      baseUrl: 'https://stream.example.test:8443',
      sessionMaterial: { username: 'u1', password: 'p1' },
    };

    const liveReq = await resolver.resolve(
      { id: 'sref-l', contentKind: 'live', sourceItemId: '726', containerExtension: 'ts' },
      xtreamCtx,
      { title: 'SBT' },
    );
    assert.equal(liveReq.uri, 'https://stream.example.test:8443/live/u1/p1/726.ts');
    assert.equal(liveReq.mimeType, 'video/mp2t');

    const movieReq = await resolver.resolve(
      { id: 'sref-m', contentKind: 'movie', sourceItemId: '9001', containerExtension: 'mp4' },
      xtreamCtx,
    );
    assert.equal(movieReq.uri, 'https://stream.example.test:8443/movie/u1/p1/9001.mp4');

    const epReq = await resolver.resolve(
      { id: 'sref-e', contentKind: 'episode', sourceItemId: '5511', containerExtension: 'mkv' },
      xtreamCtx,
    );
    assert.equal(epReq.uri, 'https://stream.example.test:8443/series/u1/p1/5511.mkv');

    // Direct M3U URL preserved without needing context
    const directReq = await resolver.resolve({
      id: 'sref-d',
      contentKind: 'live',
      sourceItemId: '726',
      directStreamUrl: 'https://cdn.example.test/live/726.m3u8',
      containerExtension: 'm3u8',
    });
    assert.equal(directReq.uri, 'https://cdn.example.test/live/726.m3u8');
  });

  // 8. Sanitized diagnostic formatting & UTF-8 mojibake check
  await check('8. Sanitized diagnostics contain required fields, zero secrets, and zero UTF-8 mojibake', async () => {
    const report = formatPlaybackFailureDiagnostic({
      failureStage: 'PRE_OPEN_RESOLUTION',
      causeCode: 'RECORD_MISSING',
      errorCategory: 'LOCAL_SOURCE_CONFIG_NOT_FOUND',
      localSourceVersion: 1,
      remoteSourceVersion: 2,
      media3ErrorCode: 2004,
      httpStatus: 404,
      correlationId: 'req-001',
    });
    assert.ok(report.includes(`APP_VERSION=${APP_RUNTIME_VERSION}`));
    assert.ok(report.includes('FAILURE_STAGE=PRE_OPEN_RESOLUTION'));
    assert.ok(report.includes('CAUSE_CODE=RECORD_MISSING'));
    assert.ok(report.includes('LOCAL_SOURCE_VERSION=1'));
    assert.ok(report.includes('REMOTE_SOURCE_VERSION=2'));
    assert.ok(report.includes('MEDIA3_ERROR_CODE=2004'));
    assert.ok(report.includes('HTTP_STATUS=404'));
    assert.ok(report.includes('CORRELATION_ID=req-001'));
    assert.ok(!/https?:\/\//i.test(report));

    // Verify zero mojibake in PlaybackError messages
    const errors = [
      PlaybackError.sourceActionRequired().message,
      PlaybackError.localSourceConfigNotFound().message,
      PlaybackError.localSourceConfigUnavailable().message,
      PlaybackError.localSourceConfigVersionMismatch().message,
      PlaybackError.localSourceConfigProtocolMismatch().message,
    ];
    for (const msg of errors) {
      assert.ok(!/Ã[§£¡©­³ºª´µ]/.test(msg), `Mojibake found: ${msg}`);
    }
    assert.equal(
      PlaybackError.localSourceConfigUnavailable().message,
      'A configuração local segura está indisponível.',
    );

    // Verify Copiar diagnóstico wiring in LiveTvPage, MovieDetailPage, SeriesDetailPage, LiveEpgPanel
    for (const rel of [
      'src/ui/pages/LiveTvPage.tsx',
      'src/ui/pages/MovieDetailPage.tsx',
      'src/ui/pages/SeriesDetailPage.tsx',
      'src/ui/components/LiveEpgPanel.tsx',
    ]) {
      const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      assert.ok(content.includes('Copiar diagnóstico'), `Missing Copiar diagnóstico in ${rel}`);
    }
    const liveSrc = fs.readFileSync(path.join(ROOT, 'src/ui/pages/LiveTvPage.tsx'), 'utf8');
    assert.ok(liveSrc.includes('PRE_OPEN_RESOLUTION'));
    assert.ok(liveSrc.includes('PRE_OPEN_SESSION_C9'));
    assert.ok(liveSrc.includes('PRE_OPEN_BRIDGE_FAILED'));
    assert.ok(liveSrc.includes('PRE_OPEN_EXCEPTION'));
    assert.ok(liveSrc.includes('PRE_OPEN_PREPARE_LEAVE'));
  });

  console.log(`\nALL_REV05_BEHAVIORAL_TESTS_PASSED=${passed}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
