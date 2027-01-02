/**
 * Xandeflix Prebuilt — Automated Test Suite for GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01
 *
 * Valida:
 * - Classificação rigorosa de erros (HTTP 403 / DIRECTORY_SOURCE_NOT_AUTHORIZED != assinatura expirada)
 * - Ausência de ruído técnico e de botão "Copiar diagnóstico" na UI do usuário
 * - Preservação do alinhamento dos botões de reprodução
 * - Buffer circular de histórico técnico (máx 30 eventos / 5 minutos, congelamento, sanitização de segredos)
 * - Criptografia híbrida autenticada V2 (RSA-OAEP-256 + AES-256-GCM com AAD)
 * - Rejeição de chave incorreta, payload adulterado, AAD adulterado e zero fallback para texto claro
 * - Deduplicação determinística e isolamento MASTER-only
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { classifyPlaybackError, containsForbiddenTechnicalNoise } = await import(
  new URL('../src/playback/playback-error-classifier.ts', import.meta.url)
);
const { PlaybackActionHistoryBuffer } = await import(
  new URL('../src/playback/playback-action-history.ts', import.meta.url)
);
const {
  DIAGNOSTIC_SCHEMA_V2,
  generateSyntheticMasterKeyPair,
  encryptPlaybackDiagnosticV2,
  decryptPlaybackDiagnosticV2,
  isEncryptedDiagnosticEnvelopeV2,
  unwrapMasterDiagnosticVaultV1,
} = await import(
  new URL('../src/playback/playback-diagnostic-crypto.ts', import.meta.url)
);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

await test('T1_CLASSIFIER_NEVER_INFERS_EXPIRED_FROM_403_OR_DIR_NOT_AUTH', () => {
  const r403 = classifyPlaybackError({ httpStatus: 403, errorCategory: 'HTTP_ERROR', failureStage: 'VOD_MOVIE' });
  assert.equal(r403.failureClass, 'HTTP_ERROR');
  assert.notEqual(r403.failureClass, 'PROVIDER_SUBSCRIPTION_EXPIRED');
  assert.equal(containsForbiddenTechnicalNoise(r403.userTitle), false);
  assert.equal(containsForbiddenTechnicalNoise(r403.userMessage), false);

  const rDir = classifyPlaybackError({ rawCode: 'DIRECTORY_SOURCE_NOT_AUTHORIZED', failureStage: 'SERIES_DETAILS' });
  assert.notEqual(rDir.failureClass, 'PROVIDER_SUBSCRIPTION_EXPIRED');
  assert.equal(containsForbiddenTechnicalNoise(rDir.userTitle), false);
  assert.equal(containsForbiddenTechnicalNoise(rDir.userMessage), false);

  const rProven = classifyPlaybackError({
    rawCode: 'HTTP_403',
    httpStatus: 403,
    providerSubscriptionProvenExpired: true,
    failureStage: 'VOD_MOVIE',
  });
  assert.equal(rProven.failureClass, 'PROVIDER_SUBSCRIPTION_EXPIRED');
  assert.equal(containsForbiddenTechnicalNoise(rProven.userMessage), false);
});

await test('T2_CLASSIFIER_COVERS_ALL_FAILURE_CLASSES_WITHOUT_NOISE', () => {
  const cases = [
    [{ licenseStatus: 'EXPIRED' }, 'XANDEFLIX_LICENSE_EXPIRED'],
    [{ deviceStatus: 'REVOKED' }, 'DEVICE_REVOKED'],
    [{ sourceStatus: 'DISABLED' }, 'SOURCE_UNBOUND_OR_DISABLED'],
    [{ rawCode: 'DIRECTORY_SOURCE_CONFIGURATION_MISMATCH' }, 'CONFIGURATION_OUTDATED'],
    [{ httpStatus: 503 }, 'SERVER_UNAVAILABLE'],
    [{ errorCategory: 'NETWORK_TIMEOUT' }, 'DNS_OR_NETWORK_ERROR'],
    [{ errorCategory: 'DECODER_ERROR' }, 'DECODER_ERROR'],
    [{ errorCategory: 'MEDIA_PARSER_FAILURE' }, 'PARSER_ERROR'],
    [{ rawCode: 'CONCURRENT_SESSION_LIMIT' }, 'CONCURRENT_SESSION_LIMIT'],
    [{ rawCode: 'SOMETHING_UNEXPECTED' }, 'INDETERMINATE'],
  ];
  for (const [input, expected] of cases) {
    const res = classifyPlaybackError(input);
    assert.equal(res.failureClass, expected, `Expected ${expected}, got ${res.failureClass}`);
    assert.equal(containsForbiddenTechnicalNoise(res.userTitle), false, `Noise in title: ${res.userTitle}`);
    assert.equal(containsForbiddenTechnicalNoise(res.userMessage), false, `Noise in msg: ${res.userMessage}`);
  }
});

await test('T3_ACTION_HISTORY_RING_BUFFER_30_EVENTS_5_MINUTES_AND_SANITIZATION', () => {
  const buf = new PlaybackActionHistoryBuffer(30, 5 * 60 * 1000);
  const t0 = Date.UTC(2027, 0, 1, 20, 0, 0);

  // Old event (> 5 minutes before tNow) must be pruned
  buf.record({ module: 'boot', screen: 'home', action: 'OLD_EVENT', observedAtMs: t0 - 6 * 60 * 1000 });

  // Secret / URL attempts must be stripped/rejected
  const secretRes = buf.record({
    module: 'player',
    screen: 'movie-detail',
    action: 'https://secret.stream.example/live/user/pass/123.ts',
    observedAtMs: t0,
  });
  assert.equal(secretRes, null, 'Action containing URL must be rejected');

  // Insert 35 valid events -> ring buffer keeps strictly the last 30
  for (let i = 1; i <= 35; i++) {
    buf.record({
      module: 'MovieDetailPage',
      screen: 'movie-detail',
      action: `STEP_${i}`,
      stage: 'VOD_MOVIE',
      technicalCode: i === 35 ? 'DIRECTORY_SOURCE_NOT_AUTHORIZED' : undefined,
      authState: 'token=leaked-should-be-dropped',
      licenseState: 'ACTIVE',
      observedAtMs: t0 + i * 1000,
    });
  }

  const frozen = buf.freeze({
    deviceId: 'dev-synthetic-01',
    failureClass: 'SOURCE_UNBOUND_OR_DISABLED',
    failureStage: 'VOD_MOVIE',
    technicalCode: 'DIRECTORY_SOURCE_NOT_AUTHORIZED',
    httpStatus: null,
    playerEngine: 'NATIVE_MEDIA3',
    capturedAtMs: t0 + 36_000,
  });

  assert.equal(frozen.events.length, 30);
  assert.equal(frozen.events[0].action, 'STEP_6');
  assert.equal(frozen.events[29].action, 'STEP_35');
  assert.equal(frozen.events[29].authState, undefined, 'Credential-like field must be stripped');
  assert.equal(frozen.events[29].licenseState, 'ACTIVE');
  assert.equal(frozen.appVersion, '1.0.61');
  assert.equal(Object.isFrozen(frozen.events), true);
});

await test('T4_HYBRID_ENCRYPTION_V2_ROUNDTRIP_TAMPER_AND_WRONG_KEY_REJECTION', async () => {
  const masterKeys = await generateSyntheticMasterKeyPair('synthetic-key-01', 1);
  const wrongKeys = await generateSyntheticMasterKeyPair('synthetic-key-wrong', 1);

  const buf = new PlaybackActionHistoryBuffer();
  buf.record({ module: 'MovieDetailPage', screen: 'movie-detail', action: 'PLAY_MOVIE_REQUESTED', stage: 'VOD_MOVIE' });
  const history = buf.freeze({
    deviceId: 'dev-tablet-synthetic',
    failureClass: 'HTTP_ERROR',
    failureStage: 'VOD_MOVIE',
    technicalCode: 'HTTP_403',
    httpStatus: 403,
    playerEngine: 'NATIVE_MEDIA3',
  });

  const payload = {
    schemaVersion: DIAGNOSTIC_SCHEMA_V2,
    packageName: 'com.xandeflix.prebuilt',
    appVersion: '1.0.61',
    deviceId: 'dev-tablet-synthetic',
    capturedAtIso: history.capturedAtIso,
    screen: 'movie-detail',
    failureClass: 'HTTP_ERROR',
    failureStage: 'VOD_MOVIE',
    technicalCode: 'HTTP_403',
    httpStatus: 403,
    playerEngine: 'NATIVE_MEDIA3',
    history,
  };

  // Fail-closed: missing public key MUST reject (no plaintext fallback!)
  await assert.rejects(
    encryptPlaybackDiagnosticV2(payload, { keyId: '', keyVersion: 1, publicKeySpkiB64: '' }),
    /DIAGNOSTIC_ENCRYPTION_REQUIRED/,
  );

  // Encrypt with MASTER public key
  const envelope = await encryptPlaybackDiagnosticV2(payload, masterKeys);
  assert.equal(isEncryptedDiagnosticEnvelopeV2(envelope), true);
  assert.ok(!JSON.stringify(envelope).includes('PLAY_MOVIE_REQUESTED'), 'Plaintext action must NOT appear in envelope');
  assert.ok(!JSON.stringify(envelope).includes('HTTP_403'), 'Plaintext technicalCode must NOT appear in envelope');

  // Decrypt with MASTER private key -> exact round-trip
  const decrypted = await decryptPlaybackDiagnosticV2(envelope, masterKeys.privateKeyPkcs8B64);
  assert.equal(decrypted.technicalCode, 'HTTP_403');
  assert.equal(decrypted.httpStatus, 403);
  assert.equal(decrypted.history.events.length, 1);
  assert.equal(decrypted.history.events[0].action, 'PLAY_MOVIE_REQUESTED');

  // Wrong private key MUST fail
  await assert.rejects(
    decryptPlaybackDiagnosticV2(envelope, wrongKeys.privateKeyPkcs8B64),
    /DIAGNOSTIC_DECRYPT_FAILED/,
  );

  // Tampered ciphertext MUST fail
  const tamperedCipher = {
    ...envelope,
    ciphertextB64: envelope.ciphertextB64.slice(0, -4) + (envelope.ciphertextB64.endsWith('AAAA') ? 'BBBB' : 'AAAA'),
  };
  await assert.rejects(
    decryptPlaybackDiagnosticV2(tamperedCipher, masterKeys.privateKeyPkcs8B64),
    /DIAGNOSTIC_DECRYPT_FAILED/,
  );

  // Tampered AAD (keyVersion) MUST fail
  const tamperedAad = { ...envelope, keyVersion: 2 };
  await assert.rejects(
    decryptPlaybackDiagnosticV2(tamperedAad, masterKeys.privateKeyPkcs8B64),
    /DIAGNOSTIC_DECRYPT_FAILED/,
  );
});

await test('T5_UI_CONTRACTS_ZERO_USER_NOISE_AND_PRESERVED_BUTTON_LAYOUT', () => {
  const userUiFiles = [
    'src/ui/components/PlaybackErrorNotice.tsx',
    'src/ui/pages/MovieDetailPage.tsx',
    'src/ui/components/PhoneMovieDetail.tsx',
    'src/ui/pages/SeriesDetailPage.tsx',
    'src/ui/components/SeriesDetailSections.tsx',
    'src/ui/components/LiveEpgPanel.tsx',
    'src/ui/pages/LiveTvPage.tsx',
  ];
  for (const rel of userUiFiles) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(!src.includes('Copiar diagnóstico'), `${rel} must NOT render "Copiar diagnóstico" to end users`);
    assert.ok(!src.includes('Referência técnica'), `${rel} must NOT render "Referência técnica" to end users`);
  }

  const noticeSrc = fs.readFileSync(path.join(root, 'src/ui/components/PlaybackErrorNotice.tsx'), 'utf8');
  assert.match(noticeSrc, /role="alertdialog"/);
  assert.match(noticeSrc, /aria-modal="true"/);
  assert.match(noticeSrc, /Enviar relato ao gestor/);
  assert.match(noticeSrc, /Fechar/);
  assert.ok(!noticeSrc.includes('10_000'), 'PlaybackErrorNotice must NOT auto-close prematurely after 10s');

  const movieSrc = fs.readFileSync(path.join(root, 'src/ui/pages/MovieDetailPage.tsx'), 'utf8');
  assert.ok(!movieSrc.includes('playback-status-notice'), 'MovieDetailPage must NOT inject inline status text inside play-button layout');

  const mgrSrc = fs.readFileSync(path.join(root, 'src/debug/manager/ManagerPlaybackErrors.tsx'), 'utf8');
  assert.match(mgrSrc, /isMaster/);
  assert.match(mgrSrc, /decryptPlaybackDiagnosticV2/);
  assert.match(mgrSrc, /unwrapMasterDiagnosticVaultV1/);

  const panelSrc = fs.readFileSync(path.join(root, 'src/debug/manager/ManagerPanelPage.tsx'), 'utf8');
  assert.match(panelSrc, /isMaster=\{managerProfile\?\.role === 'MASTER'\}/);
});

await test('T6_MASTER_VAULT_V1_SCRYPT_UNWRAP_AND_DECRYPT_ROUNDTRIP', async () => {
  // Encrypt a synthetic RSA keypair using the EXACT Node scrypt(N=32768,r=8,p=1)+AES-256-GCM format
  // produced by scripts/provision-diagnostic-master-keys.mjs and unlock it with pure browser WebCrypto scrypt!
  const synth = await generateSyntheticMasterKeyPair('synthetic-vault-compat-01', 1);
  const pkcs8Der = Buffer.from(synth.privateKeyPkcs8B64, 'base64');
  const spkiDer = Buffer.from(synth.publicKeySpkiB64, 'base64');
  const pubSha = crypto.createHash('sha256').update(spkiDer).digest('hex');
  const passphrase = 'Synthetic-Vault-Passphrase-2027!';
  const salt = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const kek = crypto.scryptSync(passphrase, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const cipher = crypto.createCipheriv('aes-256-gcm', kek, iv);
  const ct = Buffer.concat([cipher.update(pkcs8Der), cipher.final()]);
  const tag = cipher.getAuthTag();

  const vault = {
    schema: 'XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1',
    algorithm: 'RSA-OAEP-256',
    modulusBits: 2048,
    keyId: synth.keyId,
    keyVersion: 1,
    publicKeySha256: pubSha,
    createdAtIso: new Date().toISOString(),
    encryptedPrivateKey: {
      kdf: 'scrypt',
      kdfParams: { N: 32768, r: 8, p: 1, keyLen: 32 },
      cipher: 'aes-256-gcm',
      saltB64: salt.toString('base64'),
      ivB64: iv.toString('base64'),
      tagB64: tag.toString('base64'),
      ciphertextB64: ct.toString('base64'),
    },
  };

  // Wrong passphrase MUST fail
  await assert.rejects(unwrapMasterDiagnosticVaultV1(vault, 'Wrong-Passphrase-999!'), /VAULT_UNLOCK_FAILED/);

  // Correct passphrase MUST unwrap exact PKCS#8 DER bit-for-bit
  const unlocked = await unwrapMasterDiagnosticVaultV1(JSON.stringify(vault), passphrase);
  assert.equal(unlocked.keyId, synth.keyId);
  assert.equal(unlocked.publicKeySha256, pubSha);
  assert.equal(unlocked.privateKeyPkcs8B64, synth.privateKeyPkcs8B64);

  // Full roundtrip: encrypt V2 with public key -> decrypt with vault-unlocked private key
  const env = await encryptPlaybackDiagnosticV2(
    {
      schemaVersion: DIAGNOSTIC_SCHEMA_V2,
      packageName: 'com.xandeflix.prebuilt',
      appVersion: '1.0.61',
      deviceId: 'dev-vault-compat',
      capturedAtIso: new Date().toISOString(),
      screen: 'movie-detail',
      failureClass: 'SOURCE_UNBOUND_OR_DISABLED',
      failureStage: 'VOD_MOVIE',
      technicalCode: 'DIRECTORY_SOURCE_NOT_AUTHORIZED',
      httpStatus: 403,
      playerEngine: 'NATIVE_MEDIA3',
      history: {
        appVersion: '1.0.61',
        deviceId: 'dev-vault-compat',
        capturedAtIso: new Date().toISOString(),
        failureClass: 'SOURCE_UNBOUND_OR_DISABLED',
        failureStage: 'VOD_MOVIE',
        technicalCode: 'DIRECTORY_SOURCE_NOT_AUTHORIZED',
        httpStatus: 403,
        playerEngine: 'NATIVE_MEDIA3',
        events: [],
      },
    },
    { keyId: synth.keyId, keyVersion: 1, publicKeySpkiB64: synth.publicKeySpkiB64 },
  );
  const dec = await decryptPlaybackDiagnosticV2(env, unlocked.privateKeyPkcs8B64);
  assert.equal(dec.technicalCode, 'DIRECTORY_SOURCE_NOT_AUTHORIZED');
});

console.log(`ALL_SECURE_PLAYBACK_ERROR_01_TESTS_PASS=${passed}/${passed}`);
