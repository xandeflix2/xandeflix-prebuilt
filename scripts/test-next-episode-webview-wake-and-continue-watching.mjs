import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PlaybackSessionService } from '../src/control-plane/client/playback-session.service.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

// 1. NativeAndroidPlayerPlugin: WebView wake + finishing/destroyed Activity lifecycle guard
{
  const java = read('android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java');
  const idx = java.indexOf('public static void notifyEpisodeNavigation(');
  assert(idx > 0, 'notifyEpisodeNavigation must exist');
  const block = java.slice(idx, idx + 1800);
  assert(block.includes('webView.post('), 'notifyEpisodeNavigation must post to WebView UI thread');
  assert(block.includes('webView.dispatchWindowVisibilityChanged(android.view.View.VISIBLE)'), 'notifyEpisodeNavigation must restore WebView window visibility to unfreeze hidden Chromium renderer');
  assert(block.includes('webView.onResume()'), 'notifyEpisodeNavigation must resume suspended WebView');
  assert(block.includes('webView.resumeTimers()'), 'notifyEpisodeNavigation must resume WebView JS timers');
  assert(block.includes('isFinishing()') && block.includes('isDestroyed()'), 'notifyEpisodeNavigation must guard against finishing/destroyed Activity');
  assert(block.includes('plugin.notifyListeners("episodeNavigation", payload)'), 'notifyEpisodeNavigation must deliver episodeNavigation event');
  console.log('PASS NATIVE_WEBVIEW_WAKE_LIFECYCLE_GUARD');
}

// 2. PlaybackSessionService: closeSession timeout + fail-closed indeterminate reconciliation + late resolution cleanup
{
  let closeCalls = 0;
  let startCalls = 0;
  let resolveSlowClose;
  let nextCloseShouldSucceed = false;

  const mockRpcClient = {
    rpc(fn, params) {
      if (fn === 'rpc_device_start_playback_session') {
        startCalls += 1;
        return Promise.resolve({
          data: {
            success: true,
            sessionId: `sess-${startCalls}`,
            sessionToken: `tok-${startCalls}`,
            heartbeatIntervalSeconds: 60,
            staleSessionSeconds: 120,
          },
          error: null,
        });
      }
      if (fn === 'rpc_device_close_playback_session') {
        closeCalls += 1;
        if (closeCalls === 1) {
          return new Promise((resolve) => {
            resolveSlowClose = resolve;
          });
        }
        if (nextCloseShouldSucceed) {
          return Promise.resolve({
            data: { success: true, status: 'CLOSED', sessionId: params.p_session_id },
            error: null,
          });
        }
        return new Promise(() => {}); // hangs again to test fail-closed
      }
      return Promise.resolve({ data: null, error: { message: 'UNEXPECTED_RPC' } });
    },
  };

  const svc = new PlaybackSessionService({
    preferLocalEngine: false,
    closeSessionTimeoutMs: 40,
    rpcClientOverride: mockRpcClient,
  });

  const acq1 = await svc.acquireSession({
    licenseId: 'lic-1',
    deviceId: 'dev-1',
    deviceToken: 'dtok-1',
    metadata: { contentKind: 'episode' },
  });
  assert.equal(acq1.success, true);
  assert.equal(startCalls, 1);

  // Close times out -> state is indeterminate and queued for reconciliation
  const closeRes = await svc.closeSession('EPISODE_TRANSITION');
  assert.equal(closeRes.success, false);
  assert.equal(closeRes.code, 'CLOSE_SESSION_TIMEOUT');
  assert.equal(svc.getPendingCloseCount(), 1);
  assert.equal(svc.getActiveSession(), null);

  // Attempting to acquire while reconciliation also times out MUST fail closed (no duplicate session)
  nextCloseShouldSucceed = false;
  const acqBlocked = await svc.acquireSession({
    licenseId: 'lic-1',
    deviceId: 'dev-1',
    deviceToken: 'dtok-1',
  });
  assert.equal(acqBlocked.success, false);
  assert.equal(acqBlocked.code, 'PREVIOUS_SESSION_CLOSE_INDETERMINATE');
  assert.equal(startCalls, 1, 'Must not call rpc_device_start_playback_session while previous close is indeterminate');

  // Once reconciliation succeeds, acquireSession proceeds cleanly
  nextCloseShouldSucceed = true;
  const acq2 = await svc.acquireSession({
    licenseId: 'lic-1',
    deviceId: 'dev-1',
    deviceToken: 'dtok-1',
  });
  assert.equal(acq2.success, true);
  assert.equal(svc.getPendingCloseCount(), 0);
  assert.equal(startCalls, 2);

  // Late resolution of first hung RPC must not throw or corrupt state
  resolveSlowClose({ data: { success: true, status: 'CLOSED' }, error: null });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(svc.getActiveSession()?.sessionId, 'sess-2');
  svc.stopHeartbeatLoop();
  console.log('PASS SESSION_TIMEOUT_AND_RECONCILIATION_FAIL_CLOSED');
}

// 3. PlaybackService: C9 order & non-redundant forceRefresh on episode replacement
{
  const playback = read('src/playback/playback.service.ts');
  assert(playback.includes("await this.releaseSession('EPISODE_TRANSITION');"), 'C9 releaseSession(EPISODE_TRANSITION) must precede next episode acquire');
  assert(playback.includes('allowForceRefresh = true'), 'resolveStream must default allowForceRefresh to true');
  assert(playback.includes('forceRefresh: allowForceRefresh && Boolean(this.runtimeContext)'), 'resolveStream must still resolve/renew expired context when allowForceRefresh is false');
  assert(playback.includes('}, () => run === this.episodeRun, !replacement);'), 'playEpisodeInternal must skip redundant forceRefresh only during episode replacement');
  console.log('PASS PLAYBACK_C9_ORDER_AND_CONTEXT_RENEWAL');
}

// 4. Continuar Assistindo: title rename, preserved IDs, Tablet/TV/Desktop horizontal vs Phone vertical
{
  const recent = read('src/ui/components/RecentTitles.tsx');
  assert(recent.includes('aria-label="Continuar Assistindo"'), 'RecentTitles aria-label must be Continuar Assistindo');
  assert(recent.includes('title="Continuar Assistindo"'), 'RecentTitles MediaRail title must be Continuar Assistindo');
  assert(recent.includes('id="rail-recent-watched"'), 'RecentTitles must preserve rail-recent-watched id');
  assert(recent.includes('horizontal={!isPhone}'), 'RecentTitles must pass horizontal={!isPhone} (Tablet/TV/Desktop horizontal, Phone vertical)');

  const home = read('src/ui/pages/HomePage.tsx');
  assert(home.includes("id: 'rail-recent-titles'"), 'HomePage must preserve rail-recent-titles slot id');

  const collection = read('src/ui/pages/HomeCollectionPage.tsx');
  assert(collection.includes("'recent-watched': 'Continuar Assistindo'"), 'HomeCollectionPage must rename recent-watched to Continuar Assistindo');

  const rail = read('src/ui/components/MediaRail.tsx');
  assert(/horizontal\?\s*:\s*boolean/.test(rail), 'MediaRail must support horizontal prop');
  assert(rail.includes('horizontal={horizontal}'), 'MediaRail must forward horizontal prop to MediaCard');

  const card = read('src/ui/components/MediaCard.tsx');
  assert(card.includes('horizontal?: boolean'), 'MediaCard must support horizontal prop');
  assert(card.includes('media-card--horizontal'), 'MediaCard must apply media-card--horizontal class');
  assert(card.includes('fallbackUri={posterUri}'), 'Horizontal MediaCard must fallback from backdrop to posterUri');

  const css = read('src/index.css');
  assert(css.includes('#root .app-shell:not(.app-shell--phone) .recent-titles .media-card.media-card--horizontal'), 'CSS must scope horizontal Continue Watching cards to non-phone profiles');
  assert(css.includes('#root .app-shell--fire-stick .recent-titles .media-card.media-card--horizontal'), 'CSS must include Fire TV horizontal Continue Watching card width');
  assert(css.includes('#root .app-shell--android-tv .recent-titles .media-card.media-card--horizontal'), 'CSS must include Android TV horizontal Continue Watching card width');
  assert(css.includes('aspect-ratio: 16 / 9 !important;'), 'CSS must enforce 16:9 aspect ratio for horizontal Continue Watching cards');
  console.log('PASS CONTINUE_WATCHING_PROFILES_AND_FALLBACK');
}

console.log('NEXT_EPISODE_WAKE_AND_CONTINUE_WATCHING_01=PASS');
