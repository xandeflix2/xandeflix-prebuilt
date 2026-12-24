# XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01

## Especificação anterior ao código — 2026-12-24

O proprietário autorizou o complemento técnico no worktree
C:/Xandeflix/xandeflix-prebuilt-pr4-rev02, branch feat/vercel-prebuilt-deploy-01,
PR #4, baseline b6c27387a1d15bc1bd89c8670eaccc4b92ca8546. O Adendo 01 continua
aplicável. A autorização nominal inclui commit e publicação exclusivamente
nessa branch após regressão local. Nenhum merge, dispatch protegido, deploy,
promoção, configuração de secret, mudança de plano, domínio ou outro workspace.

Vercel documenta que credenciais restritas a projetos não acessam recursos de
usuário ou equipe. Na CLI fixada em 64.7.0, project inspect consulta o dono do
projeto e a resolução de --scope pode consultar o usuário e a equipe. O caminho
deploy, inclusive com projectId/orgId locais, chama ensureLink sem dispensar a
consulta do dono. A emenda mantém o comando local build e sua versão fixada,
sem credenciais. O deploy Preview com a CLI permanece pendente por sua
dependência de escopo incompatível com a política documentada.

O passo link deve consultar apenas GET /v9/projects/{projectId} no origin oficial,
com a credencial dedicada. A resposta autenticada deve corresponder a ID, nome,
accountId (Team ID imutável), vínculo ao repositório GitHub e parâmetros de build
já aprovados. Persistir somente a projeção de configurações existente.

Em readProductionSnapshot, a identidade da equipe vem de project.accountId.
Vínculo GitHub, Project ID, domínios de produção, alias oficial limitado ao
projeto, deployment READY/production e comparação antes/depois continuam
obrigatórios. Preservar verificação de attestation, metadata e isolamento
de subprocesso. Ausências, divergências e falhas de API devem bloquear.

## Allowlist e critérios

- Contratos e seus dois testes Vercel em scripts/, runner canônico somente para
  registros e verificações da nova emenda, recibo adicional e bloco de registro
  append-only no contrato de expansão, esta especificação e registros de
  STATUS, EVOLUTION_REPORT e ERRORS_AND_BLOCKERS relativos ao gate.
- Nenhum workflow, pin, runtime, dependência, Android ou projeto remoto alterado.
  Preservar os 209 controles canônicos anteriores e as 51 suítes.
- Provar rotas e invariantes com fixtures sem credenciais reais. Separar
  compatibilidade documentada e testes sintéticos de homologação autenticada.
- Executar canon:check, canon:test, lock C11, typecheck, build e site:build
  antes da publicação e verificar Windows/Ubuntu no SHA do PR #4.
- GitHub Environments e configuração do secret são evidência administrativa.
  O valor do secret e seu uso live ficam fora desta execução.
