import assert from 'node:assert/strict';
import {
  resolveChromeExecutable,
  chromeHeadlessArgs,
  getCandidateChromePaths,
} from './resolve-chrome.mjs';

// 1. Respects explicit CHROME_PATH across platforms.
const envHit = resolveChromeExecutable({
  env: { CHROME_PATH: '/custom/bin/chromium' },
  platform: 'linux',
  existsSync: (p) => p === '/custom/bin/chromium',
  execSyncFn: () => { throw new Error('must not shell out on env hit'); },
});
assert.equal(envHit, '/custom/bin/chromium');
console.log('PASS ENV_CHROME_PATH_TAKES_PRECEDENCE');

// 2. Discovers Ubuntu standard path without Windows paths.
const linuxHit = resolveChromeExecutable({
  env: {},
  platform: 'linux',
  existsSync: (p) => p === '/usr/bin/google-chrome',
  execSyncFn: () => '',
});
assert.equal(linuxHit, '/usr/bin/google-chrome');
assert.ok(!getCandidateChromePaths({ env: {}, platform: 'linux' }).some((p) => p.includes('C:/')));
console.log('PASS UBUNTU_STANDARD_DISCOVERY_NO_WINDOWS_PATHS');

// 3. Discovers Windows standard path.
const winHit = resolveChromeExecutable({
  env: {},
  platform: 'win32',
  existsSync: (p) => p === 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  execSyncFn: () => '',
});
assert.equal(winHit, 'C:/Program Files/Google/Chrome/Application/chrome.exe');
console.log('PASS WINDOWS_STANDARD_DISCOVERY');

// 4. Falls back to PATH lookup when standard paths do not exist.
const pathHit = resolveChromeExecutable({
  env: {},
  platform: 'linux',
  existsSync: (p) => p === '/usr/local/bin/chromium',
  execSyncFn: () => '/usr/local/bin/chromium\n',
});
assert.equal(pathHit, '/usr/local/bin/chromium');
console.log('PASS PATH_LOOKUP_FALLBACK');

// 5. Fails closed with explicit error when no browser exists.
assert.throws(
  () => resolveChromeExecutable({
    env: {},
    platform: 'linux',
    existsSync: () => false,
    execSyncFn: () => { throw new Error('not found'); },
  }),
  /PORTABLE_CHROME_NOT_FOUND/,
);
console.log('PASS MISSING_BROWSER_FAILS_CLOSED');

// 6. Headless args include Linux CI container safety flags.
const args = chromeHeadlessArgs('/tmp/profile');
assert.ok(args.includes('--headless=new'));
assert.ok(args.includes('--no-sandbox'));
assert.ok(args.includes('--disable-dev-shm-usage'));
assert.ok(args.includes('--user-data-dir=/tmp/profile'));
console.log('PASS HEADLESS_ARGS_PORTABLE');

console.log('RESOLVE_CHROME_TESTS=6/6_PASS');
