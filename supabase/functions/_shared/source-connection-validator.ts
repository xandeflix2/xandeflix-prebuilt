/**
 * Server-side SSRF-hardened, IP-pinned Source Connection Validator (Gate ADM-M3U-02).
 *
 * Security invariants:
 * - Zero unpinned fetch() fallback: connects ONLY via a pinned-IP connector that dials the exact
 *   validated IP address returned by DNS resolution (preventing DNS rebinding attacks).
 * - Blocks ALL IPv4 & IPv6 private, loopback, link-local, metadata (169.254.169.254), CGNAT,
 *   ULA, IPv4-mapped IPv6 (::ffff:127.0.0.1 / ::ffff:a9fe:a9fe), NAT64, multicast, and reserved ranges.
 * - Re-validates URL, host, DNS, and IP pinning on EVERY redirect hop (max 3 hops).
 * - Never downgrades HTTPS -> HTTP silently.
 * - Never forwards credentials automatically across domains/origins.
 * - Normal TLS certificate validation (never disables cert checks).
 * - Strictly bounded response bytes (never downloads media files).
 * - 100% sanitized diagnostics: never echoes raw passwords, tokens, or credential query parameters.
 */

export type SourceProbeMode = 'XTREAM' | 'M3U' | 'SHORT_URL';

export type SourceValidationClassification =
  | 'INVALID_FORMAT'
  | 'SSRF_BLOCKED'
  | 'DNS_NOT_FOUND'
  | 'DNS_TEMP_FAILURE'
  | 'CONNECTION_REFUSED'
  | 'TIMEOUT'
  | 'TLS_CERTIFICATE_INVALID'
  | 'INVALID_REDIRECT'
  | 'REDIRECT_DOWNGRADE_BLOCKED'
  | 'REDIRECT_CROSS_ORIGIN_CREDENTIALS_BLOCKED'
  | 'CREDENTIALS_REJECTED'
  | 'HTTP_INCOMPATIBLE'
  | 'RESPONSE_TOO_LARGE'
  | 'PLAYLIST_INVALID'
  | 'M3U_PLAYLIST_VALID'
  | 'HLS_MANIFEST_DETECTED'
  | 'XTREAM_API_REACHABLE'
  | 'XTREAM_AUTH_CONFIRMED'
  | 'PINNED_CONNECTOR_UNAVAILABLE';

export interface DiagnosticStep {
  step: string;
  label: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'SKIPPED';
  code: string;
  message: string;
}

export interface SourceValidationRequest {
  mode: SourceProbeMode;
  url?: string;
  endpoint?: string;
  username?: string;
  password?: string;
  scheme?: 'http' | 'https';
  port?: number;
}

export interface ResolvedShortUrlResult {
  finalScheme: 'http' | 'https';
  finalHost: string;
  finalPort: string;
  finalPath: string;
  redirectCount: number;
  detectedKind: 'M3U_PLAYLIST' | 'XTREAM_COMPATIBLE_M3U' | 'HLS_MANIFEST' | 'UNKNOWN';
  /** Returned strictly in authenticated manager response with Cache-Control: no-store for explicit confirmation. */
  confirmedDestinationUrl?: string;
  xtreamConversionAvailable: boolean;
}

export interface SourceValidationResponse {
  success: boolean;
  classification: SourceValidationClassification;
  title: string;
  message: string;
  elapsedMs: number;
  httpStatus: number | null;
  contentType: string | null;
  redirectCount: number;
  bytesRead: number;
  steps: DiagnosticStep[];
  detectedCapabilities: {
    hasExtM3uHeader?: boolean;
    extInfCountSampled?: number;
    isHlsManifest?: boolean;
    xtreamApiReachable?: boolean;
    xtreamAuthConfirmed?: boolean;
    xtreamStatus?: string | null;
    xtreamMaxConnections?: string | null;
    xtreamAllowedFormats?: string[];
    xtreamConversionCandidate?: boolean;
  };
  resolvedShortUrl?: ResolvedShortUrlResult;
  sanitizedTarget: string;
}

export interface PinnedHttpResponse {
  connectedIp: string;
  status: number;
  headers: Record<string, string>;
  bodyBytes: Uint8Array;
  totalBytesObserved: number;
  exceededMaxBytes: boolean;
}

export interface PinnedHttpTransport {
  resolveDns(hostname: string, signal?: AbortSignal): Promise<{ ips: string[] }>;
  requestPinned(params: {
    scheme: 'http' | 'https';
    hostname: string;
    pinnedIp: string;
    port: number;
    pathWithQuery: string;
    timeoutMs: number;
    maxBytes: number;
    signal?: AbortSignal;
  }): Promise<PinnedHttpResponse>;
}

export interface ValidatorOptions {
  maxRedirects?: number;
  timeoutMs?: number;
  maxProbeBytes?: number;
  maxAllowedContentLengthBytes?: number;
  /** ONLY for controlled local unit/integration tests using loopback test fixtures; NEVER true in production! */
  allowLoopbackForControlledTestOnly?: boolean;
}

const DEFAULT_MAX_REDIRECTS = 3;
const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_MAX_PROBE_BYTES = 64 * 1024; // 64 KiB sample for M3U / HLS / Xtream JSON inspection
const DEFAULT_MAX_ALLOWED_CONTENT_LENGTH = 256 * 1024 * 1024; // 256 MiB ceiling

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata.goog',
  'metadata',
  'instance-data',
]);

const BLOCKED_HOSTNAME_SUFFIXES = ['.localhost', '.local', '.internal', '.home.arpa', '.localdomain'];

const HLS_DIRECTIVE_RE = /^#EXT-X-(?:TARGETDURATION|STREAM-INF|MEDIA-SEQUENCE|ENDLIST|PLAYLIST-TYPE|INDEPENDENT-SEGMENTS|PART-INF|MAP|KEY|BYTERANGE|DISCONTINUITY|I-FRAMES-ONLY)\b/im;

export function decodeHttpChunkedBody(rawBody: Uint8Array, maxBytes: number): Uint8Array {
  const out: Uint8Array[] = [];
  let total = 0;
  let pos = 0;
  while (pos < rawBody.byteLength && total < maxBytes) {
    let lineEnd = -1;
    for (let i = pos; i <= rawBody.byteLength - 2; i++) {
      if (rawBody[i] === 13 && rawBody[i + 1] === 10) {
        lineEnd = i;
        break;
      }
    }
    if (lineEnd < 0) break;
    const sizeLine = new TextDecoder().decode(rawBody.subarray(pos, lineEnd)).split(';')[0].trim();
    const chunkSize = Number.parseInt(sizeLine, 16);
    if (!Number.isFinite(chunkSize) || chunkSize < 0) break;
    pos = lineEnd + 2;
    if (chunkSize === 0) break;
    const avail = Math.min(chunkSize, rawBody.byteLength - pos, maxBytes - total);
    if (avail <= 0) break;
    out.push(rawBody.subarray(pos, pos + avail));
    total += avail;
    pos += chunkSize + 2; // skip trailing \r\n
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const part of out) {
    merged.set(part, offset);
    offset += part.byteLength;
  }
  return merged;
}

export function sanitizeTargetForLog(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const segments = u.pathname.split('/').filter(Boolean);
    const safeSegments = segments.map((seg, idx) => {
      const lower = seg.toLowerCase();
      if (idx === 0 && ['get.php', 'player_api.php', 'p', 'live', 'movie', 'series', 'm3u', 'playlist.m3u', 'playlist.m3u8'].includes(lower)) {
        return seg;
      }
      if (['get.php', 'player_api.php', 'm3u', 'm3u8'].includes(lower)) {
        return seg;
      }
      return '<REDACTED>';
    });
    const cleanPath = safeSegments.length > 0 ? `/${safeSegments.join('/')}` : '/';
    return `${u.protocol}//${u.host}${cleanPath}`;
  } catch {
    return '<TARGET_INVALIDO>';
  }
}

export function parseIpv4ToUint32(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null; // Reject octal-ambiguous forms
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    value = ((value << 8) | n) >>> 0;
  }
  return value >>> 0;
}

function inIpv4Cidr(ipNum: number, baseStr: string, prefixLen: number): boolean {
  const base = parseIpv4ToUint32(baseStr);
  if (base === null) return false;
  const mask = prefixLen === 0 ? 0 : (~0 << (32 - prefixLen)) >>> 0;
  return ((ipNum & mask) >>> 0) === ((base & mask) >>> 0);
}

export function isBlockedIpv4(ip: string, allowLoopback = false): boolean {
  const num = parseIpv4ToUint32(ip);
  if (num === null) return true; // Fail-closed on unparseable IPv4
  if (allowLoopback && inIpv4Cidr(num, '127.0.0.0', 8)) return false;
  const blockedCidrs: Array<[string, number]> = [
    ['0.0.0.0', 8],          // Unspecified
    ['10.0.0.0', 8],         // RFC1918
    ['100.64.0.0', 10],      // CGNAT RFC6598
    ['127.0.0.0', 8],        // Loopback
    ['169.254.0.0', 16],     // Link-local & cloud metadata (169.254.169.254)
    ['172.16.0.0', 12],      // RFC1918
    ['192.0.0.0', 24],       // IETF protocol assignments
    ['192.0.2.0', 24],       // TEST-NET-1
    ['192.88.99.0', 24],     // 6to4 relay
    ['192.168.0.0', 16],     // RFC1918
    ['198.18.0.0', 15],      // Benchmarking
    ['198.51.100.0', 24],    // TEST-NET-2
    ['203.0.113.0', 24],     // TEST-NET-3
    ['224.0.0.0', 4],        // Multicast
    ['240.0.0.0', 4],        // Reserved + 255.255.255.255
  ];
  return blockedCidrs.some(([base, prefix]) => inIpv4Cidr(num, base, prefix));
}

export function expandIpv6ToGroups(rawIp: string): number[] | null {
  let ip = rawIp.trim().toLowerCase();
  if (ip.startsWith('[') && ip.endsWith(']')) ip = ip.slice(1, -1);
  // Strip zone index if present -> reject scoped link-local automatically
  if (ip.includes('%')) return null;

  // Handle embedded IPv4 suffix (e.g. ::ffff:127.0.0.1)
  const lastColon = ip.lastIndexOf(':');
  if (lastColon >= 0 && ip.slice(lastColon + 1).includes('.')) {
    const v4 = parseIpv4ToUint32(ip.slice(lastColon + 1));
    if (v4 === null) return null;
    const hi = (v4 >>> 16) & 0xffff;
    const lo = v4 & 0xffff;
    ip = `${ip.slice(0, lastColon)}:${hi.toString(16)}:${lo.toString(16)}`;
  }

  const doubleParts = ip.split('::');
  if (doubleParts.length > 2) return null;

  const left = doubleParts[0] ? doubleParts[0].split(':') : [];
  const right = doubleParts.length === 2 && doubleParts[1] ? doubleParts[1].split(':') : [];

  const totalExplicit = left.length + right.length;
  if (doubleParts.length === 1 && totalExplicit !== 8) return null;
  if (doubleParts.length === 2 && totalExplicit > 7) return null;

  const missing = 8 - totalExplicit;
  const groupsStr = [...left, ...Array(missing).fill('0'), ...right];
  if (groupsStr.length !== 8) return null;

  const groups: number[] = [];
  for (const g of groupsStr) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    groups.push(Number.parseInt(g, 16));
  }
  return groups;
}

/**
 * Canonical form of an IP literal for equality checks: strips brackets,
 * unwraps IPv4-mapped IPv6 (::ffff:a.b.c.d -> a.b.c.d) and expands IPv6
 * groups so textual variants of the same address compare equal.
 * Returns null for anything that is not a parseable IP literal.
 */
export function canonicalizeIpAddress(rawIp: string): string | null {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!ip.includes(':')) {
    return parseIpv4ToUint32(ip) !== null ? ip : null;
  }
  const groups = expandIpv6ToGroups(ip);
  if (!groups) return null;
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return `${(groups[6] >>> 8) & 0xff}.${groups[6] & 0xff}.${(groups[7] >>> 8) & 0xff}.${groups[7] & 0xff}`;
  }
  return groups.map((g) => g.toString(16)).join(':');
}

export function isBlockedIpv6(rawIp: string, allowLoopback = false): boolean {
  const g = expandIpv6ToGroups(rawIp);
  if (!g) return true; // Fail-closed

  const allZero7 = g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0 && g[6] === 0;
  // :: (unspecified)
  if (allZero7 && g[7] === 0) return true;
  // ::1 (loopback)
  if (allZero7 && g[7] === 1) return !allowLoopback;

  // ::ffff:0:0/96 (IPv4-mapped IPv6)
  if (g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0xffff) {
    const v4 = `${(g[6] >>> 8) & 0xff}.${g[6] & 0xff}.${(g[7] >>> 8) & 0xff}.${g[7] & 0xff}`;
    return isBlockedIpv4(v4, allowLoopback);
  }
  // ::/96 (legacy IPv4-compatible IPv6)
  if (g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0) {
    return true;
  }
  // 64:ff9b::/96 or 64:ff9b:1::/48 (NAT64)
  if (g[0] === 0x0064 && g[1] === 0xff9b) return true;
  // 100::/64 (discard)
  if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return true;
  // 2001:db8::/32 (documentation)
  if (g[0] === 0x2001 && g[1] === 0x0db8) return true;
  // fc00::/7 (Unique Local Address)
  if ((g[0] & 0xfe00) === 0xfc00) return true;
  // fe80::/10 (Link-local)
  if ((g[0] & 0xffc0) === 0xfe80) return true;
  // fec0::/10 (Deprecated site-local)
  if ((g[0] & 0xffc0) === 0xfec0) return true;
  // ff00::/8 (Multicast)
  if ((g[0] & 0xff00) === 0xff00) return true;

  return false;
}

export function isBlockedIpAddress(ip: string, allowLoopback = false): boolean {
  const clean = ip.trim();
  if (!clean) return true;
  if (clean.includes(':')) return isBlockedIpv6(clean, allowLoopback);
  return isBlockedIpv4(clean, allowLoopback);
}

export function validateTargetHostname(
  hostname: string,
  allowLoopback = false,
): { ok: true; isIpLiteral: boolean } | { ok: false; code: 'INVALID_FORMAT' | 'SSRF_BLOCKED'; message: string } {
  const h = hostname.trim().toLowerCase();
  if (!h || h.length > 253) {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Domínio vazio ou inválido.' };
  }
  if (h.endsWith('.') || h.startsWith('.') || h.includes('..')) {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Domínio incompleto ou malformado.' };
  }
  if (BLOCKED_HOSTNAMES.has(h) || BLOCKED_HOSTNAME_SUFFIXES.some((s) => h.endsWith(s))) {
    if (allowLoopback && h === 'localhost') return { ok: true, isIpLiteral: false };
    return { ok: false, code: 'SSRF_BLOCKED', message: 'Endereço interno, local ou de infraestrutura bloqueado por política de segurança.' };
  }

  // IPv6 literal
  if (h.startsWith('[') && h.endsWith(']')) {
    if (isBlockedIpv6(h, allowLoopback)) {
      return { ok: false, code: 'SSRF_BLOCKED', message: 'Endereço IPv6 privado, reservado ou local bloqueado.' };
    }
    return { ok: true, isIpLiteral: true };
  }

  // Decimal/hex/octal obfuscated numeric IP literals (e.g., 2130706433, 0x7f000001, 0177.0.0.1)
  if (/^(?:0x[0-9a-f]+|\d+)$/i.test(h)) {
    return { ok: false, code: 'SSRF_BLOCKED', message: 'Formato numérico ofuscado de IP bloqueado por política de segurança.' };
  }

  // Standard IPv4 literal
  if (/^\d+(?:\.\d+){1,3}$/.test(h)) {
    if (parseIpv4ToUint32(h) === null || isBlockedIpv4(h, allowLoopback)) {
      return { ok: false, code: 'SSRF_BLOCKED', message: 'Endereço IPv4 privado, reservado, loopback ou de metadados bloqueado.' };
    }
    return { ok: true, isIpLiteral: true };
  }

  // Domain syntax check
  const labels = h.split('.');
  if (labels.length < 2) {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Domínio sem extensão válida (TLD ausente).' };
  }
  const tld = labels[labels.length - 1];
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(tld)) {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Extensão de domínio (TLD) inválida.' };
  }
  if (!labels.every((lbl) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(lbl))) {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Domínio contém caracteres inválidos.' };
  }
  return { ok: true, isIpLiteral: false };
}

function hasQueryCredentials(url: URL): boolean {
  const keys = ['username', 'user', 'password', 'pass', 'token', 'apikey', 'api_key', 'auth'];
  return keys.some((k) => url.searchParams.has(k));
}

function classifyNetworkError(err: unknown): {
  classification: SourceValidationClassification;
  title: string;
  message: string;
} {
  const e = err as { code?: string; name?: string; message?: string } | null;
  const code = String(e?.code || e?.name || '').toUpperCase();
  const msg = String(e?.message || '').toUpperCase();

  if (code === 'PINNED_CONNECTOR_UNAVAILABLE' || msg.includes('PINNED_CONNECTOR_UNAVAILABLE')) {
    return {
      classification: 'PINNED_CONNECTOR_UNAVAILABLE',
      title: 'Conector seguro indisponível',
      message: 'O runtime atual não garante conexão com IP fixado após resolução DNS; validação bloqueada em modo fail-closed.',
    };
  }
  if (code === 'ABORTERROR' || code === 'ETIMEDOUT' || code === 'TIMEOUT' || msg.includes('TIMEOUT') || msg.includes('ABORT')) {
    return {
      classification: 'TIMEOUT',
      title: 'Tempo limite excedido',
      message: 'O servidor não respondeu dentro do tempo máximo permitido para o teste de conexão.',
    };
  }
  if (code === 'ENOTFOUND' || code === 'NXDOMAIN' || msg.includes('NXDOMAIN') || msg.includes('ENOTFOUND')) {
    return {
      classification: 'DNS_NOT_FOUND',
      title: 'Domínio não encontrado',
      message: 'O domínio informado não existe no DNS público (NXDOMAIN). Confira o endereço com o provedor.',
    };
  }
  if (code === 'EAI_AGAIN' || code === 'SERVFAIL' || code === 'DNS_TEMP_FAILURE' || msg.includes('SERVFAIL') || msg.includes('EAI_AGAIN')) {
    return {
      classification: 'DNS_TEMP_FAILURE',
      title: 'Falha temporária de DNS',
      message: 'O servidor DNS retornou erro temporário ao resolver o domínio. Tente novamente em instantes.',
    };
  }
  if (code === 'ECONNREFUSED' || msg.includes('ECONNREFUSED') || msg.includes('CONNECTION REFUSED')) {
    return {
      classification: 'CONNECTION_REFUSED',
      title: 'Conexão recusada',
      message: 'O servidor recusou a conexão na porta informada (verifique HTTP/HTTPS e a porta configurada).',
    };
  }
  if (
    code.startsWith('CERT_') ||
    code.startsWith('ERR_TLS_') ||
    code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
    code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
    code === 'SELF_SIGNED_CERT_IN_CHAIN' ||
    msg.includes('CERTIFICATE') ||
    msg.includes('TLS') ||
    msg.includes('SSL') ||
    msg.includes('HANDSHAKE')
  ) {
    return {
      classification: 'TLS_CERTIFICATE_INVALID',
      title: 'Certificado TLS inválido',
      message: 'O certificado HTTPS do servidor é inválido, expirado, autoassinado ou não corresponde ao domínio.',
    };
  }
  return {
    classification: 'HTTP_INCOMPATIBLE',
    title: 'Falha de conectividade',
    message: 'Não foi possível concluir a comunicação HTTP com o servidor informado.',
  };
}

export function inspectM3uOrHlsPayload(text: string): {
  hasExtM3uHeader: boolean;
  isHlsManifest: boolean;
  extInfCount: number;
  hasValidIptvEntries: boolean;
} {
  const cleaned = text.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/);
  const firstNonEmpty = lines.find((l) => l.trim().length > 0)?.trim() || '';
  const hasExtM3uHeader = firstNonEmpty.toUpperCase().startsWith('#EXTM3U');

  if (!hasExtM3uHeader) {
    return { hasExtM3uHeader: false, isHlsManifest: false, extInfCount: 0, hasValidIptvEntries: false };
  }

  const isHlsManifest = HLS_DIRECTIVE_RE.test(cleaned);
  let extInfCount = 0;
  let iptvChannelEntries = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.toUpperCase().startsWith('#EXTINF:')) {
      extInfCount++;
      // An IPTV catalog entry typically has duration -1 or 0 with attributes/title after comma,
      // whereas an HLS media playlist has numeric segment duration + .ts/.m4s segment URLs.
      const payload = line.slice(8);
      const commaIdx = payload.indexOf(',');
      const titleAfterComma = commaIdx >= 0 ? payload.slice(commaIdx + 1).trim() : '';
      const hasIptvAttrs = /(?:tvg-id|tvg-name|tvg-logo|group-title)\s*=/i.test(payload);
      if (hasIptvAttrs || titleAfterComma.length > 0) {
        // Confirm a URL line follows
        for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
          const next = lines[j].trim();
          if (!next) continue;
          if (!next.startsWith('#')) {
            if (/^https?:\/\//i.test(next)) iptvChannelEntries++;
            break;
          }
        }
      }
    }
  }

  return {
    hasExtM3uHeader: true,
    isHlsManifest,
    extInfCount,
    hasValidIptvEntries: !isHlsManifest && iptvChannelEntries > 0,
  };
}

export async function validateSourceConnectionCore(
  req: SourceValidationRequest,
  transport: PinnedHttpTransport,
  options: ValidatorOptions = {},
  signal?: AbortSignal,
): Promise<SourceValidationResponse> {
  const tStart = Date.now();
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxProbeBytes = options.maxProbeBytes ?? DEFAULT_MAX_PROBE_BYTES;
  const maxAllowedContentLength = options.maxAllowedContentLengthBytes ?? DEFAULT_MAX_ALLOWED_CONTENT_LENGTH;
  const allowLoopback = options.allowLoopbackForControlledTestOnly === true;

  const steps: DiagnosticStep[] = [];
  const finish = (
    success: boolean,
    classification: SourceValidationClassification,
    title: string,
    message: string,
    extra: Partial<SourceValidationResponse> = {},
  ): SourceValidationResponse => ({
    success,
    classification,
    title,
    message,
    elapsedMs: Date.now() - tStart,
    httpStatus: extra.httpStatus ?? null,
    contentType: extra.contentType ?? null,
    redirectCount: extra.redirectCount ?? 0,
    bytesRead: extra.bytesRead ?? 0,
    steps,
    detectedCapabilities: extra.detectedCapabilities ?? {},
    ...(extra.resolvedShortUrl ? { resolvedShortUrl: extra.resolvedShortUrl } : {}),
    sanitizedTarget: extra.sanitizedTarget ?? '<NAO_IDENTIFICADO>',
  });

  // 1. Construct & validate initial URL strictly
  let initialUrlStr = '';
  const preferredScheme = req.scheme === 'https' ? 'https' : 'http';

  if (req.mode === 'XTREAM') {
    const rawEndpoint = (req.endpoint || '').trim();
    const username = (req.username || '').trim();
    const password = req.password || '';
    if (!rawEndpoint || !username || !password) {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Endpoint, usuário e senha são obrigatórios para o teste Xtream.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Informe domínio/endpoint, usuário e senha Xtream.');
    }
    const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawEndpoint)
      ? rawEndpoint
      : `${preferredScheme}://${rawEndpoint.replace(/^\/+/, '')}`;
    let parsedEp: URL;
    try {
      parsedEp = new URL(withScheme);
    } catch {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Endereço do servidor Xtream inválido.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Endereço do servidor Xtream inválido.');
    }
    if (parsedEp.protocol !== 'http:' && parsedEp.protocol !== 'https:') {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Apenas HTTP e HTTPS são aceitos.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Utilize apenas protocolo HTTP ou HTTPS.');
    }
    if (parsedEp.username || parsedEp.password) {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Não inclua credenciais dentro do endpoint Xtream.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Não inclua credenciais na URL do servidor Xtream.');
    }
    if (req.port !== undefined) {
      if (!Number.isInteger(req.port) || req.port < 1 || req.port > 65535) {
        steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Porta fora do intervalo 1..65535.' });
        return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Porta personalizada inválida.');
      }
      parsedEp.port = String(req.port);
    }
    const basePath = parsedEp.pathname.replace(/\/(?:get|player_api)\.php$/i, '').replace(/\/+$/, '');
    const apiUrl = new URL(`${parsedEp.origin}${basePath}/player_api.php`);
    apiUrl.searchParams.set('username', username);
    apiUrl.searchParams.set('password', password);
    initialUrlStr = apiUrl.href;
  } else {
    const rawUrl = (req.url || '').trim();
    if (!rawUrl || /[\x00-\x1f\x7f\s]/.test(rawUrl)) {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'URL vazia ou com caracteres inválidos.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Informe uma URL válida.');
    }
    const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)
      ? rawUrl
      : `${preferredScheme}://${rawUrl.replace(/^\/+/, '')}`;
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(withScheme);
    } catch {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Sintaxe de URL inválida.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Sintaxe de URL inválida.');
    }
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Somente HTTP e HTTPS são permitidos.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Somente HTTP e HTTPS são permitidos.');
    }
    if (parsedUrl.username || parsedUrl.password) {
      steps.push({ step: 'FORMAT', label: 'Formato da entrada', status: 'FAIL', code: 'INVALID_FORMAT', message: 'Credenciais embutidas no formato user:pass@host não são aceitas.' });
      return finish(false, 'INVALID_FORMAT', 'Formato inválido', 'Não utilize credenciais no formato user:pass@host.');
    }
    initialUrlStr = parsedUrl.href;
  }

  let currentUrl = new URL(initialUrlStr);
  const initialOrigin = currentUrl.origin;
  const initialHasCreds = req.mode === 'XTREAM' || hasQueryCredentials(currentUrl);
  const sanitizedInitial = sanitizeTargetForLog(currentUrl.href);

  steps.push({
    step: 'FORMAT',
    label: 'Formato da URL',
    status: 'PASS',
    code: 'FORMAT_VALID',
    message: `Formato válido (${currentUrl.protocol.replace(':', '').toUpperCase()}).`,
  });

  // 2. Hop loop with strict SSRF, DNS rebinding protection, IP pinning, no HTTPS->HTTP downgrade, no cross-origin cred forwarding
  let redirectCount = 0;
  let lastResponse: PinnedHttpResponse | null = null;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    if (signal?.aborted) {
      steps.push({ step: 'NETWORK', label: 'Conectividade', status: 'FAIL', code: 'TIMEOUT', message: 'Requisição cancelada.' });
      return finish(false, 'TIMEOUT', 'Teste cancelado', 'A validação foi cancelada.', { sanitizedTarget: sanitizedInitial, redirectCount });
    }

    const hostCheck = validateTargetHostname(currentUrl.hostname, allowLoopback);
    if (!hostCheck.ok) {
      steps.push({
        step: hop === 0 ? 'SSRF' : `REDIRECT_${hop}`,
        label: hop === 0 ? 'Segurança do destino' : `Validação de redirecionamento #${hop}`,
        status: 'FAIL',
        code: hostCheck.code,
        message: hostCheck.message,
      });
      return finish(
        false,
        hostCheck.code,
        hostCheck.code === 'SSRF_BLOCKED' ? 'Destino bloqueado por segurança (SSRF)' : 'Formato inválido',
        hostCheck.message,
        { sanitizedTarget: sanitizeTargetForLog(currentUrl.href), redirectCount },
      );
    }

    // DNS Resolution + IP Validation (re-executed on every hop; IP is pinned for connection)
    let resolvedIps: string[];
    if (hostCheck.isIpLiteral) {
      resolvedIps = [currentUrl.hostname.replace(/^\[|\]$/g, '')];
    } else {
      try {
        const dnsRes = await transport.resolveDns(currentUrl.hostname, signal);
        resolvedIps = (dnsRes?.ips || []).filter(Boolean);
      } catch (err) {
        const mapped = classifyNetworkError(err);
        steps.push({
          step: hop === 0 ? 'DNS' : `DNS_HOP_${hop}`,
          label: 'Resolução DNS',
          status: 'FAIL',
          code: mapped.classification,
          message: mapped.message,
        });
        return finish(false, mapped.classification, mapped.title, mapped.message, {
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }
      if (resolvedIps.length === 0) {
        steps.push({
          step: hop === 0 ? 'DNS' : `DNS_HOP_${hop}`,
          label: 'Resolução DNS',
          status: 'FAIL',
          code: 'DNS_NOT_FOUND',
          message: 'Nenhum endereço IP público encontrado para o domínio.',
        });
        return finish(false, 'DNS_NOT_FOUND', 'Domínio não encontrado', 'Nenhum endereço IP foi retornado pelo DNS.', {
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }
    }

    // Reject if ANY resolved IP belongs to a private/local/reserved/metadata range (defense against dual-record DNS rebinding)
    const blockedIp = resolvedIps.find((ip) => isBlockedIpAddress(ip, allowLoopback));
    if (blockedIp) {
      steps.push({
        step: hop === 0 ? 'SSRF_DNS' : `SSRF_DNS_HOP_${hop}`,
        label: 'Validação anti-SSRF / DNS',
        status: 'FAIL',
        code: 'SSRF_BLOCKED',
        message: 'O domínio resolveu para endereço interno, privado ou reservado e foi bloqueado.',
      });
      return finish(
        false,
        'SSRF_BLOCKED',
        'Destino bloqueado por segurança (SSRF)',
        'O destino resolveu para um endereço interno ou reservado e não pode ser acessado.',
        { sanitizedTarget: sanitizeTargetForLog(currentUrl.href), redirectCount },
      );
    }

    const pinnedIp = resolvedIps[0];
    if (hop === 0) {
      steps.push({
        step: 'DNS',
        label: 'Resolução DNS e proteção SSRF',
        status: 'PASS',
        code: 'DNS_AND_SSRF_OK',
        message: 'Domínio resolvido para endereço público validado com IP fixado.',
      });
    }

    // Dial strictly to pinnedIp with normal TLS verification for currentUrl.hostname
    const scheme: 'http' | 'https' = currentUrl.protocol === 'https:' ? 'https' : 'http';
    const port = currentUrl.port ? Number(currentUrl.port) : scheme === 'https' ? 443 : 80;
    const pathWithQuery = `${currentUrl.pathname || '/'}${currentUrl.search || ''}`;

    let httpRes: PinnedHttpResponse;
    try {
      httpRes = await transport.requestPinned({
        scheme,
        hostname: currentUrl.hostname,
        pinnedIp,
        port,
        pathWithQuery,
        timeoutMs,
        maxBytes: maxProbeBytes,
        signal,
      });
    } catch (err) {
      const mapped = classifyNetworkError(err);
      steps.push({
        step: hop === 0 ? 'HTTP' : `HTTP_HOP_${hop}`,
        label: scheme === 'https' ? 'Conexão TLS / HTTP' : 'Conexão HTTP',
        status: 'FAIL',
        code: mapped.classification,
        message: mapped.message,
      });
      return finish(false, mapped.classification, mapped.title, mapped.message, {
        sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
        redirectCount,
      });
    }

    // Verify pinned IP enforcement contract (fail-closed against unpinned
    // transport). Compare canonical forms so textual IPv6 variants and
    // IPv4-mapped forms of the same address do not false-positive, while a
    // genuinely different connected IP still blocks.
    const canonicalConnected = canonicalizeIpAddress(httpRes.connectedIp);
    const canonicalPinned = canonicalizeIpAddress(pinnedIp);
    if (!canonicalConnected || !canonicalPinned || canonicalConnected !== canonicalPinned) {
      steps.push({
        step: 'IP_PIN',
        label: 'Garantia de IP fixado',
        status: 'FAIL',
        code: 'SSRF_BLOCKED',
        message: 'O IP conectado divergiu do IP validado no DNS (proteção anti-rebinding acionada).',
      });
      return finish(
        false,
        'SSRF_BLOCKED',
        'Proteção contra DNS rebinding acionada',
        'A conexão foi interrompida porque o destino conectado não correspondeu ao endereço validado.',
        { sanitizedTarget: sanitizeTargetForLog(currentUrl.href), redirectCount },
      );
    }

    // Handle HTTP redirects manually with strict security policies
    if (httpRes.status >= 300 && httpRes.status < 400) {
      const locationRaw = httpRes.headers['location'];
      if (!locationRaw) {
        steps.push({ step: 'REDIRECT', label: 'Redirecionamento', status: 'FAIL', code: 'INVALID_REDIRECT', message: 'Resposta 3xx sem cabeçalho Location.' });
        return finish(false, 'INVALID_REDIRECT', 'Redirecionamento inválido', 'O servidor retornou redirecionamento sem destino válido.', {
          httpStatus: httpRes.status,
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }
      if (redirectCount >= maxRedirects) {
        steps.push({ step: 'REDIRECT', label: 'Redirecionamento', status: 'FAIL', code: 'INVALID_REDIRECT', message: `Limite máximo de ${maxRedirects} redirecionamentos excedido.` });
        return finish(false, 'INVALID_REDIRECT', 'Excesso de redirecionamentos', `A URL excedeu o limite seguro de ${maxRedirects} redirecionamentos.`, {
          httpStatus: httpRes.status,
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(locationRaw, currentUrl);
      } catch {
        steps.push({ step: 'REDIRECT', label: 'Redirecionamento', status: 'FAIL', code: 'INVALID_REDIRECT', message: 'Cabeçalho Location malformado.' });
        return finish(false, 'INVALID_REDIRECT', 'Redirecionamento inválido', 'O destino do redirecionamento é inválido.', {
          httpStatus: httpRes.status,
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }

      if (nextUrl.protocol !== 'http:' && nextUrl.protocol !== 'https:') {
        steps.push({ step: 'REDIRECT', label: 'Redirecionamento', status: 'FAIL', code: 'INVALID_REDIRECT', message: 'Redirecionamento para protocolo não HTTP(S) bloqueado.' });
        return finish(false, 'INVALID_REDIRECT', 'Redirecionamento inválido', 'Redirecionamento para protocolo não permitido.', {
          httpStatus: httpRes.status,
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }

      // Block silent HTTPS -> HTTP downgrade
      if (currentUrl.protocol === 'https:' && nextUrl.protocol === 'http:') {
        steps.push({
          step: 'REDIRECT_SECURITY',
          label: 'Segurança de redirecionamento',
          status: 'FAIL',
          code: 'REDIRECT_DOWNGRADE_BLOCKED',
          message: 'Downgrade de HTTPS para HTTP bloqueado por política de segurança.',
        });
        return finish(
          false,
          'REDIRECT_DOWNGRADE_BLOCKED',
          'Downgrade HTTPS → HTTP bloqueado',
          'O servidor tentou redirecionar uma conexão HTTPS para HTTP inseguro.',
          { httpStatus: httpRes.status, sanitizedTarget: sanitizeTargetForLog(currentUrl.href), redirectCount },
        );
      }

      // Block automatic cross-origin credential forwarding in M3U/XTREAM mode
      if (req.mode !== 'SHORT_URL' && initialHasCreds && nextUrl.origin !== initialOrigin) {
        steps.push({
          step: 'REDIRECT_SECURITY',
          label: 'Proteção de credenciais',
          status: 'FAIL',
          code: 'REDIRECT_CROSS_ORIGIN_CREDENTIALS_BLOCKED',
          message: 'Redirecionamento para outro domínio com credenciais foi bloqueado automaticamente.',
        });
        return finish(
          false,
          'REDIRECT_CROSS_ORIGIN_CREDENTIALS_BLOCKED',
          'Redirecionamento de credenciais bloqueado',
          'Por segurança, credenciais não são encaminhadas automaticamente para outro domínio.',
          { httpStatus: httpRes.status, sanitizedTarget: sanitizeTargetForLog(currentUrl.href), redirectCount },
        );
      }

      if (nextUrl.username || nextUrl.password) {
        steps.push({ step: 'REDIRECT_SECURITY', label: 'Proteção de credenciais', status: 'FAIL', code: 'INVALID_REDIRECT', message: 'Redirecionamento com credenciais user:pass@host bloqueado.' });
        return finish(false, 'INVALID_REDIRECT', 'Redirecionamento inválido', 'Destino com credenciais embutidas no host não é permitido.', {
          httpStatus: httpRes.status,
          sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
          redirectCount,
        });
      }

      redirectCount += 1;
      currentUrl = nextUrl;
      continue;
    }

    lastResponse = httpRes;
    break;
  }

  if (!lastResponse) {
    return finish(false, 'INVALID_REDIRECT', 'Redirecionamento incompleto', 'Não foi possível alcançar o destino final.', {
      sanitizedTarget: sanitizeTargetForLog(currentUrl.href),
      redirectCount,
    });
  }

  const finalSanitized = sanitizeTargetForLog(currentUrl.href);
  const contentType = lastResponse.headers['content-type'] || null;
  const declaredLen = lastResponse.headers['content-length'] ? Number(lastResponse.headers['content-length']) : null;

  if (declaredLen !== null && Number.isFinite(declaredLen) && declaredLen > maxAllowedContentLength) {
    steps.push({
      step: 'SIZE',
      label: 'Tamanho da resposta',
      status: 'FAIL',
      code: 'RESPONSE_TOO_LARGE',
      message: `Resposta declarada (${Math.round(declaredLen / (1024 * 1024))} MB) excede o limite seguro permitido.`,
    });
    return finish(
      false,
      'RESPONSE_TOO_LARGE',
      'Resposta excessivamente grande',
      'O servidor declarou uma resposta acima do limite máximo suportado pelo validador.',
      { httpStatus: lastResponse.status, contentType, bytesRead: lastResponse.bodyBytes.byteLength, redirectCount, sanitizedTarget: finalSanitized },
    );
  }

  // HTTP Auth / Status checks
  if (lastResponse.status === 401 || lastResponse.status === 403) {
    steps.push({
      step: 'HTTP',
      label: 'Resposta HTTP',
      status: 'FAIL',
      code: 'CREDENTIALS_REJECTED',
      message: `Servidor rejeitou acesso com HTTP ${lastResponse.status}.`,
    });
    return finish(
      false,
      'CREDENTIALS_REJECTED',
      'Credenciais rejeitadas',
      `O servidor recusou a autenticação (HTTP ${lastResponse.status}). Verifique usuário, senha e validade da conta.`,
      { httpStatus: lastResponse.status, contentType, bytesRead: lastResponse.bodyBytes.byteLength, redirectCount, sanitizedTarget: finalSanitized },
    );
  }

  if (lastResponse.status < 200 || lastResponse.status >= 300) {
    steps.push({
      step: 'HTTP',
      label: 'Resposta HTTP',
      status: 'FAIL',
      code: 'HTTP_INCOMPATIBLE',
      message: `Servidor retornou código HTTP ${lastResponse.status}.`,
    });
    return finish(
      false,
      'HTTP_INCOMPATIBLE',
      'Resposta HTTP incompatível',
      `O servidor respondeu com status HTTP ${lastResponse.status}.`,
      { httpStatus: lastResponse.status, contentType, bytesRead: lastResponse.bodyBytes.byteLength, redirectCount, sanitizedTarget: finalSanitized },
    );
  }

  steps.push({
    step: 'HTTP',
    label: 'Resposta HTTP',
    status: 'PASS',
    code: 'HTTP_200_OK',
    message: `HTTP ${lastResponse.status} recebido${redirectCount > 0 ? ` após ${redirectCount} redirecionamento(s) validado(s)` : ''}.`,
  });

  // Never treat oversized non-M3U / non-JSON responses blindly
  if (req.mode === 'XTREAM' && lastResponse.exceededMaxBytes) {
    steps.push({
      step: 'SIZE',
      label: 'Tamanho da resposta API',
      status: 'FAIL',
      code: 'RESPONSE_TOO_LARGE',
      message: 'A resposta da API Xtream excedeu o tamanho máximo permitido para metadados.',
    });
    return finish(
      false,
      'RESPONSE_TOO_LARGE',
      'Resposta excessivamente grande',
      'O endpoint Xtream retornou um corpo maior que o limite seguro para autenticação JSON.',
      { httpStatus: lastResponse.status, contentType, bytesRead: lastResponse.bodyBytes.byteLength, redirectCount, sanitizedTarget: finalSanitized },
    );
  }

  const bodyText = new TextDecoder('utf-8', { fatal: false }).decode(lastResponse.bodyBytes);

  // 3. Mode-specific content inspection
  if (req.mode === 'XTREAM') {
    let parsedJson: Record<string, unknown> | null = null;
    try {
      const raw = JSON.parse(bodyText);
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) parsedJson = raw as Record<string, unknown>;
    } catch {
      parsedJson = null;
    }

    if (!parsedJson || (!('user_info' in parsedJson) && !('server_info' in parsedJson))) {
      steps.push({
        step: 'XTREAM_API',
        label: 'Validação da API Xtream',
        status: 'FAIL',
        code: 'HTTP_INCOMPATIBLE',
        message: 'A resposta não corresponde ao contrato JSON da API Xtream (player_api.php).',
      });
      return finish(
        false,
        'HTTP_INCOMPATIBLE',
        'Resposta incompatível com API Xtream',
        'O servidor respondeu HTTP 200, mas o conteúdo não é uma resposta válida de player_api.php.',
        { httpStatus: lastResponse.status, contentType, bytesRead: lastResponse.bodyBytes.byteLength, redirectCount, sanitizedTarget: finalSanitized },
      );
    }

    const userInfo = (parsedJson.user_info && typeof parsedJson.user_info === 'object' ? parsedJson.user_info : null) as Record<string, unknown> | null;
    const authVal = userInfo?.auth;
    const statusStr = typeof userInfo?.status === 'string' ? userInfo.status : null;
    const maxCons = userInfo?.max_connections != null ? String(userInfo.max_connections) : null;
    const allowedFormats = Array.isArray(userInfo?.allowed_output_formats)
      ? userInfo.allowed_output_formats.filter((x): x is string => typeof x === 'string').slice(0, 8)
      : [];

    steps.push({
      step: 'XTREAM_API',
      label: 'API Xtream acessível',
      status: 'PASS',
      code: 'XTREAM_API_REACHABLE',
      message: 'Endpoint player_api.php acessível e retornou JSON válido.',
    });

    const isAuthed = authVal === 1 || authVal === '1' || authVal === true;
    const statusBlocked = statusStr !== null && ['expired', 'disabled', 'banned'].includes(statusStr.toLowerCase());

    if (!isAuthed || statusBlocked) {
      steps.push({
        step: 'XTREAM_AUTH',
        label: 'Autenticação Xtream',
        status: 'FAIL',
        code: 'CREDENTIALS_REJECTED',
        message: statusBlocked
          ? `Conta Xtream inativa no provedor (status: ${statusStr}).`
          : 'Usuário ou senha rejeitados pela API Xtream (auth=0).',
      });
      return finish(
        false,
        'CREDENTIALS_REJECTED',
        'Credenciais Xtream rejeitadas',
        statusBlocked
          ? `A API Xtream está acessível, mas a conta retornou status "${statusStr}".`
          : 'A API Xtream está acessível, mas recusou o usuário ou senha informados.',
        {
          httpStatus: lastResponse.status,
          contentType,
          bytesRead: lastResponse.bodyBytes.byteLength,
          redirectCount,
          sanitizedTarget: finalSanitized,
          detectedCapabilities: {
            xtreamApiReachable: true,
            xtreamAuthConfirmed: false,
            xtreamStatus: statusStr,
            xtreamMaxConnections: maxCons,
            xtreamAllowedFormats: allowedFormats,
          },
        },
      );
    }

    steps.push({
      step: 'XTREAM_AUTH',
      label: 'Autenticação Xtream confirmada',
      status: 'PASS',
      code: 'XTREAM_AUTH_CONFIRMED',
      message: `Autenticação confirmada${statusStr ? ` (status: ${statusStr})` : ''}.`,
    });

    return finish(
      true,
      'XTREAM_AUTH_CONFIRMED',
      'API Xtream acessível e autenticada',
      'Conexão validada com sucesso. Nenhum dado foi salvo automaticamente.',
      {
        httpStatus: lastResponse.status,
        contentType,
        bytesRead: lastResponse.bodyBytes.byteLength,
        redirectCount,
        sanitizedTarget: finalSanitized,
        detectedCapabilities: {
          xtreamApiReachable: true,
          xtreamAuthConfirmed: true,
          xtreamStatus: statusStr,
          xtreamMaxConnections: maxCons,
          xtreamAllowedFormats: allowedFormats,
        },
      },
    );
  }

  // M3U or SHORT_URL final inspection
  const inspection = inspectM3uOrHlsPayload(bodyText);
  const xtreamCompatible =
    /\/(?:get|player_api)\.php$/i.test(currentUrl.pathname) &&
    currentUrl.searchParams.getAll('username').length === 1 &&
    currentUrl.searchParams.getAll('password').length === 1;

  const shortValidDestination =
    inspection.hasExtM3uHeader && !inspection.isHlsManifest && inspection.hasValidIptvEntries;

  const shortResult: ResolvedShortUrlResult | undefined =
    req.mode === 'SHORT_URL'
      ? {
          finalScheme: currentUrl.protocol === 'https:' ? 'https' : 'http',
          finalHost: currentUrl.hostname,
          finalPort: currentUrl.port || '',
          finalPath: currentUrl.pathname,
          redirectCount,
          detectedKind: inspection.isHlsManifest
            ? 'HLS_MANIFEST'
            : inspection.hasValidIptvEntries
              ? xtreamCompatible
                ? 'XTREAM_COMPATIBLE_M3U'
                : 'M3U_PLAYLIST'
              : 'UNKNOWN',
          ...(shortValidDestination ? { confirmedDestinationUrl: currentUrl.href } : {}),
          xtreamConversionAvailable: shortValidDestination && xtreamCompatible,
        }
      : undefined;

  if (!inspection.hasExtM3uHeader) {
    // Check if body looks like an oversized non-M3U payload
    if (lastResponse.exceededMaxBytes) {
      steps.push({
        step: 'SIZE',
        label: 'Tamanho e assinatura da resposta',
        status: 'FAIL',
        code: 'RESPONSE_TOO_LARGE',
        message: 'Resposta excedeu o limite seguro sem apresentar cabeçalho #EXTM3U.',
      });
      return finish(
        false,
        'RESPONSE_TOO_LARGE',
        'Resposta excessivamente grande',
        'O destino retornou um fluxo grande sem cabeçalho #EXTM3U válido.',
        {
          httpStatus: lastResponse.status,
          contentType,
          bytesRead: lastResponse.bodyBytes.byteLength,
          redirectCount,
          sanitizedTarget: finalSanitized,
          detectedCapabilities: { hasExtM3uHeader: false },
          ...(shortResult ? { resolvedShortUrl: shortResult } : {}),
        },
      );
    }

    steps.push({
      step: 'PLAYLIST',
      label: 'Estrutura M3U',
      status: 'FAIL',
      code: 'PLAYLIST_INVALID',
      message: 'Cabeçalho #EXTM3U não encontrado no início da resposta.',
    });
    return finish(
      false,
      'PLAYLIST_INVALID',
      'Playlist M3U inválida',
      'O servidor respondeu HTTP 200, mas o conteúdo não inicia com #EXTM3U (pode ser página HTML ou erro do provedor).',
      {
        httpStatus: lastResponse.status,
        contentType,
        bytesRead: lastResponse.bodyBytes.byteLength,
        redirectCount,
        sanitizedTarget: finalSanitized,
        detectedCapabilities: { hasExtM3uHeader: false, extInfCountSampled: 0 },
        ...(shortResult ? { resolvedShortUrl: shortResult } : {}),
      },
    );
  }

  if (inspection.isHlsManifest) {
    steps.push({
      step: 'PLAYLIST',
      label: 'Classificação do conteúdo',
      status: 'WARN',
      code: 'HLS_MANIFEST_DETECTED',
      message: 'Detectado manifesto de stream HLS (#EXT-X-*), não uma lista de catálogo IPTV M3U.',
    });
    return finish(
      false,
      'HLS_MANIFEST_DETECTED',
      'Manifesto HLS identificado (não é catálogo M3U)',
      'A URL aponta para um manifesto de reprodução HLS individual (#EXT-X-STREAM-INF / #EXT-X-TARGETDURATION), e não para uma playlist de catálogo IPTV.',
      {
        httpStatus: lastResponse.status,
        contentType,
        bytesRead: lastResponse.bodyBytes.byteLength,
        redirectCount,
        sanitizedTarget: finalSanitized,
        detectedCapabilities: {
          hasExtM3uHeader: true,
          isHlsManifest: true,
          extInfCountSampled: inspection.extInfCount,
        },
        ...(shortResult ? { resolvedShortUrl: shortResult } : {}),
      },
    );
  }

  if (!inspection.hasValidIptvEntries) {
    steps.push({
      step: 'PLAYLIST',
      label: 'Registros da playlist',
      status: 'FAIL',
      code: 'PLAYLIST_INVALID',
      message: 'Cabeçalho #EXTM3U encontrado, mas sem registros #EXTINF + URL válidos na amostra inicial.',
    });
    return finish(
      false,
      'PLAYLIST_INVALID',
      'Playlist vazia ou incompleta',
      'O servidor retornou #EXTM3U sem entradas de canais/VOD válidas na amostra inicial.',
      {
        httpStatus: lastResponse.status,
        contentType,
        bytesRead: lastResponse.bodyBytes.byteLength,
        redirectCount,
        sanitizedTarget: finalSanitized,
        detectedCapabilities: {
          hasExtM3uHeader: true,
          isHlsManifest: false,
          extInfCountSampled: inspection.extInfCount,
        },
        ...(shortResult ? { resolvedShortUrl: shortResult } : {}),
      },
    );
  }

  steps.push({
    step: 'PLAYLIST',
    label: 'Playlist M3U validada',
    status: 'PASS',
    code: 'M3U_PLAYLIST_VALID',
    message: `#EXTM3U válido confirmado com ${inspection.extInfCount} registro(s) na amostra inicial${xtreamCompatible ? ' (compatível com conversão Xtream)' : ''}.`,
  });

  return finish(
    true,
    'M3U_PLAYLIST_VALID',
    req.mode === 'SHORT_URL' ? 'URL encurtada resolvida e playlist M3U validada' : 'Playlist M3U válida',
    req.mode === 'SHORT_URL'
      ? 'Destino resolvido com segurança. Revise o resumo sanitizado e confirme antes de salvar.'
      : 'Conexão e cabeçalho #EXTM3U validados com sucesso. Nenhuma alteração foi salva.',
    {
      httpStatus: lastResponse.status,
      contentType,
      bytesRead: lastResponse.bodyBytes.byteLength,
      redirectCount,
      sanitizedTarget: finalSanitized,
      detectedCapabilities: {
        hasExtM3uHeader: true,
        isHlsManifest: false,
        extInfCountSampled: inspection.extInfCount,
        xtreamConversionCandidate: xtreamCompatible,
      },
      ...(shortResult ? { resolvedShortUrl: shortResult } : {}),
    },
  );
}
