-- C11: Manager staff lifecycle & granular reseller (ADMIN) permissions.
-- Additive, local-only migration. No real accounts are seeded or modified
-- beyond backfilling existing ADMINs with their current default capabilities.

ALTER TABLE public.manager_admins
  ADD COLUMN IF NOT EXISTS display_name TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.manager_admins'::regclass
      AND conname = 'manager_admins_display_name_length_check'
  ) THEN
    ALTER TABLE public.manager_admins
      ADD CONSTRAINT manager_admins_display_name_length_check
      CHECK (display_name IS NULL OR length(trim(display_name)) BETWEEN 1 AND 80);
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS private.manager_admin_permissions (
  user_id UUID PRIMARY KEY REFERENCES public.manager_admins(user_id) ON DELETE CASCADE,
  can_activate_devices BOOLEAN NOT NULL DEFAULT false,
  can_manage_customers BOOLEAN NOT NULL DEFAULT false,
  can_manage_licenses BOOLEAN NOT NULL DEFAULT false,
  can_suspend_revoke_licenses BOOLEAN NOT NULL DEFAULT false,
  can_manage_sources BOOLEAN NOT NULL DEFAULT false,
  can_view_devices_installations BOOLEAN NOT NULL DEFAULT false,
  can_view_audit BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_suspend_requires_manage_licenses CHECK (
    NOT can_suspend_revoke_licenses OR can_manage_licenses
  )
);

ALTER TABLE private.manager_admin_permissions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.manager_admin_permissions FROM PUBLIC, anon, authenticated;

-- Backfill existing ADMIN accounts with the historical scoped ADMIN capabilities
-- so no existing reseller breaks until MASTER restricts them explicitly.
INSERT INTO private.manager_admin_permissions (
  user_id,
  can_activate_devices,
  can_manage_customers,
  can_manage_licenses,
  can_suspend_revoke_licenses,
  can_manage_sources,
  can_view_devices_installations,
  can_view_audit
)
SELECT
  m.user_id,
  true, true, true, true, true, true, true
FROM public.manager_admins m
WHERE m.role = 'ADMIN'
ON CONFLICT (user_id) DO NOTHING;

-- Extend commercial audit log enums without relaxing existing constraints.
ALTER TABLE public.commercial_audit_logs
  DROP CONSTRAINT IF EXISTS commercial_audit_logs_action_check;
ALTER TABLE public.commercial_audit_logs
  ADD CONSTRAINT commercial_audit_logs_action_check CHECK (action IN (
    'CUSTOMER_STATUS_CHANGED',
    'LICENSE_LIMITS_CHANGED',
    'LICENSE_SUSPENDED',
    'LICENSE_REVOKED',
    'LICENSE_MANUALLY_ACTIVATED',
    'LICENSE_RENEWED',
    'DEVICE_PERMANENTLY_DELETED',
    'CUSTOMER_ADMIN_ASSIGNED',
    'ADDITIONAL_DEVICE_APPROVED',
    'LICENSE_SOURCE_REPLACED',
    'LICENSE_DEVICE_UPDATED',
    'CUSTOMER_PERMANENTLY_DELETED',
    'APP_UPDATE_PUBLISHED',
    'STAFF_CREATED',
    'STAFF_UPDATED',
    'STAFF_DISABLED',
    'STAFF_PORTFOLIO_TRANSFERRED',
    'STAFF_DELETED'
  ));

ALTER TABLE public.commercial_audit_logs
  DROP CONSTRAINT IF EXISTS commercial_audit_logs_target_type_check;
ALTER TABLE public.commercial_audit_logs
  ADD CONSTRAINT commercial_audit_logs_target_type_check CHECK (target_type IN (
    'CUSTOMER', 'LICENSE', 'DEVICE', 'APP_UPDATE', 'MANAGER'
  ));

-- Granular permission helpers (fail-closed for missing rows or unknown keys).
CREATE OR REPLACE FUNCTION private.manager_permissions_json(p_user UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role TEXT;
  v_perm RECORD;
BEGIN
  SELECT role INTO v_role
  FROM public.manager_admins
  WHERE user_id = p_user;

  IF v_role = 'OWNER' THEN
    RETURN jsonb_build_object(
      'canActivateDevices', true,
      'canManageCustomers', true,
      'canManageLicenses', true,
      'canSuspendRevokeLicenses', true,
      'canManageSources', true,
      'canViewDevicesInstallations', true,
      'canViewAudit', true
    );
  END IF;

  SELECT * INTO v_perm
  FROM private.manager_admin_permissions
  WHERE user_id = p_user;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'canActivateDevices', false,
      'canManageCustomers', false,
      'canManageLicenses', false,
      'canSuspendRevokeLicenses', false,
      'canManageSources', false,
      'canViewDevicesInstallations', false,
      'canViewAudit', false
    );
  END IF;

  RETURN jsonb_build_object(
    'canActivateDevices', v_perm.can_activate_devices,
    'canManageCustomers', v_perm.can_manage_customers,
    'canManageLicenses', v_perm.can_manage_licenses,
    'canSuspendRevokeLicenses', v_perm.can_suspend_revoke_licenses,
    'canManageSources', v_perm.can_manage_sources,
    'canViewDevicesInstallations', v_perm.can_view_devices_installations,
    'canViewAudit', v_perm.can_view_audit
  );
END;
$$;

CREATE OR REPLACE FUNCTION private.manager_has_permission(p_permission TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_perm RECORD;
BEGIN
  IF v_user IS NULL THEN RETURN false; END IF;
  IF private.manager_is_master() THEN RETURN true; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.manager_admins
    WHERE user_id = v_user AND status = 'ACTIVE' AND role = 'ADMIN'
  ) THEN
    RETURN false;
  END IF;

  SELECT * INTO v_perm
  FROM private.manager_admin_permissions
  WHERE user_id = v_user;

  IF NOT FOUND THEN RETURN false; END IF;

  RETURN CASE p_permission
    WHEN 'canActivateDevices' THEN v_perm.can_activate_devices
    WHEN 'canManageCustomers' THEN v_perm.can_manage_customers
    WHEN 'canManageLicenses' THEN v_perm.can_manage_licenses
    WHEN 'canSuspendRevokeLicenses' THEN v_perm.can_suspend_revoke_licenses AND v_perm.can_manage_licenses
    WHEN 'canManageSources' THEN v_perm.can_manage_sources
    WHEN 'canViewDevicesInstallations' THEN v_perm.can_view_devices_installations
    WHEN 'canViewAudit' THEN v_perm.can_view_audit
    ELSE false
  END;
END;
$$;

CREATE OR REPLACE FUNCTION private.require_manager_permission(p_permission TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user UUID;
BEGIN
  v_user := private.require_active_manager();
  IF NOT private.manager_has_permission(p_permission) THEN
    RAISE EXCEPTION 'MANAGER_PERMISSION_DENIED' USING ERRCODE = '42501';
  END IF;
  RETURN v_user;
END;
$$;

CREATE OR REPLACE FUNCTION private.manager_required_permission_for_operation(p_operation TEXT)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE p_operation
    WHEN 'rpc_manager_complete_device_activation' THEN 'canActivateDevices'
    WHEN 'rpc_manager_approve_device_reactivation' THEN 'canActivateDevices'
    WHEN 'rpc_manager_cancel_device_reactivation' THEN 'canActivateDevices'
    WHEN 'rpc_manager_list_customers' THEN 'canManageCustomers'
    WHEN 'rpc_manager_list_customer_sources' THEN 'canManageCustomers'
    WHEN 'rpc_manager_get_customer_detail' THEN 'canManageCustomers'
    WHEN 'rpc_manager_update_customer_status' THEN 'canManageCustomers'
    WHEN 'rpc_manager_list_licenses' THEN 'canManageLicenses'
    WHEN 'rpc_manager_get_license_detail' THEN 'canManageLicenses'
    WHEN 'rpc_manager_update_license_limits' THEN 'canManageLicenses'
    WHEN 'rpc_manager_list_playback_sessions' THEN 'canManageLicenses'
    WHEN 'rpc_manager_suspend_license' THEN 'canSuspendRevokeLicenses'
    WHEN 'rpc_manager_revoke_license' THEN 'canSuspendRevokeLicenses'
    WHEN 'rpc_manager_activate_license_manual' THEN 'canSuspendRevokeLicenses'
    WHEN 'rpc_manager_bind_device_source' THEN 'canManageSources'
    WHEN 'rpc_manager_bind_device_source_metadata' THEN 'canManageSources'
    WHEN 'rpc_manager_switch_device_source' THEN 'canManageSources'
    WHEN 'rpc_manager_switch_device_source_metadata' THEN 'canManageSources'
    WHEN 'rpc_manager_unbind_device_source' THEN 'canManageSources'
    WHEN 'rpc_manager_unbind_device_source_metadata' THEN 'canManageSources'
    WHEN 'rpc_manager_create_managed_source_metadata' THEN 'canManageSources'
    WHEN 'rpc_manager_create_managed_source_vault' THEN 'canManageSources'
    WHEN 'rpc_manager_update_managed_source_metadata' THEN 'canManageSources'
    WHEN 'rpc_manager_update_managed_source_vault' THEN 'canManageSources'
    WHEN 'rpc_manager_set_managed_source_status_metadata' THEN 'canManageSources'
    WHEN 'rpc_manager_list_installations' THEN 'canViewDevicesInstallations'
    WHEN 'rpc_manager_list_device_reactivation_requests' THEN 'canViewDevicesInstallations'
    WHEN 'rpc_manager_list_playback_errors' THEN 'canViewDevicesInstallations'
    WHEN 'rpc_manager_mark_playback_error_read' THEN 'canViewDevicesInstallations'
    WHEN 'rpc_manager_list_audit_logs' THEN 'canViewAudit'
    WHEN 'rpc_manager_list_device_activation_events' THEN 'canViewAudit'
    ELSE NULL
  END;
$$;

-- Enforce granular permission inside private.manager_check_scope for all wrapped RPCs.
DO $$
DECLARE
  d TEXT;
BEGIN
  SELECT pg_get_functiondef('private.manager_check_scope(text,jsonb)'::regprocedure) INTO d;
  IF position('manager_required_permission_for_operation' IN d) = 0 THEN
    d := replace(
      d,
      'IF private.manager_is_master() THEN RETURN; END IF;',
      'IF private.manager_is_master() THEN RETURN; END IF;
  IF private.manager_required_permission_for_operation(p_operation) IS NOT NULL
     AND NOT private.manager_has_permission(private.manager_required_permission_for_operation(p_operation)) THEN
    RAISE EXCEPTION ''MANAGER_PERMISSION_DENIED'' USING ERRCODE = ''42501'';
  END IF;'
    );
    EXECUTE d;
  END IF;
END;
$$;

-- Enforce granular permissions on unwrapped manager RPCs and vault dispatcher.
CREATE OR REPLACE FUNCTION public.rpc_manager_list_licenses()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  result JSONB;
BEGIN
  PERFORM private.require_manager_permission('canManageLicenses');
  result := private.manager_scope_result('rpc_manager_list_licenses', '{}', private.c70_rpc_manager_list_licenses());
  RETURN coalesce(
    (
      SELECT jsonb_agg(
        e.value || jsonb_build_object('devices', private.license_console_devices((e.value->>'licenseId')::uuid))
        ORDER BY e.ordinality
      )
      FROM jsonb_array_elements(result) WITH ORDINALITY e(value, ordinality)
    ),
    '[]'::jsonb
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_manager_list_users()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.require_manager_permission('canManageCustomers');
  RETURN (
    SELECT coalesce(
      jsonb_agg(
        jsonb_build_object(
          'userId', u.id,
          'name', u.name,
          'status', u.status,
          'kind', u.kind,
          'adminId', o.manager_id,
          'licenses', coalesce(
            (
              SELECT jsonb_agg(
                jsonb_build_object(
                  'licenseId', l.id,
                  'mode', l.mode,
                  'status', l.status,
                  'maxDevices', l.max_devices
                )
              )
              FROM public.licenses l
              WHERE coalesce(l.customer_account_id, l.customer_id) = u.id
            ),
            '[]'::jsonb
          )
        )
        ORDER BY u.name
      ),
      '[]'::jsonb
    )
    FROM (
      SELECT a.id, a.display_name::text name, a.status::text, 'MANAGED' kind
      FROM public.customer_accounts a
      WHERE NOT EXISTS (SELECT 1 FROM public.customer_profiles c WHERE c.id = a.id)
      UNION ALL
      SELECT id, nickname::text, status::text, 'SELF_SERVICE'
      FROM public.customer_profiles
    ) u
    LEFT JOIN private.manager_customer_ownership o ON o.customer_id = u.id
    WHERE private.manager_can_customer(u.id)
      AND NOT EXISTS (SELECT 1 FROM public.manager_admins m WHERE m.user_id = u.id)
  );
END;
$$;

DO $$
DECLARE
  d TEXT;
BEGIN
  SELECT pg_get_functiondef('public.rpc_manager_allow_additional_signal_device(uuid,text)'::regprocedure) INTO d;
  IF position('require_manager_permission' IN d) = 0 THEN
    d := replace(
      d,
      'v_manager:=private.require_active_manager();',
      'v_manager:=private.require_manager_permission(''canManageCustomers'');'
    );
    EXECUTE d;
  END IF;

  SELECT pg_get_functiondef('public.rpc_manager_license_device(uuid,text,text,text)'::regprocedure) INTO d;
  IF position('require_manager_permission' IN d) = 0 THEN
    IF position('PERFORM private.require_active_manager();' IN d) > 0 THEN
      d := replace(
        d,
        'PERFORM private.require_active_manager();',
        'PERFORM private.require_manager_permission(''canManageLicenses'');'
      );
    ELSE
      d := replace(
        d,
        'manager:=private.require_active_manager();',
        'manager:=private.require_manager_permission(''canManageLicenses'');'
      );
    END IF;
    EXECUTE d;
  END IF;

  SELECT pg_get_functiondef('playback_support_private.list_errors(uuid)'::regprocedure) INTO d;
  IF position('require_manager_permission' IN d) = 0 THEN
    d := replace(
      d,
      'v_manager:=private.require_active_manager();',
      'v_manager:=private.require_manager_permission(''canViewDevicesInstallations'');'
    );
    EXECUTE d;
  END IF;

  SELECT pg_get_functiondef('playback_support_private.mark_read(uuid)'::regprocedure) INTO d;
  IF position('require_manager_permission' IN d) = 0 THEN
    d := replace(
      d,
      'v_manager:=private.require_active_manager();',
      'v_manager:=private.require_manager_permission(''canViewDevicesInstallations'');'
    );
    EXECUTE d;
  END IF;

  IF to_regprocedure('public.rpc_signal_managed_vault_write(uuid,text,jsonb,text)') IS NOT NULL THEN
    SELECT pg_get_functiondef('public.rpc_signal_managed_vault_write(uuid,text,jsonb,text)'::regprocedure) INTO d;
    IF position('require_manager_permission' IN d) = 0 THEN
      d := replace(
        d,
        'IF p_operation = ''CREATE_MANAGED_SOURCE_WITH_CONFIG'' THEN',
        'IF p_operation IN (''CREATE_MANAGED_SOURCE_WITH_CONFIG'',''UPDATE_MANAGED_SOURCE_CONFIG'',''REPLACE_LICENSE_SOURCE'') THEN
    PERFORM private.require_manager_permission(''canManageSources'');
  ELSIF p_operation = ''SAVE_LICENSE_EDITS'' THEN
    PERFORM private.require_manager_permission(''canManageLicenses'');
  ELSIF p_operation = ''ACTIVATE_SOURCE_FOR_DEVICE'' THEN
    PERFORM private.require_manager_permission(''canActivateDevices'');
  END IF;

  IF p_operation = ''CREATE_MANAGED_SOURCE_WITH_CONFIG'' THEN'
      );
      EXECUTE d;
    END IF;
  END IF;
END;
$$;

-- Updated access profile returning role, displayName and granular permissions.
CREATE OR REPLACE FUNCTION public.rpc_manager_access_profile()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user UUID;
  v_role TEXT;
  v_name TEXT;
BEGIN
  v_user := private.require_active_manager();
  SELECT role, display_name INTO v_role, v_name
  FROM public.manager_admins
  WHERE user_id = v_user AND status = 'ACTIVE';

  RETURN jsonb_build_object(
    'userId', v_user,
    'role', CASE WHEN v_role = 'OWNER' THEN 'MASTER' ELSE 'ADMIN' END,
    'displayName', v_name,
    'permissions', private.manager_permissions_json(v_user)
  );
END;
$$;

-- Updated staff listing (MASTER only) with portfolio counters, permissions and audit flag.
CREATE OR REPLACE FUNCTION public.rpc_manager_list_staff()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.require_master_manager();
  RETURN (
    SELECT coalesce(
      jsonb_agg(
        jsonb_build_object(
          'userId', m.user_id,
          'username', u.email,
          'displayName', m.display_name,
          'role', CASE m.role WHEN 'OWNER' THEN 'MASTER' ELSE 'ADMIN' END,
          'status', m.status,
          'permissions', private.manager_permissions_json(m.user_id),
          'customerCount', (
            SELECT count(*)::integer
            FROM private.manager_customer_ownership o
            WHERE o.manager_id = m.user_id
          ),
          'sourceCount', (
            SELECT count(*)::integer
            FROM private.manager_source_ownership s
            WHERE s.manager_id = m.user_id
          ),
          'hasAuditHistory', (
            EXISTS (SELECT 1 FROM public.commercial_audit_logs l WHERE l.manager_id = m.user_id)
            OR EXISTS (SELECT 1 FROM private.manager_sensitive_reveal_audit r WHERE r.manager_id = m.user_id)
            OR EXISTS (SELECT 1 FROM private.license_screen_payments p WHERE p.confirmed_by = m.user_id)
            OR EXISTS (SELECT 1 FROM private.manager_device_presentation d WHERE d.updated_by = m.user_id)
          )
        )
        ORDER BY CASE m.role WHEN 'OWNER' THEN 0 ELSE 1 END, u.email
      ),
      '[]'::jsonb
    )
    FROM public.manager_admins m
    JOIN auth.users u ON u.id = m.user_id
  );
END;
$$;

-- Helper to normalize and validate granular permission payloads.
CREATE OR REPLACE FUNCTION private.parse_manager_permissions(p_permissions JSONB)
RETURNS TABLE (
  can_activate_devices BOOLEAN,
  can_manage_customers BOOLEAN,
  can_manage_licenses BOOLEAN,
  can_suspend_revoke_licenses BOOLEAN,
  can_manage_sources BOOLEAN,
  can_view_devices_installations BOOLEAN,
  can_view_audit BOOLEAN
)
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_manage_licenses BOOLEAN;
  v_suspend_revoke BOOLEAN;
BEGIN
  IF p_permissions IS NULL OR jsonb_typeof(p_permissions) <> 'object' THEN
    RAISE EXCEPTION 'INVALID_PERMISSIONS' USING ERRCODE = '22023';
  END IF;

  v_manage_licenses := coalesce((p_permissions->>'canManageLicenses')::boolean, false);
  v_suspend_revoke := coalesce((p_permissions->>'canSuspendRevokeLicenses')::boolean, false);
  IF v_suspend_revoke AND NOT v_manage_licenses THEN
    RAISE EXCEPTION 'INVALID_PERMISSIONS' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY SELECT
    coalesce((p_permissions->>'canActivateDevices')::boolean, false),
    coalesce((p_permissions->>'canManageCustomers')::boolean, false),
    v_manage_licenses,
    v_suspend_revoke,
    coalesce((p_permissions->>'canManageSources')::boolean, false),
    coalesce((p_permissions->>'canViewDevicesInstallations')::boolean, false),
    coalesce((p_permissions->>'canViewAudit')::boolean, false);
END;
$$;

-- MASTER-only RPC: update reseller displayName, status and granular permissions.
CREATE OR REPLACE FUNCTION public.rpc_manager_update_staff(
  p_target_user_id UUID,
  p_display_name TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_permissions JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_master UUID;
  v_target RECORD;
  v_clean_name TEXT;
  v_next_status TEXT;
  v_perm RECORD;
BEGIN
  v_master := private.require_master_manager();
  PERFORM pg_advisory_xact_lock(hashtextextended('manager-staff-write', 0));

  IF p_target_user_id IS NULL THEN
    RAISE EXCEPTION 'INVALID_REQUEST' USING ERRCODE = '22023';
  END IF;
  IF p_target_user_id = v_master THEN
    RAISE EXCEPTION 'MASTER_TARGET_PROTECTED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_target
  FROM public.manager_admins
  WHERE user_id = p_target_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'STAFF_NOT_FOUND' USING ERRCODE = '22023';
  END IF;
  IF v_target.role = 'OWNER' THEN
    RAISE EXCEPTION 'MASTER_TARGET_PROTECTED' USING ERRCODE = '42501';
  END IF;

  v_clean_name := CASE
    WHEN p_display_name IS NULL THEN v_target.display_name
    WHEN length(trim(p_display_name)) = 0 THEN NULL
    WHEN length(trim(p_display_name)) > 80 THEN NULL
    ELSE trim(p_display_name)
  END;
  IF p_display_name IS NOT NULL AND length(trim(p_display_name)) > 80 THEN
    RAISE EXCEPTION 'INVALID_DISPLAY_NAME' USING ERRCODE = '22023';
  END IF;

  v_next_status := coalesce(p_status, v_target.status);
  IF v_next_status NOT IN ('ACTIVE', 'DISABLED') THEN
    RAISE EXCEPTION 'INVALID_STATUS' USING ERRCODE = '22023';
  END IF;

  UPDATE public.manager_admins
  SET
    display_name = v_clean_name,
    status = v_next_status,
    updated_at = now()
  WHERE user_id = p_target_user_id;

  IF p_permissions IS NOT NULL THEN
    SELECT * INTO v_perm FROM private.parse_manager_permissions(p_permissions);
    INSERT INTO private.manager_admin_permissions (
      user_id,
      can_activate_devices,
      can_manage_customers,
      can_manage_licenses,
      can_suspend_revoke_licenses,
      can_manage_sources,
      can_view_devices_installations,
      can_view_audit,
      updated_at
    ) VALUES (
      p_target_user_id,
      v_perm.can_activate_devices,
      v_perm.can_manage_customers,
      v_perm.can_manage_licenses,
      v_perm.can_suspend_revoke_licenses,
      v_perm.can_manage_sources,
      v_perm.can_view_devices_installations,
      v_perm.can_view_audit,
      now()
    )
    ON CONFLICT (user_id) DO UPDATE SET
      can_activate_devices = excluded.can_activate_devices,
      can_manage_customers = excluded.can_manage_customers,
      can_manage_licenses = excluded.can_manage_licenses,
      can_suspend_revoke_licenses = excluded.can_suspend_revoke_licenses,
      can_manage_sources = excluded.can_manage_sources,
      can_view_devices_installations = excluded.can_view_devices_installations,
      can_view_audit = excluded.can_view_audit,
      updated_at = now();
  END IF;

  INSERT INTO public.commercial_audit_logs (manager_id, action, target_type, target_id, reason)
  VALUES (
    v_master,
    CASE WHEN v_next_status = 'DISABLED' AND v_target.status <> 'DISABLED' THEN 'STAFF_DISABLED' ELSE 'STAFF_UPDATED' END,
    'MANAGER',
    p_target_user_id::text,
    'Master staff configuration update'
  );

  RETURN jsonb_build_object(
    'success', true,
    'userId', p_target_user_id,
    'status', v_next_status,
    'displayName', v_clean_name,
    'permissions', private.manager_permissions_json(p_target_user_id)
  );
END;
$$;

-- MASTER-only RPC: atomically transfer all customers, sources and approvals from one manager to another active manager.
CREATE OR REPLACE FUNCTION public.rpc_manager_transfer_staff_portfolio(
  p_from_manager_id UUID,
  p_to_manager_id UUID,
  p_reason TEXT DEFAULT 'Master portfolio transfer'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_master UUID;
  v_customers INTEGER := 0;
  v_sources INTEGER := 0;
  v_approvals INTEGER := 0;
  v_reason TEXT := coalesce(nullif(trim(p_reason), ''), 'Master portfolio transfer');
BEGIN
  v_master := private.require_master_manager();
  PERFORM pg_advisory_xact_lock(hashtextextended('manager-staff-write', 0));

  IF p_from_manager_id IS NULL OR p_to_manager_id IS NULL OR p_from_manager_id = p_to_manager_id THEN
    RAISE EXCEPTION 'INVALID_TRANSFER_TARGET' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.manager_admins WHERE user_id = p_from_manager_id) THEN
    RAISE EXCEPTION 'STAFF_NOT_FOUND' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.manager_admins
    WHERE user_id = p_to_manager_id AND status = 'ACTIVE' AND role IN ('OWNER', 'ADMIN')
  ) THEN
    RAISE EXCEPTION 'INVALID_TRANSFER_TARGET' USING ERRCODE = '22023';
  END IF;

  UPDATE private.manager_customer_ownership
  SET manager_id = p_to_manager_id
  WHERE manager_id = p_from_manager_id;
  GET DIAGNOSTICS v_customers = ROW_COUNT;

  UPDATE private.manager_source_ownership
  SET manager_id = p_to_manager_id
  WHERE manager_id = p_from_manager_id;
  GET DIAGNOSTICS v_sources = ROW_COUNT;

  UPDATE private.additional_signal_device_approvals
  SET approved_by = p_to_manager_id
  WHERE approved_by = p_from_manager_id;
  GET DIAGNOSTICS v_approvals = ROW_COUNT;

  INSERT INTO public.commercial_audit_logs (manager_id, action, target_type, target_id, reason)
  VALUES (
    v_master,
    'STAFF_PORTFOLIO_TRANSFERRED',
    'MANAGER',
    p_from_manager_id::text,
    left(v_reason, 200)
  );

  RETURN jsonb_build_object(
    'success', true,
    'transferredCustomers', v_customers,
    'transferredSources', v_sources,
    'transferredApprovals', v_approvals
  );
END;
$$;

-- Service-role RPC called exclusively by manager-staff-admin Edge Function after Auth user creation.
CREATE OR REPLACE FUNCTION public.rpc_service_manager_staff_create(
  p_master_user_id UUID,
  p_new_user_id UUID,
  p_display_name TEXT,
  p_permissions JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_clean_name TEXT;
  v_perm RECORD;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('manager-staff-write', 0));

  IF p_master_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.manager_admins
    WHERE user_id = p_master_user_id AND role = 'OWNER' AND status = 'ACTIVE'
  ) THEN
    RAISE EXCEPTION 'MASTER_MANAGER_NOT_AUTHORIZED' USING ERRCODE = '42501';
  END IF;

  IF p_new_user_id IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_new_user_id) THEN
    RAISE EXCEPTION 'INVALID_REQUEST' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.manager_admins WHERE user_id = p_new_user_id) THEN
    RAISE EXCEPTION 'STAFF_ALREADY_EXISTS' USING ERRCODE = '23505';
  END IF;

  IF p_display_name IS NOT NULL AND length(trim(p_display_name)) > 80 THEN
    RAISE EXCEPTION 'INVALID_DISPLAY_NAME' USING ERRCODE = '22023';
  END IF;
  v_clean_name := nullif(trim(coalesce(p_display_name, '')), '');

  SELECT * INTO v_perm FROM private.parse_manager_permissions(p_permissions);

  INSERT INTO public.manager_admins (user_id, role, status, display_name)
  VALUES (p_new_user_id, 'ADMIN', 'ACTIVE', v_clean_name);

  INSERT INTO private.manager_admin_permissions (
    user_id,
    can_activate_devices,
    can_manage_customers,
    can_manage_licenses,
    can_suspend_revoke_licenses,
    can_manage_sources,
    can_view_devices_installations,
    can_view_audit
  ) VALUES (
    p_new_user_id,
    v_perm.can_activate_devices,
    v_perm.can_manage_customers,
    v_perm.can_manage_licenses,
    v_perm.can_suspend_revoke_licenses,
    v_perm.can_manage_sources,
    v_perm.can_view_devices_installations,
    v_perm.can_view_audit
  );

  INSERT INTO public.commercial_audit_logs (manager_id, action, target_type, target_id, reason)
  VALUES (p_master_user_id, 'STAFF_CREATED', 'MANAGER', p_new_user_id::text, 'Master created reseller account');

  RETURN jsonb_build_object(
    'success', true,
    'userId', p_new_user_id,
    'role', 'ADMIN',
    'status', 'ACTIVE',
    'displayName', v_clean_name,
    'permissions', private.manager_permissions_json(p_new_user_id)
  );
END;
$$;

-- Service-role RPC called exclusively by manager-staff-admin Edge Function for audit-safe staff deletion.
CREATE OR REPLACE FUNCTION public.rpc_service_manager_staff_delete(
  p_master_user_id UUID,
  p_target_user_id UUID,
  p_confirmation_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_target RECORD;
  v_email TEXT;
  v_owned_count INTEGER;
  v_has_audit BOOLEAN;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('manager-staff-write', 0));

  IF p_master_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.manager_admins
    WHERE user_id = p_master_user_id AND role = 'OWNER' AND status = 'ACTIVE'
  ) THEN
    RAISE EXCEPTION 'MASTER_MANAGER_NOT_AUTHORIZED' USING ERRCODE = '42501';
  END IF;

  IF p_target_user_id IS NULL OR p_target_user_id = p_master_user_id THEN
    RAISE EXCEPTION 'MASTER_TARGET_PROTECTED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_target
  FROM public.manager_admins
  WHERE user_id = p_target_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'STAFF_NOT_FOUND' USING ERRCODE = '22023';
  END IF;
  IF v_target.role = 'OWNER' THEN
    RAISE EXCEPTION 'MASTER_TARGET_PROTECTED' USING ERRCODE = '42501';
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = p_target_user_id;
  IF v_email IS NULL OR lower(trim(coalesce(p_confirmation_email, ''))) IS DISTINCT FROM lower(v_email) THEN
    RAISE EXCEPTION 'STAFF_DELETE_CONFIRMATION_REQUIRED' USING ERRCODE = '22023';
  END IF;

  SELECT
    (SELECT count(*) FROM private.manager_customer_ownership WHERE manager_id = p_target_user_id) +
    (SELECT count(*) FROM private.manager_source_ownership WHERE manager_id = p_target_user_id) +
    (SELECT count(*) FROM private.additional_signal_device_approvals WHERE approved_by = p_target_user_id)
  INTO v_owned_count;

  IF v_owned_count > 0 THEN
    RAISE EXCEPTION 'STAFF_HAS_OWNED_RESOURCES' USING ERRCODE = '42501';
  END IF;

  v_has_audit := (
    EXISTS (SELECT 1 FROM public.commercial_audit_logs WHERE manager_id = p_target_user_id)
    OR EXISTS (SELECT 1 FROM private.manager_sensitive_reveal_audit WHERE manager_id = p_target_user_id)
    OR EXISTS (SELECT 1 FROM private.license_screen_payments WHERE confirmed_by = p_target_user_id)
    OR EXISTS (SELECT 1 FROM private.manager_device_presentation WHERE updated_by = p_target_user_id)
  );

  DELETE FROM private.manager_admin_permissions WHERE user_id = p_target_user_id;
  DELETE FROM public.manager_admins WHERE user_id = p_target_user_id;

  INSERT INTO public.commercial_audit_logs (manager_id, action, target_type, target_id, reason)
  VALUES (
    p_master_user_id,
    'STAFF_DELETED',
    'MANAGER',
    p_target_user_id::text,
    CASE WHEN v_has_audit THEN 'Master removed reseller (auth preserved for audit)' ELSE 'Master deleted reseller' END
  );

  RETURN jsonb_build_object(
    'success', true,
    'hasAuditHistory', v_has_audit,
    'canDeleteAuthUser', NOT v_has_audit
  );
END;
$$;

-- Tighten privileges across all private helpers and public/service RPCs.
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure fn
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'private'
      AND p.proname IN (
        'manager_permissions_json',
        'manager_has_permission',
        'require_manager_permission',
        'manager_required_permission_for_operation',
        'parse_manager_permissions'
      )
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated, service_role', r.fn);
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_manager_access_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_manager_access_profile() TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_manager_list_staff() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_manager_list_staff() TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_manager_update_staff(UUID, TEXT, TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_manager_update_staff(UUID, TEXT, TEXT, JSONB) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_manager_transfer_staff_portfolio(UUID, UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_manager_transfer_staff_portfolio(UUID, UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_service_manager_staff_create(UUID, UUID, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_service_manager_staff_create(UUID, UUID, TEXT, JSONB) TO service_role;

REVOKE ALL ON FUNCTION public.rpc_service_manager_staff_delete(UUID, UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_service_manager_staff_delete(UUID, UUID, TEXT) TO service_role;

NOTIFY pgrst, 'reload schema';
