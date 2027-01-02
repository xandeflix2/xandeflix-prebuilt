#!/usr/bin/env node
/**
 * Local & Auditable Production Key Provisioning Tool for Xandeflix MASTER Diagnostic Encryption (V2)
 *
 * Security invariants:
 * - Zero external dependencies (pure Node.js crypto).
 * - MUST be executed exclusively by the owner on a trusted local workstation.
 * - Refuses to write the encrypted private key inside any Git repository directory.
 * - Encrypts the PKCS#8 private key at rest using scrypt (N=32768, r=8, p=1) + AES-256-GCM.
 * - Never prints the private key or passphrase to stdout/stderr.
 * - Outputs ONLY non-secret public metadata (keyId, keyVersion, publicKeySpkiB64, publicKeySha256).
 *
 * Usage:
 *   node scripts/provision-diagnostic-master-keys.mjs --out-dir C:\Xandeflix\Vault --key-id prod-master-2027-v1 --key-version 1
 *   node scripts/provision-diagnostic-master-keys.mjs --verify C:\Xandeflix\Vault\prod-master-2027-v1.private.enc.json
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) args[k.slice(2)] = true;
      else { args[k.slice(2)] = next; i++; }
    }
  }
  return args;
}

function isInsideGitRepo(targetDir) {
  let cur = path.resolve(targetDir);
  while (true) {
    if (fs.existsSync(path.join(cur, '.git'))) return true;
    const parent = path.dirname(cur);
    if (parent === cur) return false;
    cur = parent;
  }
}

function promptHidden(promptText) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(new Error('INTERACTIVE_TTY_REQUIRED: run this command interactively in a local terminal (never pipe secrets).'));
      return;
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const origWrite = rl._writeToOutput;
    rl._writeToOutput = function (str) {
      if (str.includes(promptText)) process.stdout.write(str);
    };
    rl.question(promptText, (answer) => {
      rl._writeToOutput = origWrite;
      process.stdout.write('\n');
      rl.close();
      resolve(answer);
    });
  });
}

function encryptPrivateKey(pkcs8Der, passphrase) {
  const salt = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const kek = crypto.scryptSync(passphrase, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const cipher = crypto.createCipheriv('aes-256-gcm', kek, iv);
  const ciphertext = Buffer.concat([cipher.update(pkcs8Der), cipher.final()]);
  const tag = cipher.getAuthTag();
  kek.fill(0);
  return {
    kdf: 'scrypt',
    kdfParams: { N: 32768, r: 8, p: 1, keyLen: 32 },
    cipher: 'aes-256-gcm',
    saltB64: salt.toString('base64'),
    ivB64: iv.toString('base64'),
    tagB64: tag.toString('base64'),
    ciphertextB64: ciphertext.toString('base64'),
  };
}

function decryptPrivateKey(enc, passphrase) {
  const salt = Buffer.from(enc.saltB64, 'base64');
  const iv = Buffer.from(enc.ivB64, 'base64');
  const tag = Buffer.from(enc.tagB64, 'base64');
  const ciphertext = Buffer.from(enc.ciphertextB64, 'base64');
  const kek = crypto.scryptSync(passphrase, salt, enc.kdfParams.keyLen, {
    N: enc.kdfParams.N,
    r: enc.kdfParams.r,
    p: enc.kdfParams.p,
    maxmem: 64 * 1024 * 1024,
  });
  const decipher = crypto.createDecipheriv('aes-256-gcm', kek, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  kek.fill(0);
  return plain;
}

const args = parseArgs(process.argv.slice(2));

if (args['decrypt-envelope']) {
  const envFile = path.resolve(String(args['decrypt-envelope']));
  const vaultFile = path.resolve(String(args.vault || ''));
  if (!args.vault) {
    console.error('Usage: node scripts/provision-diagnostic-master-keys.mjs --decrypt-envelope <ENVELOPE_JSON> --vault <VAULT_ENC_JSON>');
    process.exit(1);
  }
  const envelope = JSON.parse(fs.readFileSync(envFile, 'utf8'));
  const rawVault = JSON.parse(fs.readFileSync(vaultFile, 'utf8'));
  const pass = await promptHidden('Enter vault passphrase to decrypt V2 envelope locally: ');
  const pkcs8Der = decryptPrivateKey(rawVault.encryptedPrivateKey, pass);
  const rsaPriv = crypto.createPrivateKey({ key: pkcs8Der, format: 'der', type: 'pkcs8' });
  const rawDek = crypto.privateDecrypt(
    { key: rsaPriv, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
    Buffer.from(envelope.wrappedKeyB64, 'base64'),
  );
  pkcs8Der.fill(0);
  const combined = Buffer.from(envelope.ciphertextB64, 'base64');
  const tag = combined.subarray(combined.length - 16);
  const ciphertext = combined.subarray(0, combined.length - 16);
  const aad = Buffer.from(`${envelope.schemaVersion}|${envelope.keyDomain}|${envelope.keyId}|${envelope.keyVersion}`, 'utf8');
  const decipher = crypto.createDecipheriv('aes-256-gcm', rawDek, Buffer.from(envelope.ivB64, 'base64'));
  decipher.setAAD(aad);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  rawDek.fill(0);
  const payload = JSON.parse(plain.toString('utf8'));
  console.log(JSON.stringify({
    roundtripVerified: true,
    keyId: envelope.keyId,
    keyVersion: envelope.keyVersion,
    schemaVersion: payload.schemaVersion,
    appVersion: payload.appVersion,
    failureClass: payload.failureClass,
    technicalCode: payload.technicalCode,
    httpStatus: payload.httpStatus,
    historyEvents: payload.history?.events?.length ?? 0,
  }, null, 2));
  process.exit(0);
}

if (args.verify) {
  const vaultFile = path.resolve(String(args.verify));
  const raw = JSON.parse(fs.readFileSync(vaultFile, 'utf8'));
  const pass = await promptHidden('Enter vault passphrase to verify backup: ');
  const pkcs8 = decryptPrivateKey(raw.encryptedPrivateKey, pass);
  const privKey = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
  const derivedPubSpki = crypto.createPublicKey(privKey).export({ format: 'der', type: 'spki' });
  const sha256 = crypto.createHash('sha256').update(derivedPubSpki).digest('hex');
  pkcs8.fill(0);
  if (sha256 !== raw.publicKeySha256) {
    throw new Error('PUBLIC_KEY_FINGERPRINT_MISMATCH');
  }
  console.log(JSON.stringify({ verified: true, keyId: raw.keyId, keyVersion: raw.keyVersion, publicKeySha256: sha256 }, null, 2));
  process.exit(0);
}

const outDir = path.resolve(String(args['out-dir'] || ''));
const keyId = String(args['key-id'] || '').trim();
const keyVersion = Number(args['key-version'] || 1);

if (!args['out-dir'] || !keyId || !Number.isInteger(keyVersion) || keyVersion < 1) {
  console.error('Usage: node scripts/provision-diagnostic-master-keys.mjs --out-dir <OUTSIDE_GIT_DIR> --key-id <ID> --key-version <N>');
  process.exit(1);
}
if (isInsideGitRepo(outDir)) {
  console.error('SECURITY_BLOCK: --out-dir MUST be outside any Git repository.');
  process.exit(2);
}

fs.mkdirSync(outDir, { recursive: true });
const pass1 = await promptHidden('Create strong vault passphrase (>= 16 chars): ');
if (pass1.length < 16) {
  console.error('WEAK_PASSPHRASE: minimum 16 characters required.');
  process.exit(3);
}
const pass2 = await promptHidden('Confirm vault passphrase: ');
if (pass1 !== pass2) {
  console.error('PASSPHRASE_MISMATCH');
  process.exit(4);
}

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 4096,
  publicExponent: 0x10001,
});
const publicSpkiDer = publicKey.export({ format: 'der', type: 'spki' });
const privatePkcs8Der = privateKey.export({ format: 'der', type: 'pkcs8' });
const publicKeySpkiB64 = publicSpkiDer.toString('base64');
const publicKeySha256 = crypto.createHash('sha256').update(publicSpkiDer).digest('hex');
const createdAtIso = new Date().toISOString();

const encryptedPrivateKey = encryptPrivateKey(privatePkcs8Der, pass1);
privatePkcs8Der.fill(0);

const privateVaultPath = path.join(outDir, `${keyId}.private.enc.json`);
const publicManifestPath = path.join(outDir, `${keyId}.public.json`);

fs.writeFileSync(privateVaultPath, JSON.stringify({
  schema: 'XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1',
  algorithm: 'RSA-OAEP-256',
  modulusBits: 4096,
  keyId,
  keyVersion,
  publicKeySha256,
  createdAtIso,
  encryptedPrivateKey,
}, null, 2) + '\n', { mode: 0o600 });

fs.writeFileSync(publicManifestPath, JSON.stringify({
  schema: 'XANDEFLIX_MASTER_DIAGNOSTIC_PUBLIC_KEY_V1',
  algorithm: 'RSA-OAEP-256',
  modulusBits: 4096,
  keyId,
  keyVersion,
  publicKeySpkiB64,
  publicKeySha256,
  createdAtIso,
  buildEnvVars: {
    VITE_DIAGNOSTIC_MASTER_KEY_ID: keyId,
    VITE_DIAGNOSTIC_MASTER_KEY_VERSION: String(keyVersion),
    VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI: publicKeySpkiB64,
  },
}, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  status: 'PROVISIONED_LOCALLY',
  keyId,
  keyVersion,
  publicKeySha256,
  privateVaultPath,
  publicManifestPath,
  reminder: 'Keep privateVaultPath + passphrase in offline encrypted backup. Never commit or paste private keys in chat.',
}, null, 2));
