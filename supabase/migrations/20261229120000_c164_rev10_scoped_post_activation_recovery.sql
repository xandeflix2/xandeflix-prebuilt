-- GATE XANDEFLIX-DUAL-ACTIVATION-01 FASE B REV10 (Frente 1)
-- Scoped, retrocompatible, cryptographically authenticated post-activation recovery
-- exclusively for the confirmed homologation tablet XF-3PNU-8AAS running APK 1.0.55 TMDB REV01 (e95c3d3).
--
-- Security invariants:
-- 1. Restricted strictly to exact device_id, display_code, installation_id, and CONSUMED activation_id.
-- 2. Requires BOTH 256-bit device_token_hash match (public.devices) AND activation_key_hash match
--    (CONSUMED request) AND valid active entitlement via private.evaluate_license_access.
-- 3. Protected against concurrency via pg_advisory_xact_lock + FOR UPDATE.
-- 4. Bounded to max 5 capability re-issuances (attempts_count < 5), invalidating previous capability
--    hash on every rotation and preventing infinite rotation.
-- 5. Never creates a new activation request, customer, license, trial, or source.
-- 6. All other devices preserve exact historical DEVICE_ALREADY_AUTHORIZED behavior.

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
    v_device RECORD;
    v_consumed RECORD;
    v_entitlement JSONB;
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
        -- Temporary scoped recovery strictly for confirmed homologation tablet XF-3PNU-8AAS.
        IF v_display_code = 'XF-3PNU-8AAS'
           AND v_device_id = 'd2aef920-3cb1-4e7c-b914-9c9a46f6d27d'
           AND p_installation_id = 'ee23d714-a1d1-4d9b-b6b8-2cc712f1cb8a'::uuid THEN
            PERFORM pg_advisory_xact_lock(hashtextextended('rev10-post-activation-recovery:' || v_device_id, 0));

            SELECT d.device_id, d.display_code, d.device_token_hash, d.status
            INTO v_device
            FROM public.devices d
            WHERE d.device_id = v_device_id
              AND d.display_code = v_display_code
              AND d.status = 'AUTHORIZED'
              AND d.device_token_hash = v_token_hash
            FOR UPDATE;

            IF FOUND THEN
                SELECT r.activation_id, r.linked_license_id, r.attempts_count
                INTO v_consumed
                FROM public.device_activation_requests r
                WHERE r.activation_id = 'd30edea5-2f57-4c85-ad7a-181d8a83af90'::uuid
                  AND r.device_id = v_device_id
                  AND r.display_code = v_display_code
                  AND r.installation_id = p_installation_id
                  AND r.status = 'CONSUMED'
                  AND r.device_token_hash = v_token_hash
                  AND r.activation_key_hash = v_activation_hash
                FOR UPDATE;

                IF FOUND AND v_consumed.linked_license_id IS NOT NULL AND COALESCE(v_consumed.attempts_count, 0) < 5 THEN
                    v_entitlement := private.evaluate_license_access(v_consumed.linked_license_id, v_device_id);
                    IF v_entitlement->>'accessAllowed' = 'true' THEN
                        v_secret := encode(extensions.gen_random_bytes(24), 'hex');

                        UPDATE public.device_activation_requests
                        SET activation_status_secret_hash = encode(sha256(v_secret::bytea), 'hex'),
                            attempts_count = COALESCE(attempts_count, 0) + 1
                        WHERE activation_id = v_consumed.activation_id;

                        RETURN jsonb_build_object(
                            'success', true,
                            'activationId', v_consumed.activation_id,
                            'activationStatusSecret', v_secret,
                            'displayCode', v_display_code,
                            'status', 'CONSUMED'
                        );
                    END IF;
                END IF;
            END IF;
        END IF;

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
