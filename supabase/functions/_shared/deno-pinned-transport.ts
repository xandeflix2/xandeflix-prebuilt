import {
  canonicalizeIpAddress,
  decodeHttpChunkedBody,
  type PinnedHttpResponse,
  type PinnedHttpTransport,
} from "./source-connection-validator.ts";

/**
 * Shared IP-pinned TCP/TLS HTTP/1.1 transport for Supabase Edge Functions (Deno).
 *
 * Security invariants:
 * - Resolves DNS via Deno.resolveDns and connects directly to the validated IP via Deno.connect.
 * - Verifies remoteAddr.hostname matches the pinned IP canonically (anti-DNS-rebinding).
 * - For HTTPS, upgrades the already-connected pinned socket via Deno.startTls with the original
 *   hostname so SNI and TLS certificate validation target the domain without a second DNS lookup.
 * - Strictly bounded raw/body byte reads and explicit timeout/abort handling with socket cleanup.
 * - Zero unpinned fetch() fallback: fails closed with PINNED_CONNECTOR_UNAVAILABLE if unavailable.
 */
export function createDenoPinnedTransport(userAgent = "XandeflixSourceValidator/1.0"): PinnedHttpTransport {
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

    async requestPinned({
      scheme,
      hostname,
      pinnedIp,
      port,
      pathWithQuery,
      timeoutMs,
      maxBytes,
      signal,
    }): Promise<PinnedHttpResponse> {
      if (typeof Deno?.connect !== "function" || (scheme === "https" && typeof Deno?.startTls !== "function")) {
        const err = new Error("PINNED_CONNECTOR_UNAVAILABLE");
        (err as { code?: string }).code = "PINNED_CONNECTOR_UNAVAILABLE";
        throw err;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(new Error("TIMEOUT")), timeoutMs);
      const onParentAbort = () => controller.abort(new Error("ABORTED"));
      signal?.addEventListener("abort", onParentAbort, { once: true });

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
        const rawConn = await raceAbort(
          Deno.connect({ hostname: pinnedIp, port }),
          (late) => { try { late.close(); } catch { /* noop */ } },
        );
        conn = rawConn;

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
          `User-Agent: ${userAgent}\r\n` +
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
