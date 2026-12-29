# XANDEFLIX-DUAL-ACTIVATION-01-REV10 — Evidence

- Gate: `XANDEFLIX-DUAL-ACTIVATION-01-REV10`
- Branch: `feat/dual-activation-01`
- Frente 1: Scoped, 4-proof cryptographically authenticated recovery in `public.rpc_request_device_activation` exclusively for `XF-3PNU-8AAS` (`20261229120000_c164_rev10_scoped_post_activation_recovery.sql`), 9/9 rolled-back Postgres tests PASS, max 5 capability rotations, zero new trials/requests.
- Frente 2: Definitive authenticated remote reconciliation in `device-activation-sync.service.ts` (`CANCELLED`, `DEVICE_ALREADY_AUTHORIZED`, `LOCAL_STATE_MISSING`, `CONSUMED`) and `ActivationPage.tsx` (`!activeState || activeState.status !== AUTHORIZED`), 5/5 client tests PASS.
