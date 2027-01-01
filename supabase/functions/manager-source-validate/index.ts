import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.116.0";
import {
  decodeHttpChunkedBody,
  canonicalizeIpAddress,
  validateSourceConnectionCore,
  type PinnedHttpResponse,
  type PinnedHttpTransport,
  type SourceProbeMode,
  type SourceValidationRequest,
} from "../_shared/source-connection-validator.ts";

/**
 * Authenticated Manager Source Connection Validator (Gate ADM-M3U-02).
 *
 * Strictly read-only: NEVER writes to database, Vault, or active device sources.
 * Enforces:
 * - Authenticated active manager JWT (MASTER or ADMIN via rpc_manager_access_profile).
 * - Explicit Origin allowlist + Vary: Origin + Cache-Control: no-store.
 * - Per-manager & per-IP sliding-window rate limiting.
 * - 8 KB request body cap.
 * - IP-pinned TCP/TLS HTTP/1.1 connection (Deno.resolveDns -> Deno.connect to the
 *   validated IP -> Deno.startTls with the original hostname for SNI/certificate
 *   verification; Deno.connectTls has no `servername` option in its official
 *   contract, so it cannot pin an IP while verifying TLS for a domain)
 *   with ZERO unpinned fetch() fallback (fails closed with PINNED_CONNECTOR_UNAVAILABLE if
 *   pinned sockets are unavailable in the hosting runtime).
 */

const ALLOWED_ORIGINS = new Set([
  "https://xandeflix.vercel.app",
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "https://localhost",
]);

const MAX_BODY_BYTES = 8 * 1024;
const RATE_WINDOW_MS = 60_000;
const MAX_REQ_PER_MANAGER_MIN = 15;
const MAX_REQ_PER_IP_MIN = 30;
const rateBuckets = new Map<string, number[]>();

function checkRateLimit(bucketKey: string, limit: number): boolean {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const timestamps = (rateBuckets.get(bucketKey) || []).filter((ts) => ts > cutoff);
  if (timestamps.length >= limit) {
    rateBuckets.set(bucketKey, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);
  if (rateBuckets.size > 2000) {
    for (const [k, arr] of rateBuckets.entries()) {
      if (arr.every((ts) => ts <= cutoff)) rateBuckets.delete(k);
    }
  }
  return true;
}

function buildHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

async function readBoundedBody(req: Request, maxBytes: number): Promise<string> {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new Error("BODY_TOO_LARGE");
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder().decode(merged);
}

export function createDenoPinnedTransport(): PinnedHttpTransport {
  return {
    async resolveDns(hostname: string): Promise<{ ips: string[] }> {
      if (typeof Deno?.resolveDns !== "function") {
        const err = new Error("PINNED_CONNECTOR_UNAVAILABLE");
        (err as { code?: string }).code = "PINNED_CONNECTOR_UNAVAILABLE";
        throw err;
      }
      const ips: string[] = [];
      let lastErr: unknown = null;
      for (const recordType of ["A", "AAAA"] as const) {
        try {
          const found = await Deno.resolveDns(hostname, recordType);
          for (const ip of found) {
            if (typeof ip === "string" && ip.trim()) ips.push(ip.trim());
          }
        } catch (err) {
          lastErr = err;
        }
      }
      if (ips.length === 0 && lastErr) throw lastErr;
      return { ips };
    },

    async requestPinned({ scheme, hostname, pinnedIp, port, pathWithQuery, timeoutMs, maxBytes, signal }): Promise<PinnedHttpResponse> {
      if (typeof Deno?.connect !== "function" || (scheme === "https" && typeof Deno?.startTls !== "function")) {
        const err = new Error("PINNED_CONNECTOR_UNAVAILABLE");
        (err as { code?: string }).code = "PINNED_CONNECTOR_UNAVAILABLE";
        throw err;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(new Error("TIMEOUT")), timeoutMs);
      const onParentAbort = () => controller.abort(new Error("ABORTED"));
      signal?.addEventListener("abort", onParentAbort, { once: true });

      // Race a promise against timeout/abort; if the abort wins, close any
      // socket that still resolves afterwards so it cannot leak orphaned.
      const raceAbort = async <T,>(promise: Promise<T>, onLate?: (value: T) => void): Promise<T> => {
        let abortWon = false;
        promise.then(
          (value) => { if (abortWon) onLate?.(value); },
          () => { /* rejection is surfaced by the race below */ },
        );
        try {
          return await Promise.race([
            promise,
            new Promise<never>((_, reject) => {
              if (controller.signal.aborted) reject(new Error("TIMEOUT"));
              else controller.signal.addEventListener("abort", () => reject(new Error("TIMEOUT")), { once: true });
            }),
          ]);
        } catch (err) {
          abortWon = true;
          throw err;
        }
      };

      let conn: Deno.Conn | null = null;
      try {
        // Dial the exact IP validated against SSRF/DNS-rebinding. For HTTPS,
        // upgrade that pinned socket with startTls using the original
        // hostname, so SNI and certificate verification target the domain
        // (never disabled) without a second DNS resolution.
        const rawConn = await raceAbort(
          Deno.connect({ hostname: pinnedIp, port }),
          (late) => { try { late.close(); } catch { /* noop */ } },
        );
        conn = rawConn;

        // Evidence from the real socket, not a copy of the expected IP.
        const remote = rawConn.remoteAddr as Deno.NetAddr;
        const actualConnectedIp = typeof remote?.hostname === "string" ? remote.hostname : "";
        const canonicalActual = canonicalizeIpAddress(actualConnectedIp);
        const canonicalPinned = canonicalizeIpAddress(pinnedIp);
        if (!canonicalActual || !canonicalPinned || canonicalActual !== canonicalPinned) {
          const err = new Error("IP_PIN_MISMATCH");
          (err as { code?: string }).code = "IP_PIN_MISMATCH";
          throw err;
        }
        const connectedIp = canonicalActual;

        if (scheme === "https") {
          conn = await raceAbort(
            Deno.startTls(rawConn, { hostname, alpnProtocols: ["http/1.1"] }),
            (late) => { try { late.close(); } catch { /* noop */ } },
          );
        }

        const hostHeader = (scheme === "http" && port === 80) || (scheme === "https" && port === 443)
          ? hostname
          : `${hostname}:${port}`;
        const rawReq =
          `GET ${pathWithQuery} HTTP/1.1\r\n` +
          `Host: ${hostHeader}\r\n` +
          `User-Agent: XandeflixAdminValidator/1.0\r\n` +
          `Accept: */*\r\n` +
          `Accept-Encoding: identity\r\n` +
          `Connection: close\r\n\r\n`;

        const encodedReq = new TextEncoder().encode(rawReq);
        let written = 0;
        while (written < encodedReq.byteLength) {
          written += await conn.write(encodedReq.subarray(written));
        }

        const maxRawBuffer = maxBytes + 16 * 1024;
        const chunks: Uint8Array[] = [];
        let totalRaw = 0;
        const scratch = new Uint8Array(8192);
        let exceededMaxBytes = false;

        while (true) {
          if (controller.signal.aborted) throw new Error("TIMEOUT");
          const n = await Promise.race([
            conn.read(scratch),
            new Promise<never>((_, reject) => {
              controller.signal.addEventListener("abort", () => reject(new Error("TIMEOUT")), { once: true });
            }),
          ]);
          if (n === null) break;
          const slice = scratch.slice(0, n);
          totalRaw += n;
          if (totalRaw <= maxRawBuffer) {
            chunks.push(slice);
          } else {
            exceededMaxBytes = true;
            break;
          }
        }

        const rawBytes = new Uint8Array(chunks.reduce((acc, c) => acc + c.byteLength, 0));
        let off = 0;
        for (const c of chunks) {
          rawBytes.set(c, off);
          off += c.byteLength;
        }

        // Split HTTP headers and body at \r\n\r\n
        let sepIdx = -1;
        for (let i = 0; i <= rawBytes.byteLength - 4; i++) {
          if (rawBytes[i] === 13 && rawBytes[i + 1] === 10 && rawBytes[i + 2] === 13 && rawBytes[i + 3] === 10) {
            sepIdx = i;
            break;
          }
        }
        if (sepIdx < 0) throw new Error("INVALID_HTTP_RESPONSE");

        const headerText = new TextDecoder().decode(rawBytes.subarray(0, sepIdx));
        const headerLines = headerText.split("\r\n");
        const statusMatch = (headerLines[0] || "").match(/^HTTP\/\d\.\d\s+(\d{3})/i);
        if (!statusMatch) throw new Error("INVALID_HTTP_RESPONSE");
        const status = Number(statusMatch[1]);

        const headers: Record<string, string> = {};
        for (let i = 1; i < headerLines.length; i++) {
          const idx = headerLines[i].indexOf(":");
          if (idx > 0) {
            headers[headerLines[i].slice(0, idx).trim().toLowerCase()] = headerLines[i].slice(idx + 1).trim();
          }
        }

        const rawBody = rawBytes.subarray(sepIdx + 4);
        const isChunked = (headers["transfer-encoding"] || "").toLowerCase().includes("chunked");
        const decodedBody = isChunked ? decodeHttpChunkedBody(rawBody, maxBytes) : rawBody;
        const bodyBytes = decodedBody.byteLength > maxBytes ? decodedBody.subarray(0, maxBytes) : decodedBody;
        if (rawBody.byteLength > maxBytes) exceededMaxBytes = true;

        return {
          connectedIp,
          status,
          headers,
          bodyBytes,
          totalBytesObserved: rawBody.byteLength,
          exceededMaxBytes,
        };
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", onParentAbort);
        try { conn?.close(); } catch { /* noop */ }
      }
    },
  };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers = buildHeaders(origin);

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new Response(JSON.stringify({ success: false, code: "ORIGIN_NOT_ALLOWED", message: "Origem não autorizada." }), { status: 403, headers });
  }
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, code: "METHOD_NOT_ALLOWED", message: "Método HTTP não permitido." }), { status: 405, headers });
  }

  const clientIp = (req.headers.get("x-forwarded-for") || "unknown").split(",").pop()?.trim() || "unknown";
  if (!checkRateLimit(`ip:${clientIp}`, MAX_REQ_PER_IP_MIN)) {
    return new Response(JSON.stringify({ success: false, code: "RATE_LIMITED", message: "Limite de testes por minuto atingido. Aguarde antes de tentar novamente." }), { status: 429, headers });
  }

  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return new Response(JSON.stringify({ success: false, code: "MANAGER_AUTH_REQUIRED", message: "Autenticação de gestor obrigatória." }), { status: 401, headers });
  }
  const accessToken = authHeader.slice(7).trim();
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!supabaseUrl || !supabaseAnonKey) {
    return new Response(JSON.stringify({ success: false, code: "SERVER_MISCONFIGURED", message: "Configuração do serviço de validação indisponível." }), { status: 500, headers });
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });

  const { data: userData, error: userErr } = await userClient.auth.getUser(accessToken);
  if (userErr || !userData?.user?.id) {
    return new Response(JSON.stringify({ success: false, code: "MANAGER_AUTH_REQUIRED", message: "Sessão do gestor inválida ou expirada." }), { status: 401, headers });
  }

  // Enforce active manager authorization (MASTER / ADMIN) via canonical RPC.
  // rpc_manager_access_profile() enforces private.require_active_manager() and
  // WHERE status='ACTIVE', returning { userId: uuid, role: 'MASTER' | 'ADMIN' }.
  const { data: profile, error: profErr } = await userClient.rpc("rpc_manager_access_profile");
  const profileObj = profile && typeof profile === "object" ? (profile as Record<string, unknown>) : null;
  const profileUserId = profileObj ? String(profileObj.userId || "") : "";
  const role = profileObj ? String(profileObj.role || "") : "";
  if (profErr || profileUserId !== userData.user.id || !["OWNER", "MASTER", "ADMIN"].includes(role)) {
    return new Response(JSON.stringify({ success: false, code: "MANAGER_FORBIDDEN", message: "Apenas gestores autorizados podem executar o teste de conexão." }), { status: 403, headers });
  }
  if (role === "ADMIN" && profileObj?.permissions && typeof profileObj.permissions === "object") {
    const perms = profileObj.permissions as Record<string, unknown>;
    if (perms.canManageSources !== true && perms.canActivateDevices !== true) {
      return new Response(JSON.stringify({ success: false, code: "MANAGER_PERMISSION_DENIED", message: "Seu perfil não tem permissão para validar fontes." }), { status: 403, headers });
    }
  }

  if (!checkRateLimit(`mgr:${userData.user.id}`, MAX_REQ_PER_MANAGER_MIN)) {
    return new Response(JSON.stringify({ success: false, code: "RATE_LIMITED", message: "Limite de validações por gestor atingido. Aguarde 1 minuto." }), { status: 429, headers });
  }

  let bodyObj: Record<string, unknown>;
  try {
    const rawText = await readBoundedBody(req, MAX_BODY_BYTES);
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("INVALID_JSON");
    bodyObj = parsed as Record<string, unknown>;
  } catch (err) {
    const tooLarge = err instanceof Error && err.message === "BODY_TOO_LARGE";
    return new Response(JSON.stringify({ success: false, code: tooLarge ? "BODY_TOO_LARGE" : "INVALID_REQUEST", message: tooLarge ? "Requisição excede o tamanho permitido." : "Payload JSON inválido." }), { status: tooLarge ? 413 : 400, headers });
  }

  const mode = bodyObj.mode as SourceProbeMode;
  if (mode !== "XTREAM" && mode !== "M3U" && mode !== "SHORT_URL") {
    return new Response(JSON.stringify({ success: false, code: "INVALID_MODE", message: "Modo de fonte inválido." }), { status: 400, headers });
  }

  const probeReq: SourceValidationRequest = {
    mode,
    url: typeof bodyObj.url === "string" ? bodyObj.url : undefined,
    endpoint: typeof bodyObj.endpoint === "string" ? bodyObj.endpoint : undefined,
    username: typeof bodyObj.username === "string" ? bodyObj.username : undefined,
    password: typeof bodyObj.password === "string" ? bodyObj.password : undefined,
    scheme: bodyObj.scheme === "https" ? "https" : "http",
    port: typeof bodyObj.port === "number" ? bodyObj.port : undefined,
  };

  const result = await validateSourceConnectionCore(probeReq, createDenoPinnedTransport());
  return new Response(JSON.stringify(result), { status: 200, headers });
});
