# XANDEFLIX-DUAL-ACTIVATION-01-REV06 — Evidence

- Gate: XANDEFLIX-DUAL-ACTIVATION-01-REV06
- Branch: eat/dual-activation-01
- Root causes fixed:
  1. device-public-activation/index.ts validator contract (alidateSourceConnectionCore + shared IP-pinned Deno transport _shared/deno-pinned-transport.ts).
  2. public.rpc_public_complete_single_device versioned migration 20261228234000_c164_single_device_nickname_uniqueness.sql separating customer_accounts.display_name (duplicates allowed) from customer_profiles.nickname (guaranteed unique under concurrency, preserving idx_customer_profiles_nickname_lower).
  3. Sanitized per-stage diagnostics + correlationId + SQLSTATE 23505 mapped to 409 ACTIVATION_CONFLICT_RETRY.
  4. Fail-closed ensureSignalIndex homologation guard preventing global index mutation outside authorized device scope.
- Rollback SQL preserved for public.rpc_public_complete_single_device.
