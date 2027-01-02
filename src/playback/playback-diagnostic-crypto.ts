/**
 * Xandeflix Prebuilt — Hybrid Authenticated Encryption for Playback Diagnostics (V2)
 * GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01
 *
 * Evolução versionada do contrato XANDEFLIX_PLAYBACK_DIAGNOSTIC_V1 -> V2:
 * - Criptografia híbrida autenticada no dispositivo (RSA-OAEP SHA-256 + AES-256-GCM com AAD).
 * - Nenhuma chave privada embutida no APK, código-fonte ou banco de dados.
 * - Domínio de chave dedicado (separado da chave do Vault de fontes).
 * - Zero fallback para texto claro: falha fechada (DIAGNOSTIC_ENCRYPTION_REQUIRED).
 * - Deduplicação por hash determinístico de janela temporal.
 */

import type { FrozenPlaybackActionHistory } from './playback-action-history.ts';
import type { PlaybackFailureClass, PlaybackFailureStage } from './playback-error-classifier.ts';

export const DIAGNOSTIC_SCHEMA_V2 = 'XANDEFLIX_PLAYBACK_DIAGNOSTIC_V2' as const;
export const DIAGNOSTIC_KEY_DOMAIN = 'PLAYBACK_DIAGNOSTIC_MASTER_V2' as const;
export const DIAGNOSTIC_MAX_ENVELOPE_BYTES = 24 * 1024;

export interface PlaybackDiagnosticPayloadV2 {
  schemaVersion: typeof DIAGNOSTIC_SCHEMA_V2;
  packageName: 'com.xandeflix.prebuilt';
  appVersion: string;
  deviceId: string;
  capturedAtIso: string;
  screen: string;
  failureClass: PlaybackFailureClass;
  failureStage: PlaybackFailureStage;
  technicalCode: string;
  httpStatus: number | null;
  playerEngine: string;
  legacyV1Summary?: string | null;
  history: FrozenPlaybackActionHistory;
}

export interface EncryptedPlaybackDiagnosticEnvelopeV2 {
  schemaVersion: typeof DIAGNOSTIC_SCHEMA_V2;
  algorithm: 'RSA-OAEP-256+AES-256-GCM';
  keyDomain: typeof DIAGNOSTIC_KEY_DOMAIN;
  keyId: string;
  keyVersion: number;
  ivB64: string;
  wrappedKeyB64: string;
  ciphertextB64: string;
  dedupHash: string;
  createdAtIso: string;
}

export interface DiagnosticRecipientKeyMeta {
  keyId: string;
  keyVersion: number;
  publicKeySpkiB64: string;
}

function bytesToB64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function b64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b64, 'base64'));
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function buildAad(keyId: string, keyVersion: number): Uint8Array {
  return new TextEncoder().encode(`${DIAGNOSTIC_SCHEMA_V2}|${DIAGNOSTIC_KEY_DOMAIN}|${keyId}|${keyVersion}`);
}

export async function computeDiagnosticDedupHash(payload: PlaybackDiagnosticPayloadV2): Promise<string> {
  const ts = Date.parse(payload.capturedAtIso);
  const minuteBucket = Number.isFinite(ts) ? Math.floor(ts / 60_000) : 0;
  return sha256Hex(
    `${payload.deviceId}|${payload.failureClass}|${payload.failureStage}|${payload.technicalCode}|${payload.httpStatus ?? 'NA'}|${minuteBucket}`,
  );
}

/**
 * Gera par de chaves sintético RSA-OAEP 2048-bit (exclusivo para testes/homologação).
 * Nunca usar em produção como chave fixa.
 */
export async function generateSyntheticMasterKeyPair(
  keyId = 'synthetic-master-v2-key-01',
  keyVersion = 1,
): Promise<{ keyId: string; keyVersion: number; publicKeySpkiB64: string; privateKeyPkcs8B64: string }> {
  const pair = await crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt'],
  );
  const spki = new Uint8Array(await crypto.subtle.exportKey('spki', pair.publicKey));
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  return {
    keyId,
    keyVersion,
    publicKeySpkiB64: bytesToB64(spki),
    privateKeyPkcs8B64: bytesToB64(pkcs8),
  };
}

/**
 * Cifra o relato V2 no dispositivo antes da transmissão.
 * Falha fechada (sem fallback para texto claro) caso a chave pública seja inválida ou WebCrypto indisponível.
 */
export async function encryptPlaybackDiagnosticV2(
  payload: PlaybackDiagnosticPayloadV2,
  recipient: DiagnosticRecipientKeyMeta,
): Promise<EncryptedPlaybackDiagnosticEnvelopeV2> {
  if (
    typeof crypto === 'undefined' ||
    !crypto.subtle ||
    !recipient ||
    typeof recipient.keyId !== 'string' ||
    !recipient.keyId.trim() ||
    !Number.isInteger(recipient.keyVersion) ||
    recipient.keyVersion < 1 ||
    typeof recipient.publicKeySpkiB64 !== 'string' ||
    recipient.publicKeySpkiB64.length < 64
  ) {
    throw new Error('DIAGNOSTIC_ENCRYPTION_REQUIRED');
  }

  let rsaPub: CryptoKey;
  try {
    rsaPub = await crypto.subtle.importKey(
      'spki',
      toArrayBuffer(b64ToBytes(recipient.publicKeySpkiB64)),
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt'],
    );
  } catch {
    throw new Error('DIAGNOSTIC_ENCRYPTION_REQUIRED');
  }

  const dek = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const rawDek = new Uint8Array(await crypto.subtle.exportKey('raw', dek));
  const wrappedKey = new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, rsaPub, toArrayBuffer(rawDek)));
  rawDek.fill(0);

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aad = buildAad(recipient.keyId, recipient.keyVersion);
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: toArrayBuffer(iv), additionalData: toArrayBuffer(aad) }, dek, toArrayBuffer(plaintext)),
  );
  plaintext.fill(0);

  const dedupHash = await computeDiagnosticDedupHash(payload);
  const envelope: EncryptedPlaybackDiagnosticEnvelopeV2 = {
    schemaVersion: DIAGNOSTIC_SCHEMA_V2,
    algorithm: 'RSA-OAEP-256+AES-256-GCM',
    keyDomain: DIAGNOSTIC_KEY_DOMAIN,
    keyId: recipient.keyId.trim(),
    keyVersion: recipient.keyVersion,
    ivB64: bytesToB64(iv),
    wrappedKeyB64: bytesToB64(wrappedKey),
    ciphertextB64: bytesToB64(ciphertext),
    dedupHash,
    createdAtIso: payload.capturedAtIso,
  };

  if (JSON.stringify(envelope).length > DIAGNOSTIC_MAX_ENVELOPE_BYTES) {
    throw new Error('DIAGNOSTIC_ENVELOPE_TOO_LARGE');
  }
  return envelope;
}

/**
 * Descriptografa o envelope V2 exclusivamente no ambiente do MASTER autorizado.
 * Rejeita chave incorreta, AAD alterado, IV inválido ou ciphertext adulterado.
 */
export async function decryptPlaybackDiagnosticV2(
  envelope: EncryptedPlaybackDiagnosticEnvelopeV2,
  privateKeyPkcs8B64: string,
): Promise<PlaybackDiagnosticPayloadV2> {
  if (
    !envelope ||
    envelope.schemaVersion !== DIAGNOSTIC_SCHEMA_V2 ||
    envelope.algorithm !== 'RSA-OAEP-256+AES-256-GCM' ||
    envelope.keyDomain !== DIAGNOSTIC_KEY_DOMAIN ||
    !envelope.keyId ||
    !Number.isInteger(envelope.keyVersion) ||
    envelope.keyVersion < 1
  ) {
    throw new Error('DIAGNOSTIC_ENVELOPE_INVALID');
  }

  let rsaPriv: CryptoKey;
  try {
    rsaPriv = await crypto.subtle.importKey(
      'pkcs8',
      toArrayBuffer(b64ToBytes(privateKeyPkcs8B64)),
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['decrypt'],
    );
  } catch {
    throw new Error('DIAGNOSTIC_KEY_INVALID');
  }

  let rawDekBuf: ArrayBuffer;
  try {
    rawDekBuf = await crypto.subtle.decrypt(
      { name: 'RSA-OAEP' },
      rsaPriv,
      toArrayBuffer(b64ToBytes(envelope.wrappedKeyB64)),
    );
  } catch {
    throw new Error('DIAGNOSTIC_DECRYPT_FAILED');
  }

  try {
    const dek = await crypto.subtle.importKey('raw', rawDekBuf, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const aad = buildAad(envelope.keyId, envelope.keyVersion);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(b64ToBytes(envelope.ivB64)), additionalData: toArrayBuffer(aad) },
      dek,
      toArrayBuffer(b64ToBytes(envelope.ciphertextB64)),
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf)) as PlaybackDiagnosticPayloadV2;
    if (!parsed || parsed.schemaVersion !== DIAGNOSTIC_SCHEMA_V2) {
      throw new Error('DIAGNOSTIC_PAYLOAD_INVALID');
    }
    return parsed;
  } catch (err) {
    if (err instanceof Error && err.message === 'DIAGNOSTIC_PAYLOAD_INVALID') throw err;
    throw new Error('DIAGNOSTIC_DECRYPT_FAILED');
  }
}

export function isEncryptedDiagnosticEnvelopeV2(value: unknown): value is EncryptedPlaybackDiagnosticEnvelopeV2 {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  return (
    v.schemaVersion === DIAGNOSTIC_SCHEMA_V2 &&
    v.algorithm === 'RSA-OAEP-256+AES-256-GCM' &&
    v.keyDomain === DIAGNOSTIC_KEY_DOMAIN &&
    typeof v.keyId === 'string' &&
    v.keyId.length >= 3 &&
    v.keyId.length <= 64 &&
    typeof v.keyVersion === 'number' &&
    Number.isInteger(v.keyVersion) &&
    v.keyVersion >= 1 &&
    typeof v.ivB64 === 'string' &&
    v.ivB64.length >= 12 &&
    typeof v.wrappedKeyB64 === 'string' &&
    v.wrappedKeyB64.length >= 32 &&
    typeof v.ciphertextB64 === 'string' &&
    v.ciphertextB64.length >= 16 &&
    typeof v.dedupHash === 'string' &&
    /^[a-f0-9]{64}$/.test(v.dedupHash)
  );
}

export interface MasterDiagnosticVaultV1 {
  schema: 'XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1';
  algorithm: 'RSA-OAEP-256';
  modulusBits: number;
  keyId: string;
  keyVersion: number;
  publicKeySha256: string;
  createdAtIso: string;
  encryptedPrivateKey: {
    kdf: 'scrypt';
    kdfParams: { N: number; r: number; p: number; keyLen: number };
    cipher: 'aes-256-gcm';
    saltB64: string;
    ivB64: string;
    tagB64: string;
    ciphertextB64: string;
  };
}

function salsa208Core(b: Uint32Array): void {
  const x = new Uint32Array(b);
  for (let i = 0; i < 8; i += 2) {
    let t: number;
    t = (x[0] + x[12]) | 0; x[4] ^= (t << 7) | (t >>> 25);
    t = (x[4] + x[0]) | 0; x[8] ^= (t << 9) | (t >>> 23);
    t = (x[8] + x[4]) | 0; x[12] ^= (t << 13) | (t >>> 19);
    t = (x[12] + x[8]) | 0; x[0] ^= (t << 18) | (t >>> 14);
    t = (x[5] + x[1]) | 0; x[9] ^= (t << 7) | (t >>> 25);
    t = (x[9] + x[5]) | 0; x[13] ^= (t << 9) | (t >>> 23);
    t = (x[13] + x[9]) | 0; x[1] ^= (t << 13) | (t >>> 19);
    t = (x[1] + x[13]) | 0; x[5] ^= (t << 18) | (t >>> 14);
    t = (x[10] + x[6]) | 0; x[14] ^= (t << 7) | (t >>> 25);
    t = (x[14] + x[10]) | 0; x[2] ^= (t << 9) | (t >>> 23);
    t = (x[2] + x[14]) | 0; x[6] ^= (t << 13) | (t >>> 19);
    t = (x[6] + x[2]) | 0; x[10] ^= (t << 18) | (t >>> 14);
    t = (x[15] + x[11]) | 0; x[3] ^= (t << 7) | (t >>> 25);
    t = (x[3] + x[15]) | 0; x[7] ^= (t << 9) | (t >>> 23);
    t = (x[7] + x[3]) | 0; x[11] ^= (t << 13) | (t >>> 19);
    t = (x[11] + x[7]) | 0; x[15] ^= (t << 18) | (t >>> 14);

    t = (x[0] + x[3]) | 0; x[1] ^= (t << 7) | (t >>> 25);
    t = (x[1] + x[0]) | 0; x[2] ^= (t << 9) | (t >>> 23);
    t = (x[2] + x[1]) | 0; x[3] ^= (t << 13) | (t >>> 19);
    t = (x[3] + x[2]) | 0; x[0] ^= (t << 18) | (t >>> 14);
    t = (x[5] + x[4]) | 0; x[6] ^= (t << 7) | (t >>> 25);
    t = (x[6] + x[5]) | 0; x[7] ^= (t << 9) | (t >>> 23);
    t = (x[7] + x[6]) | 0; x[4] ^= (t << 13) | (t >>> 19);
    t = (x[4] + x[7]) | 0; x[5] ^= (t << 18) | (t >>> 14);
    t = (x[10] + x[9]) | 0; x[11] ^= (t << 7) | (t >>> 25);
    t = (x[11] + x[10]) | 0; x[8] ^= (t << 9) | (t >>> 23);
    t = (x[8] + x[11]) | 0; x[9] ^= (t << 13) | (t >>> 19);
    t = (x[9] + x[8]) | 0; x[10] ^= (t << 18) | (t >>> 14);
    t = (x[15] + x[14]) | 0; x[12] ^= (t << 7) | (t >>> 25);
    t = (x[12] + x[15]) | 0; x[13] ^= (t << 9) | (t >>> 23);
    t = (x[13] + x[12]) | 0; x[14] ^= (t << 13) | (t >>> 19);
    t = (x[14] + x[13]) | 0; x[15] ^= (t << 18) | (t >>> 14);
  }
  for (let i = 0; i < 16; i++) b[i] = (b[i] + x[i]) >>> 0;
}

function scryptBlockMix(b: Uint32Array, r: number, y: Uint32Array, x: Uint32Array): void {
  const twoR = 2 * r;
  x.set(b.subarray((twoR - 1) * 16, twoR * 16));
  for (let i = 0; i < twoR; i++) {
    const off = i * 16;
    for (let j = 0; j < 16; j++) x[j] ^= b[off + j];
    salsa208Core(x);
    const dst = ((i & 1) === 0 ? (i >>> 1) : (r + (i >>> 1))) * 16;
    y.set(x, dst);
  }
  b.set(y);
}

async function pbkdf2HmacSha256(password: Uint8Array, salt: Uint8Array, dkLen: number): Promise<Uint8Array> {
  const baseKey = await crypto.subtle.importKey('raw', toArrayBuffer(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: toArrayBuffer(salt), iterations: 1, hash: 'SHA-256' },
    baseKey,
    dkLen * 8,
  );
  return new Uint8Array(bits);
}

async function scryptDeriveKey(
  passphrase: string,
  salt: Uint8Array,
  N: number,
  r: number,
  p: number,
  dkLen: number,
): Promise<Uint8Array> {
  if (!Number.isInteger(N) || N < 2 || (N & (N - 1)) !== 0 || N > 131072 || r < 1 || r > 16 || p < 1 || p > 8) {
    throw new Error('VAULT_KDF_PARAMS_INVALID');
  }
  const passBytes = new TextEncoder().encode(passphrase);
  const blockBytes = 128 * r;
  const bBytes = await pbkdf2HmacSha256(passBytes, salt, p * blockBytes);
  const blockWords = 32 * r;
  const v = new Uint32Array(N * blockWords);
  const bWords = new Uint32Array(blockWords);
  const y = new Uint32Array(blockWords);
  const x = new Uint32Array(16);
  const view = new DataView(bBytes.buffer, bBytes.byteOffset, bBytes.byteLength);

  for (let i = 0; i < p; i++) {
    const baseOff = i * blockBytes;
    for (let w = 0; w < blockWords; w++) bWords[w] = view.getUint32(baseOff + w * 4, true);
    for (let k = 0; k < N; k++) {
      v.set(bWords, k * blockWords);
      scryptBlockMix(bWords, r, y, x);
    }
    const nMask = N - 1;
    for (let k = 0; k < N; k++) {
      const j = (bWords[(2 * r - 1) * 16] & nMask) >>> 0;
      const vOff = j * blockWords;
      for (let w = 0; w < blockWords; w++) bWords[w] ^= v[vOff + w];
      scryptBlockMix(bWords, r, y, x);
    }
    for (let w = 0; w < blockWords; w++) view.setUint32(baseOff + w * 4, bWords[w], true);
  }
  v.fill(0);
  bWords.fill(0);
  y.fill(0);
  x.fill(0);
  const derived = await pbkdf2HmacSha256(passBytes, bBytes, dkLen);
  passBytes.fill(0);
  bBytes.fill(0);
  return derived;
}

/**
 * Desbloqueia exclusivamente em memória o cofre criptografado XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1
 * gerado localmente pelo proprietário via scripts/provision-diagnostic-master-keys.mjs.
 */
export async function unwrapMasterDiagnosticVaultV1(
  vaultInput: string | MasterDiagnosticVaultV1,
  passphrase: string,
): Promise<{ keyId: string; keyVersion: number; publicKeySha256: string; privateKeyPkcs8B64: string }> {
  const vault = (typeof vaultInput === 'string' ? JSON.parse(vaultInput) : vaultInput) as MasterDiagnosticVaultV1;
  if (
    !vault ||
    vault.schema !== 'XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1' ||
    vault.algorithm !== 'RSA-OAEP-256' ||
    !vault.encryptedPrivateKey ||
    vault.encryptedPrivateKey.kdf !== 'scrypt' ||
    vault.encryptedPrivateKey.cipher !== 'aes-256-gcm'
  ) {
    throw new Error('VAULT_FORMAT_INVALID');
  }
  if (!passphrase || passphrase.length < 1) {
    throw new Error('VAULT_PASSPHRASE_REQUIRED');
  }
  const { kdfParams, saltB64, ivB64, tagB64, ciphertextB64 } = vault.encryptedPrivateKey;
  const kekBytes = await scryptDeriveKey(
    passphrase,
    b64ToBytes(saltB64),
    kdfParams.N,
    kdfParams.r,
    kdfParams.p,
    kdfParams.keyLen,
  );
  try {
    const kek = await crypto.subtle.importKey('raw', toArrayBuffer(kekBytes), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const ct = b64ToBytes(ciphertextB64);
    const tag = b64ToBytes(tagB64);
    const combined = new Uint8Array(ct.length + tag.length);
    combined.set(ct, 0);
    combined.set(tag, ct.length);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(b64ToBytes(ivB64)) },
      kek,
      toArrayBuffer(combined),
    );
    const pkcs8Bytes = new Uint8Array(plainBuf);
    const privateKeyPkcs8B64 = bytesToB64(pkcs8Bytes);
    pkcs8Bytes.fill(0);
    return {
      keyId: vault.keyId,
      keyVersion: vault.keyVersion,
      publicKeySha256: vault.publicKeySha256,
      privateKeyPkcs8B64,
    };
  } catch {
    throw new Error('VAULT_UNLOCK_FAILED');
  } finally {
    kekBytes.fill(0);
  }
}
