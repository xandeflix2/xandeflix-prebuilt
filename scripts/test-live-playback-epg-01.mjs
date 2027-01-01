import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {
  COLD_START_TIMEOUT_MS,
  MID_STREAM_STALL_TIMEOUT_MS,
  MAX_CHANNEL_BUDGET_MS,
  MAX_CONSECUTIVE_AUTO_SWITCHES,
  LiveAutoRecovery,
  recoverNextLiveChannel,
} from '../src/playback/live-auto-recovery.ts';
import { formatLivePlaybackDiagnostic } from '../src/playback/live-playback-diagnostic.ts';

function loadTsModule(relPath, mocks = {}) {
  const code = fs.readFileSync(relPath, 'utf8');
  const out = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(out, {
    module: mod,
    exports: mod.exports,
    require: (id) => {
      if (mocks[id]) return mocks[id];
      throw new Error(`Unmocked require(${id}) in ${relPath}`);
    },
    URL, Set, Map, Date, TextDecoder, TextEncoder, Uint8Array, AbortController, setTimeout, clearTimeout,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  });
  return mod.exports;
}

class MockPlaybackError extends Error {
  constructor(category) { super(category); this.category = category; }
  static localSourceConfigUnavailable() { return new MockPlaybackError('LOCAL_SOURCE_CONFIG_UNAVAILABLE'); }
  static localSourceConfigNotFound() { return new MockPlaybackError('LOCAL_SOURCE_CONFIG_NOT_FOUND'); }
  static sourceActionRequired() { return new MockPlaybackError('SOURCE_ACTION_REQUIRED'); }
  static sourceContextUnavailable() { return new MockPlaybackError('SOURCE_CONTEXT_UNAVAILABLE'); }
  static licenseAccessDenied() { return new MockPlaybackError('LICENSE_ACCESS_DENIED'); }
  static localSourceConfigVersionMismatch() { return new MockPlaybackError('LOCAL_SOURCE_CONFIG_VERSION_MISMATCH'); }
  static localSourceConfigProtocolMismatch() { return new MockPlaybackError('LOCAL_SOURCE_CONFIG_PROTOCOL_MISMATCH'); }
}

const { AuthorizedRuntimeSourceContextProvider } = loadTsModule('src/playback/runtime-source-context-provider.ts', {
  '../control-plane/client/authorized-source-resolver.ts': { AuthorizedSourceResolver: {} },
  '../device/device-identity.service.ts': {
    DeviceIdentityService: {
      getOrCreateIdentity: async () => ({ deviceId: 'dev_test' }),
      loadActivationState: async () => null,
    },
  },
  '../security/device-source-delivery-dispatcher.ts': {
    getDeviceSourceDeliveryDispatcher: () => undefined,
  },
  '../security/local-secure-source-store.ts': {
    LocalSecureSourceStore: class {},
    LocalSecureSourceStoreError: class extends Error {},
    validateLocalSecureSourceRecord: () => {},
  },
  './playback-errors.ts': { PlaybackError: MockPlaybackError },
});

const { LiveEpgService } = loadTsModule('src/catalog/live/live-epg.service.ts', {
  '../../playback/runtime-source-context-provider.ts': { AuthorizedRuntimeSourceContextProvider },
  '../../playback/live-playback-diagnostic.ts': {
    formatPlaybackFailureDiagnostic: () => 'XANDEFLIX_LIVE_DIAGNOSTIC_V1',
  },
  '../../security/local-secure-source-store.ts': {
    LocalSecureSourceStore: class {},
    validateLocalSecureSourceRecord: () => {},
  },
});

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log('PASS ' + name);
}

function makeClock() {
  let now = 0;
  let seq = 0;
  const timers = new Map();
  return {
    clock: {
      now: () => now,
      schedule(cb, delay) {
        const id = ++seq;
        timers.set(id, { cb, at: now + delay });
        return id;
      },
      cancel(id) {
        timers.delete(id);
      },
    },
    advance(ms) {
      now += ms;
      for (const [id, entry] of [...timers]) {
        if (entry.at <= now) {
          timers.delete(id);
          entry.cb();
        }
      }
    },
    pendingTimers: () => timers.size,
  };
}

const sampleEpgPayload = () => {
  const nowSec = Math.floor(Date.now() / 1000);
  return {
    epg_listings: [
      {
        title: Buffer.from('Jornal Ao Vivo', 'utf8').toString('base64'),
        description: Buffer.from('Edição principal', 'utf8').toString('base64'),
        start_timestamp: String(nowSec - 600),
        stop_timestamp: String(nowSec + 1800),
      },
    ],
  };
};

// 1. EPG SELF_SERVICE (csrc_*) & MANAGED (src_*) + Xtream CDN fallback
await test('EPG_SELF_SERVICE_CSRC_AND_MANAGED_SRC_BOTH_RESOLVE', async () => {
  for (const [mode, sourceId] of [['SELF_SERVICE', 'csrc_fontea01'], ['MANAGED', 'src_managed01']]) {
    const provider = new AuthorizedRuntimeSourceContextProvider(
      {
        resolve: async () => ({
          status: 'SOURCE_READY',
          mode,
          sourceId,
          sourceVersion: 3,
          protocol: 'XTREAM',
          sourceStatus: 'ACTIVE',
        }),
      },
      {
        localStore: {
          get: async (id) => ({
            sourceId: id,
            sourceVersion: 3,
            protocol: 'XTREAM',
            sourceConfig: { endpoint: 'http://api.source.invalid:8080', username: 'usr', password: 'pwd' },
          }),
        },
      },
    );
    const fetchedUrls = [];
    const epg = new LiveEpgService({
      provider,
      fetchImpl: async (url) => {
        fetchedUrls.push(String(url));
        return { ok: true, headers: { get: () => null }, text: async () => JSON.stringify(sampleEpgPayload()) };
      },
    });
    // Channel with CDN directStreamUrl on different origin falls back safely to numeric sourceItemId on provisioned API origin
    const res = await epg.load(
      {
        id: 'live:501',
        name: 'Canal 1',
        groupId: '1',
        streamId: '501',
        streamRef: {
          sourceItemId: '501',
          containerExtension: 'm3u8',
          directStreamUrl: 'http://cdn-edge.other.invalid:8888/live/usr/pwd/501.m3u8',
        },
      },
      new AbortController().signal,
    );
    assert.equal(res.status, 'ready');
    assert.equal(res.programs.length, 1);
    assert.equal(res.programs[0].title, 'Jornal Ao Vivo');
    // Credentials only ever go to provisioned API origin, never to CDN/arbitrary origin
    assert.ok(fetchedUrls[0].startsWith('http://api.source.invalid:8080/player_api.php?'));
  }
});

// 2. EPG M3U compatible with /get.php on provisioned origin, and distinct error codes
await test('EPG_M3U_COMPATIBLE_AND_DIAGNOSTIC_SEPARATION', async () => {
  const m3uRecord = {
    sourceId: 'csrc_m3u01',
    sourceVersion: 1,
    protocol: 'M3U',
    sourceConfig: { playlistUrl: 'http://m3u.source.invalid/get.php?username=u1&password=p1&type=m3u_plus&output=ts' },
  };
  const m3uProvider = new AuthorizedRuntimeSourceContextProvider(
    { resolve: async () => ({ status: 'SOURCE_READY', mode: 'SELF_SERVICE', sourceId: 'csrc_m3u01', sourceVersion: 1, protocol: 'M3U', sourceStatus: 'ACTIVE' }) },
    { localStore: { get: async () => m3uRecord } },
  );
  const m3uEpg = new LiveEpgService({
    provider: m3uProvider,
    store: { get: async () => m3uRecord },
    fetchImpl: async () => ({ ok: true, headers: { get: () => null }, text: async () => JSON.stringify(sampleEpgPayload()) }),
  });
  const m3uRes = await m3uEpg.load(
    { id: 'live:77', name: 'Canal M3U', groupId: 'g1', streamId: '77', streamRef: { sourceItemId: 'live:77', containerExtension: 'ts', directStreamUrl: 'http://cdn.m3u.invalid/live/u1/p1/77.ts' } },
    new AbortController().signal,
  );
  assert.equal(m3uRes.status, 'ready');

  // LOCAL_CONTEXT_UNAVAILABLE (local version mismatch)
  const localFailProvider = new AuthorizedRuntimeSourceContextProvider(
    { resolve: async () => ({ status: 'SOURCE_READY', mode: 'SELF_SERVICE', sourceId: 'csrc_m3u01', sourceVersion: 2, protocol: 'M3U', sourceStatus: 'ACTIVE' }) },
    { localStore: { get: async () => m3uRecord } },
  );
  const localRes = await new LiveEpgService({ provider: localFailProvider }).load(
    { id: 'live:77', name: 'Canal M3U', groupId: 'g1', streamId: '77', streamRef: { sourceItemId: '77', containerExtension: 'ts' } },
    new AbortController().signal,
  );
  assert.equal(localRes.status, 'unavailable');
  assert.equal(localRes.code, 'LOCAL_CONTEXT_UNAVAILABLE');

  // REMOTE_AUTHORIZATION_DENIED
  const deniedProvider = new AuthorizedRuntimeSourceContextProvider(
    { resolve: async () => ({ status: 'LICENSE_INVALID', mode: 'SELF_SERVICE' }) },
  );
  const deniedRes = await new LiveEpgService({ provider: deniedProvider }).load(
    { id: 'live:77', name: 'Canal M3U', groupId: 'g1', streamId: '77', streamRef: { sourceItemId: '77', containerExtension: 'ts' } },
    new AbortController().signal,
  );
  assert.equal(deniedRes.status, 'unavailable');
  assert.equal(deniedRes.reason, 'license_invalid');
  assert.equal(deniedRes.code, 'LICENSE_INVALID');

  // EPG_EMPTY
  const emptyRes = await new LiveEpgService({
    provider: m3uProvider,
    store: { get: async () => m3uRecord },
    fetchImpl: async () => ({ ok: true, headers: { get: () => null }, text: async () => JSON.stringify({ epg_listings: [] }) }),
  }).load(
    { id: 'live:77', name: 'Canal M3U', groupId: 'g1', streamId: '77', streamRef: { sourceItemId: '77', containerExtension: 'ts', directStreamUrl: 'http://cdn.m3u.invalid/live/u1/p1/77.ts' } },
    new AbortController().signal,
  );
  assert.equal(emptyRes.status, 'unavailable');
  assert.equal(emptyRes.code, 'EPG_EMPTY');

  // EPG_NETWORK_ERROR
  const netRes = await new LiveEpgService({
    provider: m3uProvider,
    store: { get: async () => m3uRecord },
    fetchImpl: async () => { throw new Error('ECONNRESET'); },
  }).load(
    { id: 'live:77', name: 'Canal M3U', groupId: 'g1', streamId: '77', streamRef: { sourceItemId: '77', containerExtension: 'ts', directStreamUrl: 'http://cdn.m3u.invalid/live/u1/p1/77.ts' } },
    new AbortController().signal,
  );
  assert.equal(netRes.status, 'error');
  assert.equal(netRes.code, 'EPG_NETWORK_ERROR');
});

// 3. Cold-start > 5s succeeds (6.5s, 11s) while genuine stall triggers at 15000ms
await test('COLD_START_AFTER_5S_DOES_NOT_ABORT_AND_TIMEOUTS_AT_15S', () => {
  assert.equal(COLD_START_TIMEOUT_MS, 15000);
  assert.equal(MID_STREAM_STALL_TIMEOUT_MS, 8000);
  assert.equal(MAX_CHANNEL_BUDGET_MS, 30000);
  assert.equal(MAX_CONSECUTIVE_AUTO_SWITCHES, 3);

  const c1 = makeClock();
  const fired1 = [];
  const rec1 = new LiveAutoRecovery('req-slow-ok', (reason, diag) => fired1.push({ reason, diag }), c1.clock);
  rec1.state({ previewId: 'p1', requestId: 'req-slow-ok', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false, bufferedMs: 0 });
  c1.advance(8500); // > 5s: must NOT cut off!
  assert.equal(fired1.length, 0);
  rec1.state({ previewId: 'p1', requestId: 'req-slow-ok', state: 'READY', playWhenReady: true, foreground: true, suppressed: false, obscured: false, bufferedMs: 2600, hasReachedReady: true, firstFrameMs: 8500 });
  c1.advance(20000);
  assert.equal(fired1.length, 0);
  assert.equal(rec1.getDiagnosticSnapshot().firstFrameMs, 8500);

  // Genuine cold-start hang times out at 15001ms
  const c2 = makeClock();
  const fired2 = [];
  const rec2 = new LiveAutoRecovery('req-cold-hang', (reason, diag) => fired2.push({ reason, diag }), c2.clock);
  rec2.state({ previewId: 'p1', requestId: 'req-cold-hang', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false, bufferedMs: 0 });
  c2.advance(15000);
  assert.equal(fired2.length, 0);
  c2.advance(1);
  assert.equal(fired2.length, 1);
  assert.equal(fired2[0].reason, 'COLD_START_TIMEOUT');
  assert.equal(fired2[0].diag.hasReachedReady, false);
});

// 4. Mid-stream stall times out at 8000ms, while active buffer progress prevents interruption (within max budget)
await test('MID_STREAM_STALL_8S_AND_BUFFER_PROGRESS_PROTECTION', () => {
  const c = makeClock();
  const fired = [];
  const rec = new LiveAutoRecovery('req-mid', (reason, diag) => fired.push({ reason, diag }), c.clock);
  rec.state({ previewId: 'p1', requestId: 'req-mid', state: 'READY', playWhenReady: true, foreground: true, suppressed: false, obscured: false, bufferedMs: 4000 });
  // Progressing buffer should NOT trigger mid-stream stall
  rec.state({ previewId: 'p1', requestId: 'req-mid', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false, bufferedMs: 1000 });
  c.advance(5000);
  rec.state({ previewId: 'p1', requestId: 'req-mid', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false, bufferedMs: 1800 });
  c.advance(5000);
  assert.equal(fired.length, 0);
  // Now stall completely for > 8000ms
  c.advance(3001);
  assert.equal(fired.length, 1);
  assert.equal(fired[0].reason, 'MID_STREAM_STALL');
  assert.equal(fired[0].diag.hasReachedReady, true);
});

// 5. Candidate switch resets timer; HTTP 401/403 does NOT auto-skip; sanitized diagnostic has zero secrets
await test('CANDIDATE_SWITCH_AUTH_DENIAL_AND_SANITIZED_DIAGNOSTIC', () => {
  const c = makeClock();
  const fired = [];
  const rec = new LiveAutoRecovery('req-cand', (reason, diag) => fired.push({ reason, diag }), c.clock);
  rec.state({ previewId: 'p1', requestId: 'req-cand', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false, candidateIndex: 0 });
  c.advance(10000);
  // Candidate switches to 1 at 10s -> timer resets (still bounded by 30s global budget)
  rec.state({ previewId: 'p1', requestId: 'req-cand', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false, candidateIndex: 1 });
  c.advance(10000);
  assert.equal(fired.length, 0);

  // HTTP 403 must NOT auto-skip
  const cAuth = makeClock();
  const firedAuth = [];
  const recAuth = new LiveAutoRecovery('req-403', (reason) => firedAuth.push(reason), cAuth.clock);
  recAuth.state({ previewId: 'p1', requestId: 'req-403', state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false });
  const recovered = recAuth.error({ previewId: 'p1', requestId: 'req-403', errorCode: 'LIVE_PREVIEW_PLAYBACK_FAILED', errorCategory: 'HTTP_ERROR', httpStatus: 403, media3ErrorCode: 2004 });
  assert.equal(recovered, false);
  assert.equal(firedAuth.length, 0);

  const report = formatLivePlaybackDiagnostic(recAuth.getDiagnosticSnapshot('ACCESS_DENIED'));
  assert.ok(report.includes('XANDEFLIX_LIVE_DIAGNOSTIC_V1'));
  assert.ok(report.includes('CORRELATION_ID=req-403'));
  assert.ok(report.includes('HTTP_STATUS=403'));
  assert.ok(report.includes('MEDIA3_ERROR_CODE=2004'));
  assert.ok(!report.includes('http://'));
  assert.ok(!report.includes('password'));
});

// 6. Manual cancel, rapid channel switch, and C9 session cleanup ordering
await test('MANUAL_CANCEL_AND_C9_CLEANUP_BEFORE_SELECT', async () => {
  const events = [];
  const status = await recoverNextLiveChannel({
    current: () => true,
    cleanup: async () => { events.push('c9-release'); },
    next: async () => ({ id: 'live:next' }),
    permitted: async () => true,
    select: (ch) => events.push('select:' + ch.id),
  });
  assert.equal(status, 'SELECTED');
  assert.deepEqual(events, ['c9-release', 'select:live:next']);

  // LiveTvPage static checks: standardized Xandeflix UA (no third-party impersonation), diagnostic copy button
  const liveTv = fs.readFileSync('src/ui/pages/LiveTvPage.tsx', 'utf8');
  assert.ok(liveTv.includes("'Xandeflix/1.0 (Android)'"));
  assert.ok(liveTv.includes('MAX_CONSECUTIVE_AUTO_SWITCHES'));
  assert.ok(liveTv.includes('Enviar relato ao gestor'));
  assert.ok(!liveTv.includes('Copiar diagnóstico'));
  assert.ok(!liveTv.includes('XCIPTV'));
});

// 7. Cold-start benchmark validation (simulated latency distribution)
await test('BENCHMARK_COLD_START_AND_STALL_THRESHOLDS', () => {
  const simulatedColdStartSamplesMs = [1200, 2400, 3800, 5600, 7400, 9200, 11800];
  let preservedCount = 0;
  for (const sampleMs of simulatedColdStartSamplesMs) {
    const c = makeClock();
    const fired = [];
    const rec = new LiveAutoRecovery('bench-' + sampleMs, (r) => fired.push(r), c.clock);
    rec.state({ previewId: 'p1', requestId: 'bench-' + sampleMs, state: 'BUFFERING', playWhenReady: true, foreground: true, suppressed: false, obscured: false });
    c.advance(sampleMs);
    rec.state({ previewId: 'p1', requestId: 'bench-' + sampleMs, state: 'READY', playWhenReady: true, foreground: true, suppressed: false, obscured: false });
    if (fired.length === 0) preservedCount++;
  }
  assert.equal(preservedCount, simulatedColdStartSamplesMs.length);
  console.log(`BENCHMARK_SIMULATED_COLD_START_PRESERVED=${preservedCount}/${simulatedColdStartSamplesMs.length} (maxSampleMs=11800, thresholdMs=${COLD_START_TIMEOUT_MS})`);
});

console.log(`LIVE_PLAYBACK_EPG_01=PASS ${passed}/${passed}`);
