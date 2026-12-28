# XANDEFLIX-ADM-M3U-03 — Evidência

Gate: `XANDEFLIX-ADM-M3U-03` (Isolated Admin Release Readiness, VM Linux).

## Escopo executado

- Reconstrução isolada sobre a baseline `ae90facf375d6d68e4d29e696f15fc4aea956fa4`
  com `ADMIN_ONLY.patch` (20 arquivos), branch local
  `release/admin-unified-source-01`, sem commit/push/merge/deploy.
- Dependências instaladas com `npm ci --ignore-scripts` após conferência de
  `package.json`/`package-lock.json` (sem scripts de instalação na raiz;
  apenas `esbuild` e `fsevents` com install script no lock, ambos dispensados
  no Linux — binário do esbuild funcional via dependência opcional).
- Correção TLS da Edge Function `manager-source-validate`: o parâmetro
  `servername` não existe no contrato oficial de `Deno.connectTls`; a
  discagem passou a ser `Deno.connect` no IP validado (IP-pinning) seguida de
  `Deno.startTls` com o hostname original para SNI e verificação de
  certificado, sem desabilitar verificação. O `connectedIp` reportado passou
  a vir de `conn.remoteAddr.hostname` (endereço efetivamente conectado),
  com comparação canônica de IP no núcleo validador e fechamento de socket
  que resolve após timeout/abort.
- Divergência de governança encontrada e registrada: o hash `after` de
  `scripts/test-adm-m3u-02-unified-source.mjs` no recibo REV01 não
  correspondia ao arquivo transferido no pacote aprovado; este gate registra
  o hash real atual na cadeia de autorizações, sem alterar o teste.
- Responsividade revalidada em Chrome headless real em 360, 390, 430, 820 e
  1280 px: zero overlap e zero overflow horizontal, sem alteração de CSS.
- Validação Deno local da Edge Function (runtime 2.5.6 oficial, checksum
  conferido): typecheck, transporte HTTP/HTTPS pinado contra servidores
  locais, SNI/certificado para hostname com SAN apenas de domínio, rejeição
  de hostname divergente, núcleo validador HTTPS/HTTP, bloqueio SSRF de
  metadata e `Deno.resolveDns`. Sem credenciais de produção e sem acesso ao
  Supabase de produção; staging hospedado permanece pendente de autorização
  e ambiente isolado do proprietário.

## Restrições preservadas

- `AI_DEVELOPMENT_STATUS=PAUSED`; nenhum código experimental de IA incluído.
- Sem publicação, sem alteração de Supabase de produção, fontes ativas ou
  dispositivos; sem APK; `ANDROID_UPDATE_REQUIRED=NO`.
- `OWNER_DEPLOYMENT_AUTHORIZATION=PENDING`; `HARD_STOP=YES`.
