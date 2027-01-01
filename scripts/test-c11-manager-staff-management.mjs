import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();

function compileTs(relPath, mocks = {}) {
  const fullPath = path.resolve(ROOT, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const js = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', js);
  fn((spec) => {
    if (spec in mocks) return mocks[spec];
    throw new Error(`Unexpected import in ${relPath}: ${spec}`);
  }, mod, mod.exports);
  return mod.exports;
}

const authorityMod = compileTs('src/control-plane/client/manager-remote-control-plane-authority.ts', {});
const accessMod = compileTs('src/debug/manager/manager-access.ts', {
  '../../control-plane/client/manager-remote-control-plane-authority.ts': authorityMod,
});

const {
  SupabaseManagerRemoteControlPlaneAuthority,
  sanitizeManagerErrorMessage,
  FULL_MANAGER_PERMISSIONS,
} = authorityMod;

const {
  managerSections,
  managerSubsections,
  hasManagerPermission,
  normalizePermissionToggle,
  MANAGER_PERMISSION_DEFINITIONS,
  MANAGER_PERMISSION_PRESETS,
} = accessMod;

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

await test('MASTER_SEES_ALL_5_UNIFIED_SECTIONS_SUBSECTIONS_AND_PERMISSIONS', () => {
  const master = { userId: 'u-master', role: 'MASTER' };
  const sections = managerSections(master).map((s) => s.id);
  assert.deepEqual(sections, ['ATIVACAO', 'CLIENTES', 'DISPOSITIVOS', 'AUDITORIA', 'SISTEMA']);
  assert.deepEqual(managerSubsections(master, 'ATIVACAO').map((s) => s.id), ['ACTIVATE', 'LINK', 'REACTIVATIONS']);
  assert.deepEqual(managerSubsections(master, 'CLIENTES').map((s) => s.id), ['CONTAS', 'LICENCAS']);
  assert.deepEqual(managerSubsections(master, 'DISPOSITIVOS').map((s) => s.id), ['FONTES']);
  assert.deepEqual(managerSubsections(master, 'AUDITORIA').map((s) => s.id), ['COMERCIAL', 'ATIVACOES', 'INSTALACOES']);
  assert.deepEqual(managerSubsections(master, 'SISTEMA').map((s) => s.id), ['GESTORES', 'ATUALIZACOES', 'CONFIGURACOES']);
  for (const def of MANAGER_PERMISSION_DEFINITIONS) {
    assert.equal(hasManagerPermission(master, def.key), true);
  }
});

await test('LEGACY_ADMIN_WITHOUT_PERMISSIONS_OBJECT_KEEPS_BACKWARD_COMPAT', () => {
  const legacyAdmin = { userId: 'u-admin', role: 'ADMIN' };
  const sections = managerSections(legacyAdmin).map((s) => s.id);
  assert.deepEqual(sections, ['ATIVACAO', 'CLIENTES', 'DISPOSITIVOS', 'AUDITORIA']);
  assert.ok(!sections.includes('SISTEMA'));
  assert.deepEqual(managerSubsections(legacyAdmin, 'SISTEMA'), []);
  assert.deepEqual(managerSubsections(legacyAdmin, 'CLIENTES').map((s) => s.id), ['CONTAS', 'LICENCAS']);
  assert.deepEqual(managerSubsections(legacyAdmin, 'DISPOSITIVOS').map((s) => s.id), ['FONTES']);
  assert.deepEqual(managerSubsections(legacyAdmin, 'AUDITORIA').map((s) => s.id), ['COMERCIAL', 'ATIVACOES', 'INSTALACOES']);
});

await test('GRANULAR_ADMIN_SEES_ONLY_PERMITTED_SECTIONS_AND_SUBSECTIONS', () => {
  const activationPreset = MANAGER_PERMISSION_PRESETS.find((p) => p.id === 'ACTIVATION_ONLY');
  assert.ok(activationPreset);
  const restricted = { userId: 'u-reseller', role: 'ADMIN', permissions: activationPreset.permissions };
  const sections = managerSections(restricted).map((s) => s.id);
  assert.deepEqual(sections, ['ATIVACAO', 'CLIENTES', 'AUDITORIA']);
  assert.deepEqual(managerSubsections(restricted, 'CLIENTES').map((s) => s.id), ['CONTAS']);
  assert.deepEqual(managerSubsections(restricted, 'DISPOSITIVOS'), []);
  assert.deepEqual(managerSubsections(restricted, 'AUDITORIA').map((s) => s.id), ['INSTALACOES']);
  assert.deepEqual(managerSubsections(restricted, 'SISTEMA'), []);
  assert.equal(hasManagerPermission(restricted, 'canManageLicenses'), false);
  assert.equal(hasManagerPermission(restricted, 'canSuspendRevokeLicenses'), false);
  assert.equal(hasManagerPermission(restricted, 'canManageSources'), false);
  assert.equal(hasManagerPermission(restricted, 'canViewAudit'), false);

  const supportPreset = MANAGER_PERMISSION_PRESETS.find((p) => p.id === 'SUPPORT_READONLY');
  assert.ok(supportPreset);
  const support = { userId: 'u-support', role: 'ADMIN', permissions: supportPreset.permissions };
  assert.deepEqual(managerSections(support).map((s) => s.id), ['AUDITORIA']);
  assert.deepEqual(managerSubsections(support, 'AUDITORIA').map((s) => s.id), ['COMERCIAL', 'ATIVACOES', 'INSTALACOES']);
  assert.deepEqual(managerSubsections(support, 'CLIENTES'), []);
});

await test('SUSPEND_REVOKE_REQUIRES_MANAGE_LICENSES', () => {
  const inconsistent = {
    userId: 'u-reseller-2',
    role: 'ADMIN',
    permissions: {
      ...FULL_MANAGER_PERMISSIONS,
      canManageLicenses: false,
      canSuspendRevokeLicenses: true,
    },
  };
  assert.equal(hasManagerPermission(inconsistent, 'canSuspendRevokeLicenses'), false);

  const toggledOff = normalizePermissionToggle(FULL_MANAGER_PERMISSIONS, 'canManageLicenses', false);
  assert.equal(toggledOff.canManageLicenses, false);
  assert.equal(toggledOff.canSuspendRevokeLicenses, false);

  const toggledOn = normalizePermissionToggle(toggledOff, 'canSuspendRevokeLicenses', true);
  assert.equal(toggledOn.canManageLicenses, true);
  assert.equal(toggledOn.canSuspendRevokeLicenses, true);
});

await test('REMOTE_AUTHORITY_PARSES_PROFILE_STAFF_AND_INVOKES_EDGE_FUNCTION', async () => {
  const calls = [];
  const fakeClient = {
    auth: {
      async getSession() {
        return { data: { session: { user: { id: '11111111-1111-1111-1111-111111111111' } } }, error: null };
      },
      async signInWithPassword() {
        return { data: { session: null }, error: null };
      },
      async signOut() {
        return { error: null };
      },
    },
    async rpc(name, params) {
      calls.push({ kind: 'rpc', name, params });
      if (name === 'rpc_manager_access_profile') {
        return {
          data: {
            userId: '11111111-1111-1111-1111-111111111111',
            role: 'ADMIN',
            displayName: 'Revenda Norte',
            permissions: {
              canActivateDevices: true,
              canManageCustomers: true,
              canManageLicenses: false,
              canSuspendRevokeLicenses: true,
              canManageSources: false,
              canViewDevicesInstallations: true,
              canViewAudit: false,
            },
          },
          error: null,
        };
      }
      if (name === 'rpc_manager_list_staff') {
        return {
          data: [
            {
              userId: '22222222-2222-2222-2222-222222222222',
              username: 'revenda@example.test',
              displayName: 'Revenda Sul',
              role: 'ADMIN',
              status: 'ACTIVE',
              customerCount: 4,
              sourceCount: 2,
              hasAuditHistory: true,
              permissions: {
                canActivateDevices: true,
                canManageCustomers: true,
                canManageLicenses: true,
                canSuspendRevokeLicenses: false,
                canManageSources: true,
                canViewDevicesInstallations: true,
                canViewAudit: false,
              },
            },
          ],
          error: null,
        };
      }
      return { data: null, error: { message: 'UNKNOWN_RPC' } };
    },
    functions: {
      async invoke(fnName, options) {
        calls.push({ kind: 'fn', fnName, body: options.body });
        if (options.body.action === 'CREATE_STAFF') {
          return {
            data: {
              success: true,
              userId: '33333333-3333-3333-3333-333333333333',
              username: options.body.email,
              displayName: options.body.displayName || null,
              role: 'ADMIN',
              status: 'ACTIVE',
              permissions: options.body.permissions,
              recoveryEmailSent: false,
            },
            error: null,
          };
        }
        if (options.body.action === 'TRANSFER_PORTFOLIO') {
          return {
            data: { success: true, transferredCustomers: 4, transferredSources: 2, transferredApprovals: 1 },
            error: null,
          };
        }
        if (options.body.action === 'DELETE_STAFF') {
          return { data: { success: false, code: 'STAFF_HAS_OWNED_RESOURCES' }, error: null };
        }
        return { data: { success: true, status: 'DISABLED', displayName: null, permissions: FULL_MANAGER_PERMISSIONS }, error: null };
      },
    },
  };

  const authority = new SupabaseManagerRemoteControlPlaneAuthority(fakeClient);
  const profile = await authority.getAccessProfile();
  assert.equal(profile.role, 'ADMIN');
  assert.equal(profile.displayName, 'Revenda Norte');
  assert.equal(profile.permissions.canManageLicenses, false);
  assert.equal(profile.permissions.canSuspendRevokeLicenses, false);

  const staff = await authority.listStaff();
  assert.equal(staff.length, 1);
  assert.equal(staff[0].customerCount, 4);
  assert.equal(staff[0].sourceCount, 2);
  assert.equal(staff[0].hasAuditHistory, true);
  assert.equal(staff[0].permissions.canSuspendRevokeLicenses, false);

  const created = await authority.createStaff({
    email: 'novo@example.test',
    displayName: 'Novo Revendedor',
    passwordMode: 'INITIAL_PASSWORD',
    password: 'StrongPassword123',
    permissions: FULL_MANAGER_PERMISSIONS,
  });
  assert.equal(created.success, true);
  assert.equal(created.username, 'novo@example.test');

  const transferred = await authority.transferStaffPortfolio(
    '22222222-2222-2222-2222-222222222222',
    '11111111-1111-1111-1111-111111111111',
    'Handover',
  );
  assert.equal(transferred.transferredCustomers, 4);
  assert.equal(transferred.transferredSources, 2);

  await assert.rejects(
    () => authority.deleteStaff('22222222-2222-2222-2222-222222222222', 'revenda@example.test'),
    (err) => {
      assert.match(sanitizeManagerErrorMessage(err), /Transfira todos os clientes e fontes/);
      return true;
    },
  );
  assert.match(sanitizeManagerErrorMessage(new Error('MANAGER_PERMISSION_DENIED')), /nao possui permissao/);
  assert.match(sanitizeManagerErrorMessage(new Error('MASTER_TARGET_PROTECTED')), /MASTER sao protegidas/);
});

await test('MIGRATION_AND_EDGE_FUNCTION_SECURITY_INVARIANTS', () => {
  const migration =
    fs.readFileSync(
      path.resolve(ROOT, 'supabase/migrations/20270101074050_c11_manager_staff_granular_permissions.sql'),
      'utf8',
    ) +
    '\n' +
    fs.readFileSync(
      path.resolve(ROOT, 'supabase/migrations/20270101074202_c11_manager_staff_audit_history_fix.sql'),
      'utf8',
    );
  assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /REVOKE ALL ON TABLE private\.manager_admin_permissions FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /pg_advisory_xact_lock\(hashtextextended\('manager-staff-write', 0\)\)/);
  assert.match(migration, /MANAGER_PERMISSION_DENIED/);
  assert.match(migration, /MASTER_TARGET_PROTECTED/);
  assert.match(migration, /STAFF_HAS_OWNED_RESOURCES/);
  assert.match(migration, /STAFF_DELETE_CONFIRMATION_REQUIRED/);
  assert.match(migration, /'STAFF_CREATED'/);
  assert.match(migration, /'STAFF_PORTFOLIO_TRANSFERRED'/);
  assert.match(migration, /'STAFF_DELETED'/);

  const edgeFn = fs.readFileSync(
    path.resolve(ROOT, 'supabase/functions/manager-staff-admin/index.ts'),
    'utf8',
  );
  assert.match(edgeFn, /profile\.role !== "MASTER"/);
  assert.match(edgeFn, /"Cache-Control": "no-store"/);
  assert.match(edgeFn, /serviceClient\.auth\.admin\.deleteUser\(newUserId\)/);
  assert.match(edgeFn, /ban_duration: "876000h"/);
  assert.match(edgeFn, /serviceClient\.auth\.admin\.signOut\(targetUserId, "global"\)/);
  assert.doesNotMatch(edgeFn, /console\.log\(.*password/i);

  const validatorFn = fs.readFileSync(
    path.resolve(ROOT, 'supabase/functions/manager-source-validate/index.ts'),
    'utf8',
  );
  assert.match(validatorFn, /canManageSources !== true && perms\.canActivateDevices !== true/);
});

console.log(`C11_MANAGER_STAFF_MANAGEMENT_TESTS=${passed}/${passed}_PASS (isolated mocks; no live backend writes)`);
