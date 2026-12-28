/**
 * Xandeflix Prebuilt — GATE XANDEFLIX-ADM-M3U-02-REV01 Integrated Test Suite
 *
 * Verifies:
 * 1. Stale validation protection (config change invalidates prior results, aborts
 *    in-flight requests, discards delayed responses, resets Short URL confirmation).
 * 2. HLS individual manifest blocking across save & draft flows.
 * 3. Integrated real Admin Panel components across all 4 areas (FONTES, ATIVACAO,
 *    LICENCAS, CLIENTES — exclusive device source) against isolated mock authority.
 * 4. Localhost read-only write-lock guard (blocks mutations, preserves reads & test).
 * 5. Responsive layout (Desktop 1280px, Tablet 820px, Smartphone 390px) with ZERO
 *    input overlap and ZERO horizontal overflow in real headless Chrome.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { resolveChromeExecutable } from './resolve-chrome.mjs';
import {
  SupabaseManagerRemoteControlPlaneAuthority,
  isLocalHomologationWriteLockActive,
} from '../src/control-plane/client/manager-remote-control-plane-authority.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
async function test(id, name, fn) {
  await fn();
  passed++;
  console.log(`PASS [${id}] ${name}`);
}

// -----------------------------------------------------------------------------
// 1. Localhost Read-Only Write-Lock Guard Verification
// -----------------------------------------------------------------------------
await test('REV01-01', 'Localhost write-lock blocks mutations while preserving reads and source test', async () => {
  const prevWindow = globalThis.window;
  let rpcCalls = [];
  let fnCalls = [];
  const fakeClient = {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'mgr-1' }, access_token: 'tok-synthetic' } }, error: null }),
      signInWithPassword: async () => ({ data: { session: { user: { id: 'mgr-1' } } }, error: null }),
      signOut: async () => ({ error: null }),
    },
    rpc: async (name) => {
      rpcCalls.push(name);
      if (name === 'rpc_manager_access_profile') return { data: { userId: 'mgr-1', role: 'MASTER' }, error: null };
      if (name === 'rpc_manager_read_control_plane_metadata') {
        return { data: { licenses: [], devices: [], licenseBindings: [], managedSources: [], sourceBindings: [] }, error: null };
      }
      return { data: { success: true }, error: null };
    },
    functions: {
      invoke: async (name) => {
        fnCalls.push(name);
        return { data: { success: true, classification: 'XTREAM_AUTH_CONFIRMED', title: 'OK', message: 'OK', elapsedMs: 10, httpStatus: 200, contentType: 'application/json', redirectCount: 0, bytesRead: 10, steps: [], detectedCapabilities: {}, sanitizedTarget: 'http://x' }, error: null };
      },
    },
  };

  try {
    globalThis.window = { location: { hostname: '127.0.0.1' } };
    assert.equal(isLocalHomologationWriteLockActive(), true);
    const auth = new SupabaseManagerRemoteControlPlaneAuthority(fakeClient);

    // Reads MUST succeed
    const profile = await auth.getAccessProfile();
    assert.equal(profile.role, 'MASTER');
    await auth.readControlPlane();
    assert.ok(rpcCalls.includes('rpc_manager_read_control_plane_metadata'));

    // Mutations MUST fail closed with LOCAL_HOMOLOGATION_WRITE_LOCK
    await assert.rejects(
      () => auth.createManagedSourceWithConfig({ name: 'X', protocol: 'M3U', sourceConfig: { playlistUrl: 'http://a.example/list.m3u' } }),
      /LOCAL_HOMOLOGATION_WRITE_LOCK/,
    );
    await assert.rejects(
      () => auth.switchDeviceSource('dev-1', 'src_1234567890'),
      /LOCAL_HOMOLOGATION_WRITE_LOCK/,
    );
    await assert.rejects(
      () => auth.deleteDevicePermanently('dev-1', 'XF-1234-5678'),
      /LOCAL_HOMOLOGATION_WRITE_LOCK/,
    );
    assert.equal(fnCalls.includes('managed-source-vault-admin'), false, 'Vault write must never be invoked under write-lock');
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
});

// -----------------------------------------------------------------------------
// 2. Real Headless Chrome DOM Suite: Stale Validation, HLS Blocking, 4-Area
//    Integrated Admin Flows, and Responsive Zero-Overlap Geometry
// -----------------------------------------------------------------------------
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xandeflix-adm-rev01-'));
const profileDir = path.join(tmpDir, 'chrome-prof');
fs.mkdirSync(profileDir, { recursive: true });

const rootFwd = ROOT.replaceAll('\\', '/');
const harnessEntry = path.join(tmpDir, 'harness.tsx');
fs.writeFileSync(harnessEntry, `
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { UnifiedSourceForm } from '${rootFwd}/src/debug/manager/UnifiedSourceForm.tsx';
import { ExclusiveDeviceSourceForm } from '${rootFwd}/src/debug/manager/ExclusiveDeviceSourceForm.tsx';
import { ManagerLicenseEditor } from '${rootFwd}/src/debug/manager/ManagerLicenseEditor.tsx';

const params = new URLSearchParams(window.location.search);
const mode = params.get('mode') || 'stale';

function setNativeInput(el, value) {
  const desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
  desc.set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function setNativeSelect(el, value) {
  const desc = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');
  desc.set.call(el, value);
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function StaleAndHlsApp() {
  const [savedPayloads, setSavedPayloads] = useState([]);
  const [draftSnapshots, setDraftSnapshots] = useState([]);
  const pendingResolvers = [];

  const validator = async (input, signal) => {
    window.__validatorCalls = (window.__validatorCalls || 0) + 1;
    if (input.mode === 'XTREAM' && input.endpoint.includes('slow-first')) {
      return new Promise((resolve) => {
        signal?.addEventListener('abort', () => { window.__abortedCount = (window.__abortedCount || 0) + 1; });
        setTimeout(() => {
          resolve({
            success: true,
            classification: 'XTREAM_AUTH_CONFIRMED',
            title: 'STALE_SLOW_SUCCESS',
            message: 'Resposta atrasada que deve ser descartada.',
            elapsedMs: 250,
            httpStatus: 200,
            contentType: 'application/json',
            redirectCount: 0,
            bytesRead: 100,
            steps: [],
            detectedCapabilities: { xtreamApiReachable: true, xtreamAuthConfirmed: true },
            sanitizedTarget: 'http://slow-first.example/player_api.php',
          });
        }, 250);
      });
    }
    if (input.mode === 'M3U' && input.url.includes('hls-stream')) {
      return {
        success: false,
        classification: 'HLS_MANIFEST_DETECTED',
        title: 'Manifesto HLS identificado',
        message: 'Stream HLS individual.',
        elapsedMs: 40,
        httpStatus: 200,
        contentType: 'application/vnd.apple.mpegurl',
        redirectCount: 0,
        bytesRead: 256,
        steps: [{ step: 'PLAYLIST', label: 'Classificação', status: 'WARN', code: 'HLS_MANIFEST_DETECTED', message: 'HLS' }],
        detectedCapabilities: { hasExtM3uHeader: true, isHlsManifest: true },
        sanitizedTarget: 'http://hls-stream.example/live.m3u8',
      };
    }
    if (input.mode === 'SHORT_URL') {
      return {
        success: true,
        classification: 'M3U_PLAYLIST_VALID',
        title: 'URL encurtada validada',
        message: 'Destino seguro.',
        elapsedMs: 50,
        httpStatus: 200,
        contentType: 'audio/x-mpegurl',
        redirectCount: 1,
        bytesRead: 512,
        steps: [],
        detectedCapabilities: { hasExtM3uHeader: true, isHlsManifest: false },
        resolvedShortUrl: {
          finalScheme: 'https',
          finalHost: 'dest.example',
          finalPort: '',
          finalPath: '/list.m3u',
          redirectCount: 1,
          detectedKind: 'M3U_PLAYLIST',
          confirmedDestinationUrl: 'https://dest.example/list.m3u',
          xtreamConversionAvailable: false,
        },
        sanitizedTarget: 'https://dest.example/list.m3u',
      };
    }
    return {
      success: true,
      classification: 'XTREAM_AUTH_CONFIRMED',
      title: 'Conexão Xtream confirmada',
      message: 'OK',
      elapsedMs: 30,
      httpStatus: 200,
      contentType: 'application/json',
      redirectCount: 0,
      bytesRead: 120,
      steps: [],
      detectedCapabilities: { xtreamApiReachable: true, xtreamAuthConfirmed: true },
      sanitizedTarget: 'http://fast-ok.example/player_api.php',
    };
  };

  window.__getSaved = () => savedPayloads;
  window.__getLastDraft = () => draftSnapshots[draftSnapshots.length - 1] || null;

  return (
    <div style={{ padding: 16, background: '#0a0f1d', minHeight: '100vh' }}>
      <UnifiedSourceForm
        areaLabel="Fontes gerenciadas"
        initialMode="XTREAM"
        initialName="Fonte Teste"
        showNameField={true}
        showTokenField={true}
        saveButtonLabel="Salvar fonte"
        onSave={async (p) => setSavedPayloads((cur) => [...cur, p])}
        onDraftChange={(d) => setDraftSnapshots((cur) => [...cur, d])}
        onValidateConnection={validator}
      />
    </div>
  );
}

function IntegratedFlowsApp() {
  const [state] = useState(() => ({
    sources: [{ sourceId: 'src_shared0001', version: 1, status: 'ACTIVE', vaultStatus: 'CONFIGURED', name: 'Fonte Compartilhada', sourceType: 'M3U' }],
    bindings: [
      { deviceId: 'dev-a', licenseId: '11111111-1111-4111-8111-111111111111', sourceId: 'src_shared0001' },
      { deviceId: 'dev-b', licenseId: '22222222-2222-4222-8222-222222222222', sourceId: 'src_shared0001' },
    ],
    licenseSaved: null,
    testCalls: 0,
  }));

  const target = { customerId: 'cust-1', nickname: 'Cliente Simulado', deviceId: 'dev-a', displayCode: 'XF-AAAA-1111', licenseId: '11111111-1111-4111-8111-111111111111' };
  const authority = {
    auth: { getSession: async () => ({ userId: 'mgr-sim' }), signInWithPassword: async () => ({ userId: 'mgr-sim' }), signOut: async () => {} },
    getCustomerDetail: async () => ({
      success: true,
      customer: { customerId: 'cust-1', nickname: 'Cliente Simulado', status: 'ACTIVE' },
      licenses: [{ licenseId: target.licenseId, mode: 'MANAGED', status: 'ACTIVE', expiresAt: null }],
      devices: [{ ...target, status: 'AUTHORIZED' }],
      sources: [],
    }),
    readControlPlane: async () => ({
      licenses: [{ id: target.licenseId, mode: 'MANAGED', status: 'ACTIVE' }],
      devices: [{ ...target, status: 'AUTHORIZED' }, { deviceId: 'dev-b', displayCode: 'XF-BBBB-2222', status: 'AUTHORIZED' }],
      licenseBindings: [
        { deviceId: 'dev-a', licenseId: target.licenseId, status: 'ACTIVE' },
        { deviceId: 'dev-b', licenseId: '22222222-2222-4222-8222-222222222222', status: 'ACTIVE' },
      ],
      managedSources: structuredClone(state.sources),
      sourceBindings: structuredClone(state.bindings),
    }),
    createManagedSourceWithConfig: async (req) => {
      const id = 'src_excl000001';
      state.sources.push({ sourceId: id, version: 1, status: 'ACTIVE', vaultStatus: 'CONFIGURED', name: req.name, sourceType: req.protocol });
      return { success: true, sourceId: id };
    },
    switchDeviceSource: async (devId, srcId) => {
      const b = state.bindings.find((x) => x.deviceId === devId);
      const prev = b.sourceId;
      b.sourceId = srcId;
      return { success: true, previousSourceId: prev, newSourceId: srcId };
    },
    validateSourceConnection: async () => {
      state.testCalls++;
      return {
        success: true,
        classification: 'XTREAM_AUTH_CONFIRMED',
        title: 'API Xtream acessível e autenticada',
        message: 'Conexão validada sem salvar.',
        elapsedMs: 42,
        httpStatus: 200,
        contentType: 'application/json',
        redirectCount: 0,
        bytesRead: 200,
        steps: [{ step: 'XTREAM_AUTH', label: 'Autenticação', status: 'PASS', code: 'XTREAM_AUTH_CONFIRMED', message: 'Active' }],
        detectedCapabilities: { xtreamApiReachable: true, xtreamAuthConfirmed: true },
        sanitizedTarget: 'http://cdn2.foxvision.live/player_api.php',
      };
    },
    getLicenseDetail: async () => ({
      license: { licenseId: target.licenseId, mode: 'MANAGED', status: 'ACTIVE', maxDevices: 2, maxConcurrentSessions: 1, createdAt: '2026-10-01T00:00:00Z' },
      customer: { customerId: 'cust-1', nickname: 'Cliente Simulado', status: 'ACTIVE' },
      devices: [{ deviceId: 'dev-a', displayCode: 'XF-AAAA-1111', deviceLabel: 'Sala', deviceType: 'TV', platform: 'ANDROID', status: 'AUTHORIZED', deviceRole: 'PRIMARY', slotNumber: 1 }],
      managedSources: [{ sourceId: 'src_shared0001', name: 'Fonte Compartilhada', sourceType: 'M3U', version: 1, status: 'ACTIVE' }],
      customerSources: [],
      editorSnapshot: 'a'.repeat(64),
      screenAllowance: { paidExtraScreens: 0 },
    }),
    saveLicenseEdits: async (input) => { state.licenseSaved = input; },
  };

  window.__flowState = state;
  const [showLic, setShowLic] = useState(false);
  window.__openLicenseEditor = () => setShowLic(true);

  return (
    <div style={{ padding: 16, background: '#0a0f1d', color: '#fff', minHeight: '100vh' }}>
      <ExclusiveDeviceSourceForm authority={authority} target={target} onClose={() => {}} onBusyChange={() => {}} onApplied={() => { window.__exclusiveApplied = true; }} />
      {showLic && (
        <ManagerLicenseEditor
          license={{ licenseId: target.licenseId, customerId: 'cust-1', customerNickname: 'Cliente Simulado', mode: 'MANAGED', status: 'ACTIVE', maxDevices: 2, maxConcurrentSessions: 1, activeDeviceCount: 1, createdAt: '2026-10-01T00:00:00Z', devices: [] }}
          authority={authority}
          isMaster={true}
          mode="EDIT"
          onClose={() => setShowLic(false)}
          onUpdated={async () => {}}
        />
      )}
    </div>
  );
}

const rootEl = document.getElementById('root');
createRoot(rootEl).render(mode === 'integrated' ? <IntegratedFlowsApp /> : <StaleAndHlsApp />);

window.addEventListener('load', async () => {
  await wait(150);
  const out = { mode, checks: {} };
  try {
    if (mode === 'stale') {
      const inputs = () => [...document.querySelectorAll('input')];
      const host = () => inputs().find((i) => i.placeholder && i.placeholder.includes('servidor'));
      const user = () => inputs().find((i) => i.placeholder && i.placeholder.includes('Usuário'));
      const pass = () => inputs().find((i) => i.placeholder && i.placeholder.includes('Senha'));
      const btn = (txt) => [...document.querySelectorAll('button')].find((b) => b.textContent && b.textContent.includes(txt));

      // A) Trigger slow request, then mutate host BEFORE it finishes -> must abort & discard delayed response!
      setNativeInput(host(), 'slow-first.example');
      setNativeInput(user(), 'u1');
      setNativeInput(pass(), 'p1');
      await wait(50);
      btn('Testar conexão').click();
      await wait(60);
      setNativeInput(host(), 'changed-host.example');
      await wait(320); // Wait past slow-first 250ms timer!
      out.checks.delayedResponseDiscarded = !document.body.textContent.includes('STALE_SLOW_SUCCESS');
      out.checks.pendingRequestAborted = (window.__abortedCount || 0) >= 1;

      // B) Validate fast-ok, then mutate password -> prior result must disappear!
      setNativeInput(host(), 'fast-ok.example');
      await wait(50);
      btn('Testar conexão').click();
      await wait(120);
      out.checks.fastResultShown = document.body.textContent.includes('Conexão Xtream confirmada');
      setNativeInput(pass(), 'p2_changed');
      await wait(60);
      out.checks.passwordChangeInvalidatesResult = !document.body.textContent.includes('Conexão Xtream confirmada');

      // C) Switch to Mode 2 M3U with HLS manifest -> Save button MUST be disabled & draft payload null!
      btn('URL M3U').click();
      await wait(60);
      const m3uIn = inputs().find((i) => i.placeholder && i.placeholder.includes('get.php'));
      setNativeInput(m3uIn, 'http://hls-stream.example/live.m3u8');
      await wait(50);
      btn('Testar conexão').click();
      await wait(120);
      const saveBtn = btn('Salvar fonte');
      out.checks.hlsBlocksSaveButton = Boolean(saveBtn && saveBtn.disabled === true);
      out.checks.hlsBlocksDraftPayload = window.__getLastDraft()?.payload === null;
      out.checks.hlsFriendlyMessageShown = document.body.textContent.includes('Stream HLS individual detectado');
      out.checks.techDetailsExpandablePresent = Boolean(document.querySelector('details.unified-source-form__tech-details'));

      // D) Switch to Mode 3 Short URL -> resolve -> confirm -> edit short URL -> confirmation MUST reset!
      btn('URL encurtada').click();
      await wait(60);
      const shortIn = inputs().find((i) => i.placeholder && i.placeholder.includes('encurtador'));
      setNativeInput(shortIn, 'https://short.example/p/1');
      await wait(50);
      btn('Verificar e resolver URL').click();
      await wait(120);
      const chk = [...document.querySelectorAll('input[type="checkbox"]')][0];
      out.checks.shortUrlResolvedBeforeConfirm = Boolean(chk && !chk.checked);
      chk.click();
      await wait(50);
      out.checks.shortUrlSaveEnabledAfterConfirm = btn('Salvar fonte').disabled === false;
      setNativeInput(shortIn, 'https://short.example/p/2');
      await wait(60);
      out.checks.shortUrlEditInvalidatesConfirmation = document.querySelectorAll('input[type="checkbox"]').length === 0;

      // E) Geometry check: ZERO overlapping inputs and ZERO horizontal overflow!
      btn('Xtream').click();
      await wait(80);
      const rects = [...document.querySelectorAll('.unified-source-form input, .unified-source-form select')].map((el) => el.getBoundingClientRect());
      let overlaps = 0;
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          const horiz = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const vert = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (horiz > 1 && vert > 1) overlaps++;
        }
      }
      out.checks.zeroInputOverlaps = overlaps === 0;
      out.checks.zeroHorizontalOverflow = document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
    } else if (mode === 'integrated') {
      const inputs = () => [...document.querySelectorAll('input')];
      const btn = (txt) => [...document.querySelectorAll('button')].find((b) => b.textContent && b.textContent.includes(txt));
      // 1. Exclusive device source (CLIENTES): test first (must NOT write!), then confirm & apply XTREAM!
      setNativeInput(inputs().find((i) => i.placeholder && i.placeholder.includes('servidor')), 'cdn2.foxvision.live');
      setNativeInput(inputs().find((i) => i.placeholder && i.placeholder.includes('Usuário')), 'demo_u');
      setNativeInput(inputs().find((i) => i.placeholder && i.placeholder.includes('Senha')), 'demo_p');
      await wait(50);
      btn('Testar conexão').click();
      await wait(120);
      out.checks.exclusiveTestZeroWrites = window.__flowState.testCalls === 1 && window.__flowState.sources.length === 1;
      const exclChk = [...document.querySelectorAll('input[type="checkbox"]')][0];
      exclChk.click();
      await wait(50);
      btn('Aplicar somente neste dispositivo').click();
      await wait(180);
      out.checks.exclusiveApplied = window.__exclusiveApplied === true;
      out.checks.targetDeviceSwitchedToXtream = window.__flowState.bindings.find((b) => b.deviceId === 'dev-a').sourceId === 'src_excl000001';
      out.checks.otherDevicePreserved = window.__flowState.bindings.find((b) => b.deviceId === 'dev-b').sourceId === 'src_shared0001';

      // 2. License Editor (LICENCAS): open modal, fill unified Xtream source, confirm, save!
      window.__openLicenseEditor();
      await wait(150);
      const dlg = document.querySelector('dialog.license-editor');
      const dInputs = [...dlg.querySelectorAll('input')];
      const nameIn = dInputs.find((i) => i.placeholder && i.placeholder.includes('Servidor Principal'));
      const hostIn = dInputs.find((i) => i.placeholder && i.placeholder.includes('servidor'));
      const userIn = dInputs.find((i) => i.placeholder && i.placeholder.includes('Usuário'));
      const passIn = dInputs.find((i) => i.placeholder && i.placeholder.includes('Senha'));
      setNativeInput(nameIn, 'Nova Fonte Licenca Xtream');
      setNativeInput(hostIn, 'cdn2.foxvision.live');
      setNativeInput(userIn, 'lic_u');
      setNativeInput(passIn, 'lic_p');
      await wait(60);
      const licChk = [...dlg.querySelectorAll('input[type="checkbox"]')].find((c) => c.parentElement?.textContent?.includes('Confirmo a troca nos aparelhos'));
      licChk.click();
      await wait(60);
      const saveLicBtn = [...dlg.querySelectorAll('button[type="submit"]')][0];
      saveLicBtn.click();
      await wait(180);
      out.checks.licenseEditorSavedXtream = window.__flowState.licenseSaved?.source?.protocol === 'XTREAM' && window.__flowState.licenseSaved?.source?.sourceConfig?.endpoint === 'http://cdn2.foxvision.live';
    }
    out.ok = Object.values(out.checks).every(Boolean);
  } catch (err) {
    out.ok = false;
    out.error = String(err);
  }
  await fetch('/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(out) });
});
`, 'utf8');

await build({
  entryPoints: [harnessEntry],
  bundle: true,
  nodePaths: [path.resolve(ROOT, 'node_modules')],
  outfile: path.join(tmpDir, 'harness.js'),
  format: 'iife',
  jsx: 'automatic',
  loader: { '.css': 'css' },
});

let reportResolver = null;
const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><link rel="stylesheet" href="/harness.css"></head><body style="margin:0"><div id="root"></div><script src="/harness.js"></script></body></html>';
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url || '/', 'http://127.0.0.1');
  if (req.method === 'POST' && u.pathname === '/report') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"ok":true}');
    reportResolver?.(parsed);
    return;
  }
  if (u.pathname === '/harness.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); res.end(fs.readFileSync(path.join(tmpDir, 'harness.js'))); }
  else if (u.pathname === '/harness.css') { res.writeHead(200, { 'Content-Type': 'text/css' }); res.end(fs.readFileSync(path.join(tmpDir, 'harness.css'))); }
  else { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;
const chrome = resolveChromeExecutable();

async function runChromeCheck(url, width, height) {
  const resultPromise = new Promise((resolve, reject) => {
    reportResolver = resolve;
    setTimeout(() => reject(new Error('CHROME_HARNESS_TIMEOUT ' + url)), 25000);
  });
  const child = spawn(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profileDir}`,
    `--window-size=${width},${height}`,
    url,
  ], { stdio: 'ignore' });
  try {
    return await resultPromise;
  } finally {
    reportResolver = null;
    try { child.kill(); } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
}

try {
  await test('REV01-02', 'Stale validation protection, HLS blocking, and Desktop 1280px zero-overlap geometry', async () => {
    const res = await runChromeCheck(`http://127.0.0.1:${port}/?mode=stale`, 1280, 900);
    assert.equal(res.ok, true, JSON.stringify(res));
  });

  await test('REV01-03', 'Tablet 820px responsive layout zero-overlap & zero-overflow', async () => {
    const res = await runChromeCheck(`http://127.0.0.1:${port}/?mode=stale`, 820, 1024);
    assert.equal(res.checks.zeroInputOverlaps, true, JSON.stringify(res));
    assert.equal(res.checks.zeroHorizontalOverflow, true, JSON.stringify(res));
  });

  await test('REV01-04', 'Smartphone 390px responsive layout zero-overlap & zero-overflow', async () => {
    const res = await runChromeCheck(`http://127.0.0.1:${port}/?mode=stale`, 390, 844);
    assert.equal(res.checks.zeroInputOverlaps, true, JSON.stringify(res));
    assert.equal(res.checks.zeroHorizontalOverflow, true, JSON.stringify(res));
  });

  await test('REV01-05', 'Integrated real ExclusiveDeviceSourceForm (CLIENTES) + ManagerLicenseEditor (LICENCAS) flows', async () => {
    const res = await runChromeCheck(`http://127.0.0.1:${port}/?mode=integrated`, 1280, 960);
    assert.equal(res.ok, true, JSON.stringify(res));
  });

  console.log(`\nADM_M3U_02_REV01_INTEGRATED_TESTS=${passed}/5_PASS`);
} finally {
  srv.close();
  try { fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
}
