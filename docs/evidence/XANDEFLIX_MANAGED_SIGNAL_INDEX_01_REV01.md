# Evidencia — GATE XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV01

- **Gate**: `XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV01`
- **Baseline**: `fix/live-playback-epg-01` (`e6aefa583bb7e69f38c7b6c4f187674aa9b3f9b3`, Android `1.0.60` preservado sem bump para `1.0.61`)
- **Escopo**: eliminacao estrutural de criacao/atualizacao/substituicao de fontes MANAGED sem fingerprint em `private.signal_source_index`, via migration versionada isolada (`supabase/migrations/20261230110000_c11_atomic_managed_signal_index.sql`, nao aplicada em producao), patch na Edge Function confiavel (`supabase/functions/managed-source-vault-admin/index.ts`, nao publicada em producao) e testes controlados (`scripts/test-managed-signal-index-rev01.mjs`).
