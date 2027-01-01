-- GATE XANDEFLIX-DUAL-ACTIVATION-01 REV11
-- Applied in production (cujbmyhitgomlgwfkaat) as version 20261230164112
-- (name: c164_rev11_retire_temporary_post_activation_recovery)
--
-- Controlled retirement of temporary post-activation recovery exception (20261229120000).
-- Removes exclusively the XF-3PNU-8AAS temporary branch from public.rpc_request_device_activation,
-- preserving signature, defaults, SECURITY DEFINER, search_path, ACLs, cryptographic validations,
-- revoked device handling, and unconditional DEVICE_ALREADY_AUTHORIZED enforcement.

CREATE OR REPLACE FUNCTION public.rpc_request_device_activation(
    p_installation_id uuid,
    p_device_id text,
    p_display_code text,
    p_device_token_hash text,
    p_activation_key_hash text,
    p_device_type text DEFAULT 'TV'::text,
    p_device_label text DEFAULT NULL::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'extensions', 'private'
AS $function$
DECLARE
    v_device_id VARCHAR(64) := NULLIF(trim(p_device_id), '');
    v_display_code VARCHAR(32) := upper(NULLIF(trim(p_display_code), ''));
    v_token_hash VARCHAR(64) := lower(NULLIF(trim(p_device_token_hash), ''));
    v_activation_hash VARCHAR(64) := lower(NULLIF(trim(p_activation_key_hash), ''));
    v_type VARCHAR(20) := upper(COALESCE(NULLIF(trim(p_device_type), ''), 'TV'));
    v_label VARCHAR(100) := NULLIF(trim(p_device_label), '');
    v_secret TEXT;
    v_activation_id UUID;
BEGIN
    IF p_installation_id IS NULL THEN
        RAISE EXCEPTION 'INSTALLATION_ID_REQUIRED' USING ERRCODE = '22023';
    END IF;
    IF v_device_id IS NULL THEN
        RAISE EXCEPTION 'DEVICE_ID_REQUIRED' USING ERRCODE = '22023';
    END IF;
    IF v_display_code IS NULL THEN
        RAISE EXCEPTION 'DISPLAY_CODE_REQUIRED' USING ERRCODE = '22023';
    END IF;
    IF v_token_hash IS NULL OR v_token_hash !~ '^[0-9a-f]{64}$' THEN
        RAISE EXCEPTION 'DEVICE_TOKEN_HASH_REQUIRED' USING ERRCODE = '22023';
    END IF;
    IF v_activation_hash IS NULL OR v_activation_hash !~ '^[0-9a-f]{64}$' THEN
        RAISE EXCEPTION 'ACTIVATION_KEY_HASH_REQUIRED' USING ERRCODE = '22023';
    END IF;
    IF v_type NOT IN ('TV', 'PHONE', 'TABLET', 'PC', 'OTHER') THEN
        v_type := 'TV';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.app_installations WHERE installation_id = p_installation_id) THEN
        RAISE EXCEPTION 'INSTALLATION_NOT_FOUND' USING ERRCODE = '22023';
    END IF;

    IF EXISTS (SELECT 1 FROM public.devices WHERE device_id = v_device_id AND status = 'REVOKED') THEN
        RAISE EXCEPTION 'DEVICE_REVOKED_REQUIRES_REACTIVATION' USING ERRCODE = '42501';
    END IF;

    IF EXISTS (SELECT 1 FROM public.devices WHERE device_id = v_device_id AND status = 'AUTHORIZED') THEN
        RAISE EXCEPTION 'DEVICE_ALREADY_AUTHORIZED' USING ERRCODE = '42501';
    END IF;

    UPDATE public.device_activation_requests
    SET status = 'CANCELLED'
    WHERE (device_id = v_device_id OR display_code = v_display_code)
      AND status = 'PENDING';

    v_secret := encode(extensions.gen_random_bytes(24), 'hex');

    INSERT INTO public.device_activation_requests (
        installation_id,
        device_id,
        display_code,
        device_token_hash,
        activation_key_hash,
        activation_status_secret_hash,
        device_type,
        device_label
    ) VALUES (
        p_installation_id,
        v_device_id,
        v_display_code,
        v_token_hash,
        v_activation_hash,
        encode(sha256(v_secret::bytea), 'hex'),
        v_type,
        v_label
    ) RETURNING activation_id INTO v_activation_id;

    RETURN jsonb_build_object(
        'success', true,
        'activationId', v_activation_id,
        'activationStatusSecret', v_secret,
        'displayCode', v_display_code,
        'status', 'PENDING'
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.rpc_request_device_activation(uuid, text, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rpc_request_device_activation(uuid, text, text, text, text, text, text) TO anon, authenticated;
