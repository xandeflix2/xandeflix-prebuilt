# XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01

## Especificação anterior ao código — 2026-12-24

Autorização nominal do proprietário, restrita ao repositório
`xandeflix2/xandeflix-prebuilt`, PR #4, branch
`feat/vercel-prebuilt-deploy-01`, baseline homologada
`81e5aa92c80dd737b7c1bff19dfb31eaeaf0fd0d`. O patch é preparado para aplicação
local em `C:/Xandeflix/xandeflix-prebuilt-pr4-rev02`. Nenhum merge, Preview,
produção, secret, projeto Vercel/Supabase/Android/StudySystem ou outro
workspace é alterado por esta execução.

## Evidência recebida do proprietário (não repetida)

- GitHub `admin=true` e três Environments protegidos configurados.
- Token de build restrito ao projeto cadastrado, sem valor exposto.
- Vercel CLI nativa `69.10.0` instalada isoladamente.
- `PROJECT_REST_STATUS=PASS`, `PROJECT_INSPECT_EXIT_CODE=0` e
  `PREBUILT_DRY_RUN_EXIT_CODE=0`.
- Output Directory `tmp/c154-web-production/site`,
  `CANONICAL_OUTPUT_STATUS=PASS` e `PRODUCTION_PRESERVATION_STATUS=PASS`.
- Deployment ativo `dpl_GwCRmUFm3g8uCQFRcDdPBL8SbpPP`, `READY`, alvo
  `production`.

Dry-run não comprova deployment real. A execução autenticada efetiva do
workflow Preview permanece pendente e fora deste gate.

## Separação obrigatória de versões

- Build e atestação preservam integralmente `vercel@64.7.0`,
  `POLICY.cliVersion`, manifest, assinatura, digest, proveniência e hashes.
- Somente publicação Preview usa `vercel@69.10.0`, em prefixo isolado
  `xandeflix-vercel-preview`, executando o binário nativo do pacote opcional
  da plataforma. Ausência do pacote nativo, divergência de versão ou
  plataforma não mapeada bloqueia; não há fallback JS nem download tardio.
- A seleção oficial do ambiente é `--environment=preview`; `--target`,
  `--prod`, `--temporary`, `--create-if-missing`, `--token` e `--scope` são
  rejeitados nos argumentos Preview.
- Identidade do projeto é fixada por `VERCEL_ORG_ID` e
  `VERCEL_PROJECT_ID` derivados da política, além de `.vercel/project.json`
  no staging e das leituras autenticadas já existentes.
- O subprocesso recebe allowlist mínima: somente o token Preview, IDs
  imutáveis, telemetria desligada e diretórios de configuração isolados.
  `GH_TOKEN`, tokens de build e demais credenciais do job não são herdados.
- Resposta não interativa deve ser JSON `status=ok`, deployment `READY`,
  `environment=preview`, alvo nulo ou `preview`, sem `productionUrl` e com
  `deploymentApiUrl` oficial vinculada ao ID retornado.
- Verificação pós-deployment preserva snapshot de produção antes/depois,
  domínios e alias oficiais, identidade do projeto, metadata de origem,
  digest, run, nonce e versão da CLI Preview, rejeitando ambiente customizado.

## Allowlist

- `.github/workflows/vercel-preview-deploy.yml`
- `scripts/vercel-preview-deploy-contract.mjs`
- `scripts/test-vercel-preview-deploy-contract.mjs`
- `scripts/test-canonical-regression.mjs` somente para registro/controles da
  emenda, preservando os 212 controles e as 51 suítes anteriores
- recibo `docs/governance/authorizations/XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01.json`
- bloco de registro append-only em
  `docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md`
- esta evidência e registros append-only em `docs/STATUS.md`,
  `docs/EVOLUTION_REPORT.md` e `docs/ERRORS_AND_BLOCKERS.md`

Nenhum arquivo do workflow/contrato de build, runtime, dependência, Android
ou Supabase entra no patch.

## Critérios

- Preservar 51 suítes e os 212 controles canônicos anteriores, acrescentando
  controles da nova emenda sem enfraquecer assertivas.
- Executar após aplicação local: `canon:check`, `canon:test`, lock C11,
  `typecheck`, `build` e `site:build`.
- Fixtures sintéticas e inspeção do pacote pinado não substituem homologação
  autenticada. `AUTHENTICATED_PREVIEW_DEPLOYMENT=PENDING`.
