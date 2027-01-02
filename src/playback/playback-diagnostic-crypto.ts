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
