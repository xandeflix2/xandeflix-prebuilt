-- =============================================================================
-- ROLLBACK SCRIPT (NOT AN AUTO-APPLIED MIGRATION)
-- Reverts 20261230151953_c11_atomic_managed_signal_index.sql (reconciled from
-- planned 20261230110000_c11_atomic_managed_signal_index.sql) cleanly while
-- preserving 100% of legitimate managed_sources, vaults, customer_sources,
-- and private.signal_source_index records created before rollback.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  r RECORD;
  d TEXT;
  v_pub_sig TEXT;
BEGIN
  FOR r IN
    SELECT p.oid, p.proname, pg_get_functiondef(p.oid) AS definition
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'private'
      AND p.proname IN (
        'c71_rpc_manager_create_managed_source_vault',
        'c71_rpc_manager_update_managed_source_vault',
        'c71_rpc_manager_replace_license_source',
        'c71_rpc_manager_save_license_edits',
        'c71_rpc_manager_complete_device_activation',
        'c71_rpc_manager_activate_device_configured'
      )
  LOOP
    d := replace(r.definition, 'private.' || r.proname || '(', 'public.' || substr(r.proname, 5) || '(');
    d := replace(d, 'private.c71_rpc_manager_replace_license_source(', 'public.rpc_manager_replace_license_source(');
    d := replace(d, 'private.c71_rpc_manager_complete_device_activation(', 'public.rpc_manager_complete_device_activation(');
    EXECUTE d;

    SELECT p2.oid::regprocedure::text
    INTO v_pub_sig
    FROM pg_proc p2
    JOIN pg_namespace n2 ON n2.oid = p2.pronamespace
    WHERE n2.nspname = 'public' AND p2.proname = substr(r.proname, 5);

    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', v_pub_sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', v_pub_sig);
  END LOOP;
END;
$$;

DROP FUNCTION IF EXISTS public.rpc_signal_managed_vault_write(UUID, TEXT, JSONB, TEXT);
DROP FUNCTION IF EXISTS private.signal_index_upsert_atomic(TEXT, TEXT, INTEGER, TEXT);

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure::text AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'private' AND p.proname LIKE 'c71_rpc_manager_%'
  LOOP
    EXECUTE format('DROP FUNCTION IF EXISTS %s', r.sig);
  END LOOP;
END;
$$;

NOTIFY pgrst, 'reload schema';

COMMIT;
