# Evidencia — XANDEFLIX-NEXT-EPISODE-WEBVIEW-WAKE-01

- **Gate:** `XANDEFLIX-NEXT-EPISODE-WEBVIEW-WAKE-01` (consolidado sob `XANDEFLIX-NEXT-EPISODE-CONSOLIDATION-AND-PREVIEW-RECOVERY-01`)
- **Parent Gate:** `CANON-01`
- **Branch:** `feat/ui-refinement-03` (baseline `0767a5968b086b04a1f999cc4054baba80891a00`)

## 1. Causa raiz comprovada em logcat real (`SM-X610` e `SM-S926B`, Android API 37)
1. **Evidencia inicial (`SM-X610`, PID `11761`):** `08:33:47.750 EPISODE_NAVIGATION_REQUEST reason=next` -> `08:33:47.765 EPISODE_NAVIGATION_DELIVER listeners=true` -> `08:34:17.766 EPISODE_NAVIGATION_FAILED` (timeout exato de `30.001 ms` com `MainActivity` em `stopped=true`).
2. **Prova diferencial (`SM-S926B`, `CONSOLIDATION-03`):** com apenas `webView.onResume(); webView.resumeTimers();`, a transicao funcionou aos **6 s** (`2,08 s`), mas voltou a falhar com timeout de `30.000 ms` aos **65 s** (`10:54:12.994 -> 10:54:43.009`), comprovando que apos 60 s com `MainActivity` em `stopped=true`, o Chromium `AwContents` mantinha `mIsWindowVisible=false` (`WebContents::WasHidden()`), congelando a execucao JS no renderer em background.
3. **Solucao definitiva comprovada (`CONSOLIDATION-04`):** chamada a `webView.dispatchWindowVisibilityChanged(android.view.View.VISIBLE)` (API publica `android.view.View`) antes de `webView.onResume()` e `webView.resumeTimers()`, com guarda de ciclo de vida `activity.isFinishing() || activity.isDestroyed()`.

## 2. Alteracoes cirurgicas aplicadas
1. `android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java`: em `notifyEpisodeNavigation`, guarda `isFinishing()`/`isDestroyed()` e desperta o `CapacitorWebView` via `webView.dispatchWindowVisibilityChanged(android.view.View.VISIBLE); webView.onResume(); webView.resumeTimers();` antes de `plugin.notifyListeners("episodeNavigation", payload)`.
2. `src/control-plane/client/playback-session.service.ts`: timeout de `8000 ms` em `closeSession`, limpeza segura de timers em `finally`, fila limitada `pendingCloseSessions` com reconciliacao `reconcilePendingCloses()` antes de `acquireSession` e bloqueio fail-closed `PREVIOUS_SESSION_CLOSE_INDETERMINATE` quando o encerramento anterior permanecer indeterminado (impedindo sessoes duplicadas/concorrentes).
3. `src/playback/playback.service.ts`: em `playEpisodeInternal` / `resolveStream`, evita `forceRefresh` redundante do contexto de fonte durante troca de episodio (`allowForceRefresh = !replacement`), preservando renovacao automatica quando expirado e a ordem C9 (`releaseSession('EPISODE_TRANSITION') -> acquireSession -> launch`).
4. `src/ui/components/RecentTitles.tsx`, `src/ui/pages/HomeCollectionPage.tsx`, `src/ui/components/MediaRail.tsx`, `src/ui/components/MediaCard.tsx`, `src/index.css`: renomeacao de `Recentes` para `Continuar Assistindo` (preservando `rail-recent-titles` e `id="rail-recent-watched"`), cards horizontais 16:9 (`media-card--horizontal`, backdrop TMDB com fallback para `posterUri`) em Tablet/Fire TV/Android TV/Desktop (`260px`/`230px`) e capa vertical preservada no Smartphone.
5. `scripts/test-next-episode-webview-wake-and-continue-watching.mjs` e `scripts/test-canonical-regression.mjs`: nova suite deterministica de regressao integrada ao `canon:test` (**252 controles / 58 suites**).

## 3. Homologacao fisica consolidada (`CONSOLIDATION-04`)
- **APK:** `C:\Xandeflix\Builds\Android\NEXT-EPISODE-WAKE-01\XANDEFLIX-1.0.53-NEXT-EPISODE-CONSOLIDATION-04-debug.apk`
- **SHA-256:** `fe65ab4bc38df9e0e3818802640238c0ce84fd12df3a9c5b16cce5839dc1662d`
- **Tablet Samsung Galaxy Tab S9 FE+ (`SM-X610` / `RX2X301Q3KY`):**
  - Serie online: `Anatomia do Crime (2017)` (10 episodios), **65 s** em reproducao nativa prolongada -> **5/5 transicoes aprovadas**, `0` falhas, `0` timeouts de 30 s.
  - `Continuar Assistindo`: titulo confirmado, `media-card--horizontal=true`, card `260x209`, imagem `259x146` (16:9), `overflowX=false`, minimizar/retomar `PASS`.
- **Smartphone Samsung Galaxy S24+ (`SM-S926B` / `RXGYB03FL4W`):**
  - Serie online: `A Esposa do Meu Marido` (16 episodios), **65 s** em reproducao nativa prolongada -> **5/5 transicoes aprovadas**, `0` falhas, `0` timeouts de 30 s.
  - `Continuar Assistindo`: titulo confirmado, `media-card--horizontal=false`, card `140x262`, imagem `138x208` (vertical 2:3), `overflowX=false`, minimizar/retomar `PASS`.
- **Latencias reais (10 transicoes):** `[1924, 1930, 1947, 1976, 2132, 2281, 2295, 2297, 2587, 2625]` ms — **Media = `2199 ms`**, **P95 = `2625 ms`**, **Sessoes duplicadas = `0`**.
- **Fire TV Stick (`AFTSSS`):** `DEFERRED` (dispositivo temporariamente indisponivel; perfis TV/Desktop validados sinteticamente).
