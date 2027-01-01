import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

function loadHomolog(envMap, delegate) {
  const source = fs.readFileSync('supabase/functions/device-public-activation-homolog/index.ts', 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  const req = (spec) => {
    if (spec === 'jsr:@supabase/functions-js/edge-runtime.d.ts') return {};
    if (spec === '../device-public-activation/index.ts') return { handleDevicePublicActivationHttp: delegate };
    throw new Error('Unexpected import: ' + spec);
  };
  new Function('require', 'module', 'exports', 'Deno', transpiled)(req, mod, mod.exports, {
    env: { get: (k) => envMap[k] },
  });
  return mod.exports.handleHomologDevicePublicActivation;
}

let delegateCalls = 0;
const okDelegate = async () => {
  delegateCalls++;
  return new Response(JSON.stringify({ success: true }), { status: 200 });
};

// 1. Fail-closed when HOMOLOG_ALLOWED_DISPLAY_CODES is explicitly empty; default allows ONLY XF-3PNU-8AAS
{
  delegateCalls = 0;
  const fnEmpty = loadHomolog({ HOMOLOG_ALLOWED_DISPLAY_CODES: '' }, okDelegate);
  const resEmpty = await fnEmpty(new Request('https://homolog.test', {
    method: 'POST',
    body: JSON.stringify({ operation: 'START', displayCode: 'XF-3PNU-8AAS' }),
  }));
  assert.equal(resEmpty.status, 403);
  assert.equal((await resEmpty.json()).code, 'HOMOLOG_ALLOWLIST_NOT_CONFIGURED');
  assert.equal(delegateCalls, 0);

  const fnDefault = loadHomolog({}, okDelegate);
  const resBlocked = await fnDefault(new Request('https://homolog.test', {
    method: 'POST',
    body: JSON.stringify({ operation: 'START', displayCode: 'XF-L4Y4-G9W5' }),
  }));
  assert.equal(resBlocked.status, 403);
  assert.equal((await resBlocked.json()).code, 'HOMOLOG_DEVICE_NOT_ALLOWED');
  assert.equal(delegateCalls, 0);

  const resAllowed = await fnDefault(new Request('https://homolog.test', {
    method: 'POST',
    body: JSON.stringify({ operation: 'START', displayCode: 'XF-3PNU-8AAS' }),
  }));
  assert.equal(resAllowed.status, 200);
  assert.equal(delegateCalls, 1);
  console.log('PASS HOMOLOG_FAIL_CLOSED_WHEN_ALLOWLIST_EMPTY_AND_DEFAULT_SCOPED_TO_XF_3PNU_8AAS');
}

// 2. Rejects any real/non-allowlisted device across ALL operations (0 backend calls)
{
  delegateCalls = 0;
  const fn = loadHomolog({ HOMOLOG_ALLOWED_DISPLAY_CODES: 'XF-TEST-0001,XF-TEST-0002' }, okDelegate);
  for (const op of ['START', 'TEST_SOURCE', 'COMPLETE', 'REPLACE_SOURCE', 'RESUME']) {
    const res = await fn(new Request('https://homolog.test', {
      method: 'POST',
      body: JSON.stringify({ operation: op, displayCode: 'XF-REAL-9999' }),
    }));
    assert.equal(res.status, 403);
    assert.equal((await res.json()).code, 'HOMOLOG_DEVICE_NOT_ALLOWED');
  }
  assert.equal(delegateCalls, 0);
  console.log('PASS HOMOLOG_BLOCKS_NON_ALLOWLISTED_REAL_DEVICES');
}

// 3. Enforces optional HOMOLOG_ACCESS_TOKEN when configured
{
  delegateCalls = 0;
  const fn = loadHomolog({ HOMOLOG_ALLOWED_DISPLAY_CODES: 'XF-TEST-0001', HOMOLOG_ACCESS_TOKEN: 'tok-homolog-123' }, okDelegate);
  const bad = await fn(new Request('https://homolog.test', {
    method: 'POST',
    body: JSON.stringify({ operation: 'START', displayCode: 'XF-TEST-0001' }),
  }));
  assert.equal(bad.status, 403);
  assert.equal((await bad.json()).code, 'HOMOLOG_TOKEN_REQUIRED');
  assert.equal(delegateCalls, 0);

  const ok = await fn(new Request('https://homolog.test', {
    method: 'POST',
    headers: { 'x-xandeflix-homolog-token': 'tok-homolog-123' },
    body: JSON.stringify({ operation: 'START', displayCode: 'XF-TEST-0001' }),
  }));
  assert.equal(ok.status, 200);
  assert.equal(delegateCalls, 1);
  console.log('PASS HOMOLOG_ALLOWS_ONLY_ALLOWLISTED_TEST_DEVICE_WITH_TOKEN');
}

// 4. Preview Admin RPC Scope Guard (blocks mutations to real clients/devices/licenses outside allowlist)
{
  const src = fs.readFileSync('src/control-plane/client/manager-remote-control-plane-authority.ts', 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  globalThis.__XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__ = 'XF-TEST-0001';
  try {
    new Function('require', 'module', 'exports', transpiled)(() => ({}), mod, mod.exports);
    // Read-only RPC allowed
    mod.exports.assertRemoteWriteAllowed('rpc_manager_list_users', {});
    // Allowlisted test device mutation allowed
    mod.exports.assertRemoteWriteAllowed('rpc_manager_approve_device_activation', { p_display_code: 'XF-TEST-0001' });
    // Real device mutation BLOCKED
    assert.throws(
      () => mod.exports.assertRemoteWriteAllowed('rpc_manager_approve_device_activation', { p_display_code: 'XF-REAL-9999' }),
      /LOCAL_HOMOLOGATION_WRITE_LOCK/,
    );
    // Global/non-device production mutation BLOCKED
    assert.throws(
      () => mod.exports.assertRemoteWriteAllowed('rpc_manager_delete_device_permanently', { p_device_id: 'dev-real-1' }),
      /LOCAL_HOMOLOGATION_WRITE_LOCK/,
    );
    console.log('PASS PREVIEW_ADMIN_RPC_SCOPE_GUARD_ISOLATES_REAL_DATA');
  } finally {
    delete globalThis.__XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__;
  }
}

console.log('DUAL_ACTIVATION_HOMOLOG_GUARD_TESTS=4/4_PASS');
