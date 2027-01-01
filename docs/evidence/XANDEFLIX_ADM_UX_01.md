# XANDEFLIX-ADM-UX-01 — Independent Manager Login

Baseline: release/admin-unified-source-01 @ 09d7b046 (ADM-M3U-04 published).
Independent manager-login.html reusing official Supabase auth and canonical
manager profile (MASTER/ADMIN) authorization. Session and profile validated
before mounting admin UI; unauthenticated manager.html redirects to login;
authenticated managers redirect to manager.html; sign-out returns to login;
existing password recovery preserved. No Android/AI/database/Vault/RLS/RPC/
player/catalog/Edge Function changes. Preview only; production promotion
requires owner approval. HARD_STOP=YES.
