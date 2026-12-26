import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcPath = path.join(root, 'src/control-plane/client/playback-session.service.ts');

function loadPlaybackSessionModule() {
  const source = ts.transpileModule(readFileSync(srcPath, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  let localStartCalls = 0;
  let localCloseCalls = 0;
  const fakeLocalEngine = {
    async startPlaybackSession() {
      localStartCalls++;
      return { success: true, sessionId: `local-${localStartCalls}`, sessionToken: 'local-tok' };
    },
    async closePlaybackSession() {
      localCloseCalls++;
      return { success: true, status: 'CLOSED' };
    },
    async heartbeatPlaybackSession() {
      return { success: true };
    },
    async listPlaybackSessions() {
      return [];
    },
  };
  const customRequire = (name) => {
    if (name.includes('supabase/client')) return { getSupabaseBrowserClient: () => null };
    if (name.includes('control-plane-engine')) return { getControlPlaneEngine: () => fakeLocalEngine };
    if (name.includes('device-identity.service')) return { DeviceIdentityService: { loadActivationState: async () => null } };
    return {};
  };
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', source)(customRequire, mod, mod.exports);
  return {
    PlaybackSessionService: mod.exports.PlaybackSessionService,
    getLocalCounts: () => ({ localStartCalls, localCloseCalls }),
  };
}

const baseReq = { licenseId: 'lic-1', deviceId: 'dev-1', deviceToken: 'tok-1' };
const passed = [];
const run = async (name, fn) => {
  await fn();
  passed.push(name);
  console.log('PASS ' + name);
};

// 1. Functional RPC confirmation succeeds and allows next acquisition
await run('FUNCTIONAL_CLOSE_CONFIRMATION_SUCCEEDS', async () => {
  const { PlaybackSessionService } = loadPlaybackSessionModule();
  let startCount = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 100,
    rpcClientOverride: {
      async rpc(fn, params) {
        if (fn === 'rpc_device_start_playback_session') {
          startCount++;
          return { data: { success: true, sessionId: `sess-${startCount}`, sessionToken: `st-${startCount}` }, error: null };
        }
        return { data: { success: true, sessionId: params.p_session_id, status: 'CLOSED' }, error: null };
      },
    },
  });
  const a1 = await svc.acquireSession(baseReq);
  assert.equal(a1.success, true);
  const c1 = await svc.closeSession('NEXT_EPISODE');
  assert.equal(c1.success, true);
  assert.equal(svc.getPendingCloseCount(), 0);
  const a2 = await svc.acquireSession(baseReq);
  assert.equal(a2.success, true);
  assert.equal(a2.sessionId, 'sess-2');
});

// 2. Negative RPC response (error: null, data: { success: false }) MUST NOT confirm close
await run('NEGATIVE_RPC_RESPONSE_FAILS_CLOSED', async () => {
  const { PlaybackSessionService } = loadPlaybackSessionModule();
  let startCount = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 100,
    rpcClientOverride: {
      async rpc(fn) {
        if (fn === 'rpc_device_start_playback_session') {
          startCount++;
          return { data: { success: true, sessionId: `sess-${startCount}`, sessionToken: 'st' }, error: null };
        }
        return { data: { success: false, code: 'INVALID_SESSION_TOKEN', message: 'Token inválido' }, error: null };
      },
    },
  });
  await svc.acquireSession(baseReq);
  const c1 = await svc.closeSession('USER_EXIT');
  assert.equal(c1.success, false);
  assert.equal(c1.code, 'INVALID_SESSION_TOKEN');
  assert.equal(svc.getPendingCloseCount(), 1);
  const a2 = await svc.acquireSession(baseReq);
  assert.equal(a2.success, false);
  assert.equal(a2.code, 'PREVIOUS_SESSION_CLOSE_INDETERMINATE');
  assert.equal(startCount, 1, 'Must never start a second session while close is unconfirmed');
});

// 3. Null, invalid, missing-status, missing-sessionId, wrong-status, or mismatched-sessionId responses MUST fail closed
await run('NULL_MISSING_FIELDS_AND_INVALID_RPC_RESPONSES_FAIL_CLOSED', async () => {
  const badPayloads = [
    null,
    undefined,
    'CLOSED',
    {},
    { success: true },
    { success: true, status: 'CLOSED' },
    { success: true, sessionId: 'sess-expected' },
    { success: true, status: 'ACTIVE', sessionId: 'sess-expected' },
    { success: true, sessionId: 'wrong-session', status: 'CLOSED' },
  ];
  for (const payload of badPayloads) {
    const { PlaybackSessionService } = loadPlaybackSessionModule();
    const svc = new PlaybackSessionService({
      closeSessionTimeoutMs: 100,
      rpcClientOverride: {
        async rpc(fn) {
          if (fn === 'rpc_device_start_playback_session') {
            return { data: { success: true, sessionId: 'sess-expected', sessionToken: 'st' }, error: null };
          }
          return { data: payload, error: null };
        },
      },
    });
    await svc.acquireSession(baseReq);
    const c = await svc.closeSession('USER_EXIT');
    assert.equal(c.success, false, `Bad payload ${JSON.stringify(payload)} must not confirm close`);
    assert.equal(svc.getPendingCloseCount(), 1);
  }
});

// 9. Remote session cannot be closed locally or replaced locally after preferLocalEngine flip
await run('REMOTE_SESSION_ORIGIN_BLOCKS_LOCAL_CLOSE_AND_LOCAL_ACQUIRE', async () => {
  const { PlaybackSessionService, getLocalCounts } = loadPlaybackSessionModule();
  let remoteCloseCalls = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 100,
    rpcClientOverride: {
      async rpc(fn, params) {
        if (fn === 'rpc_device_start_playback_session') {
          return { data: { success: true, sessionId: 'sess-rem-origin', sessionToken: 'st' }, error: null };
        }
        remoteCloseCalls++;
        return { data: { success: true, status: 'CLOSED', sessionId: params.p_session_id }, error: null };
      },
    },
  });
  const a1 = await svc.acquireSession(baseReq);
  assert.equal(a1.success, true);

  // Flip preferLocalEngine while remote session is active
  svc.setPreferLocalEngine(true);

  // Local acquire must be blocked while remote session is active
  const blockedLocal = await svc.acquireSession(baseReq);
  assert.equal(blockedLocal.success, false);
  assert.equal(blockedLocal.code, 'PREVIOUS_SESSION_CLOSE_INDETERMINATE');
  assert.equal(getLocalCounts().localStartCalls, 0);

  // closeSession must still invoke REMOTE RPC, never local engine
  const closed = await svc.closeSession('USER_EXIT');
  assert.equal(closed.success, true);
  assert.equal(remoteCloseCalls, 1);
  assert.equal(getLocalCounts().localCloseCalls, 0);
});

// 10. Stale in-flight heartbeat failure must NOT invalidate a newly acquired session
await run('STALE_HEARTBEAT_DOES_NOT_INVALIDATE_NEW_SESSION', async () => {
  const { PlaybackSessionService } = loadPlaybackSessionModule();
  let resolveSlowHb;
  let startCount = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 100,
    rpcClientOverride: {
      rpc(fn, params) {
        if (fn === 'rpc_device_start_playback_session') {
          startCount++;
          return Promise.resolve({ data: { success: true, sessionId: `sess-hb-${startCount}`, sessionToken: 'st' }, error: null });
        }
        if (fn === 'rpc_device_close_playback_session') {
          return Promise.resolve({ data: { success: true, status: 'CLOSED', sessionId: params.p_session_id }, error: null });
        }
        if (fn === 'rpc_device_heartbeat_playback_session') {
          return new Promise((r) => { resolveSlowHb = r; });
        }
        return Promise.resolve({ data: null, error: { message: 'UNEXPECTED' } });
      },
    },
  });
  let terminated = 0;
  svc.onTermination(() => { terminated++; });

  await svc.acquireSession(baseReq);
  svc.startHeartbeatLoop(15);
  await new Promise((r) => setTimeout(r, 35));
  assert.equal(typeof resolveSlowHb, 'function', 'Heartbeat for session 1 must be in flight');

  // Close session 1 and acquire session 2 while old heartbeat is still in flight
  await svc.closeSession('NEXT_EPISODE');
  const a2 = await svc.acquireSession(baseReq);
  assert.equal(a2.success, true);
  assert.equal(a2.sessionId, 'sess-hb-2');

  // Old heartbeat resolves with failure -> MUST NOT revoke session 2!
  resolveSlowHb({ data: { success: false, code: 'SESSION_EXPIRED' }, error: null });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(terminated, 0, 'Stale heartbeat failure must never fire termination for new session');
  assert.equal(svc.getActiveSession()?.sessionId, 'sess-hb-2', 'New session must remain active');
  svc.stopHeartbeatLoop();
});

// 4. Late responses after timeout: negative/null late response must NOT clear pending; valid late response DOES clear pending
await run('LATE_RESPONSE_VALIDATION_AFTER_TIMEOUT', async () => {
  const { PlaybackSessionService } = loadPlaybackSessionModule();
  let resolveLate1;
  let closeAttempt = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 30,
    rpcClientOverride: {
      rpc(fn, params) {
        if (fn === 'rpc_device_start_playback_session') {
          return Promise.resolve({ data: { success: true, sessionId: 'sess-late', sessionToken: 'st' }, error: null });
        }
        closeAttempt++;
        if (closeAttempt === 1) {
          return new Promise((r) => { resolveLate1 = r; });
        }
        return Promise.resolve({ data: { success: true, sessionId: params.p_session_id, status: 'CLOSED' }, error: null });
      },
    },
  });
  await svc.acquireSession(baseReq);
  const c1 = await svc.closeSession('USER_EXIT');
  assert.equal(c1.code, 'CLOSE_SESSION_TIMEOUT');
  assert.equal(svc.getPendingCloseCount(), 1);

  // Late NEGATIVE response arrives -> must NOT clear pending!
  resolveLate1({ data: { success: false, code: 'INVALID_SESSION_TOKEN' }, error: null });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(svc.getPendingCloseCount(), 1, 'Late negative response must NOT clear pending close');

  // Subsequent reconcile receives functional confirmation -> clears pending!
  const ok = await svc.reconcilePendingCloses();
  assert.equal(ok, true);
  assert.equal(svc.getPendingCloseCount(), 0);
});

// 5. Remote client unavailable preserves pending closes & prohibits local fallback
await run('REMOTE_CLIENT_UNAVAILABLE_PRESERVES_PENDING_AND_BLOCKS_LOCAL_FALLBACK', async () => {
  const { PlaybackSessionService, getLocalCounts } = loadPlaybackSessionModule();
  let available = true;
  const remoteClient = {
    async rpc(fn) {
      if (fn === 'rpc_device_start_playback_session') {
        return { data: { success: true, sessionId: 'sess-rem-1', sessionToken: 'st' }, error: null };
      }
      return { data: null, error: { message: 'network down' } };
    },
  };
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 50,
    rpcClientProvider: () => (available ? remoteClient : null),
  });
  const a1 = await svc.acquireSession(baseReq);
  assert.equal(a1.success, true);

  // Remote client drops before closeSession -> must enqueue pending, NOT close locally!
  available = false;
  const c1 = await svc.closeSession('USER_EXIT');
  assert.equal(c1.success, false);
  assert.equal(c1.code, 'REMOTE_CLIENT_UNAVAILABLE');
  assert.equal(svc.getPendingCloseCount(), 1);
  assert.equal(getLocalCounts().localCloseCalls, 0);

  // reconcilePendingCloses with unavailable client must preserve pending and return false
  const rec = await svc.reconcilePendingCloses();
  assert.equal(rec, false);
  assert.equal(svc.getPendingCloseCount(), 1);

  // acquireSession with unavailable client while pending > 0 must NOT fall back to local engine!
  const a2 = await svc.acquireSession(baseReq);
  assert.equal(a2.success, false);
  assert.equal(a2.code, 'PREVIOUS_SESSION_CLOSE_INDETERMINATE');
  assert.equal(getLocalCounts().localStartCalls, 0);
});

// 6. Eliminate silent discard via pendingCloseSessions.shift()
await run('NO_SILENT_QUEUE_DISCARD_OVER_FOUR_ENTRIES', async () => {
  const rawSrc = readFileSync(srcPath, 'utf8');
  assert.equal(rawSrc.includes('pendingCloseSessions.shift()'), false, 'pendingCloseSessions.shift() must be removed');

  const { PlaybackSessionService } = loadPlaybackSessionModule();
  const svc = new PlaybackSessionService({ closeSessionTimeoutMs: 50 });
  // Directly verify internal queue never silently discards entries > 4
  for (let i = 1; i <= 7; i++) {
    svc.enqueuePendingClose({ sessionId: `s-${i}`, deviceId: 'dev-1', sessionToken: 't', closeReason: 'USER_EXIT' });
  }
  assert.equal(svc.getPendingCloseCount(), 7, 'All 7 unconfirmed pending closes must be preserved without silent shift');
});

// 7. Concurrency control: simultaneous closeSession() and acquireSession() are serialized
await run('CONCURRENT_CLOSE_AND_ACQUIRE_SERIALIZED', async () => {
  const { PlaybackSessionService } = loadPlaybackSessionModule();
  const order = [];
  let startCount = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 200,
    rpcClientOverride: {
      async rpc(fn, params) {
        if (fn === 'rpc_device_start_playback_session') {
          startCount++;
          order.push(`start-${startCount}`);
          return { data: { success: true, sessionId: `sess-${startCount}`, sessionToken: 'st' }, error: null };
        }
        order.push('close-begin');
        await new Promise((r) => setTimeout(r, 40));
        order.push('close-end');
        return { data: { success: true, sessionId: params.p_session_id, status: 'CLOSED' }, error: null };
      },
    },
  });
  await svc.acquireSession(baseReq);
  const [closeRes, acquireRes] = await Promise.all([
    svc.closeSession('NEXT_EPISODE'),
    svc.acquireSession(baseReq),
  ]);
  assert.equal(closeRes.success, true);
  assert.equal(acquireRes.success, true);
  assert.deepEqual(order, ['start-1', 'close-begin', 'close-end', 'start-2']);
});

// 8. Network failure on close followed by recovery on reconcile
await run('NETWORK_FAILURE_AND_SAFE_RECOVERY', async () => {
  const { PlaybackSessionService } = loadPlaybackSessionModule();
  let failNetwork = true;
  let startCount = 0;
  const svc = new PlaybackSessionService({
    closeSessionTimeoutMs: 100,
    rpcClientOverride: {
      async rpc(fn, params) {
        if (fn === 'rpc_device_start_playback_session') {
          startCount++;
          return { data: { success: true, sessionId: `sess-${startCount}`, sessionToken: 'st' }, error: null };
        }
        if (failNetwork) throw new Error('ECONNRESET');
        return { data: { success: true, sessionId: params.p_session_id, status: 'CLOSED' }, error: null };
      },
    },
  });
  await svc.acquireSession(baseReq);
  const c1 = await svc.closeSession('USER_EXIT');
  assert.equal(c1.success, false);
  assert.equal(c1.code, 'NETWORK_ERROR');
  assert.equal(svc.getPendingCloseCount(), 1);

  // Still offline -> acquire fails closed
  const blocked = await svc.acquireSession(baseReq);
  assert.equal(blocked.success, false);
  assert.equal(blocked.code, 'PREVIOUS_SESSION_CLOSE_INDETERMINATE');

  // Network recovers -> acquire reconciles pending close and opens new session cleanly
  failNetwork = false;
  const recovered = await svc.acquireSession(baseReq);
  assert.equal(recovered.success, true);
  assert.equal(recovered.sessionId, 'sess-2');
  assert.equal(svc.getPendingCloseCount(), 0);
});

console.log(JSON.stringify({ result: 'PASS', tests: passed.length }));
console.log('PLAYBACK_SESSION_RECONCILIATION_HARDENING_01=PASS');
