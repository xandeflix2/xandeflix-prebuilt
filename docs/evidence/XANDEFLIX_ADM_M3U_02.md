# Evidência Canônica — GATE XANDEFLIX-ADM-M3U-02

- **Gate**: `XANDEFLIX-ADM-M3U-02`
- **Escopo**: Sistema unificado de cadastro, normalização, teste de conexão e diagnóstico SSRF-hardened de fontes no Painel Administrativo do Xandeflix + Adendo Diagnóstico de Compatibilidade XCIPTV.
- **Ambiente**: `C:\Xandeflix\DEV` (branch `feat/ai-smart-playback-01`, baseline congelada `ae90facf375d6d68e4d29e696f15fc4aea956fa4`).
- **Status Smart Playback AI**: `PAUSED` (todos os 55 artefatos preservados sem alterações).
- **Status Produção / Supabase / Vercel / Android**: `UNMODIFIED` (zero deploy, zero publicação de Edge Function, zero alteração de banco, zero build/instalação de APK).

## Alterações Autorizadas

1. **Formulário Unificado (`UnifiedSourceForm`)**:
   - `src/debug/manager/source-input-normalizer.ts`
   - `src/debug/manager/source-validation.types.ts`
   - `src/debug/manager/UnifiedSourceForm.tsx`
   - `src/debug/manager/UnifiedSourceForm.css`
   - Integrado às 4 áreas do Painel Administrativo:
     - `FONTES` (`src/debug/manager/ManagerPanelPage.tsx`)
     - `ATIVAÇÃO` (`src/debug/manager/ManagerPanelPage.tsx`)
     - `LICENÇAS` (`src/debug/manager/ManagerLicenseEditor.tsx`)
     - `CLIENTES — Fonte exclusiva por dispositivo` (`src/debug/manager/ExclusiveDeviceSourceForm.tsx` + `src/debug/manager/exclusive-device-source.ts`)
2. **Validação Server-Side com IP-Pinning e Proteção SSRF**:
   - `supabase/functions/_shared/source-connection-validator.ts`
   - `supabase/functions/manager-source-validate/index.ts`
   - `src/control-plane/client/manager-remote-control-plane-authority.ts` (`validateSourceConnection`)
3. **Suíte Automatizada (16 cenários obrigatórios da Seção 7)**:
   - `scripts/test-adm-m3u-02-unified-source.mjs` (`ADM_M3U_02_UNIFIED_SOURCE_TESTS=16/16_PASS`)
   - Integrada à regressão canônica em `scripts/test-canonical-regression.mjs` (`318/318` controles, `74/74` suítes).

## Adendo XCIPTV (Diagnóstico Read-Only)

- `nexlogic.online` encontra-se em status RDAP `client hold` (`last changed=2026-10-08T18:10:13.015Z`) com zona DNS recusada na Cloudflare (`REFUSED`) e `NXDOMAIN` global em todos os resolvedores (`SYSTEM`, `1.1.1.1`, `8.8.8.8`, `9.9.9.9`) e no próprio Tablet `SM-X610` onde `com.nathnetwork.xciptv` está instalado (`ping: unknown host norks.nexlogic.online`).
- Portanto, o XCIPTV não pode estar utilizando o domínio `norks.nexlogic.online` ou `http://e./...`; utiliza necessariamente outro domínio/portal/IP ativo do fornecedor.
- A integração Xtream/M3U do Xandeflix (`deriveDirectoryRuntimeConfig`, `fetchDirectoryJson`, `LargeSourceTransportPlugin` com `ResilientDns` e `cleartextTrafficPermitted="true"`) já suporta plenamente conexões Xtream e M3U sem exigir atualização do APK Android (`ANDROID_UPDATE_REQUIRED=NO`).

## Relatórios Completos

Todos os entregáveis completos encontram-se em `C:\Xandeflix\Audits\ADM-M3U-02\`.
