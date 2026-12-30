-- =============================================================================
-- GATE XANDEFLIX-MANAGED-SIGNAL-INDEX-01 — REV01
-- Atomic MANAGED source vault + private.signal_source_index write
--
-- Guarantees:
-- 1. Every MANAGED (and manager-replaced CUSTOMER) vault write persists both
--    the AES-GCM encrypted envelope and the backend-computed HMAC-SHA256
--    fingerprint in private.signal_source_index within a SINGLE PostgreSQL
--    transaction.
-- 2. Untrusted authenticated clients cannot supply arbitrary fingerprints:
--    public.rpc_signal_managed_vault_write is executable ONLY by service_role
--    (trusted Edge Function runtime holding SOURCE_VAULT_KEY_V1).
-- 3. Direct authenticated calls to vault-writing RPCs fail closed with
--    SOURCE_POLICY_REQUIRED unless routed through the atomic service_role
--    boundary (xandeflix.atomic_signal_write = '1').
-- 4. Full transactional rollback on any error: zero orphan envelopes or index
--    entries. No global backfill is triggered.
-- =============================================================================

CREATE OR REPLACE FUNCTION private.signal_index_upsert_atomic(
  p_kind TEXT,
  p_source_id TEXT,
  p_version INTEGER,
  p_fingerprint TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_existing_fp TEXT;
BEGIN
  IF p_kind NOT IN ('MANAGED', 'CUSTOMER')
     OR p_source_id IS NULL OR length(btrim(p_source_id)) = 0
     OR p_version IS NULL OR p_version < 1
     OR p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'SOURCE_POLICY_REQUIRED' USING ERRCODE = '42501';
  END IF;

  IF p_kind = 'MANAGED' THEN
    IF NOT EXISTS (
      SELECT 1 FROM private.managed_source_secret_vault
      WHERE source_id = p_source_id AND source_version = p_version
    ) THEN
      RAISE EXCEPTION 'SOURCE_POLICY_UNAVAILABLE' USING ERRCODE = '42501';
    END IF;
  ELSE
    IF NOT EXISTS (
      SELECT 1 FROM private.customer_source_secret_vault
      WHERE source_id = p_source_id AND source_version = p_version
    ) THEN
      RAISE EXCEPTION 'SOURCE_POLICY_UNAVAILABLE' USING ERRCODE = '42501';
    END IF;
  END IF;

  SELECT fingerprint
  INTO v_existing_fp
  FROM private.signal_source_index
  WHERE source_kind = p_kind
    AND source_id = p_source_id
    AND source_version = p_version
  FOR UPDATE;

  IF FOUND THEN
    IF v_existing_fp IS DISTINCT FROM p_fingerprint THEN
      RAISE EXCEPTION 'SIGNAL_INDEX_FINGERPRINT_CONFLICT' USING ERRCODE = '23505';
    END IF;
    RETURN;
  END IF;

  INSERT INTO private.signal_source_index (source_kind, source_id, source_version, fingerprint)
  VALUES (p_kind, p_source_id, p_version, p_fingerprint);
END;
$$;

REVOKE ALL ON FUNCTION private.signal_index_upsert_atomic(TEXT, TEXT, INTEGER, TEXT)
  FROM PUBLIC, anon, authenticated, service_role;

-- Move vault-writing manager RPC implementations to private.c71_* and guard
-- their public entrypoints so authenticated callers cannot bypass atomic
-- fingerprint indexing.
DO $$
DECLARE
  r RECORD;
  d TEXT;
  v_priv_sig TEXT;
BEGIN
  FOR r IN
    SELECT p.oid, p.proname, pg_get_functiondef(p.oid) AS definition
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN (
        'rpc_manager_create_managed_source_vault',
        'rpc_manager_update_managed_source_vault',
        'rpc_manager_replace_license_source'
      )
  LOOP
    d := replace(r.definition, 'public.' || r.proname || '(', 'private.c71_' || r.proname || '(');
    EXECUTE d;
    SELECT p.oid::regprocedure::text
    INTO v_priv_sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'private' AND p.proname = 'c71_' || r.proname;
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated, service_role', v_priv_sig);

    IF r.proname = 'rpc_manager_create_managed_source_vault' THEN
      CREATE OR REPLACE FUNCTION public.rpc_manager_create_managed_source_vault(
        p_source_id TEXT, p_name TEXT, p_source_type TEXT,
        p_ciphertext TEXT, p_nonce TEXT, p_auth_tag TEXT, p_key_version TEXT
      ) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
      BEGIN
        IF current_setting('xandeflix.atomic_signal_write', true) IS DISTINCT FROM '1' THEN
          RAISE EXCEPTION 'SOURCE_POLICY_REQUIRED' USING ERRCODE = '42501';
        END IF;
        RETURN private.c71_rpc_manager_create_managed_source_vault(
          p_source_id, p_name, p_source_type, p_ciphertext, p_nonce, p_auth_tag, p_key_version
        );
      END;
      $fn$;
    ELSIF r.proname = 'rpc_manager_update_managed_source_vault' THEN
      CREATE OR REPLACE FUNCTION public.rpc_manager_update_managed_source_vault(
        p_source_id TEXT, p_expected_source_version INTEGER, p_name TEXT, p_source_type TEXT,
        p_ciphertext TEXT, p_nonce TEXT, p_auth_tag TEXT, p_key_version TEXT
      ) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
      BEGIN
        IF current_setting('xandeflix.atomic_signal_write', true) IS DISTINCT FROM '1' THEN
          RAISE EXCEPTION 'SOURCE_POLICY_REQUIRED' USING ERRCODE = '42501';
        END IF;
        RETURN private.c71_rpc_manager_update_managed_source_vault(
          p_source_id, p_expected_source_version, p_name, p_source_type,
          p_ciphertext, p_nonce, p_auth_tag, p_key_version
        );
      END;
      $fn$;
    ELSIF r.proname = 'rpc_manager_replace_license_source' THEN
      CREATE OR REPLACE FUNCTION public.rpc_manager_replace_license_source(
        p_license_id UUID, p_expected_sources JSONB, p_source_id TEXT, p_name TEXT,
        p_protocol TEXT, p_ciphertext TEXT, p_nonce TEXT, p_auth_tag TEXT, p_key_version TEXT
      ) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
      BEGIN
        IF current_setting('xandeflix.atomic_signal_write', true) IS DISTINCT FROM '1' THEN
          RAISE EXCEPTION 'SOURCE_POLICY_REQUIRED' USING ERRCODE = '42501';
        END IF;
        RETURN private.c71_rpc_manager_replace_license_source(
          p_license_id, p_expected_sources, p_source_id, p_name,
          p_protocol, p_ciphertext, p_nonce, p_auth_tag, p_key_version
        );
      END;
      $fn$;
    END IF;
  END LOOP;
END;
$$;

-- Guard rpc_manager_complete_device_activation when it writes a new vault
-- envelope (p_ciphertext IS NOT NULL). EXISTING_CUSTOMER reuse (p_ciphertext
-- IS NULL) continues to work without requiring a new fingerprint.
DO $$
DECLARE
  d TEXT;
  marker TEXT := 'v_user := private.require_active_manager();';
BEGIN
  SELECT pg_get_functiondef('private.manager_check_scope(text,jsonb)'::regprocedure) INTO d;
  IF position('xandeflix.atomic_signal_write' IN d) = 0 THEN
    d := replace(
      d,
      marker,
      marker || E'\n    IF p_operation = ''rpc_manager_complete_device_activation'' AND nullif(coalesce(p_args->>''p_ciphertext'', ''''), '''') IS NOT NULL AND current_setting(''xandeflix.atomic_signal_write'', true) IS DISTINCT FROM ''1'' THEN\n      RAISE EXCEPTION ''SOURCE_POLICY_REQUIRED'' USING ERRCODE = ''42501'';\n    END IF;'
    );
    EXECUTE d;
  END IF;
END;
$$;

-- Single trusted service_role entrypoint for atomic MANAGED/manager-replaced
-- vault write + signal_source_index recording.
CREATE OR REPLACE FUNCTION public.rpc_signal_managed_vault_write(
  p_manager_id UUID,
  p_operation TEXT,
  p_payload JSONB,
  p_fingerprint TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_result JSONB;
  v_source_id TEXT;
  v_source_version INTEGER;
  v_source_kind TEXT;
  v_activation JSONB;
BEGIN
  IF p_manager_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.manager_admins
    WHERE user_id = p_manager_id AND status = 'ACTIVE'
  ) THEN
    RAISE EXCEPTION 'MANAGER_NOT_AUTHORIZED' USING ERRCODE = '42501';
  END IF;
  IF p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object' THEN
    RAISE EXCEPTION 'INVALID_REQUEST' USING ERRCODE = '22023';
  END IF;
  IF p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'SOURCE_POLICY_REQUIRED' USING ERRCODE = '42501';
  END IF;

  -- Global serialization across all signal-policy and managed vault writes.
  PERFORM pg_advisory_xact_lock(hashtextextended('signal-policy-write', 0));

  -- Bind manager identity and atomic-write capability strictly to this transaction.
  PERFORM set_config('request.jwt.claim.sub', p_manager_id::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', p_manager_id, 'role', 'authenticated')::text, true);
  PERFORM set_config('xandeflix.atomic_signal_write', '1', true);

  IF p_operation = 'CREATE_MANAGED_SOURCE_WITH_CONFIG' THEN
    v_result := private.c71_rpc_manager_create_managed_source_vault(
      p_payload->>'p_source_id',
      p_payload->>'p_name',
      p_payload->>'p_source_type',
      p_payload->>'p_ciphertext',
      p_payload->>'p_nonce',
      p_payload->>'p_auth_tag',
      p_payload->>'p_key_version'
    );
    v_source_id := coalesce(v_result->'source'->>'sourceId', p_payload->>'p_source_id');
    v_source_version := coalesce((v_result->'source'->>'version')::integer, 1);
    PERFORM private.signal_index_upsert_atomic('MANAGED', v_source_id, v_source_version, p_fingerprint);
    RETURN v_result;

  ELSIF p_operation = 'UPDATE_MANAGED_SOURCE_CONFIG' THEN
    v_result := private.c71_rpc_manager_update_managed_source_vault(
      p_payload->>'p_source_id',
      (p_payload->>'p_expected_source_version')::integer,
      p_payload->>'p_name',
      p_payload->>'p_source_type',
      p_payload->>'p_ciphertext',
      p_payload->>'p_nonce',
      p_payload->>'p_auth_tag',
      p_payload->>'p_key_version'
    );
    v_source_id := coalesce(v_result->'source'->>'sourceId', p_payload->>'p_source_id');
    v_source_version := (v_result->'source'->>'version')::integer;
    PERFORM private.signal_index_upsert_atomic('MANAGED', v_source_id, v_source_version, p_fingerprint);
    RETURN v_result;

  ELSIF p_operation = 'REPLACE_LICENSE_SOURCE' THEN
    v_result := private.c71_rpc_manager_replace_license_source(
      (p_payload->>'p_license_id')::uuid,
      p_payload->'p_expected_sources',
      p_payload->>'p_source_id',
      p_payload->>'p_name',
      p_payload->>'p_protocol',
      p_payload->>'p_ciphertext',
      p_payload->>'p_nonce',
      p_payload->>'p_auth_tag',
      p_payload->>'p_key_version'
    );
    v_source_id := coalesce(v_result->>'sourceId', p_payload->>'p_source_id');
    v_source_version := coalesce((v_result->>'sourceVersion')::integer, 1);
    v_source_kind := CASE WHEN v_source_id ~ '^csrc_' THEN 'CUSTOMER' ELSE 'MANAGED' END;
    PERFORM private.signal_index_upsert_atomic(v_source_kind, v_source_id, v_source_version, p_fingerprint);
    RETURN v_result;

  ELSIF p_operation = 'SAVE_LICENSE_EDITS' THEN
    v_result := public.rpc_manager_save_license_edits(
      (p_payload->>'p_license_id')::uuid,
      p_payload->>'p_expected_snapshot',
      p_payload->'p_changes'
    );
    v_source_id := p_payload->'p_changes'->'source'->>'sourceId';
    IF v_source_id IS NULL THEN
      RAISE EXCEPTION 'SOURCE_POLICY_REQUIRED' USING ERRCODE = '42501';
    END IF;
    v_source_kind := CASE WHEN v_source_id ~ '^csrc_' THEN 'CUSTOMER' ELSE 'MANAGED' END;
    PERFORM private.signal_index_upsert_atomic(v_source_kind, v_source_id, 1, p_fingerprint);
    RETURN v_result;

  ELSIF p_operation = 'ACTIVATE_SOURCE_FOR_DEVICE' THEN
    v_activation := p_payload->'p_activation';
    IF v_activation IS NULL OR jsonb_typeof(v_activation) <> 'object' THEN
      RAISE EXCEPTION 'INVALID_REQUEST' USING ERRCODE = '22023';
    END IF;
    IF coalesce((p_payload->>'configured')::boolean, false) THEN
      v_result := public.rpc_manager_activate_device_configured(
        v_activation,
        p_payload->>'p_device_label',
        (p_payload->>'p_max_devices')::integer,
        (p_payload->>'p_max_sessions')::integer,
        p_payload->>'p_device_role',
        p_payload->>'p_primary_display_code'
      );
    ELSE
      v_result := public.rpc_manager_complete_device_activation(
        v_activation->>'p_display_code',
        v_activation->>'p_activation_key_hash',
        nullif(v_activation->>'p_license_id', '')::uuid,
        v_activation->>'p_source_id',
        v_activation->>'p_source_type',
        v_activation->>'p_display_name',
        v_activation->>'p_ciphertext',
        v_activation->>'p_nonce',
        v_activation->>'p_auth_tag',
        coalesce(v_activation->>'p_key_version', 'v1'),
        nullif(v_activation->>'p_customer_id', '')::uuid,
        coalesce(v_activation->>'p_flow_mode', 'NEW_CUSTOMER'),
        v_activation->>'p_new_customer_name',
        v_activation->>'p_existing_display_code'
      );
    END IF;
    v_source_id := coalesce(v_result->>'sourceId', v_activation->>'p_source_id');
    v_source_kind := CASE WHEN v_source_id ~ '^csrc_' THEN 'CUSTOMER' ELSE 'MANAGED' END;
    PERFORM private.signal_index_upsert_atomic(v_source_kind, v_source_id, 1, p_fingerprint);
    RETURN v_result;

  ELSE
    RAISE EXCEPTION 'INVALID_REQUEST' USING ERRCODE = '22023';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_signal_managed_vault_write(UUID, TEXT, JSONB, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_signal_managed_vault_write(UUID, TEXT, JSONB, TEXT)
  TO service_role;

NOTIFY pgrst, 'reload schema';
