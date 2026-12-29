import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

function compileTs(filePath, mocks = {}) {
  const source = fs.readFileSync(filePath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const req = (spec) => {
    if (Object.hasOwn(mocks, spec)) return mocks[spec];
    throw new Error(`Unexpected require in test-post-activation-recovery-rev10: ${spec}`);
  };
  new Function('require', 'module', 'exports', transpiled)(req, mod, mod.exports);
  return mod.exports;
}

const realReconciliation = compileTs('src/device/authorization-reconciliation.ts');

function createSyncHarness(opts = {}) {
  let savedState = opts.initialSavedState ?? null;
  let pending = opts.initialPending ?? null;
  let resolveSourceCalls = 0;
  let requestActivationCalls = 0;
  let checkStatusCalls = 0;
  let dispatchedEvents = [];

  globalThis.window = {
    dispatchEvent(ev) { dispatchedEvents.push(ev); },
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init) { this.type = type; this.detail = init?.detail; }
  };

  const syncMod = compileTs('src/control-plane/client/device-activation-sync.service.ts', {
    '../../device/device-identity.service.ts': {
      DeviceIdentityService: {
        getOrCreateIdentity: async () => ({
          deviceId: 'dev-tablet-1',
          displayCode: 'XF-3PNU-8AAS',
          deviceType: 'TABLET',
          deviceLabel: 'Tablet S9',
        }),
        getOrCreateInstallationIdentity: async () => ({ installationId: 'inst-1' }),
        getOrCreateDeviceActivationKey: async () => ({ rawActivationKey: '123456', activationKeyHash: 'b'.repeat(64) }),
        loadActivationState: async () => savedState,
        saveActivationStateVerified: async (next) => { savedState = next; return true; },
      },
    },
    '../../device/authorization-reconciliation.ts': realReconciliation,
    './device-pairing.service.ts': {
      getDevicePairingService: () => ({
        getOrCreateDeviceToken: async () => ({ rawDeviceToken: 'tok-authentic-256bit', deviceTokenHash: 'a'.repeat(64) }),
      }),
    },
    './device-activation.service.ts': {
      getDeviceActivationService: () => ({
        getPendingActivation: () => pending,
        clearPendingActivation: () => { pending = null; },
        checkStatus: async () => {
          checkStatusCalls++;
          return opts.checkStatusResult ?? { success: true, status: 'CANCELLED' };
        },
        requestActivation: async () => {
          requestActivationCalls++;
          return opts.requestActivationResult ?? { success: false, code: 'DEVICE_ALREADY_AUTHORIZED', message: 'DEVICE_ALREADY_AUTHORIZED' };
        },
        registerPermanentKey: async () => ({ success: true }),
      }),
    },
    './control-plane-client.ts': {
      getControlPlaneClient: () => ({
        resolveSource: async (req) => {
          resolveSourceCalls++;
          assert.equal(req.deviceId, 'dev-tablet-1');
          assert.equal(req.deviceAuthToken, 'tok-authentic-256bit');
          return opts.resolveSourceResult ?? {
            status: 'SOURCE_READY',
            mode: opts.mode ?? 'SELF_SERVICE',
            licenseId: 'lic-trial-1',
            licenseStatus: 'ACTIVE',
          };
        },
      }),
    },
    './installation-registry.service.ts': {
      InstallationRegistryService: { reportInstallationBestEffort: async () => {} },
    },
    './activation-timeout.ts': {
      activationDeadline: (fn) => fn(new AbortController().signal),
    },
    '../../web-production/session-context.ts': {
      isPublicConsumerWeb: () => false,
    },
  });

  return {
    syncMod,
    getState: () => savedState,
    getPending: () => pending,
    getCounts: () => ({ resolveSourceCalls, requestActivationCalls, checkStatusCalls, dispatchedEvents }),
  };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log('PASS ' + name);
  passed++;
}

// 1. Old pending request CANCELLED by permanent-key START -> reconciles AUTHORIZED via remote resolveSource (0 requestActivation calls)
await test('CANCELLED_PENDING_RECONCILES_REMOTE_AUTHORIZATION_WITHOUT_RE_REQUEST', async () => {
  const h = createSyncHarness({
    initialSavedState: null,
    initialPending: { activationId: 'old-req', activationStatusSecret: 'sec', displayCode: 'XF-3PNU-8AAS', deviceId: 'dev-tablet-1', requestedAt: '2026-12-29T00:00:00Z' },
    checkStatusResult: { success: true, status: 'CANCELLED' },
  });
  await h.syncMod.ensurePendingDeviceActivationRequest(true);
  assert.equal(h.getState()?.status, 'AUTHORIZED');
  assert.equal(h.getState()?.licenseId, 'lic-trial-1');
  assert.equal(h.getPending(), null);
  assert.equal(h.getCounts().requestActivationCalls, 0);
  assert.equal(h.getCounts().resolveSourceCalls, 1);
  assert.equal(h.getCounts().dispatchedEvents.length, 1);
});

// 2. Local pending MISSING + requestActivation returns DEVICE_ALREADY_AUTHORIZED -> reconciles AUTHORIZED
await test('LOCAL_STATE_MISSING_AND_DEVICE_ALREADY_AUTHORIZED_RECONCILES', async () => {
  const h = createSyncHarness({
    initialSavedState: null,
    initialPending: null,
    requestActivationResult: { success: false, code: '42501', message: 'DEVICE_ALREADY_AUTHORIZED' },
  });
  await h.syncMod.ensurePendingDeviceActivationRequest(true);
  assert.equal(h.getState()?.status, 'AUTHORIZED');
  assert.equal(h.getCounts().requestActivationCalls, 1);
  assert.equal(h.getCounts().resolveSourceCalls, 1);
});

// 3. Remote rejects authorization (invalid token / expired / revoked) -> NEVER fabricates AUTHORIZED
await test('REMOTE_DENIED_OR_EXPIRED_NEVER_FABRICATES_AUTHORIZATION', async () => {
  const h = createSyncHarness({
    initialSavedState: null,
    initialPending: null,
    requestActivationResult: { success: false, code: '42501', message: 'DEVICE_ALREADY_AUTHORIZED' },
    resolveSourceResult: { status: 'ACCESS_DENIED', mode: 'SELF_SERVICE' },
  });
  const ok = await h.syncMod.ensurePendingDeviceActivationRequest(true);
  assert.equal(ok, false);
  assert.equal(h.getState(), null);
});

// 4. syncPendingDeviceActivation with LOCAL_STATE_MISSING + concurrent calls deduplicates cleanly
await test('SYNC_PENDING_MISSING_AND_CONCURRENT_DEDUP', async () => {
  const h = createSyncHarness({ initialSavedState: null, initialPending: null });
  const [r1, r2] = await Promise.all([
    h.syncMod.syncPendingDeviceActivation(),
    h.syncMod.syncPendingDeviceActivation(),
  ]);
  assert.equal(r1?.status, 'AUTHORIZED');
  assert.equal(r2?.status, 'AUTHORIZED');
  assert.equal(h.getCounts().resolveSourceCalls, 1);
});

// 5. ActivationPage.tsx reconciles when savedState is null (clean install / browser return / restart)
await test('ACTIVATION_PAGE_RECONCILES_WHEN_SAVED_STATE_IS_NULL', async () => {
  const page = fs.readFileSync('src/ui/pages/ActivationPage.tsx', 'utf8');
  assert.ok(page.includes('if (!activeState || activeState.status !== \'AUTHORIZED\')'));
  assert.ok(!page.includes('if (activeState && activeState.status !== \'AUTHORIZED\')'));
  const mig = fs.readFileSync('supabase/migrations/20261229120000_c164_rev10_scoped_post_activation_recovery.sql', 'utf8');
  assert.ok(mig.includes("v_display_code = 'XF-3PNU-8AAS'"));
  assert.ok(mig.includes("COALESCE(v_consumed.attempts_count, 0) < 5"));
  assert.ok(mig.includes("private.evaluate_license_access"));
});

console.log(`POST_ACTIVATION_RECOVERY_REV10_TESTS=${passed}/${passed}_PASS`);
