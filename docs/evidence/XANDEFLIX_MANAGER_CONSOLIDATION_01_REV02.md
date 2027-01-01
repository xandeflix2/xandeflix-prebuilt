# GATE XANDEFLIX-MANAGER-CONSOLIDATION-01 — REV02

## Regularização Canônica e Preparação da Integração Completa (36 Commits)

- **Gate:** `XANDEFLIX-MANAGER-CONSOLIDATION-01-REV02`
- **Decisão do Chat Mestre:** Integração completa dos 36 commits entre `origin/main` (`ae90facf375d6d68e4d29e696f15fc4aea956fa4`) e `feat/manager-ui-polish-01` (`64db7ac13b6a68d6ecfe470c626deff39b1d8b7e`), sem cherry-pick, rebase, squash ou reescrita de histórico.
- **Worktree Isolada:** `C:\Xandeflix\Builds\Web\MANAGER-CONSOLIDATION-01-REV02-work`
- **Branch Candidata:** `integration/manager-consolidation-01`
- **Preservação:** Android Consolidado `1.0.60` (`b9819d4e666209d85b7cbfeee7c5d9e41028c1c5`), Xandeflix LAB `0.4.0` (`f7d7b9fcebc71cdadef6ded63f8f212ec9ed9d71`), Fire TV Stick, Fonte A, Fonte B, `main`, Supabase e Vercel preservados sem modificação remota.

## 1. Normalização do Contrato de Build Vercel
- Restaurado `"buildCommand": "npm run site:build"` em `vercel.json`, preservando todas as `rewrites` públicas homologadas (`/`, `/admin`, `/master`, `/manager`, `/manager-login`, `/manager-reset-password`, `/activate-device`, `/ativar`, `/minha-fonte`, `/app`, `/app/`).

## 2. Conciliação das Migrations (Precedente `MANAGED-SIGNAL-INDEX-01 REV05`)
- Extraídas em modo somente leitura de `supabase_migrations.schema_migrations` (`cujbmyhitgomlgwfkaat`):
  - `supabase/migrations/20270101074050_c11_manager_staff_granular_permissions.sql`
  - `supabase/migrations/20270101074202_c11_manager_staff_audit_history_fix.sql`
  - `supabase/migrations/20270101094400_c11_customer_inactivity_30d_auto_suspend.sql`
- Convertidos os arquivos locais anteriores (`20270101042000_c11_manager_staff_granular_permissions.sql` e `20270101063500_c11_customer_inactivity_30d_auto_suspend.sql`) em stubs no-op documentados (`SELECT 1;`) para impedir reaplicação duplicada.
- Nenhuma operação de escrita executada em produção (`supabase db push`, `migration repair` ou SQL DDL não executados).

## 3. Auditoria de Edge Functions (`managed-source-vault-admin` v19 → v20)
- `managed-source-vault-admin` v20 adiciona estritamente `MANAGER_PERMISSION_DENIED` em `SAFE_ERROR_CODES` e `ERROR_MESSAGES` (+2 linhas sobre v19), preservando integralmente a indexação atômica (`rpc_signal_managed_vault_write`), criptografia do vault, isolamento entre gestores e proteção de credenciais.
- `manager-source-validate` v2 impõe `MANAGER_PERMISSION_DENIED` (HTTP 403) quando `ADMIN` não possui `canManageSources` nem `canActivateDevices`.
- `manager-staff-admin` v1 impõe `profile.role === "MASTER"`, `verify_jwt: true`, `Cache-Control: no-store`, rollback de usuário Auth em falha parcial e banimento/signout global em desativação.
- Todas as 10 Edge Functions de produção reconciliadas 1:1 com `supabase/functions/`.

## 4. Suíte Completa e Controles
- `npm run canon:check` — PASS
- `npm run canon:test` — PASS
- `npm run typecheck` — PASS
- `npm run security:check` — PASS
- `npm run playback:check` — PASS
- `npm run c11:new-device:lock` — PASS
- `npm run site:build` — PASS
- `node scripts/test-c151-manager-production.mjs` — PASS
- `node scripts/test-c11-manager-staff-management.mjs` — PASS
- `node scripts/test-c11-manager-inactivity-30d.mjs` — PASS
- `node scripts/test-c11-app-updates.mjs` — PASS
- `npx -y impeccable detect --json src/debug/manager src/manager` — `[]`
