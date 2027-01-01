import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.116.0";

type RecordValue = Record<string, unknown>;

const ALLOWED_ORIGINS = new Set([
  "https://xandeflix.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "https://localhost",
]);

const DEFAULT_RESET_REDIRECT = "https://xandeflix.vercel.app/manager-reset-password";

const SAFE_ERROR_CODES = new Set([
  "METHOD_NOT_ALLOWED",
  "ORIGIN_NOT_ALLOWED",
  "AUTH_REQUIRED",
  "MANAGER_AUTH_REQUIRED",
  "MASTER_MANAGER_NOT_AUTHORIZED",
  "MASTER_TARGET_PROTECTED",
  "INVALID_REQUEST",
  "INVALID_EMAIL",
  "INVALID_PASSWORD",
  "INVALID_DISPLAY_NAME",
  "INVALID_STATUS",
  "INVALID_PERMISSIONS",
  "INVALID_TRANSFER_TARGET",
  "STAFF_NOT_FOUND",
  "STAFF_ALREADY_EXISTS",
  "STAFF_HAS_OWNED_RESOURCES",
  "STAFF_DELETE_CONFIRMATION_REQUIRED",
  "AUTH_USER_CREATE_FAILED",
  "PASSWORD_RESET_FAILED",
  "SERVER_MISCONFIGURED",
  "INTERNAL_SANITIZED_ERROR",
]);

const ERROR_MESSAGES: Record<string, string> = {
  METHOD_NOT_ALLOWED: "Método HTTP não permitido.",
  ORIGIN_NOT_ALLOWED: "Origem não autorizada.",
  AUTH_REQUIRED: "Sessão autenticada obrigatória.",
  MANAGER_AUTH_REQUIRED: "Sessão de gestor obrigatória.",
  MASTER_MANAGER_NOT_AUTHORIZED: "Apenas o Gestor MASTER pode gerenciar revendedores.",
  MASTER_TARGET_PROTECTED: "Contas MASTER não podem ser alteradas ou excluídas por esta operação.",
  INVALID_REQUEST: "Requisição inválida.",
  INVALID_EMAIL: "Informe um e-mail válido para o revendedor.",
  INVALID_PASSWORD: "A senha inicial deve ter entre 8 e 128 caracteres.",
  INVALID_DISPLAY_NAME: "O nome do revendedor deve ter até 80 caracteres.",
  INVALID_STATUS: "Status inválido. Use ACTIVE ou DISABLED.",
  INVALID_PERMISSIONS: "Combinação de privilégios inválida (suspender/revogar requer gerenciar licenças).",
  INVALID_TRANSFER_TARGET: "Selecione um gestor ativo diferente como destino da carteira.",
  STAFF_NOT_FOUND: "Gestor não encontrado.",
  STAFF_ALREADY_EXISTS: "Já existe um gestor cadastrado com este e-mail.",
  STAFF_HAS_OWNED_RESOURCES: "Este revendedor ainda possui clientes ou fontes vinculados. Transfira a carteira antes de excluir.",
  STAFF_DELETE_CONFIRMATION_REQUIRED: "Digite o e-mail exato do revendedor para confirmar a exclusão.",
  AUTH_USER_CREATE_FAILED: "Não foi possível criar o usuário de autenticação (verifique se o e-mail já está em uso).",
  PASSWORD_RESET_FAILED: "Não foi possível enviar o link de redefinição de senha.",
  SERVER_MISCONFIGURED: "Serviço de gestão de staff indisponível no servidor.",
  INTERNAL_SANITIZED_ERROR: "Falha interna ao processar a operação de gestor.",
};

class StaffAdminError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

function fail(code: string): never {
  throw new StaffAdminError(code);
}

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

function jsonResponse(body: RecordValue, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

function extractRpcCode(error: unknown): string {
  const raw = isRecord(error)
    ? `${String(error.message || "")} ${String(error.details || "")} ${String(error.code || "")}`
    : error instanceof Error
      ? error.message
      : "";
  for (const candidate of SAFE_ERROR_CODES) {
    if (raw.includes(candidate)) return candidate;
  }
  return "INTERNAL_SANITIZED_ERROR";
}

function normalizePermissions(raw: unknown): Record<string, boolean> {
  if (!isRecord(raw)) fail("INVALID_PERMISSIONS");
  const canManageLicenses = Boolean(raw.canManageLicenses);
  const canSuspendRevokeLicenses = Boolean(raw.canSuspendRevokeLicenses);
  if (canSuspendRevokeLicenses && !canManageLicenses) {
    fail("INVALID_PERMISSIONS");
  }
  return {
    canActivateDevices: Boolean(raw.canActivateDevices),
    canManageCustomers: Boolean(raw.canManageCustomers),
    canManageLicenses,
    canSuspendRevokeLicenses,
    canManageSources: Boolean(raw.canManageSources),
    canViewDevicesInstallations: Boolean(raw.canViewDevicesInstallations),
    canViewAudit: Boolean(raw.canViewAudit),
  };
}

function validateUuid(value: unknown, code = "INVALID_REQUEST"): string {
  if (typeof value !== "string" || !/^[0-9a-f-]{36}$/i.test(value.trim())) fail(code);
  return value.trim();
}

function validateEmail(value: unknown): string {
  if (typeof value !== "string") fail("INVALID_EMAIL");
  const email = value.trim().toLowerCase();
  if (email.length < 5 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("INVALID_EMAIL");
  }
  return email;
}

function generateStrongTemporaryPassword(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("") + "!Aa9";
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers = buildHeaders(origin);

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse({ success: false, code: "ORIGIN_NOT_ALLOWED", message: ERROR_MESSAGES.ORIGIN_NOT_ALLOWED }, 403, headers);
  }
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return jsonResponse({ success: false, code: "METHOD_NOT_ALLOWED", message: ERROR_MESSAGES.METHOD_NOT_ALLOWED }, 405, headers);
  }

  try {
    const authHeader = req.headers.get("authorization") || "";
    if (!authHeader.toLowerCase().startsWith("bearer ")) fail("MANAGER_AUTH_REQUIRED");
    const accessToken = authHeader.slice(7).trim();
    if (!accessToken) fail("MANAGER_AUTH_REQUIRED");

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) fail("SERVER_MISCONFIGURED");

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });
    const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userErr } = await userClient.auth.getUser(accessToken);
    const callerUserId = userData?.user?.id;
    if (userErr || !callerUserId) fail("MANAGER_AUTH_REQUIRED");

    const { data: profile, error: profErr } = await userClient.rpc("rpc_manager_access_profile");
    if (
      profErr ||
      !isRecord(profile) ||
      profile.userId !== callerUserId ||
      profile.role !== "MASTER"
    ) {
      fail("MASTER_MANAGER_NOT_AUTHORIZED");
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      fail("INVALID_REQUEST");
    }
    if (!isRecord(body) || typeof body.action !== "string") fail("INVALID_REQUEST");

    if (body.action === "CREATE_STAFF") {
      const email = validateEmail(body.email);
      const displayName = typeof body.displayName === "string" ? body.displayName.trim() : null;
      if (displayName && displayName.length > 80) fail("INVALID_DISPLAY_NAME");
      const permissions = normalizePermissions(body.permissions);

      const passwordMode = body.passwordMode === "RECOVERY_LINK" ? "RECOVERY_LINK" : "INITIAL_PASSWORD";
      let initialPassword: string;
      if (passwordMode === "INITIAL_PASSWORD") {
        if (typeof body.password !== "string" || body.password.length < 8 || body.password.length > 128) {
          fail("INVALID_PASSWORD");
        }
        initialPassword = body.password;
      } else {
        initialPassword = generateStrongTemporaryPassword();
      }

      const { data: createdAuth, error: createErr } = await serviceClient.auth.admin.createUser({
        email,
        password: initialPassword,
        email_confirm: true,
      });
      const newUserId = createdAuth?.user?.id;
      if (createErr || !newUserId) {
        const msg = String(createErr?.message || "").toLowerCase();
        if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
          fail("STAFF_ALREADY_EXISTS");
        }
        fail("AUTH_USER_CREATE_FAILED");
      }

      const { data: rpcData, error: rpcErr } = await serviceClient.rpc("rpc_service_manager_staff_create", {
        p_master_user_id: callerUserId,
        p_new_user_id: newUserId,
        p_display_name: displayName || null,
        p_permissions: permissions,
      });
      if (rpcErr || !isRecord(rpcData) || rpcData.success !== true) {
        // Atomic rollback of Auth user so no orphan account remains.
        await serviceClient.auth.admin.deleteUser(newUserId).catch(() => {});
        fail(extractRpcCode(rpcErr));
      }

      let recoveryEmailSent = false;
      if (passwordMode === "RECOVERY_LINK") {
        const { error: resetErr } = await userClient.auth.resetPasswordForEmail(email, {
          redirectTo: DEFAULT_RESET_REDIRECT,
        });
        recoveryEmailSent = !resetErr;
      }

      return jsonResponse({
        success: true,
        userId: newUserId,
        username: email,
        displayName: rpcData.displayName ?? null,
        role: "ADMIN",
        status: "ACTIVE",
        permissions: rpcData.permissions,
        recoveryEmailSent,
      }, 200, headers);
    }

    if (body.action === "UPDATE_STAFF") {
      const targetUserId = validateUuid(body.targetUserId);
      const displayName = body.displayName === undefined
        ? null
        : typeof body.displayName === "string"
          ? body.displayName.trim()
          : fail("INVALID_DISPLAY_NAME");
      const status = body.status === undefined
        ? null
        : body.status === "ACTIVE" || body.status === "DISABLED"
          ? body.status
          : fail("INVALID_STATUS");
      const permissions = body.permissions === undefined ? null : normalizePermissions(body.permissions);

      const { data: rpcData, error: rpcErr } = await userClient.rpc("rpc_manager_update_staff", {
        p_target_user_id: targetUserId,
        p_display_name: displayName,
        p_status: status,
        p_permissions: permissions,
      });
      if (rpcErr || !isRecord(rpcData) || rpcData.success !== true) {
        fail(extractRpcCode(rpcErr));
      }

      if (status === "DISABLED") {
        await serviceClient.auth.admin.updateUserById(targetUserId, { ban_duration: "876000h" }).catch(() => {});
        await serviceClient.auth.admin.signOut(targetUserId, "global").catch(() => {});
      } else if (status === "ACTIVE") {
        await serviceClient.auth.admin.updateUserById(targetUserId, { ban_duration: "none" }).catch(() => {});
      }

      return jsonResponse({
        success: true,
        userId: targetUserId,
        status: rpcData.status,
        displayName: rpcData.displayName ?? null,
        permissions: rpcData.permissions,
      }, 200, headers);
    }

    if (body.action === "TRANSFER_PORTFOLIO") {
      const fromManagerId = validateUuid(body.fromManagerId, "INVALID_TRANSFER_TARGET");
      const toManagerId = validateUuid(body.toManagerId, "INVALID_TRANSFER_TARGET");
      const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 200) : "Master portfolio transfer";

      const { data: rpcData, error: rpcErr } = await userClient.rpc("rpc_manager_transfer_staff_portfolio", {
        p_from_manager_id: fromManagerId,
        p_to_manager_id: toManagerId,
        p_reason: reason || "Master portfolio transfer",
      });
      if (rpcErr || !isRecord(rpcData) || rpcData.success !== true) {
        fail(extractRpcCode(rpcErr));
      }

      return jsonResponse({
        success: true,
        transferredCustomers: Number(rpcData.transferredCustomers || 0),
        transferredSources: Number(rpcData.transferredSources || 0),
        transferredApprovals: Number(rpcData.transferredApprovals || 0),
      }, 200, headers);
    }

    if (body.action === "DELETE_STAFF") {
      const targetUserId = validateUuid(body.targetUserId);
      const confirmationEmail = validateEmail(body.confirmationEmail);

      const { data: rpcData, error: rpcErr } = await serviceClient.rpc("rpc_service_manager_staff_delete", {
        p_master_user_id: callerUserId,
        p_target_user_id: targetUserId,
        p_confirmation_email: confirmationEmail,
      });
      if (rpcErr || !isRecord(rpcData) || rpcData.success !== true) {
        fail(extractRpcCode(rpcErr));
      }

      let authUserDeleted = false;
      if (rpcData.canDeleteAuthUser === true) {
        const { error: delErr } = await serviceClient.auth.admin.deleteUser(targetUserId);
        authUserDeleted = !delErr;
      }
      if (!authUserDeleted) {
        // Audit history exists (or Auth delete skipped): preserve UUID for FK integrity
        // while permanently revoking login & active sessions.
        await serviceClient.auth.admin.updateUserById(targetUserId, { ban_duration: "876000h" }).catch(() => {});
        await serviceClient.auth.admin.signOut(targetUserId, "global").catch(() => {});
      }

      return jsonResponse({
        success: true,
        userId: targetUserId,
        hasAuditHistory: Boolean(rpcData.hasAuditHistory),
        authUserDeleted,
      }, 200, headers);
    }

    if (body.action === "SEND_PASSWORD_RESET") {
      const email = validateEmail(body.email);
      const { error: resetErr } = await userClient.auth.resetPasswordForEmail(email, {
        redirectTo: DEFAULT_RESET_REDIRECT,
      });
      if (resetErr) fail("PASSWORD_RESET_FAILED");
      return jsonResponse({ success: true }, 200, headers);
    }

    fail("INVALID_REQUEST");
  } catch (error) {
    const code = error instanceof StaffAdminError && SAFE_ERROR_CODES.has(error.code)
      ? error.code
      : "INTERNAL_SANITIZED_ERROR";
    const status = code === "AUTH_REQUIRED" || code === "MANAGER_AUTH_REQUIRED"
      ? 401
      : code === "MASTER_MANAGER_NOT_AUTHORIZED" || code === "MASTER_TARGET_PROTECTED" || code === "STAFF_HAS_OWNED_RESOURCES"
        ? 403
        : code === "STAFF_ALREADY_EXISTS"
          ? 409
          : code === "SERVER_MISCONFIGURED" || code === "INTERNAL_SANITIZED_ERROR"
            ? 500
            : 400;
    return jsonResponse({
      success: false,
      code,
      message: ERROR_MESSAGES[code] || ERROR_MESSAGES.INTERNAL_SANITIZED_ERROR,
    }, status, headers);
  }
});
