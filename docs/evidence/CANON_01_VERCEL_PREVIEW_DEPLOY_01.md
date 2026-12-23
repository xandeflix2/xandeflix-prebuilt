# CANON-01-VERCEL-PREVIEW-DEPLOY-01 — Contrato separado de publicação exclusivamente Preview

- **Gate**: `CANON-01-VERCEL-PREVIEW-DEPLOY-01` (subetapa Fase E do `GATE XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01`)
- **Data**: `2026-12-23`
- **Escopo**: Introduzir o contrato dedicado `scripts/vercel-preview-deploy-contract.mjs`, o workflow manual separado `.github/workflows/vercel-preview-deploy.yml` (restrito a `environment: preview` e `workflow_dispatch`), e a suíte de 38 testes positivos e negativos `scripts/test-vercel-preview-deploy-contract.mjs`, integrada ao `scripts/test-canonical-regression.mjs` (51 suítes).
- **Garantias fail-closed**:
  - Verifica assinatura criptográfica real Sigstore OIDC via `gh attestation verify`;
  - Valida repositório, workflow de origem, commit SHA, digest SHA-256, Project ID (`prj_OJcEZDNVPI3NV8Z1GfHOB02v20TF`) e Team ID (`team_gHZGQz2zRhEWsyK2jfOLLD5t`);
  - Extração segura sem path traversal, symlinks ou entradas inesperadas;
  - Proíbe estritamente `--prod`, `environment: production`, `vercel promote`, `vercel alias` e atribuição dos domínios de produção (`xandeflix.vercel.app`, `xandeflix-prebuilt-nm3x.vercel.app`, `xandeflix-prebuilt.vercel.app`).
- **Resultado local**: `38/38` controles aprovados (`VERCEL_PREVIEW_DEPLOY_CONTRACT=PASS`, `productionAuthorized: false`).
