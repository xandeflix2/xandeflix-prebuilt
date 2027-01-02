#!/usr/bin/env node
/**
 * Mandatory Release Build Configuration Preflight (GATE XANDEFLIX-TMDB-RELEASE-RECOVERY-01)
 *
 * Security & correctness invariants:
 * - NEVER prints environment variable values, tokens, keys, or secrets to stdout/stderr.
 * - Validates presence & structural format of every mandatory official Release build variable:
 *     1. VITE_SUPABASE_URL (canonical https URL)
 *     2. VITE_SUPABASE_PUBLISHABLE_KEY (publishable key format, never service_role)
 *     3. VITE_TMDB_API_KEY (32-hex client read key required for Hero/Details TMDB metadata)
 *     4. VITE_DIAGNOSTIC_MASTER_KEY_ID (non-synthetic production key id)
 *     5. VITE_DIAGNOSTIC_MASTER_KEY_VERSION (positive integer)
 *     6. VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI (valid RSA SPKI DER base64 + optional fingerprint check)
 * - Blocks official Release compilation (`--official-release` or `XANDEFLIX_OFFICIAL_RELEASE=1`)
 *   when ANY mandatory variable is missing, malformed, or synthetic.
 * - Allows isolated synthetic/CI runs when `--synthetic` (or without `--official-release`) is used,
 *   explicitly tagging the output as `MODE=NON_OFFICIAL_SYNTHETIC` so it can never be mistaken for an official release.
 */
import crypto from 'node:crypto';

export function validateReleaseBuildConfig(env = process.env, options = {}) {
  const official = Boolean(options.official ?? (env.XANDEFLIX_OFFICIAL_RELEASE === '1'));
  const expectedPubSha256 = (options.expectedPubSha256 || env.XANDEFLIX_EXPECTED_MASTER_PUB_SHA256 || '').trim().toLowerCase();
  const errors = [];
  const checks = {};

  const supaUrl = String(env.VITE_SUPABASE_URL || '').trim();
  const supaUrlOk = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supaUrl);
  checks.VITE_SUPABASE_URL = supaUrlOk ? 'OK' : 'MISSING_OR_INVALID';
  if (!supaUrlOk) errors.push('VITE_SUPABASE_URL_MISSING_OR_INVALID');

  const supaKey = String(env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();
  const supaKeyOk = supaKey.length >= 20 && !/service_role/i.test(supaKey);
  checks.VITE_SUPABASE_PUBLISHABLE_KEY = supaKeyOk ? 'OK' : 'MISSING_OR_INVALID';
  if (!supaKeyOk) errors.push('VITE_SUPABASE_PUBLISHABLE_KEY_MISSING_OR_INVALID');

  const tmdbKey = String(env.VITE_TMDB_API_KEY || '').trim();
  const tmdbOk = /^[a-fA-F0-9]{32}$/.test(tmdbKey);
  checks.VITE_TMDB_API_KEY = tmdbOk ? 'OK' : 'MISSING_OR_INVALID';
  if (!tmdbOk) errors.push('VITE_TMDB_API_KEY_MISSING_OR_INVALID');

  const keyId = String(env.VITE_DIAGNOSTIC_MASTER_KEY_ID || '').trim();
  const keyIdOk = keyId.length >= 3 && keyId.length <= 64 && (!official || !/synthetic|homolog|test|dev/i.test(keyId));
  checks.VITE_DIAGNOSTIC_MASTER_KEY_ID = keyIdOk ? 'OK' : 'MISSING_OR_INVALID';
  if (!keyIdOk) errors.push('VITE_DIAGNOSTIC_MASTER_KEY_ID_MISSING_OR_INVALID');

  const keyVerRaw = String(env.VITE_DIAGNOSTIC_MASTER_KEY_VERSION || '').trim();
  const keyVerOk = /^[1-9][0-9]{0,4}$/.test(keyVerRaw);
  checks.VITE_DIAGNOSTIC_MASTER_KEY_VERSION = keyVerOk ? 'OK' : 'MISSING_OR_INVALID';
  if (!keyVerOk) errors.push('VITE_DIAGNOSTIC_MASTER_KEY_VERSION_MISSING_OR_INVALID');

  const spkiB64 = String(env.VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI || '').trim();
  let spkiOk = false;
  let publicKeySha256 = null;
  if (spkiB64.length >= 128 && !/PRIVATE KEY/i.test(spkiB64)) {
    try {
      const der = Buffer.from(spkiB64, 'base64');
      if (der.length >= 256) {
        crypto.createPublicKey({ key: der, format: 'der', type: 'spki' });
        publicKeySha256 = crypto.createHash('sha256').update(der).digest('hex');
        spkiOk = !expectedPubSha256 || publicKeySha256 === expectedPubSha256;
      }
    } catch {
      spkiOk = false;
    }
  }
  checks.VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI = spkiOk ? 'OK' : 'MISSING_OR_INVALID';
  if (!spkiOk) errors.push('VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI_MISSING_OR_INVALID');

  return {
    ok: official ? errors.length === 0 : true,
    strictPass: errors.length === 0,
    mode: official ? 'OFFICIAL_RELEASE' : 'NON_OFFICIAL_SYNTHETIC',
    checks,
    publicKeySha256,
    errors,
  };
}

const isCli = process.argv[1] && process.argv[1].endsWith('verify-release-build-config.mjs');
if (isCli) {
  const official = process.argv.includes('--official-release') || process.env.XANDEFLIX_OFFICIAL_RELEASE === '1';
  const result = validateReleaseBuildConfig(process.env, { official });
  console.log(JSON.stringify(result));
  if (!result.ok) {
    process.exit(1);
  }
}
