/**
 * Automated verification for C11 30-day customer inactivity visibility & auto-suspension.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test('SQL migration defines additive columns, sweep function, MASTER RPC, reactivation grace window, and pg_cron schedule', () => {
  const sql = read('supabase/migrations/20270101063500_c11_customer_inactivity_30d_auto_suspend.sql');
  assert.match(sql, /ALTER TABLE public\.customer_accounts[\s\S]*inactivation_reason/i);
  assert.match(sql, /ALTER TABLE public\.customer_accounts[\s\S]*reactivated_at/i);
  assert.match(sql, /ALTER TABLE public\.licenses[\s\S]*pre_inactivation_status/i);
  assert.match(sql, /commercial_audit_logs_target_type_check[\s\S]*'CUSTOMER_ACCOUNT'/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS private\.inactivity_sweep_logs/i);
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION private\.sweep_inactive_customers_30d/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.rpc_manager_run_inactivity_sweep/i);
  assert.match(sql, /private\.require_master_manager\(\)/i);
  assert.match(sql, /inactivation_reason = 'AUTO_INACTIVE_30D'/);
  assert.match(sql, /reactivated_at = v_now/);
  assert.match(sql, /CREATE EXTENSION IF NOT EXISTS pg_cron/i);
  assert.match(sql, /cron\.schedule\(\s*'xandeflix_auto_inactivate_30d',\s*'0 3 \* \* \*'/);
});

test('Remote manager control-plane authority normalizes inactivity fields and exposes runInactivitySweep()', () => {
  const clientSrc = read('src/control-plane/client/manager-remote-control-plane-authority.ts');
  assert.match(clientSrc, /runInactivitySweep\?\(\): Promise<InactivitySweepResult>/);
  assert.match(clientSrc, /rpc_manager_run_inactivity_sweep/);
  assert.match(clientSrc, /inactiveOver30Days/);
  assert.match(clientSrc, /inactivationReason/);
  assert.match(clientSrc, /customerLastSeenAt/);
  assert.match(clientSrc, /restoredLicenses/);
});

test('AdminCustomersView displays Visto pela última vez, Inativos (>30d) filter, INATIVO (>30d) badge, sweep button, and reactivation shortcut', () => {
  const view = read('src/debug/manager/AdminCustomersView.tsx');
  assert.match(view, /Visto pela última vez/);
  assert.match(view, /value="INACTIVE_30D"/);
  assert.match(view, /INATIVO \(>30d\)/);
  assert.match(view, /Verificar inativos \(>30d\)/);
  assert.match(view, /mgr-cust-icon-btn--reactivate/);
  assert.match(view, /colSpan=\{isMaster \? 8 : 7\}/);
});

test('AdminLicensesView supports Inativos (>30d) filter, INATIVO (>30d) badge, and customer/license reactivation modal', () => {
  const view = read('src/debug/manager/AdminLicensesView.tsx');
  assert.match(view, /value="INACTIVE_30D"/);
  assert.match(view, /INATIVO \(>30d\)/);
  assert.match(view, /onReactivateCustomer/);
  assert.match(view, /Reativar Cliente e Licença/);
});

test('ManagerPanelPage wires onReactivateCustomer and shows restored licenses count', () => {
  const page = read('src/debug/manager/ManagerPanelPage.tsx');
  assert.match(page, /onReactivateCustomer=/);
  assert.match(page, /result\.restoredLicenses/);
});

test('CSS rules keep sweep and reactivation buttons solid and borderless', () => {
  const css = read('src/debug/manager/ManagerPanelPage.css');
  assert.match(css, /\.mgr-cust-icon-btn--reactivate\s*\{\s*background:\s*#16a34a;/);
  assert.match(css, /\.mgr-sweep-btn\s*\{[\s\S]*border:\s*none;/);
});

if (!process.exitCode) {
  console.log(`\nALL_INACTIVITY_30D_TESTS_PASS (${passed}/${passed})`);
}
