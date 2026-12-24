# Evidencia — XANDEFLIX-TEST-TEMP-HYGIENE-01

- **Gate**: `XANDEFLIX-TEST-TEMP-HYGIENE-01`
- **Data**: 2026-12-24
- **Baseline Git**: `8541239813cbae67babb4eccf3405e9d63b7a819`
- **Escopo nominal**: `scripts/chrome-temp-profile.mjs`, `scripts/test-temp-profile-hygiene.mjs` e os 6 scripts headless Chrome (`test-actor-profile.mjs`, `test-detail-hero-refinement.mjs`, `test-episode-general-identity.mjs`, `test-identity-hero-recovery.mjs`, `test-series-episode-return.mjs`, `test-tmdb-episode-enrichment-ui.mjs`).
- **Correcao**: Encerramento efetivo do processo Chrome filho, limpeza deterministica no `finally` com `maxRetries: 6`, handlers `SIGINT`/`SIGTERM`, verificacao estrita de ownership/realpath/prefixo/ausencia de symlinks e log explicito de falha sem apagar processos externos.
- **Revisao de testes**: `testChangesReviewed=true`; nenhuma assertiva existente enfraquecida ou removida.
