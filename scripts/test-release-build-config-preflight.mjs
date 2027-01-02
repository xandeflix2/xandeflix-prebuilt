import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { validateReleaseBuildConfig } from './verify-release-build-config.mjs';

const { publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const spkiDer = publicKey.export({ format: 'der', type: 'spki' });
const spkiB64 = spkiDer.toString('base64');
const spkiSha = crypto.createHash('sha256').update(spkiDer).digest('hex');

const validEnv = {
  VITE_SUPABASE_URL: 'https://cujbmyhitgomlgwfkaat.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_valid_placeholder_token_12345',
  VITE_TMDB_API_KEY: '0123456789abcdef0123456789abcdef',
  VITE_DIAGNOSTIC_MASTER_KEY_ID: 'prod-master-2027-v1',
  VITE_DIAGNOSTIC_MASTER_KEY_VERSION: '1',
  VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI: spkiB64,
};

// 1. Valid official release passes without leaking values
const r1 = validateReleaseBuildConfig(validEnv, { official: true, expectedPubSha256: spkiSha });
assert.equal(r1.ok, true);
assert.equal(r1.mode, 'OFFICIAL_RELEASE');
assert.equal(r1.errors.length, 0);
assert.ok(!JSON.stringify(r1).includes(validEnv.VITE_TMDB_API_KEY), 'Must never leak VITE_TMDB_API_KEY');
assert.ok(!JSON.stringify(r1).includes(validEnv.VITE_SUPABASE_PUBLISHABLE_KEY), 'Must never leak Supabase key');
console.log('PASS T1_OFFICIAL_RELEASE_VALID_CONFIG_NO_SECRET_ECHO');

// 2. Missing VITE_TMDB_API_KEY blocks official release
const r2 = validateReleaseBuildConfig({ ...validEnv, VITE_TMDB_API_KEY: '' }, { official: true });
assert.equal(r2.ok, false);
assert.ok(r2.errors.includes('VITE_TMDB_API_KEY_MISSING_OR_INVALID'));
console.log('PASS T2_MISSING_TMDB_KEY_BLOCKS_OFFICIAL_RELEASE');

// 3. Synthetic keyId blocked in official release
const r3 = validateReleaseBuildConfig({ ...validEnv, VITE_DIAGNOSTIC_MASTER_KEY_ID: 'synthetic-key-01' }, { official: true });
assert.equal(r3.ok, false);
assert.ok(r3.errors.includes('VITE_DIAGNOSTIC_MASTER_KEY_ID_MISSING_OR_INVALID'));
console.log('PASS T3_SYNTHETIC_KEY_ID_BLOCKS_OFFICIAL_RELEASE');

// 4. Missing MASTER public key blocks official release
const r4 = validateReleaseBuildConfig({ ...validEnv, VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI: '' }, { official: true });
assert.equal(r4.ok, false);
assert.ok(r4.errors.includes('VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI_MISSING_OR_INVALID'));
console.log('PASS T4_MISSING_MASTER_PUBLIC_KEY_BLOCKS_OFFICIAL_RELEASE');

// 5. Wrong Supabase project URL blocked in official release
const rWrongSupa = validateReleaseBuildConfig(
  { ...validEnv, VITE_SUPABASE_URL: 'https://other-unauthorized-ref.supabase.co' },
  { official: true, expectedPubSha256: spkiSha },
);
assert.equal(rWrongSupa.ok, false);
assert.ok(rWrongSupa.errors.includes('VITE_SUPABASE_URL_MISSING_OR_INVALID'));
console.log('PASS T5_WRONG_SUPABASE_PROJECT_BLOCKS_OFFICIAL_RELEASE');

// 6. Wrong MASTER public key fingerprint blocked in official release
const rWrongFp = validateReleaseBuildConfig(validEnv, {
  official: true,
  expectedPubSha256: '0000000000000000000000000000000000000000000000000000000000000000',
});
assert.equal(rWrongFp.ok, false);
assert.ok(rWrongFp.errors.includes('VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI_MISSING_OR_INVALID'));
console.log('PASS T6_WRONG_MASTER_FINGERPRINT_BLOCKS_OFFICIAL_RELEASE');

// 7. Non-official synthetic run stays allowed but explicitly tagged NON_OFFICIAL_SYNTHETIC
const r5 = validateReleaseBuildConfig({}, { official: false });
assert.equal(r5.ok, true);
assert.equal(r5.strictPass, false);
assert.equal(r5.mode, 'NON_OFFICIAL_SYNTHETIC');
console.log('PASS T7_SYNTHETIC_NON_OFFICIAL_MODE_PRESERVED_AND_TAGGED');

console.log('RELEASE_CONFIG_PREFLIGHT_TESTS=7/7_PASS');
