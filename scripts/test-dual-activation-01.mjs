import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import ts from 'typescript';

const VAULT_KEY_BYTES = crypto.randomBytes(32);
const VAULT_KEY_B64 = VAULT_KEY_BYTES.toString('base64');

function compileModule(filePath, mocks = {}) {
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
    throw new Error(`Unexpected require in test-dual-activation-01: ${spec}`);
  };
  new Function('require', 'module', 'exports', 'Deno', transpiled)(req, mod, mod.exports, {
    env: {
      get(name) {
        if (name === 'SUPABASE_URL') return 'https://cujbmyhitgomlgwfkaat.supabase.co';
        if (name === 'SUPABASE_SERVICE_ROLE_KEY') return 'synthetic-service-role-key-for-unit-test';
        if (name === 'SOURCE_VAULT_KEY_V1') return VAULT_KEY_B64;
        return undefined;
      },
    },
  });
  return mod.exports;
}

const signalPolicy = compileModule('supabase/functions/_shared/signal-policy.ts');
const publicReg = compileModule('supabase/functions/_shared/public-device-registration.ts');

function createHarness(options = {}) {
  const rpcCalls = [];
  const validatorCalls = [];
  let activeSourceId = 'csrc_previous_001';
  let activeSourceType = 'M3U';
  let preflightResult = options.preflightResult ?? { success: true, sessionId: 'sess-1', customerId: options.customerId ?? null, expiresAt: '2099-01-01T00:00:00Z' };
  let policyResult = options.policyResult ?? { success: true, customerId: options.customerId ?? null };
  let completeResult = options.completeResult ?? { success: true, status: 'CONSUMED', deviceAuthorizationState: 'AUTHORIZED', licenseId: 'lic-1', sourceId: null, trial: { trialStarted: true } };
  let replaceRpcError = options.replaceRpcError ?? null;
  let validatorResult = options.validatorResult ?? { ok: true, status: 'CONNECTED', httpStatus: 200, latencyMs: 42, userMessage: 'Conexão validada com sucesso.' };

  const supabase = {
    rpc: async (name, params) => {
      rpcCalls.push({ name, params });
      if (name === 'rpc_public_start_device_activation') {
        return { data: { success: true, sessionId: 'sess-1', displayCode: params.p_display_code, expiresAt: '2099-01-01T00:00:00Z' }, error: null };
      }
      if (name === 'rpc_public_check_device_activation_session') {
        return { data: preflightResult, error: null };
      }
      if (name === 'rpc_signal_index_pending') {
        return { data: [], error: null };
      }
      if (name === 'rpc_signal_public_owned_target') {
        return { data: { kind: 'CUSTOMER', sourceId: activeSourceId, version: 1 }, error: null };
      }
      if (name === 'rpc_signal_public_check') {
        return { data: policyResult, error: null };
      }
      if (name === 'rpc_public_complete_single_device') {
        if (completeResult.success) {
          activeSourceId = params.p_source_id;
          activeSourceType = params.p_source_type;
        }
        return { data: { ...completeResult, sourceId: params.p_source_id }, error: null };
      }
      if (name === 'rpc_signal_public_complete_with_screens') {
        if (replaceRpcError) return { data: null, error: { message: replaceRpcError } };
        activeSourceId = params.p_source_id;
        activeSourceType = params.p_source_type;
        return {
          data: {
            success: true,
            status: 'CONSUMED',
            deviceAuthorizationState: 'AUTHORIZED',
            licenseId: 'lic-1',
            sourceId: params.p_source_id,
          },
          error: null,
        };
      }
      throw new Error('Unexpected RPC: ' + name);
    },
    auth: {
      admin: {
        createUser: async () => ({ data: { user: { id: 'cust-new-1' } }, error: null }),
        deleteUser: async () => ({ data: {}, error: null }),
      },
    },
  };

  const edge = compileModule('supabase/functions/device-public-activation/index.ts', {
    'jsr:@supabase/functions-js/edge-runtime.d.ts': {},
    'npm:@supabase/supabase-js@2.116.0': { createClient: () => supabase },
    '../_shared/signal-policy.ts': signalPolicy,
    '../_shared/public-device-registration.ts': publicReg,
    '../_shared/source-connection-validator.ts': {
      validateSourceConnection: async (input) => {
        validatorCalls.push(input);
        return validatorResult;
      },
    },
  });

  const post = async (body) => {
    const req = new Request('https://cujbmyhitgomlgwfkaat.supabase.co/functions/v1/device-public-activation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    try {
      const res = await edge.handleDevicePublicActivation(req);
      return { status: res.status, body: await res.json() };
    } catch (err) {
      return { status: 400, body: { success: false, code: err.code || err.message, message: err.message } };
    }
  };

  return {
    post,
    rpcCalls,
    validatorCalls,
    getActiveSource: () => ({ activeSourceId, activeSourceType }),
  };
}

const VALID_TOKEN = 'a'.repeat(64);
let passed = 0;
async function test(name, fn) {
  await fn();
  console.log('PASS ' + name);
  passed++;
}

// 1. Admin activation by Código ID + permanent key without attendance form
await test('FLOW1_ADMIN_ACTIVATION_BY_CODE_AND_KEY_WITHOUT_CONTACT_FORM', async () => {
  const mp = fs.readFileSync('src/debug/manager/ManagerPanelPage.tsx', 'utf8');
  assert.ok(mp.includes('getPublicDeviceActivationService().start(displayCode, activationKey)'));
  assert.ok(mp.includes('if (!notification && !/^[0-9]{6}$/.test(activationKey))'));
  assert.ok(!mp.includes('if (!notification) return;'));
});

// 2. Self-activation via M3U/M3U8 (positive + SSRF negative)
await test('FLOW2_SELF_ACTIVATION_M3U_AND_M3U8_SUCCESS', async () => {
  for (const sourceType of ['M3U', 'M3U8']) {
    const h = createHarness();
    const res = await h.post({
      operation: 'COMPLETE',
      displayCode: 'XF-ABCD-1234',
      sessionToken: VALID_TOKEN,
      customerFirstName: 'Alexandre',
      deviceLabel: 'Fire TV Sala',
      platform: 'ANDROID',
      sourceName: 'Minha Lista',
      initialScreens: 1,
      sourceType,
      sourceUrl: 'https://provider.example.com/list.m3u?type=m3u_plus',
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(h.getActiveSource().activeSourceType, sourceType);
    const completeRpc = h.rpcCalls.find((c) => c.name === 'rpc_public_complete_single_device');
    assert.equal(completeRpc.params.p_source_type, sourceType);
    assert.match(completeRpc.params.p_ciphertext, /^[0-9a-f]+$/);
  }
});

await test('FLOW2_SELF_ACTIVATION_M3U_BLOCKS_SSRF_PRIVATE_TARGETS', async () => {
  const h = createHarness();
  for (const badUrl of ['http://127.0.0.1/list.m3u', 'http://10.0.0.5/list.m3u', 'http://192.168.1.10/list.m3u', 'file:///etc/passwd']) {
    const res = await h.post({
      operation: 'COMPLETE',
      displayCode: 'XF-ABCD-1234',
      sessionToken: VALID_TOKEN,
      customerFirstName: 'Alexandre',
      deviceLabel: 'Fire TV',
      platform: 'ANDROID',
      sourceName: 'Bad',
      initialScreens: 1,
      sourceType: 'M3U',
      sourceUrl: badUrl,
    });
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'INVALID_M3U_PLAYLIST_URL');
  }
  assert.equal(h.rpcCalls.length, 0);
});

// 3. Self-activation via Xtream (positive + canonical fingerprint anti-trial-bypass + negatives)
await test('FLOW3_SELF_ACTIVATION_XTREAM_SUCCESS_AND_ANTI_TRIAL_FINGERPRINT', async () => {
  const h = createHarness();
  const res = await h.post({
    operation: 'COMPLETE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    customerFirstName: 'Alexandre',
    deviceLabel: 'Fire TV Sala',
    platform: 'ANDROID',
    sourceName: 'Fonte Xtream',
    initialScreens: 1,
    sourceType: 'XTREAM',
    scheme: 'http',
    endpoint: 'cdn2.provider.example',
    port: 8080,
    username: 'user99',
    password: 'secret-password-99',
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(h.getActiveSource().activeSourceType, 'XTREAM');
  const completeRpc = h.rpcCalls.find((c) => c.name === 'rpc_public_complete_single_device');
  assert.equal(completeRpc.params.p_source_type, 'XTREAM');

  // Prove Xtream and M3U get.php produce the EXACT same anti-trial-repeat fingerprint!
  const fpXtream = await signalPolicy.signalFingerprint(
    { endpoint: 'http://cdn2.provider.example:8080', username: 'user99', password: 'secret-password-99' },
    'XTREAM',
    VAULT_KEY_BYTES,
  );
  const fpM3u = await signalPolicy.signalFingerprint(
    { playlistUrl: 'http://cdn2.provider.example:8080/get.php?username=user99&password=secret-password-99&type=m3u_plus&output=ts' },
    'M3U',
    VAULT_KEY_BYTES,
  );
  assert.equal(fpXtream, fpM3u);
  assert.equal(completeRpc.params.p_fingerprint, fpXtream);
});

await test('FLOW3_SELF_ACTIVATION_XTREAM_BLOCKS_SSRF_AND_EMPTY_CREDS', async () => {
  const h = createHarness();
  const ssrf = await h.post({
    operation: 'COMPLETE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    customerFirstName: 'Alexandre',
    deviceLabel: 'Fire TV',
    platform: 'ANDROID',
    sourceName: 'Bad Xtream',
    initialScreens: 1,
    sourceType: 'XTREAM',
    endpoint: 'http://127.0.0.1:8080',
    username: 'u',
    password: 'p',
  });
  assert.equal(ssrf.body.code, 'INVALID_XTREAM_ENDPOINT');

  const emptyCred = await h.post({
    operation: 'COMPLETE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    customerFirstName: 'Alexandre',
    deviceLabel: 'Fire TV',
    platform: 'ANDROID',
    sourceName: 'Bad Xtream',
    initialScreens: 1,
    sourceType: 'XTREAM',
    endpoint: 'https://provider.example.com',
    username: 'u',
    password: '',
  });
  assert.equal(emptyCred.body.code, 'INVALID_XTREAM_CREDENTIALS');
});

// 4. Connection test (TEST_SOURCE) + Autonomous source replacement (REPLACE_SOURCE)
await test('FLOW4_TEST_SOURCE_REQUIRES_SESSION_AND_NEVER_MUTATES_STATE', async () => {
  const hUnauth = createHarness({ preflightResult: { success: false, code: 'ACTIVATION_SESSION_EXPIRED' } });
  const unauth = await hUnauth.post({
    operation: 'TEST_SOURCE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    sourceType: 'XTREAM',
    endpoint: 'https://provider.example.com',
    username: 'u',
    password: 'secret-value-never-leak',
  });
  assert.equal(unauth.body.success, false);
  assert.equal(unauth.body.code, 'ACTIVATION_SESSION_EXPIRED');
  assert.equal(hUnauth.validatorCalls.length, 0);

  const hOk = createHarness({ customerId: 'cust-1' });
  const ok = await hOk.post({
    operation: 'TEST_SOURCE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    sourceType: 'XTREAM',
    scheme: 'http',
    endpoint: 'cdn2.provider.example',
    port: 80,
    username: 'u',
    password: 'secret-value-never-leak',
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.success, true);
  assert.equal(hOk.validatorCalls.length, 1);
  assert.equal(hOk.validatorCalls[0].mode, 'XTREAM');
  assert.equal(hOk.getActiveSource().activeSourceId, 'csrc_previous_001');
  assert.ok(!JSON.stringify(ok.body).includes('secret-value-never-leak'));
});

await test('FLOW4_REPLACE_SOURCE_ATOMIC_AND_PRESERVES_PREVIOUS_ON_FAILURE', async () => {
  // Unactivated device cannot use REPLACE_SOURCE
  const hNew = createHarness({ customerId: null });
  const unact = await hNew.post({
    operation: 'REPLACE_SOURCE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    sourceType: 'XTREAM',
    endpoint: 'https://provider.example.com',
    username: 'u',
    password: 'p',
  });
  assert.equal(unact.body.code, 'DEVICE_NOT_ACTIVATED_FOR_REPLACE');
  assert.equal(hNew.getActiveSource().activeSourceId, 'csrc_previous_001');

  // Failed replacement preserves previous active source!
  const hFail = createHarness({ customerId: 'cust-1', replaceRpcError: 'TRIAL_EXPIRED' });
  const failRes = await hFail.post({
    operation: 'REPLACE_SOURCE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    sourceType: 'XTREAM',
    endpoint: 'https://provider.example.com',
    username: 'u',
    password: 'p',
  });
  assert.equal(failRes.body.success, false);
  assert.equal(failRes.body.code, 'TRIAL_EXPIRED');
  assert.equal(hFail.getActiveSource().activeSourceId, 'csrc_previous_001');

  // Successful replacement M3U -> XTREAM -> M3U without creating customer/license/trial
  const hOk = createHarness({ customerId: 'cust-1' });
  const okRes = await hOk.post({
    operation: 'REPLACE_SOURCE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    sourceName: 'Nova Fonte Xtream',
    sourceType: 'XTREAM',
    scheme: 'https',
    endpoint: 'cdn3.provider.example',
    port: 443,
    username: 'u2',
    password: 'p2',
  });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.success, true);
  assert.equal(okRes.body.replaced, true);
  assert.equal(okRes.body.licenseId, 'lic-1');
  assert.equal(hOk.getActiveSource().activeSourceType, 'XTREAM');
  const xtreamSourceId = hOk.getActiveSource().activeSourceId;
  assert.notEqual(xtreamSourceId, 'csrc_previous_001');

  // Swap back XTREAM -> M3U preserving same license and customer
  const backM3u = await hOk.post({
    operation: 'REPLACE_SOURCE',
    displayCode: 'XF-ABCD-1234',
    sessionToken: VALID_TOKEN,
    sourceName: 'Fonte M3U Retorno',
    sourceType: 'M3U',
    sourceUrl: 'https://provider.example.com/returned.m3u',
  });
  assert.equal(backM3u.status, 200);
  assert.equal(backM3u.body.success, true);
  assert.equal(backM3u.body.licenseId, 'lic-1');
  assert.equal(hOk.getActiveSource().activeSourceType, 'M3U');
  assert.notEqual(hOk.getActiveSource().activeSourceId, xtreamSourceId);
});

// 5. Portal routes, entrypoints, and zero AI leaks
await test('PORTALS_AND_ROUTING_CONSOLIDATED_WITHOUT_AI', async () => {
  for (const file of ['ativar.html', 'minha-fonte.html', 'src/manager/ativar-main.tsx', 'src/manager/minha-fonte-main.tsx', 'src/ui/pages/ManageSourcePage.tsx', 'src/ui/pages/SelfActivationPage.css']) {
    assert.ok(fs.existsSync(file), 'Missing portal file: ' + file);
  }
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.equal(vercel.rewrites.find((r) => r.source === '/ativar')?.destination, '/ativar.html');
  assert.equal(vercel.rewrites.find((r) => r.source === '/minha-fonte')?.destination, '/minha-fonte.html');
  assert.equal(vercel.rewrites.find((r) => r.source === '/activate-device')?.destination, '/manager.html');
  const pubPage = fs.readFileSync('src/ui/pages/PublicDeviceActivationPage.tsx', 'utf8');
  assert.ok(pubPage.includes('Testar conexão') && pubPage.includes('XTREAM') && pubPage.includes('handoff'));
  assert.ok(!/SmartPlayback|smart-playback/i.test(pubPage));
});

console.log(`DUAL_ACTIVATION_01_TESTS=${passed}/${passed}_PASS`);
