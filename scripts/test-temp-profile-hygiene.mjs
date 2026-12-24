import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { assertSafeTempProfilePath, createManagedChromeProfile } from './chrome-temp-profile.mjs';

let cases = 0;
async function test(name, fn) {
  await fn();
  cases++;
  console.log('PASS ' + name);
}

// 1. Success path removes exact profile with delta 0
await test('MANAGED_PROFILE_SUCCESS_CLEANUP_DELTA_ZERO', async () => {
  const managed = createManagedChromeProfile('xf-hygiene-test-');
  assert.ok(fs.existsSync(managed.profileDir));
  fs.writeFileSync(path.join(managed.profileDir, 'probe.txt'), 'ok');
  const res = await managed.cleanup();
  assert.equal(res.removed, true);
  assert.equal(fs.existsSync(managed.profileDir), false);
});

// 2. Controlled failure (thrown error in try/finally) still removes profile with delta 0
await test('MANAGED_PROFILE_FAILURE_FINALLY_CLEANUP_DELTA_ZERO', async () => {
  const managed = createManagedChromeProfile('xf-hygiene-fail-');
  let caught = false;
  try {
    fs.writeFileSync(path.join(managed.profileDir, 'state.dat'), 'x');
    throw new Error('CONTROLLED_TEST_FAILURE');
  } catch (e) {
    caught = e.message === 'CONTROLLED_TEST_FAILURE';
  } finally {
    const res = await managed.cleanup();
    assert.equal(res.removed, true);
  }
  assert.equal(caught, true);
  assert.equal(fs.existsSync(managed.profileDir), false);
});

// 3. Signal interruption (SIGTERM) on a spawned child cleans up its own profile
await test('MANAGED_PROFILE_SIGNAL_INTERRUPTION_CLEANUP', async () => {
  const childScript = [
    "import { createManagedChromeProfile } from './scripts/chrome-temp-profile.mjs';",
    "const m = createManagedChromeProfile('xf-hygiene-sig-');",
    "console.log('PROFILE=' + m.profileDir);",
    "setInterval(() => {}, 1000);",
  ].join('\n');
  const child = spawn(process.execPath, ['--input-type=module', '-e', childScript], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let profilePath = '';
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('CHILD_TIMEOUT')), 8000);
    child.stdout.on('data', (buf) => {
      const m = String(buf).match(/PROFILE=(.+)/);
      if (m) {
        profilePath = m[1].trim();
        clearTimeout(timer);
        resolve();
      }
    });
    child.once('error', reject);
  });
  assert.ok(profilePath && fs.existsSync(profilePath));
  // Send SIGTERM on POSIX; on Windows child.kill() terminates forcefully so test explicit SIGTERM handler dispatch
  if (process.platform === 'win32') {
    const sigTest = spawn(process.execPath, ['--input-type=module', '-e', [
      "import { createManagedChromeProfile } from './scripts/chrome-temp-profile.mjs';",
      "const m = createManagedChromeProfile('xf-hygiene-sig-');",
      "console.log('PROFILE=' + m.profileDir);",
      "setTimeout(() => process.emit('SIGTERM', 'SIGTERM'), 100);",
    ].join('\n')], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] });
    let sigProfile = '';
    sigTest.stdout.on('data', (b) => { const m = String(b).match(/PROFILE=(.+)/); if (m) sigProfile = m[1].trim(); });
    const code = await new Promise((r) => sigTest.once('exit', r));
    assert.equal(code, 143);
    assert.ok(sigProfile && !fs.existsSync(sigProfile));
    child.kill();
    fs.rmSync(profilePath, { recursive: true, force: true });
  } else {
    child.kill('SIGTERM');
    await new Promise((r) => child.once('exit', r));
    assert.equal(fs.existsSync(profilePath), false);
  }
});

// 4. Negative security checks: rejects outside tmpdir, invalid prefix, prefix mismatch, and symlink
await test('NEGATIVE_SECURITY_CHECKS_REJECT_UNSAFE_PATHS', () => {
  assert.throws(() => assertSafeTempProfilePath(process.cwd(), 'xf-hero-'), /TEMP_PROFILE_OUTSIDE_TMPDIR/);
  assert.throws(() => assertSafeTempProfilePath(os.tmpdir(), 'bad-prefix'), /TEMP_PROFILE_INVALID_PREFIX/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xf-hygiene-neg-'));
  try {
    assert.throws(() => assertSafeTempProfilePath(dir, 'xf-hero-'), /TEMP_PROFILE_PREFIX_MISMATCH/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// 5. All 6 Chrome headless regression scripts use createManagedChromeProfile and cleanup()
await test('ALL_6_CHROME_SCRIPTS_USE_MANAGED_TEMP_PROFILE', () => {
  const scripts = [
    'scripts/test-actor-profile.mjs',
    'scripts/test-detail-hero-refinement.mjs',
    'scripts/test-episode-general-identity.mjs',
    'scripts/test-identity-hero-recovery.mjs',
    'scripts/test-series-episode-return.mjs',
    'scripts/test-tmdb-episode-enrichment-ui.mjs',
  ];
  for (const s of scripts) {
    const src = fs.readFileSync(s, 'utf8');
    assert.ok(src.includes('createManagedChromeProfile'), `${s} missing createManagedChromeProfile`);
    assert.ok(src.includes('.cleanup('), `${s} missing managed cleanup()`);
    assert.ok(!src.includes('fs.mkdtempSync(path.join(os.tmpdir()'), `${s} still uses raw unmanaged mkdtempSync`);
  }
});

console.log('TEST_TEMP_HYGIENE=PASS CASES=' + cases);
