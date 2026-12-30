# Evidencia — GATE XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV08

- **Gate**: `XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV08`
- **Baseline**: `fix/live-playback-epg-01` (`672410c023df152301812cd15aafa1d3b7fa4423`)
- **Candidato Android**: `1.0.59` (`versionCode 59`, `com.xandeflix.prebuilt`, mesma assinatura historica, `android:debuggable=false`)
- **Escopo**: diagnostico comparativo fisico Fonte A (HTTP 403) x Fonte B (PASS, 1.76s first frame), encerramento idempotente do preview nativo sem PlayerView orfao em `LiveTvPage.tsx` e `NativeAndroidPlayerPlugin.java`, tratamento explicito de `LIVE_PREVIEW_ACCESS_DENIED` (HTTP 401/403) sem fallback/auto-switch, testes com servidor de midia controlado (`scripts/test-live-lifecycle-rev08.mjs`).
