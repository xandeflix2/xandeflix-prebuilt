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

NOTIFY pgrst, 'reload schema';
