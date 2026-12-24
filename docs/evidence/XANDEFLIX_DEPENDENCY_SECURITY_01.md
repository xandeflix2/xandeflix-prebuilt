# XANDEFLIX-DEPENDENCY-SECURITY-01

## Especificação anterior ao código — 2026-12-24

Autorização nominal do proprietário, com confirmação expressa de execução
no clone isolado, restrita ao repositório `xandeflix2/xandeflix-prebuilt`,
baseline `9a3e4a951e39f160f0f85594966b95be480ff160`, versão da aplicação
1.0.53. Sem credenciais privadas, instalação global, commit, push, merge,
dispatch, deployment, promoção ou alteração em GitHub/Supabase/Vercel.
Homologação remota não simulada.

## Estado homologado recebido (não repetido)

994 arquivos protegidos, 221 controles canônicos, 51 suítes, A22 151,
Preview 120, CLIs 64.7.0/69.10.0, build atestado `51627913938`, Sigstore
`86440086`, workflow Preview `51629710393`, deployment
`dpl_HLE7QRPEdv1WSoe8ie9gpZFe6c7S`, produção protegida
`dpl_GwCRmUFm3g8uCQFRcDdPBL8SbpPP`, 10/10 verificações HTTP (incluindo os
dois fallbacks 404) e 40/40 headers de segurança aprovados pelo operador.

## Diagnóstico

Auditoria completa na baseline: **9 pacotes** (2 críticos, 3 altos,
4 moderados); `--omit=dev`: **zero**. Todos os nove são devDependencies
diretas ou transitivas de ferramentas de build/CLI; a análise de presença
no bundle está no relatório do gate. Correções aplicadas por atualização
compatível específica, sem `npm audit fix --force` e sem atualização
generalizada:

- `vite` 6.4.3 → **6.4.6** (menor versão corrigida; faixa `^6.0.0`).
- `cross-spawn` 7.0.6 → 7.1.2; `brace-expansion` 5.0.9 → 5.1.6 (via
  `rimraf` 6.1.3 → 6.1.6, `glob` 13.0.6 → 15.0.10, `minimatch` 10.2.6 →
  11.0.22); `source-map-js` 1.2.1 → 1.3.0 (via `postcss` 8.5.35);
  `fast-uri` 3.1.7 → 3.1.9; `semver` 6.3.1 → 6.3.2 e 7.8.5 → 7.8.6;
  `@capacitor/cli` 7.6.9 → 7.6.11 (mesma major da aplicação Capacitor 7).
- `tar`: a faixa declarada pelo `@capacitor/cli` 7.x é `^7.5.3` e a
  correção exige `>=8.0.2`; a CLI Capacitor 9 exigiria major incompatível
  com o Capacitor 7 da aplicação. Override exato e sem curinga
  `"tar": "8.0.2"` em `package.json`, com compatibilidade comprovada: o
  único uso no `@capacitor/cli` é `tar.extract({file, cwd})`, exercitado
  localmente com sucesso, e `cap --version` responde 7.6.11. O verificador
  canônico fixa esse override exato; qualquer divergência bloqueia.

## Vite e contrato A22

`framework.version` do Build Output API passa a `6.4.6`; o contrato A22 e
as duas fixtures foram atualizados para a versão exata, sem curinga e sem
flexibilizar rotas, headers ou proveniência. Referências mapeadas:
`package.json` (`^6.0.0`, inalterado), `package-lock.json` (6.4.6),
`scripts/vercel-prebuilt-contract.mjs`, fixtures A22/Preview, hashes
protegidos e recibo desta emenda.

## Allowlist

- `package.json` (somente o override exato) e `package-lock.json`
- `scripts/vercel-prebuilt-contract.mjs` (pin exato do Vite)
- `scripts/test-vercel-prebuilt-contract.mjs`,
  `scripts/test-vercel-preview-deploy-contract.mjs` (fixtures)
- `scripts/verify-canonical-contract.mjs` (pin exato do override)
- `scripts/test-canonical-regression.mjs` (registro/controles da emenda)
- recibo, registro append-only de arquitetura, esta evidência e registros
  append-only em STATUS/EVOLUTION/ERRORS

Nenhum código funcional da aplicação, workflow, Android ou Supabase entra
no patch. Versão da aplicação preservada em 1.0.53.
