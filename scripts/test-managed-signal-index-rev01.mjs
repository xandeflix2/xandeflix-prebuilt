import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const keyBytes = new Uint8Array(32).fill(11);
const managerId = '22222222-2222-4222-8222-222222222222';
const licenseId = '33333333-3333-4333-8333-333333333333';
const env = {
  SOURCE_VAULT_KEY_V1: Buffer.from(keyBytes).toString('base64'),
  SUPABASE_URL: 'https://fixture.invalid',
  SUPABASE_ANON_KEY: 'synthetic-anon-key',
  SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service-role-key',
};
globalThis.Deno = { env: { get: (name) => env[name] } };

function compile(filePath, ports = {}) {
  const mod = { exports: {} };
  const output = ts.transpileModule(fs.readFileSync(filePath, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'module', 'exports', output)(
    (name) => {
      if (name.includes('edge-runtime')) return {};
      if (name in ports) return ports[name];
      throw new Error('Missing port ' + name);
    },
    mod,
    mod.exports,
  );
  return mod.exports;
}

const policy = compile('supabase/functions/_shared/signal-policy.ts');

async function decryptEnvelope(p, version) {
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt']);
  const protocol = p.p_source_type || p.p_protocol || p.protocol;
  const sourceId = p.p_source_id || p.sourceId;
  const nonce = p.p_nonce || p.nonce;
  const ciphertext = p.p_ciphertext || p.ciphertext;
  const authTag = p.p_auth_tag || p.authTag;
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: Buffer.from(nonce, 'hex'), additionalData: new TextEncoder().encode(`${sourceId}\0${version}\0${protocol}`), tagLength: 128 },
    key,
    Buffer.from(ciphertext + authTag, 'hex'),
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

function createTransactionalDbSimulator(opts = {}) {
  const managedSources = new Map();
  const vault = new Map();
  const signalIndex = new Map();
  const rpcLog = [];
  let lockHeld = false;

  async function runTx(fn) {
    while (lockHeld) await new Promise((r) => setTimeout(r, 1));
    lockHeld = true;
    const snapSources = new Map(Array.from(managedSources.entries()).map(([k, v]) => [k, { ...v }]));
    const snapVault = new Map(vault);
    const snapIndex = new Map(signalIndex);
    try {
      return await fn();
    } catch (err) {
      // Full transactional rollback
      managedSources.clear();
      for (const [k, v] of snapSources) managedSources.set(k, v);
      vault.clear();
      for (const [k, v] of snapVault) vault.set(k, v);
      signalIndex.clear();
      for (const [k, v] of snapIndex) signalIndex.set(k, v);
      throw err;
    } finally {
      lockHeld = false;
    }
  }

  function upsertIndexAtomic(kind, sourceId, version, fingerprint) {
    if (!/^[0-9a-f]{64}$/.test(fingerprint || '')) throw new Error('SOURCE_POLICY_REQUIRED');
    if (opts.failOnIndexWrite) throw new Error('SOURCE_POLICY_UNAVAILABLE');
    const key = `${kind}:${sourceId}:${version}`;
    if (signalIndex.has(key)) {
      if (signalIndex.get(key) !== fingerprint) throw new Error('SIGNAL_INDEX_FINGERPRINT_CONFLICT');
      return;
    }
    signalIndex.set(key, fingerprint);
  }

  function makeClient(isServiceRole) {
    return {
      auth: {
        async getUser() {
          return { data: { user: { id: managerId } }, error: null };
        },
      },
      async rpc(name, args) {
        rpcLog.push({ isServiceRole, name, args });
        if (name === 'rpc_manager_get_license_detail') {
          return {
            data: {
              success: true,
              license: { id: licenseId, mode: opts.licenseMode || 'MANAGED' },
              editorSnapshot: 'a'.repeat(64),
            },
            error: null,
          };
        }
        if (name === 'rpc_manager_complete_device_activation') {
          // EXISTING_CUSTOMER path (p_ciphertext === null)
          return {
            data: {
              success: true,
              deviceId: 'dev-1',
              displayCode: args.p_display_code,
              customerId: args.p_customer_id,
              licenseId,
              sourceId: 'src_existing12345678',
              deviceAuthorizationState: 'AUTHORIZED',
              sourceBindingStatus: 'ACTIVE',
              licenseStatus: 'ACTIVE',
              sourceResolution: 'SOURCE_READY',
            },
            error: null,
          };
        }
        if (name === 'rpc_signal_managed_vault_write') {
          if (!isServiceRole) return { data: null, error: { message: 'permission denied for function rpc_signal_managed_vault_write' } };
          try {
            const data = await runTx(async () => {
              const op = args.p_operation;
              const p = args.p_payload;
              const fp = args.p_fingerprint;
              if (op === 'CREATE_MANAGED_SOURCE_WITH_CONFIG') {
                if (managedSources.has(p.p_source_id)) throw new Error('SOURCE_ALREADY_EXISTS');
                managedSources.set(p.p_source_id, { sourceId: p.p_source_id, name: p.p_name, sourceType: p.p_source_type, version: 1, status: 'ACTIVE', vaultStatus: 'CONFIGURED' });
                vault.set(`MANAGED:${p.p_source_id}:1`, p);
                upsertIndexAtomic('MANAGED', p.p_source_id, 1, fp);
                return { success: true, source: managedSources.get(p.p_source_id) };
              }
              if (op === 'UPDATE_MANAGED_SOURCE_CONFIG') {
                const existing = managedSources.get(p.p_source_id);
                if (!existing) throw new Error('SOURCE_NOT_FOUND');
                if (existing.version !== p.p_expected_source_version) throw new Error('VERSION_CONFLICT');
                const nextVersion = existing.version + 1;
                const updated = { ...existing, name: p.p_name, sourceType: p.p_source_type, version: nextVersion };
                managedSources.set(p.p_source_id, updated);
                vault.set(`MANAGED:${p.p_source_id}:${nextVersion}`, p);
                upsertIndexAtomic('MANAGED', p.p_source_id, nextVersion, fp);
                return { success: true, source: updated };
              }
              if (op === 'REPLACE_LICENSE_SOURCE') {
                const kind = p.p_source_id.startsWith('csrc_') ? 'CUSTOMER' : 'MANAGED';
                vault.set(`${kind}:${p.p_source_id}:1`, p);
                upsertIndexAtomic(kind, p.p_source_id, 1, fp);
                return { success: true, sourceId: p.p_source_id, sourceVersion: 1 };
              }
              if (op === 'SAVE_LICENSE_EDITS') {
                const src = p.p_changes.source;
                const kind = src.sourceId.startsWith('csrc_') ? 'CUSTOMER' : 'MANAGED';
                vault.set(`${kind}:${src.sourceId}:1`, src);
                upsertIndexAtomic(kind, src.sourceId, 1, fp);
                return { success: true };
              }
              if (op === 'ACTIVATE_SOURCE_FOR_DEVICE') {
                const act = p.p_activation;
                const kind = act.p_source_id.startsWith('csrc_') ? 'CUSTOMER' : 'MANAGED';
                managedSources.set(act.p_source_id, { sourceId: act.p_source_id, name: act.p_display_name, sourceType: act.p_source_type, version: 1, status: 'ACTIVE', vaultStatus: 'CONFIGURED' });
                vault.set(`${kind}:${act.p_source_id}:1`, act);
                upsertIndexAtomic(kind, act.p_source_id, 1, fp);
                return {
                  success: true,
                  deviceId: 'dev-new',
                  displayCode: act.p_display_code,
                  customerId: '44444444-4444-4444-8444-444444444444',
                  licenseId,
                  sourceId: act.p_source_id,
                  deviceAuthorizationState: 'AUTHORIZED',
                  sourceBindingStatus: 'ACTIVE',
                  licenseStatus: 'ACTIVE',
                  sourceResolution: 'SOURCE_READY',
                };
              }
              throw new Error('INVALID_REQUEST');
            });
            return { data, error: null };
          } catch (err) {
            return { data: null, error: { message: err.message } };
          }
        }
        return { data: null, error: { message: 'SOURCE_POLICY_REQUIRED' } };
      },
    };
  }

  return {
    managedSources,
    vault,
    signalIndex,
    rpcLog,
    upsertIndexAtomic,
    createClient(_url, key) {
      return makeClient(key === env.SUPABASE_SERVICE_ROLE_KEY);
    },
  };
}

function makeHandler(sim) {
  return compile('supabase/functions/managed-source-vault-admin/index.ts', {
    'npm:@supabase/supabase-js@2.116.0': { createClient: sim.createClient },
    '../_shared/signal-policy.ts': policy,
  }).handleManagedSourceVaultAdmin;
}

const req = (body) => new Request('https://fixture.invalid/managed-source-vault-admin', {
  method: 'POST',
  headers: { Authorization: 'Bearer synthetic-manager-jwt', 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const xtreamConfig = { endpoint: 'https://provider.synthetic.invalid', username: 'u1', password: 'p1' };
const m3uConfig = { playlistUrl: 'https://provider.synthetic.invalid/get.php?username=u1&password=p1&type=m3u_plus' };

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

await test('CREATE_AND_UPDATE_MANAGED_ATOMIC_VAULT_AND_INDEX_IGNORING_CLIENT_FINGERPRINT', async () => {
  const sim = createTransactionalDbSimulator();
  const handle = makeHandler(sim);
  const expectedFp = await policy.signalFingerprint(xtreamConfig, 'XTREAM', keyBytes);

  // Client attempts to inject an arbitrary fingerprint — MUST be ignored!
  const createRes = await handle(req({
    operation: 'CREATE_MANAGED_SOURCE_WITH_CONFIG',
    name: 'Fonte Managed A',
    protocol: 'XTREAM',
    sourceConfig: xtreamConfig,
    fingerprint: 'f'.repeat(64),
  }));
  const created = await createRes.json();
  assert.equal(createRes.status, 200);
  assert.equal(created.success, true);
  assert.equal(created.sourceVersion, 1);
  assert.doesNotMatch(JSON.stringify(created), /fingerprint|password|ciphertext|provider\.synthetic/);
  assert.equal(sim.signalIndex.get(`MANAGED:${created.sourceId}:1`), expectedFp);
  assert.equal(sim.rpcLog.at(-1).isServiceRole, true);
  assert.equal(sim.rpcLog.at(-1).name, 'rpc_signal_managed_vault_write');
  const decodedV1 = await decryptEnvelope(sim.vault.get(`MANAGED:${created.sourceId}:1`), 1);
  assert.equal(decodedV1.username, 'u1');

  // Update v1 -> v2 with equivalent M3U URL produces identical canonical HMAC fingerprint!
  const updateRes = await handle(req({
    operation: 'UPDATE_MANAGED_SOURCE_CONFIG',
    sourceId: created.sourceId,
    expectedVersion: 1,
    name: 'Fonte Managed A v2',
    protocol: 'M3U',
    sourceConfig: m3uConfig,
  }));
  const updated = await updateRes.json();
  assert.equal(updateRes.status, 200);
  assert.equal(updated.sourceVersion, 2);
  assert.equal(sim.signalIndex.get(`MANAGED:${created.sourceId}:2`), expectedFp);
  const decodedV2 = await decryptEnvelope(sim.vault.get(`MANAGED:${created.sourceId}:2`), 2);
  assert.equal(decodedV2.playlistUrl, m3uConfig.playlistUrl);
});

await test('CONCURRENT_UPDATES_ENFORCE_VERSION_CONFLICT_WITHOUT_ORPHANS', async () => {
  const sim = createTransactionalDbSimulator();
  const handle = makeHandler(sim);
  const created = await (await handle(req({
    operation: 'CREATE_MANAGED_SOURCE_WITH_CONFIG',
    name: 'Concurrent Source',
    protocol: 'XTREAM',
    sourceConfig: xtreamConfig,
  }))).json();

  const [r1, r2] = await Promise.all([
    handle(req({ operation: 'UPDATE_MANAGED_SOURCE_CONFIG', sourceId: created.sourceId, expectedVersion: 1, name: 'W1', protocol: 'XTREAM', sourceConfig: xtreamConfig })).catch((e) => e),
    handle(req({ operation: 'UPDATE_MANAGED_SOURCE_CONFIG', sourceId: created.sourceId, expectedVersion: 1, name: 'W2', protocol: 'XTREAM', sourceConfig: { ...xtreamConfig, username: 'u2' } })).catch((e) => e),
  ]);
  const statuses = [r1 instanceof Response ? r1.status : 409, r2 instanceof Response ? r2.status : 409].sort();
  assert.deepEqual(statuses, [200, 409]);
  assert.equal(sim.vault.size, 2);
  assert.equal(sim.signalIndex.size, 2);
});

await test('INDEX_WRITE_FAILURE_ROLLS_BACK_ENTIRE_TRANSACTION_ZERO_ORPHANS', async () => {
  const sim = createTransactionalDbSimulator({ failOnIndexWrite: true });
  const handle = makeHandler(sim);
  await assert.rejects(
    handle(req({ operation: 'CREATE_MANAGED_SOURCE_WITH_CONFIG', name: 'Rollback Test', protocol: 'XTREAM', sourceConfig: xtreamConfig })),
    /SOURCE_POLICY_UNAVAILABLE/,
  );
  assert.equal(sim.managedSources.size, 0, 'managed_sources must roll back');
  assert.equal(sim.vault.size, 0, 'vault must roll back');
  assert.equal(sim.signalIndex.size, 0, 'signal_source_index must remain clean');
});

await test('IDEMPOTENT_INDEX_UPSERT_AND_FINGERPRINT_CONFLICT_PROTECTION', async () => {
  const sim = createTransactionalDbSimulator();
  const fpA = await policy.signalFingerprint(xtreamConfig, 'XTREAM', keyBytes);
  const fpB = await policy.signalFingerprint({ ...xtreamConfig, username: 'other' }, 'XTREAM', keyBytes);
  sim.upsertIndexAtomic('MANAGED', 'src_idem123', 1, fpA);
  // Same fingerprint on same (kind, sourceId, version) is idempotent
  sim.upsertIndexAtomic('MANAGED', 'src_idem123', 1, fpA);
  assert.equal(sim.signalIndex.get('MANAGED:src_idem123:1'), fpA);
  // Conflicting fingerprint on same version fails closed
  assert.throws(() => sim.upsertIndexAtomic('MANAGED', 'src_idem123', 1, fpB), /SIGNAL_INDEX_FINGERPRINT_CONFLICT/);
});

await test('REPLACE_LICENSE_SOURCE_AND_SAVE_LICENSE_EDITS_INDEX_BOTH_MANAGED_AND_CUSTOMER', async () => {
  const simManaged = createTransactionalDbSimulator({ licenseMode: 'MANAGED' });
  const hManaged = makeHandler(simManaged);
  const r1 = await (await hManaged(req({
    operation: 'REPLACE_LICENSE_SOURCE',
    licenseId,
    expectedSources: [],
    name: 'Replaced Managed',
    protocol: 'XTREAM',
    sourceConfig: xtreamConfig,
  }))).json();
  assert.equal(r1.success, true);
  assert.match(r1.sourceId, /^src_/);
  assert.equal(simManaged.signalIndex.size, 1);

  const simCustomer = createTransactionalDbSimulator({ licenseMode: 'SELF_SERVICE' });
  const hCustomer = makeHandler(simCustomer);
  const r2 = await (await hCustomer(req({
    operation: 'SAVE_LICENSE_EDITS',
    licenseId,
    expectedSnapshot: 'a'.repeat(64),
    changes: { devices: [] },
    source: { expectedSources: [], name: 'Replaced Customer', protocol: 'M3U', sourceConfig: m3uConfig },
  }))).json();
  assert.equal(r2.success, true);
  assert.equal(simCustomer.signalIndex.size, 1);
  assert.ok([...simCustomer.signalIndex.keys()][0].startsWith('CUSTOMER:csrc_'));
});

await test('ADMIN_ACTIVATION_NEW_CUSTOMER_INDEXES_ATOMICALLY_AND_EXISTING_REUSES', async () => {
  const sim = createTransactionalDbSimulator();
  const handle = makeHandler(sim);
  const resNew = await (await handle(req({
    operation: 'ACTIVATE_SOURCE_FOR_DEVICE',
    flowMode: 'NEW_CUSTOMER',
    displayCode: 'XF-AAAA-1111',
    activationKey: '123456',
    newCustomerName: 'Cliente Novo',
    name: 'Fonte Nova',
    protocol: 'XTREAM',
    sourceConfig: xtreamConfig,
  }))).json();
  assert.equal(resNew.success, true);
  assert.equal(resNew.sourceReused, false);
  assert.equal(sim.signalIndex.size, 1);
  assert.ok(sim.signalIndex.has(`MANAGED:${resNew.sourceId}:1`));

  const resExisting = await (await handle(req({
    operation: 'ACTIVATE_SOURCE_FOR_DEVICE',
    flowMode: 'EXISTING_CUSTOMER',
    displayCode: 'XF-BBBB-2222',
    activationKey: '654321',
    customerId: '44444444-4444-4444-8444-444444444444',
    existingDeviceCode: 'XF-AAAA-1111',
  }))).json();
  assert.equal(resExisting.success, true);
  assert.equal(resExisting.sourceReused, true);
  assert.equal(sim.signalIndex.size, 1, 'EXISTING_CUSTOMER must not create duplicate index entries');
});

await test('SQL_MIGRATION_ENFORCES_SERVICE_ROLE_ONLY_AND_FAIL_CLOSED_STUBS', async () => {
  const sql = fs.readFileSync('supabase/migrations/20261230151953_c11_atomic_managed_signal_index.sql', 'utf8');
  assert.match(sql, /CREATE OR REPLACE FUNCTION private\.signal_index_upsert_atomic/);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.rpc_signal_managed_vault_write/);
  assert.match(sql, /pg_advisory_xact_lock\(hashtextextended\('signal-policy-write', 0\)\)/);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.rpc_signal_managed_vault_write[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.rpc_signal_managed_vault_write[\s\S]*TO service_role/);
  assert.match(sql, /SIGNAL_INDEX_FINGERPRINT_CONFLICT/);
  assert.match(sql, /p_license_id UUID DEFAULT NULL/, 'Must preserve PG 17.6 DEFAULT NULL signature');
  assert.doesNotMatch(sql, /xandeflix\.atomic_signal_write/, 'Must not rely on custom GUC as authorization boundary');
  assert.doesNotMatch(sql, /rpc_signal_index_pending/, 'Must not trigger global backfill inside managed write migration');

  const stubSql = fs.readFileSync('supabase/migrations/20261230110000_c11_atomic_managed_signal_index.sql', 'utf8');
  assert.match(stubSql, /20261230151953_c11_atomic_managed_signal_index\.sql/);
  assert.doesNotMatch(stubSql, /CREATE OR REPLACE FUNCTION/, 'Superseded 20261230110000 stub must be a safe no-op');
});

console.log(`MANAGED_SIGNAL_INDEX_REV01_TESTS=${passed}/7_PASS`);
