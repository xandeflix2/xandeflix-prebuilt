# XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01

## Especificação anterior ao código — 2026-12-24

Autorização nominal do proprietário, restrita ao repositório
`xandeflix2/xandeflix-prebuilt`, baseline
`4db92f9903c5da836de8f6118dacf73843b66836`, implementação local isolada e
geração de patch. Sem credenciais privadas, commit, push, merge, dispatch,
novo deployment ou promoção para produção. Homologação remota não simulada.

## Evidência real homologada pelo proprietário (não repetida)

- Build atestado `51607019997` SUCCESS; atestação Sigstore `86396847`
  com verificação criptográfica PASS; SHA-256 do artefato
  `242476f0824f74f266e8e2b969f0389edfa9fa3412dcf2204aa7c206fd151ca7`.
- Workflow Preview `51610874255`: deployment
  `dpl_5qe3WSFGYrJ9dXw2CH24MfmVPBAw` efetivamente criado, READY, ambiente
  Preview; produção preservada em `dpl_GwCRmUFm3g8uCQFRcDdPBL8SbpPP`.
- A validação pós-deployment falhou depois da publicação com
  `PREVIEW_DEPLOYMENT_LIST_INCOMPLETE`.
- Consulta REST autenticada do ID exato com `limit=1`: primeira página
  `count=1`, `next=prev=1798124774034`, registro exatamente o deployment
  esperado; segunda página com `until=1798124774034`: `count=0`,
  `next=prev=null`.

Causa: com `limit=1` a primeira página está cheia, então a API devolve
cursor de continuação mesmo havendo um único registro; o contrato exigia
`pagination.next === null` já na primeira página.

## Correção autorizada e escopo exato

Somente `scripts/vercel-preview-deploy-contract.mjs`:

- Listagem do ID exato passa a usar `limit=1` e no máximo **duas**
  consultas.
- Aceita página única completa (`count=1`, `next=null`, registro exato)
  ou primeira página válida (`count=1`, `next=prev=<cursor inteiro
  positivo>`, registro exato) seguida de página vazia terminal
  (`count=0`, `next=prev=null`) consultada com `until=<cursor>`.
- Rejeita registros adicionais, ID divergente, cursores inválidos
  (string, fracionário, zero, negativo, `prev` divergente), paginação
  interminável (segunda página com cursor), inconsistências de contagem
  e respostas malformadas (paginação sem `count/next/prev` exatos).
- CLIs 64.7.0 (build/atestação) e 69.10.0 (Preview) preservadas;
  dependências, aplicação e configuração de produção inalteradas.

## Revisão das demais assertivas pós-deployment (sem alteração)

- Snapshot de produção: domínios com `limit=100` e `next=null` — página
  não cheia; o workflow real passou por essa leitura antes do erro de
  listagem. Se um dia houver 100 domínios de produção, a mesma classe de
  falha apareceria; sem evidência atual, não alterado.
- Assertivas posteriores ao ponto da falha ainda **não comprovadas** pela
  API real, porque a execução parou na listagem: campos do registro
  (`uid`, `url`, `projectId`, `name`, `state/readyState`, `target`,
  `customEnvironment`, `prebuilt`, `meta.*` de proveniência), `details.alias`
  e a resposta de aliases. São os próximos pontos possíveis de
  incompatibilidade no próximo run real; nenhuma foi alterada sem
  evidência e autorização, conforme o gate.

## Allowlist

- `scripts/vercel-preview-deploy-contract.mjs`
- `scripts/test-vercel-preview-deploy-contract.mjs` (fixtures no formato
  real de paginação; positivos e negativos da listagem)
- `scripts/test-canonical-regression.mjs` somente para registro/controles
  da emenda, preservando os 218 controles e as 51 suítes anteriores
- recibo `docs/governance/authorizations/XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01.json`
- bloco de registro append-only em
  `docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md`
- esta evidência e registros append-only em `docs/STATUS.md`,
  `docs/EVOLUTION_REPORT.md` e `docs/ERRORS_AND_BLOCKERS.md`

## Critérios e limites

- `canon:check`, `canon:test` e contratos A22/Preview executados no clone
  isolado; limitações ambientais declaradas no relatório do gate.
- Fixtures sintéticas no formato real não substituem o próximo run
  autenticado: `REMOTE_PREVIEW_HOMOLOGATION=PENDING_NEXT_REAL_RUN`.
