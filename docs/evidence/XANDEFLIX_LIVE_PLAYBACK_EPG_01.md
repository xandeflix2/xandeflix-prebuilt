# Evidência — GATE XANDEFLIX-LIVE-PLAYBACK-EPG-01 (REV02)

- **Gate**: `XANDEFLIX-LIVE-PLAYBACK-EPG-01`
- **Baseline**: `feat/dual-activation-01` (`80cb7f1`, descendente direto de `e95c3d3` — APK `1.0.55 TMDB REV01` + `DUAL-ACTIVATION REV01–REV10`)
- **Branch exclusiva**: `fix/live-playback-epg-01` (sem merge na `main`)
- **Versão candidato Android**: `versionCode 56`, `versionName "1.0.56"`, `applicationId "com.xandeflix.prebuilt"`, continuidade de assinatura preservada.
- **Escopo implementado**:
  - EPG: unificação `src_*`/`csrc_*` em `runtime-source-context-provider.ts` e `source-resolution-authority.ts`; fallback seguro de `sourceItemId` em Xtream; separação explícita `LOCAL_CONTEXT_UNAVAILABLE`, `REMOTE_AUTHORIZATION_DENIED`, `EPG_UNSUPPORTED`, `EPG_EMPTY`, `EPG_NETWORK_ERROR` em `live-epg.service.ts` e `LiveEpgPanel.tsx`.
  - LIVE: eliminação de candidatos com dupla extensão (`.m3u8.ts`) em `NativeStreamRequest.java`; proibição explícita de fallback em HTTP 401/403 e DRM; fallback limitado em erros legítimos de parser/formato; cabeçalho padronizado `Xandeflix/1.0 (Android)` sem impersonação de apps de terceiros.
  - Recovery & Diagnóstico: `LiveAutoRecovery` com `COLD_START_TIMEOUT_MS=15000`, `MID_STREAM_STALL_TIMEOUT_MS=8000`, `MAX_CHANNEL_BUDGET_MS=30000`, `MAX_CONSECUTIVE_AUTO_SWITCHES=3`, proteção de progresso de buffer, reset em troca de candidato, telemetria sanitizada em `NativeAndroidPlayerPlugin.java` e relatório copiável (`XANDEFLIX_LIVE_DIAGNOSTIC_V1`) em `LiveTvPage.tsx`.
