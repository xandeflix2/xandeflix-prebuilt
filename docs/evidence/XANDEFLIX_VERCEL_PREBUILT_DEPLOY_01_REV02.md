# XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02

## Especificação e autorização nominal — 2026-12-23

Gate REV02, Adendo 01 e Ordem de Continuidade do Analista Mestre autorizam o worktree isolado `C:/Xandeflix/xandeflix-prebuilt-pr4-rev02`, branch `feat/vercel-prebuilt-deploy-01` e atualização do PR #4, a partir de `c362de98f060dbebd038c29db57a90d35ff42b5c`. Main de referência `5c5fdfad27d009f2d41c8c6f3a7a433a336bd12f`. Sem alterações nos checkouts históricos; sem merge, promoção, domínios, tokens cadastrados, Supabase, Android, StudySystem, limpeza ou Gate seguinte.

## Allowlist e critérios anteriores ao código

- Workflows `vercel-prebuilt-attested.yml`, `vercel-preview-deploy.yml`; contratos e testes `vercel-prebuilt-contract.mjs`, `test-vercel-prebuilt-contract.mjs`, `vercel-preview-deploy-contract.mjs`, `test-vercel-preview-deploy-contract.mjs`.
- Verificador e runner canônicos estritamente para proteção do workflow Preview, cadeia de emendas e testes correspondentes; registro adicional append-only na expansão por fases e novo recibo e evidência; registros status/evolução/bloqueios append-only quando aplicáveis.
- A22B: main dispatch, job protegido build-attested, variável TMDB pública opcional, credencial Vercel apenas link; preservar histórico completo, repositório, IDs, âncoras, CLI 64.7.0, verificação Sigstore, separação de publicação e `publicationAuthorized=false`.
- Preview: main dispatch e ambiente preview, verificação criptográfica anterior à extração, novo vínculo de digest/SHA/run/attempt/nonce por metadata da CLI a partir do artefato verificado. Verificar por API autenticada ID/URL, projeto, time/conta, prebuilt, estado READY, target Preview, metadata e aliases; snapshot de domínio/produção antes e depois. Falhar fechado em ausência, discrepância, autorização, rede ou resposta incompleta. Nenhuma promoção/atribuição de domínio. Subprocesso CLI com allowlist mínima de variáveis e token exclusivo, sem credenciais GitHub.
- Testes positivos/negativos adicionais sem remover controles históricos, normalização LF/CRLF, 51 suítes preservadas e regressões oficiais. Verificação real de token, build atestado e Preview dependem de administração e autorização posterior. Nenhum resultado sintético equivale à execução remota real.

## Impacto e aceite

Mudanças restritas a CI/CD e governança. Android 1.0.53/53 e runtime permanecem byte a byte. Reteste físico não requerido para estas mudanças; Fire TV adiado pelo operador. Executar canon:check, canon:test, lock C11, typecheck, build, site:build e contratos específicos. Publicar exclusivamente após regressão local e acompanhar CI real. Revisão independente e homologação pelo Analista Mestre pendentes.

O staging da CLI Preview fica em RUNNER_TEMP fora do checkout Git para evitar propagacao de metadata incidental. Qualquer SHA Git nativo retornado pela API deve coincidir com o SHA atestado.
