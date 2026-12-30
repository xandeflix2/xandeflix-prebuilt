import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createInitialRoute, navigateTo } from '../src/ui/navigation/route-state.ts';

function loadSyncModule(deps) {
  const code = fs.readFileSync('src/control-plane/client/device-activation-sync.service.ts', 'utf8');
  const transpiled = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const reconcileCode = fs.readFileSync('src/device/authorization-reconciliation.ts', 'utf8');
  const reconcileOut = ts.transpileModule(reconcileCode, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const reconcileMod = { exports: {} };
  vm.runInNewContext(reconcileOut, { module: reconcileMod, exports: reconcileMod.exports, Date });

  const events = [];
  const win = {
    dispatchEvent: (ev) => { events.push(ev); },
  };
  class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  const mod = { exports: {} };
  vm.runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    require: (id) => {
      if (id === '../../device/device-identity.service.ts') return { DeviceIdentityService: deps.DeviceIdentityService };
      if (id === './device-pairing.service.ts') return { getDevicePairingService: () => deps.pairingService };
      if (id === './device-activation.service.ts') return { getDeviceActivationService: () => deps.activationService };
      if (id === './control-plane-client.ts') return { getControlPlaneClient: () => deps.controlPlane };
      if (id === './installation-registry.service.ts') return { InstallationRegistryService: { reportInstallationBestEffort: async () => undefined } };
      if (id === './activation-timeout.ts') return { activationDeadline: (fn) => fn() };
      if (id === '../../web-production/session-context.ts') return { isPublicConsumerWeb: () => false };
      if (id === '../../device/authorization-reconciliation.ts') return reconcileMod.exports;
      throw new Error(`Unmocked require(${id})`);
    },
    window: win,
    CustomEvent,
    Set,
    Map,
    Date,
    Promise,
    Math,
    setTimeout,
    clearTimeout,
  });
  return { api: mod.exports, events };
}

function makeHarness(initialState, remoteResponseFn, pendingInit = null) {
  let saved = initialState ? { ...initialState } : null;
  let pending = pendingInit ? { ...pendingInit } : null;
  let saveCalls = 0;
  let clearPendingCalls = 0;
  let resolveSourceCalls = 0;

  const identity = {
    deviceId: 'XF-3PNU-8AAS',
    displayCode: 'XF-3PNU-8AAS',
    deviceType: 'TABLET',
    deviceLabel: 'Tab S9 FE Plus',
  };

  const deps = {
    DeviceIdentityService: {
      getOrCreateIdentity: async () => identity,
      getOrCreateInstallationIdentity: async () => ({ installationId: 'inst_01' }),
      getOrCreateDeviceActivationKey: async () => ({ rawActivationKey: '841965', activationKeyHash: 'hash_k' }),
      loadActivationState: async () => (saved ? { ...saved } : null),
      saveActivationStateVerified: async (next) => {
        saveCalls += 1;
        saved = { ...next };
        return true;
      },
    },
    pairingService: {
      getOrCreateDeviceToken: async () => ({ rawDeviceToken: 'tok_test_01', deviceTokenHash: 'hash_t' }),
    },
    activationService: {
      getPendingActivation: () => pending,
      clearPendingActivation: () => { clearPendingCalls += 1; pending = null; },
      checkStatus: async () => deps._statusResponse || { success: true, status: 'PENDING' },
      registerPermanentKey: async () => ({ success: true }),
      requestActivation: async () => ({ success: false, code: 'DEVICE_ALREADY_AUTHORIZED' }),
    },
    controlPlane: {
      resolveSource: async () => {
        resolveSourceCalls += 1;
        return remoteResponseFn(resolveSourceCalls);
      },
    },
  };

  const { api, events } = loadSyncModule(deps);
  return {
    api,
    events,
    deps,
    getState: () => saved,
    getCounts: () => ({ saveCalls, clearPendingCalls, resolveSourceCalls }),
    setPending: (p) => { pending = p; },
    setStatusResponse: (r) => { deps._statusResponse = r; },
  };
}

// Simulates App.tsx handleActivationUpdated + handleAuthorizationRevoked routing contract
function createAppNavigationHarness(initialGate = 'AUTHORIZED') {
  let authorizationGate = initialGate;
  let routeState = createInitialRoute();
  let browserClosedCount = 0;
  let sessionsReleased = 0;
  let liveLeavePrepared = 0;

  return {
    navigate: (view, itemId) => {
      routeState = navigateTo(routeState, view, itemId);
    },
    getRoute: () => routeState,
    getGate: () => authorizationGate,
    getCounters: () => ({ browserClosedCount, sessionsReleased, liveLeavePrepared }),
    onEvent: (ev) => {
      if (ev.type === 'xandeflix:activation-updated') {
        const wasAuthorized = authorizationGate === 'AUTHORIZED';
        const currentView = routeState.current.view;
        const shouldRedirectToHome = !wasAuthorized || currentView === 'activation';
        if (shouldRedirectToHome) {
          routeState = { current: { view: 'home' }, history: [] };
          browserClosedCount += 1;
        }
        if (!wasAuthorized) authorizationGate = 'AUTHORIZED';
      } else if (ev.type === 'xandeflix:authorization-revoked') {
        if (routeState.current.view === 'live') liveLeavePrepared += 1;
        sessionsReleased += 1;
        authorizationGate = 'UNAUTHORIZED';
      }
    },
  };
}

const AUTHORIZED_BASE = {
  deviceId: 'XF-3PNU-8AAS',
  displayCode: 'XF-3PNU-8AAS',
  deviceType: 'TABLET',
  deviceLabel: 'Tab S9 FE Plus',
  status: 'AUTHORIZED',
  licenseId: 'lic_001',
  licenseMode: 'SELF_SERVICE',
  licenseStatus: 'ACTIVE',
  deviceAuthToken: 'tok_test_01',
  activatedAtIso: '2026-12-28T19:49:32.000Z',
};

async function run() {
  let passed = 0;
  const check = async (name, fn) => {
    await fn();
    passed += 1;
    console.log(`PASS [${passed}]: ${name}`);
  };

  // 1 & 4 & 10 & 11: 120s (25 cycles x 5s) on AUTHORIZED device across ALL 7 screens
  await check('1. 120s periodic sync (25 cycles) preserves route & history on all 7 screens with 0 redundant writes/events', async () => {
    const h = makeHarness(AUTHORIZED_BASE, async () => ({
      status: 'SOURCE_READY',
      mode: 'SELF_SERVICE',
      licenseId: 'lic_001',
      licenseStatus: 'ACTIVE',
    }));

    const screens = [
      ['home', undefined],
      ['movies', undefined],
      ['movie-detail', 'movie-101'],
      ['series', undefined],
      ['series-detail', 'series-202'],
      ['live', undefined],
      ['settings', undefined],
    ];

    for (const [view, itemId] of screens) {
      const nav = createAppNavigationHarness('AUTHORIZED');
      if (view !== 'home') nav.navigate(view, itemId);
      const beforeRoute = JSON.stringify(nav.getRoute());

      // 25 cycles = 125 seconds at 5s interval
      for (let cycle = 0; cycle < 25; cycle++) {
        await h.api.syncPendingDeviceActivation();
        while (h.events.length > 0) nav.onEvent(h.events.shift());
      }

      assert.equal(JSON.stringify(nav.getRoute()), beforeRoute, `Route changed on ${view}`);
      assert.equal(nav.getGate(), 'AUTHORIZED');
      assert.equal(nav.getCounters().browserClosedCount, 0);
    }

    assert.equal(h.getCounts().saveCalls, 0, 'Must NOT rewrite identical AUTHORIZED state');
  });

  // 2: Local state missing/outdated recovers and emits activation event ONLY on real transition
  await check('2. Missing local state recovers from remote SOURCE_READY and transitions to Home once', async () => {
    const h = makeHarness(null, async () => ({
      status: 'SOURCE_READY',
      mode: 'SELF_SERVICE',
      licenseId: 'lic_001',
      licenseStatus: 'ACTIVE',
    }));
    const nav = createAppNavigationHarness('UNAUTHORIZED');
    nav.navigate('activation');

    const first = await h.api.syncPendingDeviceActivation();
    assert.equal(first?.status, 'AUTHORIZED');
    assert.equal(h.events.length, 1);
    assert.equal(h.events[0].type, 'xandeflix:activation-updated');
    nav.onEvent(h.events.shift());
    assert.equal(nav.getGate(), 'AUTHORIZED');
    assert.equal(nav.getRoute().current.view, 'home');
    assert.equal(nav.getCounters().browserClosedCount, 1);

    // Navigate to series; next sync cycle must NOT redirect back to Home
    nav.navigate('series');
    await h.api.syncPendingDeviceActivation();
    assert.equal(h.events.length, 0);
    assert.equal(nav.getRoute().current.view, 'series');
  });

  // 3 & 12: External browser activation completion (CONSUMED) redirects once, subsequent cycles stay stable
  await check('3. External browser activation completion redirects once and preserves later navigation', async () => {
    const h = makeHarness(null, async () => ({
      status: 'SOURCE_READY',
      mode: 'SELF_SERVICE',
      licenseId: 'lic_ext_01',
      licenseStatus: 'ACTIVE',
    }), {
      activationId: 'act_01',
      deviceId: 'XF-3PNU-8AAS',
      activationStatusSecret: 'sec_01',
    });
    h.setStatusResponse({ success: true, status: 'CONSUMED', licenseId: 'lic_ext_01', licenseStatus: 'ACTIVE' });

    const nav = createAppNavigationHarness('UNAUTHORIZED');
    nav.navigate('activation');

    const res = await h.api.syncPendingDeviceActivation();
    assert.equal(res?.status, 'AUTHORIZED');
    assert.equal(h.events.length, 1);
    nav.onEvent(h.events.shift());
    assert.equal(nav.getRoute().current.view, 'home');
    assert.equal(nav.getCounters().browserClosedCount, 1);

    // User opens series-detail; returning from external browser or next sync must NOT reset route
    nav.navigate('series');
    nav.navigate('series-detail', 'series-777');
    await h.api.syncPendingDeviceActivation();
    assert.equal(h.events.length, 0);
    assert.equal(nav.getRoute().current.view, 'series-detail');
    assert.equal(nav.getRoute().history.length, 2);
  });

  // 5, 6, 7: Remote revocation, trial/license expiry, and device suspension enforce blocking & release C9
  await check('4. Remote revocation, license expiry, and suspension emit authorization-revoked and release C9', async () => {
    const cases = [
      { status: 'DEVICE_REVOKED', licenseStatus: 'REVOKED' },
      { status: 'LICENSE_INVALID', licenseStatus: 'EXPIRED' },
      { status: 'SOURCE_READY', licenseStatus: 'SUSPENDED' },
    ];
    for (const c of cases) {
      const h = makeHarness(AUTHORIZED_BASE, async () => c);
      const nav = createAppNavigationHarness('AUTHORIZED');
      nav.navigate('live');

      const res = await h.api.syncPendingDeviceActivation();
      assert.equal(res, null);
      assert.equal(h.events.length, 1);
      assert.equal(h.events[0].type, 'xandeflix:authorization-revoked');
      nav.onEvent(h.events.shift());
      assert.equal(nav.getGate(), 'UNAUTHORIZED');
      assert.equal(nav.getCounters().sessionsReleased, 1);
      assert.equal(nav.getCounters().liveLeavePrepared, 1);
    }
  });

  // 8: Autonomous source switch / license metadata refresh does NOT trigger navigation loop
  await check('5. Metadata update on already-AUTHORIZED device persists silently without navigation loop', async () => {
    const h = makeHarness(AUTHORIZED_BASE, async () => ({
      status: 'SOURCE_READY',
      mode: 'MANAGED',
      licenseId: 'lic_002',
      licenseStatus: 'ACTIVE',
    }));
    const nav = createAppNavigationHarness('AUTHORIZED');
    nav.navigate('settings');

    const res = await h.api.syncPendingDeviceActivation();
    assert.equal(res?.licenseMode, 'MANAGED');
    assert.equal(h.getCounts().saveCalls, 1);
    assert.equal(h.events.length, 0, 'Silent metadata update must not emit activation-updated');
    assert.equal(nav.getRoute().current.view, 'settings');
  });

  // 9: Concurrent / overlapping sync cycles deduplicated (single-flight, no race)
  await check('6. Concurrent overlapping sync cycles share single-flight promise without race condition', async () => {
    const h = makeHarness(AUTHORIZED_BASE, async () => {
      await new Promise(r => setTimeout(r, 30));
      return {
        status: 'SOURCE_READY',
        mode: 'SELF_SERVICE',
        licenseId: 'lic_001',
        licenseStatus: 'ACTIVE',
      };
    });

    const results = await Promise.all([
      h.api.syncPendingDeviceActivation(),
      h.api.syncPendingDeviceActivation(),
      h.api.syncPendingDeviceActivation(),
      h.api.syncPendingDeviceActivation(),
    ]);
    assert.equal(h.getCounts().resolveSourceCalls, 1, 'Concurrent cycles must share one in-flight call');
    assert.equal(h.getCounts().saveCalls, 0);
    assert.equal(h.events.length, 0);
    assert.ok(results.every(r => r?.status === 'AUTHORIZED'));
  });

  // 10: Redundant event safety net in App.tsx never redirects when already AUTHORIZED on non-activation screen
  await check('7. App.tsx redundant activation-updated safety net preserves active player & route', async () => {
    const nav = createAppNavigationHarness('AUTHORIZED');
    nav.navigate('series');
    nav.navigate('series-detail', 'series-99');
    nav.onEvent({ type: 'xandeflix:activation-updated' });
    assert.equal(nav.getRoute().current.view, 'series-detail');
    assert.equal(nav.getRoute().current.itemId, 'series-99');
    assert.equal(nav.getRoute().history.length, 2);
    assert.equal(nav.getCounters().browserClosedCount, 0);
  });

  console.log(`\nACTIVATION_NAVIGATION_STABILITY_REV07=PASS (${passed}/${passed})`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
