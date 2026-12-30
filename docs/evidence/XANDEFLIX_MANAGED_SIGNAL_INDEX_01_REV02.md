# Evidencia — GATE XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV02

- **Gate**: `XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV02`
- **Baseline**: `fix/live-playback-epg-01` (`e491b3bd682b013f92ae382b352711ae4b1b4f11`, Android `1.0.60` preservado sem bump)
- **Escopo**: endurecimento zero-GUC da migration `supabase/migrations/20261230110000_c11_atomic_managed_signal_index.sql` (eliminacao de `xandeflix.atomic_signal_write` como fronteira de autorizacao; isolamento puro via `private.c71_*` + `service_role` exclusivo em `rpc_signal_managed_vault_write`), script de rollback ensaiado (`docs/evidence/rollback_20261230110000_c11_atomic_managed_signal_index.sql`), ensaio real em PostgreSQL 19.0 isolado (`REAL_POSTGRES_REHEARSAL=6/6_PASS`) e nao regressao completa.
