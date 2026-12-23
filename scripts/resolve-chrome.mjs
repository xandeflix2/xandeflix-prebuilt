import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ENV_CANDIDATE_KEYS = [
  'CHROME_PATH',
  'CHROME_BIN',
  'GOOGLE_CHROME_BIN',
  'PUPPETEER_EXECUTABLE_PATH',
  'PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH',
];

function commandLookup(names, platform, execSyncFn) {
  const tool = platform === 'win32' ? 'where' : 'which';
  for (const name of names) {
    try {
      const out = execSyncFn(tool, [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      const first = out
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.length > 0);
      if (first) return first;
    } catch {
      // Try next candidate command name.
    }
  }
  return null;
}

export function getCandidateChromePaths({ env = process.env, platform = process.platform } = {}) {
  const envPaths = ENV_CANDIDATE_KEYS.map((key) => env[key]).filter(Boolean);
  if (platform === 'win32') {
    const localAppData = env.LOCALAPPDATA ? path.join(env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe') : null;
    return [
      ...envPaths,
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
      localAppData,
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    ].filter(Boolean);
  }
  if (platform === 'darwin') {
    return [
      ...envPaths,
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    ].filter(Boolean);
  }
  return [
    ...envPaths,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/opt/google/chrome/chrome',
  ].filter(Boolean);
}

export function resolveChromeExecutable({
  env = process.env,
  platform = process.platform,
  existsSync = fs.existsSync,
  execSyncFn = execFileSync,
} = {}) {
  const candidates = getCandidateChromePaths({ env, platform });
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }

  const pathCommands = platform === 'win32'
    ? ['chrome.exe', 'msedge.exe']
    : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  const fromPath = commandLookup(pathCommands, platform, execSyncFn);
  if (fromPath && existsSync(fromPath)) return fromPath;

  throw new Error(
    `PORTABLE_CHROME_NOT_FOUND: No Chrome/Chromium executable found for platform=${platform}. `
    + `Checked env keys (${ENV_CANDIDATE_KEYS.join(', ')}), standard paths (${candidates.join(', ')}), and PATH (${pathCommands.join(', ')}).`,
  );
}

export function chromeHeadlessArgs(profileDir) {
  return [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-background-networking',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    'about:blank',
  ];
}

export async function waitForChromePort(profileDir, chromeProcess, timeoutMs = 15000) {
  const portFile = path.join(profileDir, 'DevToolsActivePort');
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (chromeProcess && chromeProcess.exitCode !== null) {
      throw new Error(`CHROME_EXITED_EARLY: exitCode=${chromeProcess.exitCode}`);
    }
    try {
      const value = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
      if (/^\d+$/.test(value)) return value;
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'EBUSY') throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  throw new Error(`TIMEOUT_CHROME: DevToolsActivePort not ready within ${timeoutMs}ms`);
}
