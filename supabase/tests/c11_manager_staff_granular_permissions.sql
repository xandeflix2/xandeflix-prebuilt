-- Run inside BEGIN/ROLLBACK together with 20270101042000_c11_manager_staff_granular_permissions.sql.
-- Synthetic fixtures only; no real accounts or secrets.
DO $test$
DECLARE
  v_master UUID := gen_random_uuid();
  v_reseller_a UUID := gen_random_uuid();
  v_reseller_b UUID := gen_random_uuid();
  v_customer_a UUID := gen_random_uuid();
  v_license_a UUID := gen_random_uuid();
  v_profile JSONB;
  v_staff JSONB;
  v_res JSONB;
BEGIN
  INSERT INTO auth.users(id, email) VALUES
    (v_master, 'master-synthetic@example.test'),
    (v_reseller_a, 'reseller-a@example.test'),
    (v_reseller_b, 'reseller-b@example.test');

  INSERT INTO public.manager_admins(user_id, role, status, display_name)
  VALUES (v_master, 'OWNER', 'ACTIVE', 'Master Test');

  -- 1. Service create reseller A with restricted permissions (customers + licenses, NO suspend/revoke, NO sources, NO audit)
  v_res := public.rpc_service_manager_staff_create(
    v_master,
    v_reseller_a,
    'Revendedor A',
    jsonb_build_object(
      'canActivateDevices', false,
      'canManageCustomers', true,
      'canManageLicenses', true,
      'canSuspendRevokeLicenses', false,
      'canManageSources', false,
      'canViewDevicesInstallations', false,
      'canViewAudit', false
    )
  );
  IF v_res->>'success' <> 'true' OR (v_res->'permissions'->>'canManageCustomers')::boolean IS NOT TRUE
     OR (v_res->'permissions'->>'canSuspendRevokeLicenses')::boolean IS NOT FALSE THEN
    RAISE EXCEPTION 'STAFF_CREATE_FAILED';
  END IF;

  -- Create reseller B with standard permissions
  PERFORM public.rpc_service_manager_staff_create(
    v_master,
    v_reseller_b,
    'Revendedor B',
    jsonb_build_object(
      'canActivateDevices', true,
      'canManageCustomers', true,
      'canManageLicenses', true,
      'canSuspendRevokeLicenses', true,
      'canManageSources', true,
      'canViewDevicesInstallations', true,
      'canViewAudit', true
    )
  );

  -- Attach synthetic customer + license to reseller A
  INSERT INTO public.customer_accounts(id, display_name, status) VALUES (v_customer_a, 'Cliente A', 'ACTIVE');
  INSERT INTO private.manager_customer_ownership(customer_id, manager_id) VALUES (v_customer_a, v_reseller_a);
  INSERT INTO public.licenses(id, license_key_hash, mode, status, max_devices, customer_account_id)
  VALUES (v_license_a, encode(extensions.digest(v_license_a::text, 'sha256'), 'hex'), 'MANAGED', 'ACTIVE', 1, v_customer_a);

  -- 2. Act as reseller A: verify access profile & granular enforcement
  PERFORM set_config('request.jwt.claim.sub', v_reseller_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_reseller_a, 'role', 'authenticated')::text, true);

  v_profile := public.rpc_manager_access_profile();
  IF v_profile->>'role' <> 'ADMIN' OR (v_profile->'permissions'->>'canManageLicenses')::boolean IS NOT TRUE
     OR (v_profile->'permissions'->>'canViewAudit')::boolean IS NOT FALSE THEN
    RAISE EXCEPTION 'RESELLER_PROFILE_MISMATCH';
  END IF;

  -- Allowed operations pass
  PERFORM public.rpc_manager_list_customers();
  PERFORM public.rpc_manager_list_licenses();

  -- Disallowed operations fail closed with insufficient_privilege (42501)
  BEGIN
    PERFORM public.rpc_manager_suspend_license(v_license_a, 'Should fail');
    RAISE EXCEPTION 'SUSPEND_SHOULD_BE_DENIED';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  BEGIN
    PERFORM public.rpc_manager_list_audit_logs();
    RAISE EXCEPTION 'AUDIT_SHOULD_BE_DENIED';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  BEGIN
    PERFORM public.rpc_manager_list_installations();
    RAISE EXCEPTION 'INSTALLATIONS_SHOULD_BE_DENIED';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- Reseller cannot edit staff or transfer portfolios
  BEGIN
    PERFORM public.rpc_manager_update_staff(v_reseller_b, 'Hack', 'DISABLED', NULL);
    RAISE EXCEPTION 'ADMIN_STAFF_UPDATE_SHOULD_BE_DENIED';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- 3. Act as MASTER: verify staff list, protection of MASTER, portfolio transfer & delete rules
  PERFORM set_config('request.jwt.claim.sub', v_master::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_master, 'role', 'authenticated')::text, true);

  v_staff := public.rpc_manager_list_staff();
  IF jsonb_array_length(v_staff) < 3 THEN
    RAISE EXCEPTION 'STAFF_LIST_MISSING_ROWS';
  END IF;

  -- Master cannot self-disable
  BEGIN
    PERFORM public.rpc_manager_update_staff(v_master, NULL, 'DISABLED', NULL);
    RAISE EXCEPTION 'MASTER_SELF_EDIT_SHOULD_FAIL';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- Cannot delete reseller A while owning customer_a
  BEGIN
    PERFORM public.rpc_service_manager_staff_delete(v_master, v_reseller_a, 'reseller-a@example.test');
    RAISE EXCEPTION 'DELETE_WITH_PORTFOLIO_SHOULD_FAIL';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- Transfer portfolio from A to B
  v_res := public.rpc_manager_transfer_staff_portfolio(v_reseller_a, v_reseller_b, 'Synthetic handover');
  IF (v_res->>'transferredCustomers')::integer <> 1 THEN
    RAISE EXCEPTION 'PORTFOLIO_TRANSFER_COUNT_MISMATCH';
  END IF;

  -- Delete reseller A now succeeds (wrong email fails first)
  BEGIN
    PERFORM public.rpc_service_manager_staff_delete(v_master, v_reseller_a, 'wrong@example.test');
    RAISE EXCEPTION 'WRONG_CONFIRMATION_SHOULD_FAIL';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;

  v_res := public.rpc_service_manager_staff_delete(v_master, v_reseller_a, 'reseller-a@example.test');
  IF v_res->>'success' <> 'true' OR (v_res->>'canDeleteAuthUser')::boolean IS NOT TRUE THEN
    RAISE EXCEPTION 'STAFF_DELETE_FAILED';
  END IF;

  -- Verify audit trail recorded
  IF NOT EXISTS (
    SELECT 1 FROM public.commercial_audit_logs
    WHERE target_type = 'MANAGER' AND target_id = v_reseller_a::text AND action = 'STAFF_DELETED'
  ) THEN
    RAISE EXCEPTION 'STAFF_AUDIT_MISSING';
  END IF;
END;
$test$;
