# Evidencia — GATE XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV07

- **Gate**: `XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV07`
- **Baseline**: `fix/live-playback-epg-01` (`e41ee04a587e90a3dfc0ca01de9feb8f06be92a1`)
- **Candidato Android**: `1.0.58` (`versionCode 58`, `com.xandeflix.prebuilt`, mesma assinatura historica, `android:debuggable=false`)
- **Escopo**: idempotencia da reconciliacao de ativacao `AUTHORIZED` em `device-activation-sync.service.ts`, preservacao da rota ativa e historico em `App.tsx` (`handleActivationUpdated`), encerramento explicito em revogacao (`xandeflix:authorization-revoked`), testes comportamentais de 120s (`scripts/test-activation-navigation-stability-rev07.mjs`).
