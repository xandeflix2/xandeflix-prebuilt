import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ALLOWED_PREFIX_RE = /^xf-[a-z0-9-]+-$/;

/**
 * Validates that a directory is strictly owned by this test run:
 * - resides directly inside os.tmpdir() (verified via realpath)
 * - basename starts with the exact expected prefix
 * - is a real directory (not a symlink or junction)
 */
export function assertSafeTempProfilePath(profileDir, expectedPrefix, tmpRoot = os.tmpdir()) {
  if (typeof expectedPrefix !== 'string' || !ALLOWED_PREFIX_RE.test(expectedPrefix)) {
    throw new Error(`TEMP_PROFILE_INVALID_PREFIX: ${String(expectedPrefix)}`);
  }
  if (typeof profileDir !== 'string' || profileDir.length === 0) {
    throw new Error('TEMP_PROFILE_EMPTY_PATH');
  }
  const lstat = fs.lstatSync(profileDir);
  if (!lstat.isDirectory() || lstat.isSymbolicLink()) {
    throw new Error(`TEMP_PROFILE_NOT_REGULAR_DIRECTORY: ${profileDir}`);
  }
  const realTmp = fs.realpathSync(tmpRoot);
  const realProfile = fs.realpathSync(profileDir);
  const parent = path.dirname(realProfile);
  const base = path.basename(realProfile);
  if (parent.toLowerCase() !== realTmp.toLowerCase()) {
    throw new Error(`TEMP_PROFILE_OUTSIDE_TMPDIR: ${realProfile} not in ${realTmp}`);
  }
  if (!base.startsWith(expectedPrefix) || base.length <= expectedPrefix.length) {
    throw new Error(`TEMP_PROFILE_PREFIX_MISMATCH: ${base} does not match ${expectedPrefix}`);
  }
  return realProfile;
}

function stopOwnedChromeProcessSync(chrome) {
  if (!chrome || !chrome.pid || chrome.exitCode !== null || chrome.signalCode !== null) return;
  try { chrome.kill('SIGTERM'); } catch {}
  if (process.platform === 'win32') {
    try {
      execFileSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
        timeout: 4000,
      });
    } catch {
      // Process may already have exited.
    }
  } else {
    try { chrome.kill('SIGKILL'); } catch {}
  }
}

async function stopOwnedChromeProcess(chrome, waitMs = 2500) {
  if (!chrome || !chrome.pid || chrome.exitCode !== null || chrome.signalCode !== null) return;
  const exited = new Promise((resolve) => {
    const onDone = () => { clearTimeout(timer); resolve(true); };
    const timer = setTimeout(() => { chrome.off('exit', onDone); chrome.off('close', onDone); resolve(false); }, waitMs);
    chrome.once('exit', onDone);
    chrome.once('close', onDone);
  });
  try { chrome.kill('SIGTERM'); } catch {}
  const cleanExit = await exited;
  if (!cleanExit && chrome.exitCode === null && chrome.signalCode === null) {
    stopOwnedChromeProcessSync(chrome);
  }
}

function removeProfileWithRetries(profileDir, expectedPrefix, tmpRoot = os.tmpdir()) {
  if (!fs.existsSync(profileDir)) return { removed: true, reason: 'ALREADY_ABSENT' };
  const verified = assertSafeTempProfilePath(profileDir, expectedPrefix, tmpRoot);
  try {
    fs.rmSync(verified, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 });
    return { removed: !fs.existsSync(verified), reason: 'REMOVED' };
  } catch (err) {
    console.error(`TEMP_PROFILE_CLEANUP_FAILED path=${verified} error=${err?.message || String(err)}`);
    return { removed: false, reason: 'CLEANUP_FAILED', error: err?.message || String(err) };
  }
}

/**
 * Creates a managed temporary Chrome user-data-dir profile with automatic
 * SIGINT/SIGTERM handling and deterministic async cleanup for finally blocks.
 */
export function createManagedChromeProfile(expectedPrefix, tmpRoot = os.tmpdir()) {
  if (typeof expectedPrefix !== 'string' || !ALLOWED_PREFIX_RE.test(expectedPrefix)) {
    throw new Error(`TEMP_PROFILE_INVALID_PREFIX: ${String(expectedPrefix)}`);
  }
  const profileDir = fs.mkdtempSync(path.join(tmpRoot, expectedPrefix));
  let ownedChrome = null;
  let ownedWs = null;
  let ownedServer = null;
  let cleaned = false;

  const cleanupSync = () => {
    if (cleaned) return;
    cleaned = true;
    try { ownedWs?.close(); } catch {}
    stopOwnedChromeProcessSync(ownedChrome);
    try { ownedServer?.close(); } catch {}
    removeProfileWithRetries(profileDir, expectedPrefix, tmpRoot);
  };

  const onSignal = (sig) => {
    cleanupSync();
    process.exit(sig === 'SIGINT' ? 130 : 143);
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  return {
    profileDir,
    attach({ chrome, ws, server } = {}) {
      if (chrome !== undefined) ownedChrome = chrome;
      if (ws !== undefined) ownedWs = ws;
      if (server !== undefined) ownedServer = server;
    },
    async cleanup({ chrome, ws, server } = {}) {
      if (chrome !== undefined) ownedChrome = chrome;
      if (ws !== undefined) ownedWs = ws;
      if (server !== undefined) ownedServer = server;
      process.off('SIGINT', onSignal);
      process.off('SIGTERM', onSignal);
      if (cleaned) return { removed: !fs.existsSync(profileDir), reason: 'ALREADY_CLEANED' };
      cleaned = true;
      try { ownedWs?.close(); } catch {}
      await stopOwnedChromeProcess(ownedChrome);
      try { ownedServer?.close(); } catch {}
      return removeProfileWithRetries(profileDir, expectedPrefix, tmpRoot);
    },
  };
}
