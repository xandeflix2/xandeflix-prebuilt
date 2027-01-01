import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handleDevicePublicActivationHttp } from "../device-public-activation/index.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-xandeflix-homolog-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function parseAllowlist(raw: string | undefined): Set<string> {
  const out = new Set<string>();
  if (!raw) return out;
  for (const part of raw.split(/[\s,;]+/)) {
    const code = part.trim().toUpperCase();
    if (/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(code)) out.add(code);
  }
  return out;
}

// GATE XANDEFLIX-DUAL-ACTIVATION-01 FASE B REV03 — public display code explicitly authorized by owner.
// Non-secret identifier; still overridable via HOMOLOG_ALLOWED_DISPLAY_CODES env var (or "" to lock down completely).
const REV03_DEFAULT_ALLOWED_DISPLAY_CODES = "XF-3PNU-8AAS";

export async function handleHomologDevicePublicActivation(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") return new Response("ok", { status: 200, headers: corsHeaders });
  if (request.method !== "POST") {
    return jsonResponse({ success: false, code: "METHOD_NOT_ALLOWED", message: "Método HTTP não permitido." }, 405);
  }

  const envAllowlist = Deno.env.get("HOMOLOG_ALLOWED_DISPLAY_CODES");
  const allowlist = parseAllowlist(envAllowlist !== undefined ? envAllowlist : REV03_DEFAULT_ALLOWED_DISPLAY_CODES);
  if (allowlist.size === 0) {
    return jsonResponse({
      success: false,
      code: "HOMOLOG_ALLOWLIST_NOT_CONFIGURED",
      message: "Ambiente de homologação sem identidades de teste autorizadas configuradas.",
    }, 403);
  }

  const expectedToken = (Deno.env.get("HOMOLOG_ACCESS_TOKEN") || "").trim();
  if (expectedToken) {
    const providedToken = (request.headers.get("x-xandeflix-homolog-token") || "").trim();
    if (!providedToken || providedToken !== expectedToken) {
      return jsonResponse({
        success: false,
        code: "HOMOLOG_TOKEN_REQUIRED",
        message: "Token de homologação inválido ou ausente.",
      }, 403);
    }
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return jsonResponse({ success: false, code: "INVALID_REQUEST", message: "Requisição inválida." }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ success: false, code: "INVALID_REQUEST", message: "JSON inválido." }, 400);
  }

  const displayCode = typeof body.displayCode === "string" ? body.displayCode.trim().toUpperCase() : "";
  if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(displayCode)) {
    return jsonResponse({ success: false, code: "DISPLAY_CODE_INVALID", message: "Código do dispositivo inválido." }, 400);
  }

  // Fail-closed: NEVER allow any real/production displayCode outside the explicit homolog allowlist.
  if (!allowlist.has(displayCode)) {
    return jsonResponse({
      success: false,
      code: "HOMOLOG_DEVICE_NOT_ALLOWED",
      message: "Este dispositivo não está na lista de identidades autorizadas para homologação.",
    }, 403);
  }

  const forwarded = new Request(request.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleDevicePublicActivationHttp(forwarded, { homologNoGlobalIndexMutation: true });
}

if (typeof Deno !== "undefined" && typeof Deno.serve === "function") {
  Deno.serve(async (request: Request) => {
    try {
      return await handleHomologDevicePublicActivation(request);
    } catch {
      return jsonResponse({
        success: false,
        code: "INTERNAL_SANITIZED_ERROR",
        message: "Falha interna sanitizada na homologação.",
      }, 500);
    }
  });
}
