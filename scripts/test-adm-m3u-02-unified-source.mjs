/**
 * Xandeflix Prebuilt — GATE XANDEFLIX-ADM-M3U-02 Comprehensive Test Suite
 *
 * Covers all 16 mandatory Section 7 validation scenarios using controlled local
 * HTTP/HTTPS/TLS servers, IP-pinned Node TCP/TLS sockets, simulated DNS/SSRF/
 * rebinding attacks, normalization tests, legacy compatibility, exclusive device
 * Xtream/M3U flows, UI wiring across all 4 Admin areas, and zero active-source mutation.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  normalizeXtreamInput,
  normalizeM3uInput,
  normalizeShortUrlForProbe,
  normalizeConfirmedShortUrl,
  detectXtreamFromM3uUrl,
  sanitizeTextForDisplay,
} from '../src/debug/manager/source-input-normalizer.ts';

import {
  decodeHttpChunkedBody,
  isBlockedIpAddress,
  validateTargetHostname,
  inspectM3uOrHlsPayload,
  validateSourceConnectionCore,
  sanitizeTargetForLog,
} from '../supabase/functions/_shared/source-connection-validator.ts';

import { createExclusiveSourceReplacement } from '../src/debug/manager/exclusive-device-source.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..');

// -----------------------------------------------------------------------------
// Real Node.js IP-Pinned HTTP/1.1 Transport (mirrors Deno Edge Function socket)
// -----------------------------------------------------------------------------
function createNodePinnedTransport(options = {}) {
  const { dnsTable = {}, forceConnectedIp = null } = options;

  return {
    async resolveDns(hostname) {
      if (Object.prototype.hasOwnProperty.call(dnsTable, hostname)) {
        const entry = dnsTable[hostname];
        if (entry instanceof Error) throw entry;
        return { ips: entry };
      }
      if (hostname === 'localhost' || hostname.endsWith('.controlled.test')) {
        return { ips: ['127.0.0.1'] };
      }
      const err = new Error(`NXDOMAIN: ${hostname}`);
      err.code = 'ENOTFOUND';
      throw err;
    },

    async requestPinned({ scheme, hostname, pinnedIp, port, pathWithQuery, timeoutMs, maxBytes, signal }) {
      return new Promise((resolvePromise, rejectPromise) => {
        if (signal?.aborted) {
          const e = new Error('ABORTED');
          e.name = 'AbortError';
          return rejectPromise(e);
        }

        const isHttps = scheme === 'https';
        const effectivePort = port || (isHttps ? 443 : 80);
        let settled = false;
        let socket = null;

        const done = (err, value) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          signal?.removeEventListener('abort', onAbort);
          try { socket?.destroy(); } catch {}
          if (err) rejectPromise(err);
          else resolvePromise(value);
        };

        const onAbort = () => {
          const e = new Error('ABORTED');
          e.name = 'AbortError';
          done(e);
        };
        signal?.addEventListener('abort', onAbort, { once: true });

        const timer = setTimeout(() => {
          const e = new Error('TIMEOUT');
          e.code = 'ETIMEDOUT';
          done(e);
        }, timeoutMs);

        const onConnected = () => {
          const connectedIp = forceConnectedIp || socket.remoteAddress || pinnedIp;
          const reqPath = pathWithQuery || '/';
          const isDefaultPort = (isHttps && effectivePort === 443) || (!isHttps && effectivePort === 80);
          const hostHeader = isDefaultPort ? hostname : `${hostname}:${effectivePort}`;
          const reqLines = [
            `GET ${reqPath} HTTP/1.1`,
            `Host: ${hostHeader}`,
            'User-Agent: Xandeflix-Test/1.0',
            'Accept: */*',
            'Accept-Encoding: identity',
            'Connection: close',
            '',
            '',
          ].join('\r\n');

          const chunks = [];
          let totalBytes = 0;
          let headerEndIdx = -1;
          let exceededMaxBytes = false;
          let responseBuffer = Buffer.alloc(0);

          const finishFromBuffer = () => {
            if (headerEndIdx < 0) {
              return done(new Error('MALFORMED_HTTP_RESPONSE'));
            }
            const headerText = responseBuffer.subarray(0, headerEndIdx).toString('latin1');
            const bodyRaw = responseBuffer.subarray(headerEndIdx + 4);
            const lines = headerText.split('\r\n');
            const statusMatch = /^HTTP\/1\.[01]\s+(\d{3})/i.exec(lines[0] || '');
            if (!statusMatch) return done(new Error('MALFORMED_HTTP_STATUS'));
            const status = Number.parseInt(statusMatch[1], 10);
            const respHeaders = {};
            for (let i = 1; i < lines.length; i++) {
              const colon = lines[i].indexOf(':');
              if (colon > 0) {
                respHeaders[lines[i].slice(0, colon).trim().toLowerCase()] = lines[i].slice(colon + 1).trim();
              }
            }
            const isChunked = (respHeaders['transfer-encoding'] || '').toLowerCase().includes('chunked');
            const decodedBody = isChunked ? decodeHttpChunkedBody(new Uint8Array(bodyRaw), maxBytes) : new Uint8Array(bodyRaw);
            const cappedBody = decodedBody.subarray(0, maxBytes);
            if (bodyRaw.length > maxBytes) exceededMaxBytes = true;
            done(null, {
              status,
              headers: respHeaders,
              bodyBytes: cappedBody,
              totalBytesObserved: bodyRaw.length,
              exceededMaxBytes,
              connectedIp,
            });
          };

          socket.on('data', (chunk) => {
            chunks.push(chunk);
            totalBytes += chunk.length;
            responseBuffer = Buffer.concat(chunks);
            if (headerEndIdx < 0) {
              headerEndIdx = responseBuffer.indexOf('\r\n\r\n');
            }
            if (headerEndIdx >= 0 && responseBuffer.length - (headerEndIdx + 4) > maxBytes) {
              exceededMaxBytes = true;
              finishFromBuffer();
            } else if (totalBytes > maxBytes + 65536) {
              exceededMaxBytes = true;
              finishFromBuffer();
            }
          });
          socket.on('end', finishFromBuffer);
          socket.on('error', (err) => done(err));
          socket.write(reqLines);
        };

        if (isHttps) {
          socket = tls.connect(
            {
              host: pinnedIp,
              port: effectivePort,
              servername: hostname,
              rejectUnauthorized: true,
            },
            onConnected,
          );
          socket.on('error', (err) => done(err));
        } else {
          socket = net.connect({ host: pinnedIp, port: effectivePort }, onConnected);
          socket.on('error', (err) => done(err));
        }
      });
    },
  };
}

// -----------------------------------------------------------------------------
// Controlled Local HTTP Server + Self-Signed TLS Server
// -----------------------------------------------------------------------------
const VALID_M3U = [
  '#EXTM3U',
  '#EXTINF:-1 tvg-id="ch1" group-title="Abertos",Canal Teste HD',
  'http://media.controlled.test/live/1001.ts',
  '#EXTINF:-1 tvg-id="ch2" group-title="Filmes",Filme Teste 4K',
  'http://media.controlled.test/movie/2001.mp4',
].join('\n');

const HLS_MANIFEST = [
  '#EXTM3U',
  '#EXT-X-VERSION:3',
  '#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=1280x720',
  'chunklist_720p.m3u8',
].join('\n');

const SECRET_PASS = 'SUPER_SECRET_PASS_998877';
const SECRET_TOKEN = 'SECRET_TOKEN_XYZ_4455';

function startControlledHttpServer() {
  return new Promise((resolvePromise) => {
    const server = http.createServer((req, res) => {
      const parsed = new URL(req.url || '/', 'http://127.0.0.1');
      if (parsed.pathname === '/player_api.php') {
        const u = parsed.searchParams.get('username');
        const p = parsed.searchParams.get('password');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        if (u === 'valid_user' && p === SECRET_PASS) {
          res.end(JSON.stringify({
            user_info: { auth: 1, status: 'Active', max_connections: '2', allowed_output_formats: ['m3u8', 'ts'] },
            server_info: { url: 'xtream.controlled.test', port: '80' },
          }));
        } else if (u === 'expired_user') {
          res.end(JSON.stringify({
            user_info: { auth: 1, status: 'Expired', max_connections: '1' },
          }));
        } else {
          res.end(JSON.stringify({ user_info: { auth: 0 } }));
        }
        return;
      }

      if (parsed.pathname === '/get.php') {
        const u = parsed.searchParams.get('username');
        const p = parsed.searchParams.get('password');
        if (u === 'valid_user' && p === SECRET_PASS) {
          res.writeHead(200, { 'Content-Type': 'audio/x-mpegurl' });
          res.end(VALID_M3U);
        } else {
          res.writeHead(401, { 'Content-Type': 'text/plain' });
          res.end(`Unauthorized for ${p}`);
        }
        return;
      }

      if (parsed.pathname === '/invalid-html') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<html><body><h1>Painel indisponível</h1></body></html>');
        return;
      }

      if (parsed.pathname === '/hls.m3u8') {
        res.writeHead(200, { 'Content-Type': 'application/vnd.apple.mpegurl' });
        res.end(HLS_MANIFEST);
        return;
      }

      if (parsed.pathname === '/slow') {
        setTimeout(() => {
          try {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(VALID_M3U);
          } catch {}
        }, 1200);
        return;
      }

      if (parsed.pathname === '/short-ok') {
        res.writeHead(302, {
          Location: `/get.php?username=valid_user&password=${SECRET_PASS}&type=m3u_plus&output=mpegts`,
        });
        res.end();
        return;
      }

      if (parsed.pathname === '/loop-a') {
        res.writeHead(302, { Location: '/loop-b' });
        res.end();
        return;
      }
      if (parsed.pathname === '/loop-b') {
        res.writeHead(302, { Location: '/loop-a' });
        res.end();
        return;
      }

      if (parsed.pathname === '/ssrf-redirect') {
        res.writeHead(302, { Location: 'http://169.254.169.254/latest/meta-data/' });
        res.end();
        return;
      }

      if (parsed.pathname === '/cross-origin-cred-redirect') {
        const addr = server.address();
        res.writeHead(302, {
          Location: `http://other.controlled.test:${addr.port}/get.php?username=valid_user&password=${SECRET_PASS}`,
        });
        res.end();
        return;
      }

      if (parsed.pathname === '/oversized') {
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
        // 512 KB of non-M3U garbage
        res.end(Buffer.alloc(512 * 1024, 0x41));
        return;
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    });
    server.listen(0, '127.0.0.1', () => {
      resolvePromise({ server, port: server.address().port });
    });
  });
}

function generateSelfSignedCert() {
  // Use Node's built-in openssl or forge? Wait: check if openssl is available, or create a minimal self-signed X.509 via Node crypto / openssl!
  // Let's generate a minimal DER self-signed cert using pure Node.js crypto (no external binary required!).
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pubDer = publicKey.export({ type: 'spki', format: 'der' });

  const derLen = (n) => {
    if (n < 128) return Buffer.from([n]);
    const bytes = [];
    let tmp = n;
    while (tmp > 0) { bytes.unshift(tmp & 0xff); tmp >>= 8; }
    return Buffer.from([0x80 | bytes.length, ...bytes]);
  };
  const tlv = (tag, buf) => Buffer.concat([Buffer.from([tag]), derLen(buf.length), buf]);
  const seq = (...items) => tlv(0x30, Buffer.concat(items));
  const set = (...items) => tlv(0x31, Buffer.concat(items));
  const oid = (bytes) => tlv(0x06, Buffer.from(bytes));
  const int = (bytes) => tlv(0x02, Buffer.from(bytes));
  const utf8 = (s) => tlv(0x0c, Buffer.from(s, 'utf8'));
  const utc = (s) => tlv(0x17, Buffer.from(s, 'ascii'));
  const bitStr = (buf) => tlv(0x03, Buffer.concat([Buffer.from([0x00]), buf]));

  const sha256WithRsa = seq(oid([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b]), Buffer.from([0x05, 0x00]));
  const cn = seq(set(seq(oid([0x55, 0x04, 0x03]), utf8('selfsigned.controlled.test'))));
  const validity = seq(utc('250101000000Z'), utc('350101000000Z'));
  const tbs = seq(
    tlv(0xa0, int([0x02])), // v3
    int([0x01, 0x02, 0x03, 0x04]),
    sha256WithRsa,
    cn,
    validity,
    cn,
    pubDer,
  );
  const sig = crypto.sign('sha256', tbs, privateKey);
  const certDer = seq(tbs, sha256WithRsa, bitStr(sig));
  const certPem = `-----BEGIN CERTIFICATE-----\n${certDer.toString('base64').match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n`;
  const keyPem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  return { cert: certPem, key: keyPem };
}

function startControlledHttpsServer() {
  const { cert, key } = generateSelfSignedCert();
  return new Promise((resolvePromise) => {
    const server = https.createServer({ cert, key }, (_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(VALID_M3U);
    });
    server.listen(0, '127.0.0.1', () => {
      resolvePromise({ server, port: server.address().port });
    });
  });
}

// -----------------------------------------------------------------------------
// Execute All 16 Mandatory Section 7 Scenarios
// -----------------------------------------------------------------------------
const { server: httpSrv, port: httpPort } = await startControlledHttpServer();
const { server: httpsSrv, port: httpsPort } = await startControlledHttpsServer();

let passed = 0;
async function test(id, name, fn) {
  await fn();
  passed++;
  console.log(`PASS [${id}] ${name}`);
}

try {
  const transport = createNodePinnedTransport({
    dnsTable: {
      'xtream.controlled.test': ['127.0.0.1'],
      'other.controlled.test': ['127.0.0.1'],
      'selfsigned.controlled.test': ['127.0.0.1'],
      'missing.nxdomain.invalid': Object.assign(new Error('ENOTFOUND'), { code: 'ENOTFOUND' }),
      'tempfail.dns.invalid': Object.assign(new Error('EAI_AGAIN'), { code: 'EAI_AGAIN' }),
      'evil-private.controlled.test': ['10.20.30.40'],
      'evil-meta.controlled.test': ['169.254.169.254'],
      'evil-v6mapped.controlled.test': ['::ffff:127.0.0.1'],
    },
  });

  // 1. Valid Xtream source
  await test('S7-01', 'Valid Xtream source (normalized + authenticated)', async () => {
    const norm = normalizeXtreamInput({
      host: 'xtream.controlled.test',
      scheme: 'http',
      port: String(httpPort),
      username: 'valid_user',
      password: SECRET_PASS,
    });
    assert.equal(norm.ok, true);
    assert.equal(norm.protocol, 'XTREAM');
    assert.equal(norm.schemeAddedByAssistant, true);
    assert.equal(norm.sourceConfig.endpoint, `http://xtream.controlled.test:${httpPort}`);

    const res = await validateSourceConnectionCore(
      {
        mode: 'XTREAM',
        endpoint: `xtream.controlled.test`,
        scheme: 'http',
        port: httpPort,
        username: 'valid_user',
        password: SECRET_PASS,
      },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res.success, true);
    assert.equal(res.classification, 'XTREAM_AUTH_CONFIRMED');
    assert.equal(res.detectedCapabilities.xtreamApiReachable, true);
    assert.equal(res.detectedCapabilities.xtreamAuthConfirmed, true);
    assert.ok(!JSON.stringify(res).includes(SECRET_PASS));
  });

  // 2. Xtream with invalid credentials
  await test('S7-02', 'Xtream invalid credentials & inactive status rejected without secret leak', async () => {
    const res1 = await validateSourceConnectionCore(
      {
        mode: 'XTREAM',
        endpoint: `http://xtream.controlled.test:${httpPort}`,
        username: 'valid_user',
        password: `WRONG_${SECRET_PASS}`,
      },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res1.success, false);
    assert.equal(res1.classification, 'CREDENTIALS_REJECTED');
    assert.equal(res1.detectedCapabilities.xtreamApiReachable, true);
    assert.equal(res1.detectedCapabilities.xtreamAuthConfirmed, false);
    assert.ok(!JSON.stringify(res1).includes(SECRET_PASS));

    const res2 = await validateSourceConnectionCore(
      {
        mode: 'XTREAM',
        endpoint: `http://xtream.controlled.test:${httpPort}`,
        username: 'expired_user',
        password: SECRET_PASS,
      },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res2.success, false);
    assert.equal(res2.classification, 'CREDENTIALS_REJECTED');
    assert.ok(!JSON.stringify(res2).includes(SECRET_PASS));
  });

  // 3. Valid M3U source (with scheme normalization & Xtream-compatible detection)
  await test('S7-03', 'Valid M3U source + assisted normalization + M3U Plus Xtream detection', async () => {
    const noScheme = `xtream.controlled.test:${httpPort}/get.php?username=valid_user&password=${SECRET_PASS}&type=m3u_plus&output=mpegts`;
    const norm = normalizeM3uInput({ url: noScheme, scheme: 'http' });
    assert.equal(norm.ok, true);
    assert.equal(norm.protocol, 'M3U');
    assert.equal(norm.schemeAddedByAssistant, true);
    assert.ok(norm.detectedXtreamCandidate, 'Must detect Xtream-compatible M3U');
    assert.equal(norm.detectedXtreamCandidate.endpoint, `http://xtream.controlled.test:${httpPort}`);
    assert.equal(norm.detectedXtreamCandidate.originalTypeParam, 'm3u_plus');
    assert.equal(norm.detectedXtreamCandidate.originalOutputParam, 'mpegts');
    assert.ok(!norm.normalizedDisplayUrl.includes(SECRET_PASS));

    const res = await validateSourceConnectionCore(
      { mode: 'M3U', url: noScheme, scheme: 'http' },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res.success, true);
    assert.equal(res.classification, 'M3U_PLAYLIST_VALID');
    assert.equal(res.detectedCapabilities.hasExtM3uHeader, true);
    assert.equal(res.detectedCapabilities.isHlsManifest, false);
    assert.equal(res.detectedCapabilities.xtreamConversionCandidate, true);
    assert.ok(!JSON.stringify(res).includes(SECRET_PASS));
  });

  // 4. M3U without #EXTM3U header
  await test('S7-04', 'M3U without #EXTM3U header classified as PLAYLIST_INVALID', async () => {
    const res = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/invalid-html` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res.success, false);
    assert.equal(res.classification, 'PLAYLIST_INVALID');
    assert.equal(res.detectedCapabilities.hasExtM3uHeader, false);
  });

  // 5. HLS manifest (#EXT-X-*)
  await test('S7-05', 'HLS manifest identified as HLS_MANIFEST_DETECTED (not IPTV catalog)', async () => {
    const inspect = inspectM3uOrHlsPayload(HLS_MANIFEST);
    assert.equal(inspect.hasExtM3uHeader, true);
    assert.equal(inspect.isHlsManifest, true);

    const res = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/hls.m3u8` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res.success, false);
    assert.equal(res.classification, 'HLS_MANIFEST_DETECTED');
    assert.equal(res.detectedCapabilities.isHlsManifest, true);
  });

  // 6. Nonexistent domain (NXDOMAIN) + DNS temp failure
  await test('S7-06', 'Nonexistent domain -> DNS_NOT_FOUND; temp failure -> DNS_TEMPORARY_FAILURE', async () => {
    const nx = await validateSourceConnectionCore(
      { mode: 'M3U', url: 'http://missing.nxdomain.invalid/get.php?username=a&password=b' },
      transport,
      { allowLoopbackForControlledTestOnly: false },
    );
    assert.equal(nx.success, false);
    assert.equal(nx.classification, 'DNS_NOT_FOUND');

    const tf = await validateSourceConnectionCore(
      { mode: 'M3U', url: 'http://tempfail.dns.invalid/playlist.m3u' },
      transport,
      { allowLoopbackForControlledTestOnly: false },
    );
    assert.equal(tf.success, false);
    assert.equal(tf.classification, 'DNS_TEMP_FAILURE');
  });

  // 7. HTTP timeout + connection refused
  await test('S7-07', 'HTTP timeout -> TIMEOUT; closed port -> CONNECTION_REFUSED', async () => {
    const timedOut = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/slow` },
      transport,
      { allowLoopbackForControlledTestOnly: true, timeoutMs: 250 },
    );
    assert.equal(timedOut.success, false);
    assert.equal(timedOut.classification, 'TIMEOUT');

    // Acquire a guaranteed closed ephemeral port
    const closedPort = await new Promise((r) => {
      const s = net.createServer();
      s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); });
    });
    const refused = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${closedPort}/playlist.m3u` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(refused.success, false);
    assert.equal(refused.classification, 'CONNECTION_REFUSED');
  });

  // 8. Invalid TLS certificate (self-signed, normal TLS validation enforced)
  await test('S7-08', 'Invalid/self-signed TLS certificate -> TLS_INVALID_CERT (never bypassed)', async () => {
    const res = await validateSourceConnectionCore(
      { mode: 'M3U', url: `https://selfsigned.controlled.test:${httpsPort}/playlist.m3u` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res.success, false);
    assert.equal(res.classification, 'TLS_CERTIFICATE_INVALID');
  });

  // 9. Valid short URL with safe redirect + explicit confirmation required
  await test('S7-09', 'Short URL safe redirect resolved, sanitized, and requires confirmation before save', async () => {
    const probe = normalizeShortUrlForProbe({ shortUrl: `xtream.controlled.test:${httpPort}/short-ok`, scheme: 'http' });
    assert.equal(probe.ok, true);

    const res = await validateSourceConnectionCore(
      { mode: 'SHORT_URL', url: probe.url, scheme: 'http' },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(res.success, true);
    assert.equal(res.classification, 'M3U_PLAYLIST_VALID');
    assert.equal(res.redirectCount, 1);
    assert.ok(res.resolvedShortUrl);
    assert.equal(res.resolvedShortUrl.detectedKind, 'XTREAM_COMPATIBLE_M3U');
    assert.ok(!res.sanitizedTarget.includes(SECRET_PASS));

    // Must fail closed before confirmation checkbox
    const unconfirmed = normalizeConfirmedShortUrl({
      shortUrl: probe.url,
      resolvedUrl: res.resolvedShortUrl.confirmedDestinationUrl,
      resolvedConfirmed: false,
    });
    assert.equal(unconfirmed.ok, false);
    assert.equal(unconfirmed.code, 'SHORT_URL_UNCONFIRMED');

    // Succeeds once explicitly confirmed
    const confirmed = normalizeConfirmedShortUrl({
      shortUrl: probe.url,
      resolvedUrl: res.resolvedShortUrl.confirmedDestinationUrl,
      resolvedConfirmed: true,
    });
    assert.equal(confirmed.ok, true);
    assert.equal(confirmed.protocol, 'M3U');
  });

  // 10. Short URL with redirect loop / excessive redirects
  await test('S7-10', 'Short URL redirect loop / >3 hops -> REDIRECT_INVALID_OR_UNSAFE', async () => {
    const res = await validateSourceConnectionCore(
      { mode: 'SHORT_URL', url: `http://xtream.controlled.test:${httpPort}/loop-a` },
      transport,
      { allowLoopbackForControlledTestOnly: true, maxRedirects: 3 },
    );
    assert.equal(res.success, false);
    assert.equal(res.classification, 'INVALID_REDIRECT');
    assert.equal(res.resolvedShortUrl, undefined);
  });

  // 11. SSRF block (IPv4/IPv6 private/local/metadata/obfuscated + redirect-to-metadata + DNS rebinding + HTTPS downgrade + cross-origin creds)
  await test('S7-11', 'SSRF blocked across IPv4, IPv6, metadata, redirects, DNS rebinding, downgrade & cross-origin creds', async () => {
    const blockedIps = [
      '127.0.0.1', '127.255.255.254', '10.0.0.1', '172.16.0.1', '172.31.255.254',
      '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1',
      '::1', '::', '::ffff:127.0.0.1', '::ffff:169.254.169.254', '::ffff:10.0.0.1',
      'fc00::1', 'fd12:3456::1', 'fe80::1', 'ff02::1', '2001:db8::1',
    ];
    for (const ip of blockedIps) {
      assert.equal(isBlockedIpAddress(ip, false), true, `Expected IP ${ip} to be blocked`);
    }
    assert.equal(isBlockedIpAddress('1.1.1.1', false), false);
    assert.equal(isBlockedIpAddress('2606:4700:4700::1111', false), false);

    const blockedUrls = [
      'http://127.0.0.1/playlist.m3u',
      'http://localhost/playlist.m3u',
      'http://169.254.169.254/latest/meta-data/',
      'http://metadata.google.internal/computeMetadata/v1/',
      'http://[::1]/playlist.m3u',
      'http://[::ffff:127.0.0.1]/playlist.m3u',
      'http://2130706433/playlist.m3u',
      'http://0x7f000001/playlist.m3u',
      'http://evil-private.controlled.test/playlist.m3u',
      'http://evil-meta.controlled.test/playlist.m3u',
      'http://evil-v6mapped.controlled.test/playlist.m3u',
    ];
    for (const bad of blockedUrls) {
      const r = await validateSourceConnectionCore({ mode: 'M3U', url: bad }, transport, { allowLoopbackForControlledTestOnly: false });
      assert.equal(r.success, false, `Expected ${bad} to fail`);
      assert.equal(r.classification, 'SSRF_BLOCKED', `Expected SSRF_BLOCKED for ${bad}, got ${r.classification}`);
    }

    // Redirect to AWS metadata 169.254.169.254 must be blocked even when initial host is allowed in test mode
    const redirSsrf = await validateSourceConnectionCore(
      { mode: 'SHORT_URL', url: `http://xtream.controlled.test:${httpPort}/ssrf-redirect` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(redirSsrf.success, false);
    assert.equal(redirSsrf.classification, 'SSRF_BLOCKED');

    // Cross-origin credential forwarding redirect must be blocked
    const crossCred = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/cross-origin-cred-redirect?username=valid_user&password=${SECRET_PASS}` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(crossCred.success, false);
    assert.equal(crossCred.classification, 'REDIRECT_CROSS_ORIGIN_CREDENTIALS_BLOCKED');
    assert.ok(!JSON.stringify(crossCred).includes(SECRET_PASS));

    // DNS rebinding defense: connectedIp !== pinnedIp must fail closed with SSRF_BLOCKED
    const rebindTransport = createNodePinnedTransport({
      dnsTable: { 'xtream.controlled.test': ['127.0.0.1'] },
      forceConnectedIp: '169.254.169.254',
    });
    const rebindRes = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/get.php?username=valid_user&password=${SECRET_PASS}` },
      rebindTransport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(rebindRes.success, false);
    assert.equal(rebindRes.classification, 'SSRF_BLOCKED');

    // HTTPS -> HTTP downgrade must be blocked
    const downgradeTransport = {
      async resolveDns() { return { ips: ['93.184.216.34'] }; },
      async requestPinned() {
        return {
          status: 302,
          headers: { location: 'http://provider.example/list.m3u' },
          bodyBytes: new Uint8Array(),
          totalBytesObserved: 0,
          exceededMaxBytes: false,
          connectedIp: '93.184.216.34',
        };
      },
    };
    const downgrade = await validateSourceConnectionCore(
      { mode: 'M3U', url: 'https://provider.example/short' },
      downgradeTransport,
      { allowLoopbackForControlledTestOnly: false },
    );
    assert.equal(downgrade.success, false);
    assert.equal(downgrade.classification, 'REDIRECT_DOWNGRADE_BLOCKED');
  });

  // 12. Excessively large response bounded safely
  await test('S7-12', 'Oversized response stopped at maxBytes -> RESPONSE_TOO_LARGE', async () => {
    const res = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/oversized` },
      transport,
      { allowLoopbackForControlledTestOnly: true, maxProbeBytes: 32 * 1024 },
    );
    assert.equal(res.success, false);
    assert.equal(res.classification, 'RESPONSE_TOO_LARGE');
    assert.ok((res.bytesRead || 0) <= 32 * 1024);
  });

  // 13. Credentials never leaked in logs, error responses, or sanitized outputs
  await test('S7-13', 'Credentials and tokens never leaked in error responses, steps, or sanitizers', async () => {
    const errRes = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/get.php?username=valid_user&password=${SECRET_PASS}&token=${SECRET_TOKEN}` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(errRes.success, true);
    const json1 = JSON.stringify(errRes);
    assert.ok(!json1.includes(SECRET_PASS));
    assert.ok(!json1.includes(SECRET_TOKEN));

    const authFail = await validateSourceConnectionCore(
      { mode: 'M3U', url: `http://xtream.controlled.test:${httpPort}/get.php?username=bad&password=${SECRET_PASS}&token=${SECRET_TOKEN}` },
      transport,
      { allowLoopbackForControlledTestOnly: true },
    );
    assert.equal(authFail.success, false);
    assert.equal(authFail.classification, 'CREDENTIALS_REJECTED');
    const json2 = JSON.stringify(authFail);
    assert.ok(!json2.includes(SECRET_PASS));
    assert.ok(!json2.includes(SECRET_TOKEN));

    const sanitized = sanitizeTargetForLog(`https://provider.example/p/99887766/${SECRET_PASS}/m3u?password=${SECRET_PASS}&token=${SECRET_TOKEN}`);
    assert.ok(!sanitized.includes(SECRET_PASS));
    assert.ok(!sanitized.includes(SECRET_TOKEN));
    assert.ok(!sanitizeTextForDisplay(`Error at https://provider.example/get.php?password=${SECRET_PASS}`).includes(SECRET_PASS));
  });

  // 14. Legacy M3U and Xtream compatibility
  await test('S7-14', 'Legacy M3U & Xtream formats preserved identically', async () => {
    const legM3u = normalizeM3uInput({ url: 'https://legacy.provider.example/list.m3u8?token=abc123' });
    assert.equal(legM3u.ok, true);
    assert.equal(legM3u.protocol, 'M3U');
    assert.equal(legM3u.schemeAddedByAssistant, false);
    assert.equal(legM3u.sourceConfig.playlistUrl, 'https://legacy.provider.example/list.m3u8?token=abc123');

    const legXt = normalizeXtreamInput({
      host: 'http://legacy.provider.example:8080',
      username: 'user1',
      password: 'pass1',
    });
    assert.equal(legXt.ok, true);
    assert.equal(legXt.protocol, 'XTREAM');
    assert.equal(legXt.schemeAddedByAssistant, false);
    assert.equal(legXt.sourceConfig.endpoint, 'http://legacy.provider.example:8080');
  });

  // 15. Exclusive device source creation & switching (M3U + XTREAM) + all 4 Admin UI areas wired
  await test('S7-15', 'Exclusive device source supports XTREAM & M3U; UnifiedSourceForm wired in all 4 Admin areas', async () => {
    const target = { customerId: 'cust-1', nickname: 'Cliente 1', deviceId: 'dev-1', displayCode: 'XF-1234-5678', licenseId: 'lic-1' };
    const detail = {
      success: true,
      customer: { customerId: 'cust-1', nickname: 'Cliente 1', status: 'ACTIVE' },
      licenses: [{ licenseId: 'lic-1', mode: 'MANAGED', status: 'ACTIVE', expiresAt: null }],
      devices: [{ ...target, status: 'AUTHORIZED' }],
      sources: [],
    };
    const snapshot = {
      licenses: [{ id: 'lic-1', mode: 'MANAGED', status: 'ACTIVE' }],
      devices: [
        { ...target, status: 'AUTHORIZED' },
        { deviceId: 'dev-2', displayCode: 'XF-9999-0000', status: 'AUTHORIZED' },
      ],
      licenseBindings: [
        { deviceId: 'dev-1', licenseId: 'lic-1', status: 'ACTIVE' },
        { deviceId: 'dev-2', licenseId: 'lic-2', status: 'ACTIVE' },
      ],
      managedSources: [{ sourceId: 'src_shared', version: 1, status: 'ACTIVE', vaultStatus: 'CONFIGURED' }],
      sourceBindings: [
        { deviceId: 'dev-1', licenseId: 'lic-1', sourceId: 'src_shared' },
        { deviceId: 'dev-2', licenseId: 'lic-2', sourceId: 'src_shared' },
      ],
    };
    let createdReq = null;
    const api = {
      auth: { getSession: async () => ({ userId: 'mgr-1' }) },
      getCustomerDetail: async () => structuredClone(detail),
      readControlPlane: async () => structuredClone(snapshot),
      createManagedSourceWithConfig: async (req) => {
        createdReq = req;
        snapshot.managedSources.push({ sourceId: 'src_xtream01', version: 1, status: 'ACTIVE', vaultStatus: 'CONFIGURED' });
        return { success: true, sourceId: 'src_xtream01' };
      },
      switchDeviceSource: async (devId, srcId) => {
        snapshot.sourceBindings.find((b) => b.deviceId === devId).sourceId = srcId;
        return { success: true, previousSourceId: 'src_shared', newSourceId: srcId };
      },
    };
    const flow = createExclusiveSourceReplacement(api, target);
    const out = await flow.apply(
      {
        name: 'Fonte Xtream Exclusiva',
        protocol: 'XTREAM',
        sourceConfig: { endpoint: 'http://xtream.provider.example:8080', username: 'u1', password: 'p1' },
        confirmed: true,
      },
      () => {},
    );
    assert.deepEqual(out, { sourceId: 'src_xtream01', displayCode: 'XF-1234-5678' });
    assert.equal(createdReq.protocol, 'XTREAM');
    assert.equal(snapshot.sourceBindings.find((b) => b.deviceId === 'dev-1').sourceId, 'src_xtream01');
    assert.equal(snapshot.sourceBindings.find((b) => b.deviceId === 'dev-2').sourceId, 'src_shared');

    // Verify all 4 Admin UI areas import and render UnifiedSourceForm
    const panelSrc = fs.readFileSync(resolve(ROOT, 'src/debug/manager/ManagerPanelPage.tsx'), 'utf8');
    const licenseSrc = fs.readFileSync(resolve(ROOT, 'src/debug/manager/ManagerLicenseEditor.tsx'), 'utf8');
    const exclusiveSrc = fs.readFileSync(resolve(ROOT, 'src/debug/manager/ExclusiveDeviceSourceForm.tsx'), 'utf8');
    const unifiedSrc = fs.readFileSync(resolve(ROOT, 'src/debug/manager/UnifiedSourceForm.tsx'), 'utf8');
    assert.match(panelSrc, /<UnifiedSourceForm[\s\S]*areaLabel="Ativação — Novo cliente"/);
    assert.match(panelSrc, /<UnifiedSourceForm[\s\S]*areaLabel="Fontes gerenciadas"/);
    assert.match(licenseSrc, /<UnifiedSourceForm[\s\S]*areaLabel="Licenças — Substituir fonte"/);
    assert.match(exclusiveSrc, /<UnifiedSourceForm[\s\S]*areaLabel="Clientes — Fonte exclusiva por dispositivo"/);
    assert.match(unifiedSrc, /Testar conexão/);
    assert.match(unifiedSrc, /Ocultar senha/);
    assert.match(unifiedSrc, /Converter para modo Xtream/);
    assert.match(unifiedSrc, /URL encurtada/);
  });

  // 16. Zero alteration of active device source during "Testar conexão" + Edge Function security invariants
  await test('S7-16', 'Connection test never mutates active sources; Edge Function enforces auth, CORS, no-store, rate-limit, pinned sockets', async () => {
    const edgeSrc = fs.readFileSync(resolve(ROOT, 'supabase/functions/manager-source-validate/index.ts'), 'utf8');
    const validatorSrc = fs.readFileSync(resolve(ROOT, 'supabase/functions/_shared/source-connection-validator.ts'), 'utf8');
    const unifiedSrc = fs.readFileSync(resolve(ROOT, 'src/debug/manager/UnifiedSourceForm.tsx'), 'utf8');

    // Edge Function invariants
    assert.match(edgeSrc, /rpc_manager_access_profile/);
    assert.match(edgeSrc, /Cache-Control.*no-store/);
    assert.match(edgeSrc, /MAX_REQ_PER_MANAGER_MIN/);
    assert.match(edgeSrc, /MAX_REQ_PER_IP_MIN/);
    assert.match(edgeSrc, /Deno\.connectTls/);
    assert.match(edgeSrc, /Deno\.connect\(/);
    assert.match(edgeSrc, /PINNED_CONNECTOR_UNAVAILABLE/);
    const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(stripComments(edgeSrc), /\bfetch\s*\(/, 'Edge function must never use unpinned fetch()');
    assert.doesNotMatch(edgeSrc, /createManagedSource|switchDeviceSource|updateManagedSource|device_source_bindings/);
    assert.doesNotMatch(stripComments(validatorSrc), /\bfetch\s*\(/, 'Validator must never use unpinned fetch()');

    // UI handleTestConnection must NEVER invoke onSave
    const testFnBlock = unifiedSrc.split('const handleTestConnection = async () => {')[1].split('const handleCancelTest =')[0];
    assert.ok(testFnBlock);
    assert.doesNotMatch(testFnBlock, /\bonSave\b/);
  });

  console.log(`\nADM_M3U_02_UNIFIED_SOURCE_TESTS=${passed}/16_PASS`);
} finally {
  httpSrv.close();
  httpsSrv.close();
}
