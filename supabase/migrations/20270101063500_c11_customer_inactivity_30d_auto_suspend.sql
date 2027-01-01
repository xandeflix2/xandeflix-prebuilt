-- Xandeflix Prebuilt — C11 30-Day Customer Inactivity Tracking & Automatic Suspension
--
-- Additive migration:
-- 1. Adds inactivity metadata columns to public.customer_accounts and public.licenses.
-- 2. Fixes commercial_audit_logs_target_type_check to allow 'CUSTOMER_ACCOUNT' (used by c70_rpc_manager_update_customer_status).
-- 3. Creates private.inactivity_sweep_logs for automated/manual sweep telemetry.
-- 4. Exposes lastSeenAt, inactiveDays, inactiveOver30Days, inactivationReason, inactivatedAt, reactivatedAt
--    on customer and license listing/detail RPCs.
-- 5. Creates private.sweep_inactive_customers_30d() and public.rpc_manager_run_inactivity_sweep() (MASTER-only).
-- 6. Updates c70_rpc_manager_update_customer_status() so manual reactivation to ACTIVE grants a fresh 30-day
--    window (reactivated_at = NOW()) and restores licenses previously auto-suspended for 30-day inactivity.
-- 7. Enables pg_cron and schedules daily job 'xandeflix_auto_inactivate_30d' at 03:00 UTC.

ALTER TABLE public.customer_accounts
  ADD COLUMN IF NOT EXISTS inactivation_reason TEXT,
  ADD COLUMN IF NOT EXISTS inactivated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reactivated_at TIMESTAMPTZ;

ALTER TABLE public.licenses
  ADD COLUMN IF NOT EXISTS inactivation_reason TEXT,
  ADD COLUMN IF NOT EXISTS inactivated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS pre_inactivation_status VARCHAR(32);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.licenses'::regclass
      AND conname = 'licenses_pre_inactivation_status_check'
  ) THEN
    ALTER TABLE public.licenses
      ADD CONSTRAINT licenses_pre_inactivation_status_check
      CHECK (pre_inactivation_status IS NULL OR pre_inactivation_status IN ('ACTIVE', 'TRIAL'));
  END IF;
END
$$;

ALTER TABLE public.commercial_audit_logs
  DROP CONSTRAINT IF EXISTS commercial_audit_logs_target_type_check;

ALTER TABLE public.commercial_audit_logs
  ADD CONSTRAINT commercial_audit_logs_target_type_check
  CHECK (
    (target_type)::text = ANY (
      (ARRAY[
        'CUSTOMER'::character varying,
        'CUSTOMER_ACCOUNT'::character varying,
        'LICENSE'::character varying,
        'DEVICE'::character varying,
        'APP_UPDATE'::character varying,
        'MANAGER'::character varying
      ])::text[]
    )
  );

CREATE TABLE IF NOT EXISTS private.inactivity_sweep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inactivity_days INTEGER NOT NULL CHECK (inactivity_days >= 1),
  suspended_customers INTEGER NOT NULL DEFAULT 0,
  suspended_licenses INTEGER NOT NULL DEFAULT 0,
  closed_sessions INTEGER NOT NULL DEFAULT 0,
  triggered_by TEXT NOT NULL CHECK (triggered_by IN ('PG_CRON', 'MANAGER_MANUAL')),
  triggered_by_manager_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ran_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE private.inactivity_sweep_logs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.inactivity_sweep_logs FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.license_last_seen_at(p_license_id UUID)
RETURNS TIMESTAMPTZ
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT MAX(GREATEST(d.last_seen_at, ai.last_seen_at))
  FROM public.license_devices ld
  JOIN public.devices d ON d.device_id = ld.device_id
  LEFT JOIN LATERAL (
    SELECT a.last_seen_at
    FROM public.app_installations a
    WHERE a.device_id = d.device_id
      AND a.package_name = 'com.xandeflix.prebuilt'
    ORDER BY a.last_seen_at DESC, a.installation_id
    LIMIT 1
  ) ai ON true
  WHERE ld.license_id = p_license_id
    AND ld.status = 'ACTIVE';
$$;

REVOKE ALL ON FUNCTION private.license_last_seen_at(UUID) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.customer_last_seen_at(p_customer_id UUID)
RETURNS TIMESTAMPTZ
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT MAX(GREATEST(d.last_seen_at, ai.last_seen_at))
  FROM public.licenses l
  JOIN public.license_devices ld ON ld.license_id = l.id AND ld.status = 'ACTIVE'
  JOIN public.devices d ON d.device_id = ld.device_id
  LEFT JOIN LATERAL (
    SELECT a.last_seen_at
    FROM public.app_installations a
    WHERE a.device_id = d.device_id
      AND a.package_name = 'com.xandeflix.prebuilt'
    ORDER BY a.last_seen_at DESC, a.installation_id
    LIMIT 1
  ) ai ON true
  WHERE l.customer_account_id = p_customer_id
     OR (l.customer_account_id IS NULL AND l.customer_id = p_customer_id);
$$;

REVOKE ALL ON FUNCTION private.customer_last_seen_at(UUID) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.sweep_inactive_customers_30d(
  p_days INTEGER DEFAULT 30,
  p_triggered_by TEXT DEFAULT 'PG_CRON',
  p_manager_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_cutoff TIMESTAMPTZ;
  v_customer_ids UUID[] := ARRAY[]::uuid[];
  v_license_ids UUID[] := ARRAY[]::uuid[];
  v_suspended_customers INTEGER := 0;
  v_suspended_licenses INTEGER := 0;
  v_closed_sessions INTEGER := 0;
  v_trigger TEXT := CASE WHEN p_triggered_by = 'MANAGER_MANUAL' THEN 'MANAGER_MANUAL' ELSE 'PG_CRON' END;
BEGIN
  IF p_days IS NULL OR p_days < 1 THEN
    RAISE EXCEPTION 'INVALID_INACTIVITY_DAYS' USING ERRCODE = '22023';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('customer-inactivity-sweep', 0));

  v_cutoff := v_now - make_interval(days => p_days);

  SELECT COALESCE(array_agg(ca.id), ARRAY[]::uuid[])
  INTO v_customer_ids
  FROM public.customer_accounts ca
  WHERE ca.status = 'ACTIVE'
    AND GREATEST(
      COALESCE(private.customer_last_seen_at(ca.id), ca.created_at),
      COALESCE(ca.reactivated_at, '-infinity'::timestamptz)
    ) < v_cutoff;

  IF array_length(v_customer_ids, 1) IS NOT NULL THEN
    UPDATE public.customer_accounts
    SET status = 'SUSPENDED',
        inactivation_reason = 'AUTO_INACTIVE_30D',
        inactivated_at = v_now,
        updated_at = v_now
    WHERE id = ANY(v_customer_ids)
      AND status = 'ACTIVE';
    GET DIAGNOSTICS v_suspended_customers = ROW_COUNT;

    UPDATE public.customer_profiles
    SET status = 'SUSPENDED',
        updated_at = v_now
    WHERE id = ANY(v_customer_ids)
      AND status = 'ACTIVE';

    WITH updated_licenses AS (
      UPDATE public.licenses l
      SET pre_inactivation_status = l.status,
          status = 'SUSPENDED',
          inactivation_reason = 'AUTO_INACTIVE_30D',
          inactivated_at = v_now
      WHERE (
        l.customer_account_id = ANY(v_customer_ids)
        OR (l.customer_account_id IS NULL AND l.customer_id = ANY(v_customer_ids))
      )
        AND l.status IN ('ACTIVE', 'TRIAL')
      RETURNING l.id
    )
    SELECT COALESCE(array_agg(id), ARRAY[]::uuid[]), count(*)::int
    INTO v_license_ids, v_suspended_licenses
    FROM updated_licenses;

    IF array_length(v_license_ids, 1) IS NOT NULL THEN
      UPDATE public.playback_sessions
      SET status = 'CLOSED',
          closed_at = v_now,
          close_reason = 'AUTO_INACTIVE_30D'
      WHERE license_id = ANY(v_license_ids)
        AND status = 'ACTIVE';
      GET DIAGNOSTICS v_closed_sessions = ROW_COUNT;
    END IF;
  END IF;

  INSERT INTO private.inactivity_sweep_logs (
    inactivity_days,
    suspended_customers,
    suspended_licenses,
    closed_sessions,
    triggered_by,
    triggered_by_manager_id,
    ran_at
  ) VALUES (
    p_days,
    v_suspended_customers,
    v_suspended_licenses,
    v_closed_sessions,
    v_trigger,
    p_manager_id,
    v_now
  );

  RETURN jsonb_build_object(
    'success', true,
    'inactivityDays', p_days,
    'suspendedCustomers', v_suspended_customers,
    'suspendedLicenses', v_suspended_licenses,
    'closedSessions', v_closed_sessions,
    'ranAt', v_now
  );
END;
$$;

REVOKE ALL ON FUNCTION private.sweep_inactive_customers_30d(INTEGER, TEXT, UUID) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.rpc_manager_run_inactivity_sweep()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_manager_id UUID;
BEGIN
  v_manager_id := private.require_master_manager();
  RETURN private.sweep_inactive_customers_30d(30, 'MANAGER_MANUAL', v_manager_id);
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_manager_run_inactivity_sweep() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_manager_run_inactivity_sweep() TO authenticated;

CREATE OR REPLACE FUNCTION private.c70_rpc_manager_list_customers()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $$
DECLARE
  v_result JSONB;
BEGIN
  PERFORM private.require_active_manager();

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'customerId', ca.id,
      'nickname', ca.display_name,
      'displayName', ca.display_name,
      'status', ca.status,
      'createdAt', ca.created_at,
      'updatedAt', ca.updated_at,
      'licensesCount', (
        SELECT count(*)::int
        FROM public.licenses l
        WHERE l.customer_account_id = ca.id
           OR (l.customer_account_id IS NULL AND l.customer_id = ca.id)
      ),
      'lastSeenAt', act.last_seen_at,
      'inactivationReason', ca.inactivation_reason,
      'inactivatedAt', ca.inactivated_at,
      'reactivatedAt', ca.reactivated_at,
      'inactiveDays', GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (NOW() - act.effective_last_activity)) / 86400)::int),
      'inactiveOver30Days', (
        act.effective_last_activity < NOW() - INTERVAL '30 days'
        OR (ca.status = 'SUSPENDED' AND ca.inactivation_reason = 'AUTO_INACTIVE_30D')
      )
    ) ORDER BY ca.created_at DESC
  ), '[]'::jsonb)
  INTO v_result
  FROM public.customer_accounts ca
  CROSS JOIN LATERAL (
    SELECT
      ls.last_seen_at,
      GREATEST(
        COALESCE(ls.last_seen_at, ca.created_at),
        COALESCE(ca.reactivated_at, '-infinity'::timestamptz)
      ) AS effective_last_activity
    FROM (SELECT private.customer_last_seen_at(ca.id) AS last_seen_at) ls
  ) act;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION private.c70_rpc_manager_get_customer_detail(p_customer_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $$
DECLARE
  v_account RECORD;
  v_profile RECORD;
  v_licenses JSONB;
  v_devices JSONB;
  v_sources JSONB;
  v_customer_found BOOLEAN := false;
  v_display_name TEXT;
  v_status TEXT;
  v_created_at TIMESTAMPTZ;
  v_updated_at TIMESTAMPTZ;
  v_inactivation_reason TEXT := NULL;
  v_inactivated_at TIMESTAMPTZ := NULL;
  v_reactivated_at TIMESTAMPTZ := NULL;
  v_trial_used_at TIMESTAMPTZ := NULL;
  v_last_seen_at TIMESTAMPTZ := NULL;
BEGIN
  PERFORM private.require_active_manager();

  IF p_customer_id IS NULL THEN
    RAISE EXCEPTION 'CUSTOMER_ID_REQUIRED' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_account
  FROM public.customer_accounts
  WHERE id = p_customer_id;

  IF FOUND THEN
    v_customer_found := true;
    v_display_name := v_account.display_name;
    v_status := v_account.status;
    v_created_at := v_account.created_at;
    v_updated_at := v_account.updated_at;
    v_inactivation_reason := v_account.inactivation_reason;
    v_inactivated_at := v_account.inactivated_at;
    v_reactivated_at := v_account.reactivated_at;
    SELECT trial_used_at INTO v_trial_used_at FROM public.customer_profiles WHERE id = p_customer_id;
  ELSE
    SELECT * INTO v_profile
    FROM public.customer_profiles
    WHERE id = p_customer_id;

    IF FOUND THEN
      v_customer_found := true;
      v_display_name := v_profile.nickname;
      v_status := v_profile.status;
      v_created_at := v_profile.created_at;
      v_updated_at := v_profile.updated_at;
      v_trial_used_at := v_profile.trial_used_at;
    END IF;
  END IF;

  IF NOT v_customer_found THEN
    RETURN jsonb_build_object('success', false, 'code', 'CUSTOMER_NOT_FOUND', 'message', 'Cliente nao encontrado.');
  END IF;

  v_last_seen_at := private.customer_last_seen_at(p_customer_id);

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'licenseId', l.id,
      'mode', l.mode,
      'status', l.status,
      'inactivationReason', l.inactivation_reason,
      'inactivatedAt', l.inactivated_at,
      'trialEligible', l.trial_eligible,
      'trialStartedAt', l.trial_started_at,
      'trialExpiresAt', l.trial_expires_at,
      'maxDevices', l.max_devices,
      'maxConcurrentSessions', l.max_concurrent_sessions,
      'activeDevicesCount', (
        SELECT count(*)::int
        FROM public.license_devices ld
        WHERE ld.license_id = l.id AND ld.status = 'ACTIVE'
      ),
      'createdAt', l.created_at,
      'expiresAt', l.expires_at
    ) ORDER BY l.created_at DESC
  ), '[]'::jsonb)
  INTO v_licenses
  FROM public.licenses l
  WHERE l.customer_account_id = p_customer_id
     OR (l.customer_account_id IS NULL AND l.customer_id = p_customer_id);

  SELECT COALESCE(jsonb_agg(DISTINCT
    jsonb_build_object(
      'deviceId', d.device_id,
      'displayCode', d.display_code,
      'deviceType', d.device_type,
      'deviceLabel', d.device_label,
      'status', d.status,
      'licenseId', ld.license_id,
      'boundAt', ld.bound_at,
      'lastSeenAt', d.last_seen_at
    )
  ), '[]'::jsonb)
  INTO v_devices
  FROM public.license_devices ld
  JOIN public.licenses l ON l.id = ld.license_id
  JOIN public.devices d ON d.device_id = ld.device_id
  WHERE (l.customer_account_id = p_customer_id
         OR (l.customer_account_id IS NULL AND l.customer_id = p_customer_id))
    AND ld.status = 'ACTIVE';

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'sourceId', cs.source_id,
      'licenseId', cs.license_id,
      'displayName', cs.display_name,
      'sourceType', cs.source_type,
      'status', cs.status,
      'version', cs.version,
      'hasCredentials', true,
      'createdAt', cs.created_at,
      'updatedAt', cs.updated_at
    ) ORDER BY cs.created_at DESC
  ), '[]'::jsonb)
  INTO v_sources
  FROM public.customer_sources cs
  WHERE cs.customer_account_id = p_customer_id
     OR (cs.customer_account_id IS NULL AND cs.customer_id = p_customer_id);

  RETURN jsonb_build_object(
    'success', true,
    'customer', jsonb_build_object(
      'customerId', p_customer_id,
      'nickname', v_display_name,
      'displayName', v_display_name,
      'status', v_status,
      'trialUsedAt', v_trial_used_at,
      'lastSeenAt', v_last_seen_at,
      'inactivationReason', v_inactivation_reason,
      'inactivatedAt', v_inactivated_at,
      'reactivatedAt', v_reactivated_at,
      'createdAt', v_created_at,
      'updatedAt', v_updated_at
    ),
    'licenses', v_licenses,
    'devices', v_devices,
    'sources', v_sources
  );
END;
$$;

CREATE OR REPLACE FUNCTION private.c70_rpc_manager_list_licenses()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $$
DECLARE
  v_result JSONB;
BEGIN
  PERFORM private.require_active_manager();

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'licenseId', l.id,
      'customerId', COALESCE(l.customer_account_id, l.customer_id),
      'customerNickname', COALESCE(ca.display_name, cp.nickname),
      'customerStatus', COALESCE(ca.status, cp.status),
      'customerInactivationReason', ca.inactivation_reason,
      'customerLastSeenAt', act.last_seen_at,
      'customerReactivatedAt', ca.reactivated_at,
      'inactivationReason', l.inactivation_reason,
      'inactivatedAt', l.inactivated_at,
      'inactiveDays', GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (NOW() - act.effective_last_activity)) / 86400)::int),
      'inactiveOver30Days', (
        act.effective_last_activity < NOW() - INTERVAL '30 days'
        OR (l.status = 'SUSPENDED' AND l.inactivation_reason = 'AUTO_INACTIVE_30D')
        OR (ca.status = 'SUSPENDED' AND ca.inactivation_reason = 'AUTO_INACTIVE_30D')
      ),
      'mode', l.mode,
      'status', l.status,
      'trialEligible', l.trial_eligible,
      'trialStartedAt', l.trial_started_at,
      'trialExpiresAt', l.trial_expires_at,
      'maxDevices', l.max_devices,
      'maxConcurrentSessions', l.max_concurrent_sessions,
      'activeDeviceCount', (
        SELECT count(*)::int
        FROM public.license_devices ld
        WHERE ld.license_id = l.id AND ld.status = 'ACTIVE'
      ),
      'sourceSummary', jsonb_build_object(
        'hasManagedSource', EXISTS (
          SELECT 1 FROM public.device_source_bindings dsb WHERE dsb.license_id = l.id
        ),
        'hasCustomerSource', EXISTS (
          SELECT 1 FROM public.customer_sources cs WHERE cs.license_id = l.id AND cs.status = 'ACTIVE'
        )
      ),
      'createdAt', l.created_at,
      'expiresAt', l.expires_at
    ) ORDER BY l.created_at DESC
  ), '[]'::jsonb)
  INTO v_result
  FROM public.licenses l
  LEFT JOIN public.customer_accounts ca ON ca.id = l.customer_account_id
  LEFT JOIN public.customer_profiles cp ON cp.id = l.customer_id
  CROSS JOIN LATERAL (
    SELECT
      ls.last_seen_at,
      GREATEST(
        COALESCE(ls.last_seen_at, ca.created_at, l.created_at),
        COALESCE(ca.reactivated_at, '-infinity'::timestamptz)
      ) AS effective_last_activity
    FROM (
      SELECT COALESCE(
        private.license_last_seen_at(l.id),
        CASE WHEN ca.id IS NOT NULL THEN private.customer_last_seen_at(ca.id) ELSE NULL END
      ) AS last_seen_at
    ) ls
  ) act;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION private.c70_rpc_manager_update_customer_status(
  p_customer_id UUID,
  p_status TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $$
DECLARE
  v_manager_id UUID;
  v_account RECORD;
  v_profile RECORD;
  v_target_status TEXT := UPPER(TRIM(p_status));
  v_before JSONB;
  v_after JSONB;
  v_found BOOLEAN := false;
  v_restored_licenses INTEGER := 0;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  v_manager_id := private.require_active_manager();

  IF p_customer_id IS NULL THEN
    RAISE EXCEPTION 'CUSTOMER_ID_REQUIRED' USING ERRCODE = '22023';
  END IF;

  IF v_target_status NOT IN ('ACTIVE', 'SUSPENDED', 'BLOCKED') THEN
    RAISE EXCEPTION 'INVALID_CUSTOMER_STATUS' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_account
  FROM public.customer_accounts
  WHERE id = p_customer_id
  FOR UPDATE;

  IF FOUND THEN
    v_found := true;
    v_before := jsonb_build_object(
      'status', v_account.status,
      'displayName', v_account.display_name,
      'inactivationReason', v_account.inactivation_reason
    );

    IF v_target_status = 'ACTIVE' THEN
      UPDATE public.customer_accounts
      SET status = 'ACTIVE',
          inactivation_reason = NULL,
          inactivated_at = NULL,
          reactivated_at = v_now,
          updated_at = v_now
      WHERE id = p_customer_id;

      UPDATE public.licenses l
      SET status = CASE
            WHEN l.pre_inactivation_status IN ('ACTIVE', 'TRIAL') THEN l.pre_inactivation_status
            ELSE 'ACTIVE'
          END,
          inactivation_reason = NULL,
          inactivated_at = NULL,
          pre_inactivation_status = NULL
      WHERE (
        l.customer_account_id = p_customer_id
        OR (l.customer_account_id IS NULL AND l.customer_id = p_customer_id)
      )
        AND l.status = 'SUSPENDED'
        AND l.inactivation_reason = 'AUTO_INACTIVE_30D';
      GET DIAGNOSTICS v_restored_licenses = ROW_COUNT;
    ELSE
      UPDATE public.customer_accounts
      SET status = v_target_status,
          inactivation_reason = NULL,
          inactivated_at = NULL,
          updated_at = v_now
      WHERE id = p_customer_id;
    END IF;

    UPDATE public.customer_profiles
    SET status = v_target_status,
        updated_at = v_now
    WHERE id = p_customer_id;

    v_after := jsonb_build_object(
      'status', v_target_status,
      'displayName', v_account.display_name,
      'restoredLicenses', v_restored_licenses
    );
  ELSE
    SELECT * INTO v_profile
    FROM public.customer_profiles
    WHERE id = p_customer_id
    FOR UPDATE;

    IF FOUND THEN
      v_found := true;
      v_before := jsonb_build_object('status', v_profile.status, 'nickname', v_profile.nickname);

      UPDATE public.customer_profiles
      SET status = v_target_status,
          updated_at = v_now
      WHERE id = p_customer_id;

      v_after := jsonb_build_object('status', v_target_status, 'nickname', v_profile.nickname);
    END IF;
  END IF;

  IF NOT v_found THEN
    RAISE EXCEPTION 'CUSTOMER_ACCOUNT_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.commercial_audit_logs (
    manager_id,
    action,
    target_type,
    target_id,
    before_state,
    after_state,
    reason,
    created_at
  ) VALUES (
    v_manager_id,
    'CUSTOMER_STATUS_CHANGED',
    'CUSTOMER_ACCOUNT',
    p_customer_id::text,
    v_before,
    v_after,
    p_reason,
    v_now
  );

  RETURN jsonb_build_object(
    'success', true,
    'customerId', p_customer_id,
    'status', v_target_status,
    'restoredLicenses', v_restored_licenses,
    'updatedAt', v_now
  );
END;
$$;

CREATE OR REPLACE FUNCTION private.c70_rpc_manager_suspend_license(
  p_license_id UUID,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $$
DECLARE
  v_manager_id UUID;
  v_license RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  v_manager_id := private.require_active_manager();

  IF p_license_id IS NULL THEN
    RAISE EXCEPTION 'LICENSE_ID_REQUIRED' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_license
  FROM public.licenses
  WHERE id = p_license_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'LICENSE_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  IF v_license.status = 'REVOKED' THEN
    RAISE EXCEPTION 'CANNOT_SUSPEND_REVOKED_LICENSE' USING ERRCODE = '42501';
  END IF;

  v_before := jsonb_build_object(
    'status', v_license.status,
    'mode', v_license.mode
  );

  UPDATE public.licenses
  SET status = 'SUSPENDED',
      inactivation_reason = NULL,
      inactivated_at = NULL,
      pre_inactivation_status = NULL
  WHERE id = p_license_id;

  v_after := jsonb_build_object(
    'status', 'SUSPENDED',
    'mode', v_license.mode
  );

  INSERT INTO public.commercial_audit_logs (
    manager_id,
    action,
    target_type,
    target_id,
    before_state,
    after_state,
    reason,
    created_at
  ) VALUES (
    v_manager_id,
    'LICENSE_SUSPENDED',
    'LICENSE',
    p_license_id::text,
    v_before,
    v_after,
    p_reason,
    NOW()
  );

  RETURN jsonb_build_object(
    'success', true,
    'licenseId', p_license_id,
    'status', 'SUSPENDED',
    'previousStatus', v_license.status
  );
END;
$$;

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

DO $$
DECLARE
  v_job_id BIGINT;
BEGIN
  FOR v_job_id IN
    SELECT jobid FROM cron.job WHERE jobname = 'xandeflix_auto_inactivate_30d'
  LOOP
    PERFORM cron.unschedule(v_job_id);
  END LOOP;

  PERFORM cron.schedule(
    'xandeflix_auto_inactivate_30d',
    '0 3 * * *',
    'SELECT private.sweep_inactive_customers_30d(30, ''PG_CRON'', NULL);'
  );
END
$$;
