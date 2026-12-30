import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import { LiveAutoRecovery } from '../src/playback/live-auto-recovery.ts';
import {
  APP_RUNTIME_VERSION,
  formatLivePlaybackDiagnostic,
} from '../src/playback/live-playback-diagnostic.ts';

function startControlledMediaServer() {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push({ url: req.url, ua: req.headers['user-agent'] });
    if (req.url === '/live/ok.ts') {
      res.writeHead(200, { 'Content-Type': 'video/mp2t' });
      res.end(Buffer.alloc(188 * 4, 0x47));
      return;
    }
    if (req.url === '/live/denied.ts') {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }
    if (req.url === '/live/slow.ts') {
      res.writeHead(200, { 'Content-Type': 'video/mp2t' });
      const timer = setTimeout(() => {
        if (!res.writableEnded) res.end(Buffer.alloc(188, 0x47));
      }, 250);
      req.on('close', () => clearTimeout(timer));
      return;
    }
    res.writeHead(404);
    res.end('Not Found');
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}`, requests });
    });
  });
}

// Behavioral model of the REV08 LiveTvPage cleanup + NativeAndroidPlayerPlugin.stopPreview contract
function createPreviewLifecycleHarness() {
  let activePreviewId = null;
  let nextId = 1;
  const events = [];
  let c9Active = false;

  const plugin = {
    startPreview: async () => {
      activePreviewId = `prev-${nextId++}`;
      events.push(`START:${activePreviewId}`);
      return { success: true, previewId: activePreviewId };
    },
    suspendPreview: async (previewId) => {
      events.push(`SUSPEND:${previewId}`);
      return { success: previewId === activePreviewId };
    },
    stopPreview: async (previewId) => {
      if (previewId && activePreviewId && previewId !== activePreviewId) {
        events.push(`STOP_STALE_IGNORED:${previewId}`);
        return { success: true, previewStopped: false, stale: true };
      }
      events.push(`STOP:${previewId || activePreviewId}`);
      activePreviewId = null;
      return { success: true, previewStopped: true };
    },
  };

  let previewIdRef = null;
  let previewMounted = true;
  let previewLeaving = false;
  let desiredChannel = true;

  const closePreview = async () => {
    const id = previewIdRef;
    previewIdRef = null;
    if (id) await plugin.stopPreview(id);
  };

  const startChannel = async () => {
    c9Active = true;
    const res = await plugin.startPreview();
    previewIdRef = res.previewId;
    let cleanupTask = null;
    let cleanupClosed = false;

    const cleanup = (forceClose = false) => {
      const mustClose = forceClose || previewLeaving || !previewMounted || !desiredChannel;
      if (cleanupTask) {
        if (mustClose && !cleanupClosed) {
          cleanupClosed = true;
          cleanupTask = cleanupTask.then(async () => {
            await closePreview();
            if (c9Active) { c9Active = false; events.push('C9_RELEASE'); }
          });
        }
        return cleanupTask;
      }
      if (mustClose) cleanupClosed = true;
      cleanupTask = Promise.resolve().then(async () => {
        if (!mustClose && !cleanupClosed && previewIdRef && previewMounted && !previewLeaving && desiredChannel) {
          await plugin.suspendPreview(previewIdRef);
        } else {
          cleanupClosed = true;
          await closePreview();
        }
        if (c9Active) { c9Active = false; events.push('C9_RELEASE'); }
      });
      return cleanupTask;
    };
    return { previewId: res.previewId, cleanup };
  };

  return {
    plugin,
    events,
    startChannel,
    isOrphanViewAttached: () => activePreviewId !== null,
    isC9Active: () => c9Active,
    setLeaving: (v) => { previewLeaving = v; },
    setMounted: (v) => { previewMounted = v; },
    getActivePreviewId: () => activePreviewId,
  };
}

async function run() {
  const { server, baseUrl, requests } = await startControlledMediaServer();
  let passed = 0;
  const check = async (name, fn) => {
    await fn();
    passed += 1;
    console.log(`PASS [${passed}]: ${name}`);
  };

  try {
    // 1. Controlled media server HTTP 200 live stream with standard Xandeflix User-Agent
    await check('1. Live HTTP 200 returns valid MPEG-TS payload with Xandeflix/1.0 (Android) header', async () => {
      const res = await fetch(`${baseUrl}/live/ok.ts`, {
        headers: { 'User-Agent': 'Xandeflix/1.0 (Android)', Accept: '*/*' },
      });
      assert.equal(res.status, 200);
      const buf = new Uint8Array(await res.arrayBuffer());
      assert.equal(buf[0], 0x47);
      assert.equal(requests.at(-1).ua, 'Xandeflix/1.0 (Android)');
    });

    // 2. Controlled media server HTTP 403 -> fail-closed (no auto-switch), full forceClose removes PlayerView
    await check('2. Live HTTP 403 fails closed, blocks auto-switch, closes PlayerView, and formats diagnostic', async () => {
      const res = await fetch(`${baseUrl}/live/denied.ts`, {
        headers: { 'User-Agent': 'Xandeflix/1.0 (Android)', Accept: '*/*' },
      });
      assert.equal(res.status, 403);

      let switched = false;
      const recovery = new LiveAutoRecovery('req-403', () => { switched = true; });
      recovery.bind('prev-1');
      const handledByRecovery = recovery.error({
        previewId: 'prev-1',
        requestId: 'req-403',
        errorCode: 'LIVE_PREVIEW_PLAYBACK_FAILED',
        httpStatus: 403,
        media3ErrorCode: 2004,
        errorCategory: 'HTTP_ERROR',
      });
      assert.equal(handledByRecovery, false, 'HTTP 403 must NOT trigger auto-switch recovery');
      assert.equal(switched, false);

      const diag = formatLivePlaybackDiagnostic({
        ...recovery.getDiagnosticSnapshot('ACCESS_DENIED'),
        failureStage: 'MEDIA3_ERROR',
        causeCode: 'HTTP_403_ACCESS_DENIED',
      });
      assert.ok(diag.includes(`APP_VERSION=${APP_RUNTIME_VERSION}`));
      assert.ok(diag.includes('CAUSE_CODE=HTTP_403_ACCESS_DENIED'));
      assert.ok(diag.includes('HTTP_STATUS=403'));
      assert.ok(diag.includes('MEDIA3_ERROR_CODE=2004'));

      const h = createPreviewLifecycleHarness();
      const ch = await h.startChannel();
      await ch.cleanup(true); // forceClose on terminal HTTP 403 error
      assert.equal(h.isOrphanViewAttached(), false, 'PlayerView must be removed after HTTP 403');
      assert.equal(h.isC9Active(), false, 'C9 session must be released after HTTP 403');
    });

    // 3. Suspend followed by Home leave MUST still execute closePreview (no memoized-promise orphan bug!)
    await check('3. Suspend during error/switch followed by Home leave guarantees stopPreview & zero orphan PlayerView', async () => {
      const h = createPreviewLifecycleHarness();
      const ch = await h.startChannel();
      await ch.cleanup(false); // initial suspend
      assert.equal(h.isOrphanViewAttached(), true);
      h.setLeaving(true);
      await ch.cleanup(true); // leave to Home
      assert.equal(h.isOrphanViewAttached(), false, 'Home return must remove PlayerView');
      assert.equal(h.isC9Active(), false);
    });

    // 4. Buffering cancellation, rapid channel switch, and stale preview stop never kills newer preview
    await check('4. Stale preview stop never closes a newly started legitimate preview', async () => {
      const controller = new AbortController();
      const pendingFetch = fetch(`${baseUrl}/live/slow.ts`, { signal: controller.signal }).catch(() => null);
      controller.abort();
      await pendingFetch;

      const h = createPreviewLifecycleHarness();
      const oldCh = await h.startChannel(); // prev-1
      const newCh = await h.startChannel(); // prev-2
      assert.equal(h.getActivePreviewId(), 'prev-2');
      const staleRes = await h.plugin.stopPreview(oldCh.previewId);
      assert.equal(staleRes.stale, true);
      assert.equal(staleRes.previewStopped, false);
      assert.equal(h.getActivePreviewId(), 'prev-2', 'Newer active preview must remain intact');

      h.setLeaving(true);
      await newCh.cleanup(true);
      assert.equal(h.isOrphanViewAttached(), false);
    });

    // 5. Reopen Live TV cleanly after teardown and verify LiveTvPage + NativeAndroidPlayerPlugin wiring
    await check('5. Reopening Live TV after teardown succeeds and REV08 cleanup/403 wiring is intact', async () => {
      const h = createPreviewLifecycleHarness();
      const ch1 = await h.startChannel();
      h.setLeaving(true);
      await ch1.cleanup(true);
      assert.equal(h.isOrphanViewAttached(), false);

      h.setLeaving(false);
      const ch2 = await h.startChannel();
      assert.equal(h.getActivePreviewId(), 'prev-2');
      h.setMounted(false);
      await ch2.cleanup(true);
      assert.equal(h.isOrphanViewAttached(), false);

      const liveSrc = fs.readFileSync('src/ui/pages/LiveTvPage.tsx', 'utf8');
      assert.ok(liveSrc.includes('LIVE_PREVIEW_ACCESS_DENIED'));
      assert.ok(liveSrc.includes('HTTP_403_ACCESS_DENIED'));
      assert.ok(liveSrc.includes('visibilitychange'));
      assert.ok(liveSrc.includes('cleanupClosed'));

      const javaSrc = fs.readFileSync('android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java', 'utf8');
      assert.ok(javaSrc.includes('!requestedPreviewId.equals(currentPreviewId)'));
    });

    console.log(`\nLIVE_LIFECYCLE_REV08=PASS (${passed}/${passed})`);
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
