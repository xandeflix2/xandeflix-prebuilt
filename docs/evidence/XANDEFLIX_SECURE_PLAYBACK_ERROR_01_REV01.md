# GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01 — REV01

## Unificação dos Erros de Reprodução, Diagnóstico Criptografado V2 e Homologação Física no Tablet

- **Gate:** `XANDEFLIX-SECURE-PLAYBACK-ERROR-01-REV01`
- **Base oficial:** `main` (`73399cf5bf16773531579911a892af15f4ed725b`)
- **Worktree Isolada:** `C:\Xandeflix\Builds\Android\SECURE-PLAYBACK-ERROR-01-work`
- **Branch:** `feat/secure-playback-error-01`
- **Preservação:** Baseline Android `1.0.60`, APK original homologado, Xandeflix LAB `0.4.0`, Fire TV Stick, Fonte B, Supabase, Vercel e `main` preservados sem modificação remota.

## 1. Alterações
- Classificador rigoroso de falhas (`src/playback/playback-error-classifier.ts`) e buffer circular de histórico técnico (`src/playback/playback-action-history.ts`, máx. 30 eventos / 5 min).
- Criptografia híbrida autenticada V2 (`src/playback/playback-diagnostic-crypto.ts`, RSA-OAEP-256 + AES-256-GCM com AAD, zero fallback para texto claro, chaves privadas nunca embarcadas).
- Pop-up modal centralizado (`src/ui/components/PlaybackErrorNotice.tsx`) e eliminação de ruído técnico e botões `Copiar diagnóstico` das telas de Filmes, Séries e TV ao vivo, preservando o alinhamento dos botões de reprodução.
- Migration aditiva local (`supabase/migrations/20270101120000_c11_secure_playback_error_v2_master_only.sql`) com enforcement `MASTER`-only no backend e viewer `ManagerPlaybackErrors.tsx`.

## 2. Suíte e Controles
- `npm run canon:check` — PASS
- `npm run canon:test` — PASS
- `npm run typecheck` — PASS
- `npm run security:check` — PASS
- `npm run playback:check` — PASS
- `npm run c11:new-device:lock` — PASS
- `node scripts/test-c11-secure-playback-error-01.mjs` — PASS (5/5)
- Ensaio isolado PostgreSQL 17.5 (77/77 migrations + 5/5 MASTER-only/cripto/dedup) — PASS
