-- GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01 — REV01
-- Additive migration only (never alters historical applied migrations):
-- 1. Evolves playback_support_private.reports to support encrypted V2 envelopes
--    while keeping legacy V1 reports clearly distinguished and readable.
-- 2. Enforces MASTER-only access at the PostgreSQL backend for listing,
--    counting, reading and marking playback error reports as read.
-- 3. Adds rpc_device_report_playback_error_v2 allowing validated devices to
--    submit encrypted diagnostics even when license/source is expired or disabled,
--    without ever modifying license, source, or activation state.

ALTER TABLE playback_support_private.reports
  ALTER COLUMN diagnostic DROP NOT NULL,
  ALTER COLUMN license_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS payload_version TEXT NOT NULL DEFAULT 'V1',
  ADD COLUMN IF NOT EXISTS encrypted_envelope JSONB,
  ADD COLUMN IF NOT EXISTS key_id TEXT,
  ADD COLUMN IF NOT EXISTS key_version INTEGER,
  ADD COLUMN IF NOT EXISTS dedup_hash TEXT;

CREATE OR REPLACE FUNCTION playback_support_private.valid_encrypted_envelope_v2(p JSONB)
RETURNS BOOLEAN LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
BEGIN
  IF p IS NULL OR jsonb_typeof(p) <> 'object' OR octet_length(p::text) > 26000 THEN
    RETURN false;
  END IF;
  IF p->>'schemaVersion' <> 'XANDEFLIX_PLAYBACK_DIAGNOSTIC_V2'
    OR p->>'algorithm' <> 'RSA-OAEP-256+AES-256-GCM'
    OR p->>'keyDomain' <> 'PLAYBACK_DIAGNOSTIC_MASTER_V2'
    OR length(COALESCE(p->>'keyId', '')) NOT BETWEEN 3 AND 64
    OR (p->>'keyVersion') !~ '^[1-9][0-9]{0,5}$'
    OR length(COALESCE(p->>'ivB64', '')) NOT BETWEEN 12 AND 64
    OR length(COALESCE(p->>'wrappedKeyB64', '')) NOT BETWEEN 32 AND 2048
    OR length(COALESCE(p->>'ciphertextB64', '')) NOT BETWEEN 16 AND 22000
    OR COALESCE(p->>'dedupHash', '') !~ '^[a-f0-9]{64}$'
  THEN
    RETURN false;
  END IF;
  -- Fail-closed: reject any plaintext payload fields inside encrypted envelope
  IF p ? 'history' OR p ? 'events' OR p ? 'technicalCode' OR p ? 'plaintext' THEN
    RETURN false;
  END IF;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION playback_support_private.valid_encrypted_envelope_v2(JSONB) FROM PUBLIC, anon, authenticated;

ALTER TABLE playback_support_private.reports
  DROP CONSTRAINT IF EXISTS reports_diagnostic_check,
  DROP CONSTRAINT IF EXISTS reports_payload_version_check,
  DROP CONSTRAINT IF EXISTS reports_payload_contract_check;

ALTER TABLE playback_support_private.reports
  ADD CONSTRAINT reports_payload_version_check CHECK (payload_version IN ('V1', 'V2')),
  ADD CONSTRAINT reports_payload_contract_check CHECK (
    (payload_version = 'V1' AND diagnostic IS NOT NULL AND playback_support_private.valid_diagnostic(diagnostic) AND encrypted_envelope IS NULL)
    OR
    (payload_version = 'V2' AND encrypted_envelope IS NOT NULL AND playback_support_private.valid_encrypted_envelope_v2(encrypted_envelope) AND diagnostic IS NULL)
  );

CREATE INDEX IF NOT EXISTS playback_reports_dedup_idx
  ON playback_support_private.reports(device_pk, dedup_hash, created_at DESC)
  WHERE dedup_hash IS NOT NULL;

CREATE OR REPLACE FUNCTION playback_support_private.require_master_manager()
RETURNS UUID LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_role TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'MASTER_ONLY_ACCESS' USING ERRCODE = '42501';
  END IF;
  SELECT role INTO v_role
  FROM public.manager_admins
  WHERE user_id = v_uid AND status = 'ACTIVE';
  IF NOT FOUND OR v_role NOT IN ('OWNER', 'MASTER') THEN
    RAISE EXCEPTION 'MASTER_ONLY_ACCESS' USING ERRCODE = '42501';
  END IF;
  RETURN v_uid;
END;
$$;

REVOKE ALL ON FUNCTION playback_support_private.require_master_manager() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION playback_support_private.report_error_v2(
  p_device_id TEXT,
  p_device_token TEXT,
  p_request_id UUID,
  p_envelope JSONB
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_device public.devices%ROWTYPE;
  v_license UUID;
  v_report playback_support_private.reports%ROWTYPE;
  v_dedup TEXT;
BEGIN
  IF p_device_id IS NULL OR length(p_device_id) NOT BETWEEN 1 AND 64
    OR p_device_token IS NULL OR length(p_device_token) NOT BETWEEN 8 AND 512
    OR p_request_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'code', 'DEVICE_IDENTITY_REQUIRED');
  END IF;

  -- Validate device identity; allow reporting even when license/source is expired,
  -- but block revoked/blocked devices or invalid credentials. Never mutate license/source!
  SELECT * INTO v_device FROM public.devices WHERE device_id = p_device_id FOR UPDATE;
  IF NOT FOUND
    OR v_device.status IN ('REVOKED', 'BLOCKED')
    OR v_device.device_token_hash IS NULL
    OR v_device.device_token_hash <> encode(extensions.digest(p_device_token, 'sha256'), 'hex') THEN
    RETURN jsonb_build_object('success', false, 'code', 'DEVICE_IDENTITY_REQUIRED');
  END IF;

  IF NOT playback_support_private.valid_encrypted_envelope_v2(p_envelope) THEN
    RETURN jsonb_build_object('success', false, 'code', 'REPORT_UNAVAILABLE');
  END IF;

  -- Optional best-effort license correlation (even if expired/suspended)
  SELECT license_id INTO v_license FROM public.license_devices
    WHERE device_id = p_device_id ORDER BY bound_at DESC, id DESC LIMIT 1;

  -- Idempotency by request_id
  SELECT * INTO v_report FROM playback_support_private.reports
    WHERE device_pk = v_device.id AND request_id = p_request_id;
  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'reportId', v_report.id, 'deduplicated', true);
  END IF;

  -- Deduplication by dedup_hash within 60 seconds
  v_dedup := p_envelope->>'dedupHash';
  SELECT * INTO v_report FROM playback_support_private.reports
    WHERE device_pk = v_device.id
      AND dedup_hash = v_dedup
      AND created_at > now() - interval '1 minute'
    ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'reportId', v_report.id, 'deduplicated', true);
  END IF;

  -- Rate limiting
  IF (SELECT count(*) FROM playback_support_private.reports WHERE device_pk = v_device.id AND created_at > now() - interval '1 minute') >= 5
    OR (SELECT count(*) FROM playback_support_private.reports WHERE device_pk = v_device.id AND created_at > now() - interval '1 hour') >= 30 THEN
    RETURN jsonb_build_object('success', false, 'code', 'REPORT_RATE_LIMIT');
  END IF;

  INSERT INTO playback_support_private.reports(
    device_pk, license_id, request_id, payload_version, diagnostic,
    encrypted_envelope, key_id, key_version, dedup_hash
  ) VALUES (
    v_device.id, v_license, p_request_id, 'V2', NULL,
    p_envelope, p_envelope->>'keyId', (p_envelope->>'keyVersion')::integer, v_dedup
  ) RETURNING * INTO v_report;

  RETURN jsonb_build_object('success', true, 'reportId', v_report.id, 'deduplicated', false);
END;
$$;

-- Enforce MASTER-only on list_errors (blocks ADMIN, ACTIVATION_ONLY, SUPPORT_READONLY, anon)
CREATE OR REPLACE FUNCTION playback_support_private.list_errors(p_before_id UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_manager UUID; v_before TIMESTAMPTZ; v_unread BIGINT; v_items JSONB; v_more BOOLEAN;
BEGIN
  v_manager := playback_support_private.require_master_manager();
  IF p_before_id IS NOT NULL THEN
    SELECT created_at INTO v_before FROM playback_support_private.reports WHERE id = p_before_id;
    IF NOT FOUND THEN RETURN jsonb_build_object('success', false, 'code', 'REPORT_UNAVAILABLE'); END IF;
  END IF;
  SELECT count(*) INTO v_unread FROM playback_support_private.reports r
    WHERE NOT EXISTS (SELECT 1 FROM playback_support_private.read_receipts rr WHERE rr.report_id = r.id AND rr.manager_id = v_manager);
  WITH page AS (
    SELECT r.* FROM playback_support_private.reports r
    WHERE p_before_id IS NULL OR (r.created_at, r.id) < (v_before, p_before_id)
    ORDER BY r.created_at DESC, r.id DESC LIMIT 51
  ), displayed AS (SELECT * FROM page ORDER BY created_at DESC, id DESC LIMIT 50)
  SELECT (SELECT count(*) > 50 FROM page), COALESCE(jsonb_agg(jsonb_build_object(
    'id', r.id,
    'receivedAt', r.created_at,
    'payloadVersion', r.payload_version,
    'diagnostic', r.diagnostic,
    'encryptedEnvelope', r.encrypted_envelope,
    'keyId', r.key_id,
    'keyVersion', r.key_version,
    'displayCode', d.display_code,
    'deviceLabel', COALESCE(d.device_label, ''),
    'deviceType', COALESCE(d.device_type, 'OTHER'),
    'customerName', COALESCE(left(COALESCE(ca.display_name, c.nickname), 100), ''),
    'read', EXISTS (SELECT 1 FROM playback_support_private.read_receipts rr WHERE rr.report_id = r.id AND rr.manager_id = v_manager)
  ) ORDER BY r.created_at DESC, r.id DESC), '[]'::jsonb)
  INTO v_more, v_items
  FROM displayed r
  JOIN public.devices d ON d.id = r.device_pk
  LEFT JOIN public.licenses l ON l.id = r.license_id
  LEFT JOIN public.customer_accounts ca ON ca.id = l.customer_account_id
  LEFT JOIN public.customer_profiles c ON c.id = l.customer_id;

  RETURN jsonb_build_object('success', true, 'unreadCount', v_unread, 'reports', v_items, 'hasMore', v_more);
END;
$$;

-- Enforce MASTER-only on mark_read
CREATE OR REPLACE FUNCTION playback_support_private.mark_read(p_report_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_manager UUID;
BEGIN
  v_manager := playback_support_private.require_master_manager();
  IF NOT EXISTS (SELECT 1 FROM playback_support_private.reports WHERE id = p_report_id) THEN
    RETURN jsonb_build_object('success', false, 'code', 'REPORT_UNAVAILABLE');
  END IF;
  INSERT INTO playback_support_private.read_receipts(report_id, manager_id) VALUES (p_report_id, v_manager)
    ON CONFLICT (report_id, manager_id) DO NOTHING;
  RETURN jsonb_build_object('success', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_device_report_playback_error_v2(
  p_device_id TEXT,
  p_device_token TEXT,
  p_request_id UUID,
  p_envelope JSONB
)
RETURNS JSONB LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  SELECT playback_support_private.report_error_v2(p_device_id, p_device_token, p_request_id, p_envelope);
$$;

REVOKE ALL ON FUNCTION playback_support_private.report_error_v2(TEXT,TEXT,UUID,JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION playback_support_private.report_error_v2(TEXT,TEXT,UUID,JSONB) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.rpc_device_report_playback_error_v2(TEXT,TEXT,UUID,JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_device_report_playback_error_v2(TEXT,TEXT,UUID,JSONB) TO anon, authenticated;
