# XANDEFLIX-VERCEL-A22-ROUTE-FIX-01

## Especificação anterior ao código — 2026-12-24

Autorização nominal do proprietário e decisão do Analista Mestre pela
**Opção 1**, restrita ao repositório `xandeflix2/xandeflix-prebuilt`,
baseline main `fe8bb0aaec0d42979cee03aefa164d7769a4fc84` (PR #4 merged),
branch proposta `fix/vercel-a22-route-contract-01`, implementação local
isolada e geração de patch. Nenhuma publicação remota, commit, push, merge,
deployment, secret, dependência ou outro workspace é alterado.

## Causa raiz homologada (gate predecessor)

`XANDEFLIX-VERCEL-A22-ROUTE-DIAGNOSTIC-01` reproduziu com a CLI real
64.7.0, sem credenciais, o output que falhou no workflow `51561336580`:
o contrato exigia 10 rotas; a CLI produz 12. As 10 primeiras são idênticas
(headers de segurança com `continue`, `handle:filesystem` e os 8 rewrites
exatos). As adicionais são a fase de erro padrão da CLI (`featHandleMiss`):

- índice 10: `{"handle":"error"}`
- índice 11: `{"status":404,"src":"^(?!/api).*$","dest":"/404.html"}`

SHA-256 do `config.json` capturado:
`7012a07d38e9d63e98dbb0a444ea9638a127586c97e6481d14fb6738f760259f`.

## Decisão e escopo exato

- Aceitar exclusivamente essa fase de erro padrão da CLI 64.7.0.
- Não criar `404.html`; não modificar `vercel.json`; não modificar o
  output produzido pela CLI; não remover nenhuma proteção existente.
- `inspectOutput` passa a exigir exatamente 12 registros, mantendo
  integralmente as verificações dos registros 0 a 9 e rejeitando qualquer
  divergência de ordem, quantidade, chave, status, regex ou destino nos
  registros 10 e 11, com código `A22_ERROR_ROUTE_CHANGED`.
- Retorno de `inspectOutput`, manifest, schema, digest, proveniência e
  verificação de atestação inalterados; `publicationAuthorized=false`
  preservado no contrato de build.
- Fixtures de `scripts/test-vercel-prebuilt-contract.mjs` e
  `scripts/test-vercel-preview-deploy-contract.mjs` atualizadas para a
  estrutura real capturada, mantendo a identificação de fixtures
  sintéticas e não atestadas.
- Negativos obrigatórios da fase de erro e positivo
  `REAL_CLI_64_7_0_CONFIG_ACCEPTED`; negativos antigos ajustados para
  continuar testando a intenção original.
- Dependências fora do escopo: `package.json` e `package-lock.json`
  inalterados; saneamento de segurança em gate independente antes de
  qualquer autorização de produção.

## Allowlist

- `scripts/vercel-prebuilt-contract.mjs`
- `scripts/test-vercel-prebuilt-contract.mjs`
- `scripts/test-vercel-preview-deploy-contract.mjs`
- `scripts/test-canonical-regression.mjs` somente para registro/controles
  da emenda, preservando os 215 controles e as 51 suítes anteriores
- recibo `docs/governance/authorizations/XANDEFLIX-VERCEL-A22-ROUTE-FIX-01.json`
- bloco de registro append-only em
  `docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md`
- esta evidência e registros append-only em `docs/STATUS.md`,
  `docs/EVOLUTION_REPORT.md` e `docs/ERRORS_AND_BLOCKERS.md`

Nenhum arquivo de runtime, workflow, dependência, Android ou Supabase
entra no patch.

## Critérios e limites

- Executar `canon:check`, `canon:test`, lock C11, `typecheck`, `build`,
  `site:build`, os dois testes de contrato e o build real local da CLI
  64.7.0 sem credenciais, demonstrando que o output real antes rejeitado
  é aceito por `readOutput` e `inspectOutput`.
- Fixtures sintéticas não substituem homologação autenticada. A
  homologação HTTP do fallback 404 é obrigatória no futuro gate de
  Preview: `HTTP_404_FALLBACK_HOMOLOGATION=PENDING_PREVIEW_GATE`.
- Atestação Sigstore não é simulada como evidência real.
