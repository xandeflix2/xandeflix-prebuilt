# Evidencia — GATE XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV05

- **Gate**: `XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV05`

- Baseline: `fix/live-playback-epg-01` (`f88a075ba0049175913dc99a1bb2f44b9a7b2835`)
- Candidato Android: `1.0.57` (`versionCode 57`, `com.xandeflix.prebuilt`, mesma assinatura historica)
- Escopo: recuperacao autenticada single-flight do cofre local, resolucao unificada sem `directStreamUrl` para VOD/Live, separacao explicita de 7 causas no EPG (sem mascarar `SOURCE_ACTION_REQUIRED` como falha local), diagnostico sanitizado nos 5 pontos pre-`onPlayerError` + VOD/EPG (`Copiar diagnostico`), telemetria sanitizada de ramo em release no `LocalSecureSourceStore.java`, correcao de mojibake UTF-8 em `playback-errors.ts`.
- Testes comportamentais: `scripts/test-live-playback-epg-rev05.mjs` (8/8 PASS) e `scripts/test-live-playback-epg-01.mjs` (7/7 PASS).
- Homologacao fisica: PENDING (aguardando instalacao autorizada no tablet `XF-3PNU-8AAS`).
