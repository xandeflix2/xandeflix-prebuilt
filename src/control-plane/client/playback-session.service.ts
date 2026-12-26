/**
 * =============================================================================
 * XANDEFLIX PREBUILT — PLAYBACK SESSION SERVICE (C9)
 *
 * Gerenciador client-side de ciclo de vida de sessões concorrentes de reprodução.
 *
 * Princípios:
 * - CONTROL_PLANE_ONLY: Autorização lógica de telas, sem media proxy ou restream.
 * - DIRECT_MEDIA_PRESERVED: Mídia trafega direto do provedor para o player.
 * - FAIL_CLOSED: Falha de autorização ou expiração encerra a sessão e notifica o player.
 * - HEARTBEAT_AUTOMATION: Pulso a cada 60s mantendo o lease vivo.
 * - CLEANUP_BEST_EFFORT: Liberação imediata ao sair do player; fallback em stale timeout (120s).
 * =============================================================================
 */

import { getSupabaseBrowserClient } from '../../integrations/supabase/client.ts';
import { getControlPlaneEngine } from '../engine/control-plane-engine.ts';
import { DeviceIdentityService } from '../../device/device-identity.service.ts';
import type {
  DeviceStartPlaybackSessionRequest,
  DeviceStartPlaybackSessionResponse,
  DeviceHeartbeatPlaybackSessionRequest,
  DeviceHeartbeatPlaybackSessionResponse,
  DeviceClosePlaybackSessionResponse,
  CustomerPlaybackSessionListItem,
} from '../control-plane.types.ts';

export interface ActivePlaybackSessionInfo {
  sessionId: string;
  sessionToken: string;
  licenseId: string;
  deviceId: string;
  status: 'ACTIVE';
  heartbeatIntervalSeconds: number;
  staleSessionSeconds: number;
}

export type PlaybackTerminationHandler = (reason: string, code?: string) => void;

interface PendingCloseSession {
  sessionId: string;
  deviceId: string;
  sessionToken: string;
  closeReason: string;
}

export interface PlaybackSessionRpcClient {
  rpc: (
    fn: string,
    params: Record<string, unknown>,
  ) => PromiseLike<{ data: unknown; error: { message?: string } | null }>;
}

export class PlaybackSessionService {
  private activeSession: ActivePlaybackSessionInfo | null = null;
  private activeSessionOrigin: 'remote' | 'local' | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private terminationCallbacks = new Set<PlaybackTerminationHandler>();
  private preferLocalEngine: boolean = false;
  private closeSessionTimeoutMs: number = 8000;
  private pendingCloseSessions: PendingCloseSession[] = [];
  private rpcClientOverride: PlaybackSessionRpcClient | null = null;
  private rpcClientProvider: (() => PlaybackSessionRpcClient | null) | null = null;
  private lifecycleQueue: Promise<void> = Promise.resolve();

  constructor(options?: {
    preferLocalEngine?: boolean;
    closeSessionTimeoutMs?: number;
    rpcClientOverride?: PlaybackSessionRpcClient | null;
    rpcClientProvider?: () => PlaybackSessionRpcClient | null;
  }) {
    this.preferLocalEngine = options?.preferLocalEngine ?? false;
    if (typeof options?.closeSessionTimeoutMs === 'number' && options.closeSessionTimeoutMs > 0) {
      this.closeSessionTimeoutMs = options.closeSessionTimeoutMs;
    }
    this.rpcClientOverride = options?.rpcClientOverride ?? null;
    this.rpcClientProvider = options?.rpcClientProvider ?? null;
  }

  getPendingCloseCount(): number {
    return this.pendingCloseSessions.length;
  }

  private runSerialized<T>(task: () => Promise<T>): Promise<T> {
    const previous = this.lifecycleQueue;
    let release!: () => void;
    this.lifecycleQueue = new Promise<void>((resolve) => {
      release = resolve;
    });
    return previous
      .catch(() => {})
      .then(task)
      .finally(() => {
        release();
      });
  }

  private getRpcClient(): PlaybackSessionRpcClient | null {
    if (this.rpcClientProvider) return this.rpcClientProvider();
    if (this.rpcClientOverride) return this.rpcClientOverride;
    return getSupabaseBrowserClient() ?? null;
  }

  private isCloseRpcConfirmed(data: unknown, entry: PendingCloseSession): boolean {
    if (!data || typeof data !== 'object') return false;
    const record = data as Record<string, unknown>;
    return (
      record.success === true &&
      record.status === 'CLOSED' &&
      record.sessionId === entry.sessionId
    );
  }

  private enqueuePendingClose(entry: PendingCloseSession): void {
    if (this.pendingCloseSessions.some((s) => s.sessionId === entry.sessionId)) return;
    this.pendingCloseSessions.push(entry);
  }

  private clearPendingClose(sessionId: string): void {
    this.pendingCloseSessions = this.pendingCloseSessions.filter((s) => s.sessionId !== sessionId);
  }

  private async reconcilePendingClosesInternal(timeoutMs?: number): Promise<boolean> {
    if (this.pendingCloseSessions.length === 0) return true;
    const client = this.getRpcClient();
    if (!client) {
      // Fail-closed: nunca descartar pendências remotas quando o cliente estiver indisponível
      return false;
    }
    const effectiveTimeout = timeoutMs ?? Math.min(this.closeSessionTimeoutMs, 4000);
    const snapshot = [...this.pendingCloseSessions];
    for (const entry of snapshot) {
      const result = await this.invokeCloseRpcWithTimeout(client, entry, effectiveTimeout);
      if (result.confirmed) {
        this.clearPendingClose(entry.sessionId);
      }
    }
    return this.pendingCloseSessions.length === 0;
  }

  async reconcilePendingCloses(timeoutMs?: number): Promise<boolean> {
    return this.runSerialized(() => this.reconcilePendingClosesInternal(timeoutMs));
  }

  private async invokeCloseRpcWithTimeout(
    client: PlaybackSessionRpcClient,
    entry: PendingCloseSession,
    timeoutMs: number
  ): Promise<{ confirmed: boolean; response: DeviceClosePlaybackSessionResponse }> {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const rpcPromise = Promise.resolve(
        client.rpc('rpc_device_close_playback_session', {
          p_session_id: entry.sessionId,
          p_device_id: entry.deviceId,
          p_session_token: entry.sessionToken,
          p_close_reason: entry.closeReason,
        })
      );
      void rpcPromise.then(
        (res) => {
          if (!res?.error && this.isCloseRpcConfirmed(res?.data, entry)) {
            this.clearPendingClose(entry.sessionId);
          }
        },
        () => {}
      );
      const timeoutPromise = new Promise<{ data: null; error: { message: string } }>((resolve) => {
        timeoutId = setTimeout(() => resolve({ data: null, error: { message: 'CLOSE_SESSION_TIMEOUT' } }), timeoutMs);
      });
      const { data, error } = await Promise.race([rpcPromise, timeoutPromise]);
      if (error) {
        return {
          confirmed: false,
          response: {
            success: false,
            code: error.message === 'CLOSE_SESSION_TIMEOUT' ? 'CLOSE_SESSION_TIMEOUT' : 'RPC_EXECUTION_ERROR',
            message: error.message || 'Falha ao encerrar sessão.',
          },
        };
      }
      if (!this.isCloseRpcConfirmed(data, entry)) {
        const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
        const code = typeof record?.code === 'string' && record.code.trim()
          ? record.code.trim()
          : 'CLOSE_SESSION_INVALID_RESPONSE';
        const message = typeof record?.message === 'string' && record.message.trim()
          ? record.message.trim()
          : 'O servidor não confirmou funcionalmente o encerramento da sessão.';
        return {
          confirmed: false,
          response: {
            success: false,
            code,
            message,
          },
        };
      }
      this.clearPendingClose(entry.sessionId);
      return { confirmed: true, response: data as DeviceClosePlaybackSessionResponse };
    } catch (err: unknown) {
      return {
        confirmed: false,
        response: {
          success: false,
          code: 'NETWORK_ERROR',
          message: err instanceof Error ? err.message : 'Falha ao comunicar encerramento de sessão.',
        },
      };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  setPreferLocalEngine(prefer: boolean): void {
    this.preferLocalEngine = prefer;
  }

  getActiveSession(): ActivePlaybackSessionInfo | null {
    return this.activeSession ? { ...this.activeSession } : null;
  }

  onTermination(callback: PlaybackTerminationHandler): () => void {
    this.terminationCallbacks.add(callback);
    return () => {
      this.terminationCallbacks.delete(callback);
    };
  }

  /**
   * Adquire um slot de reprodução concorrente de forma atômica no plano de controle.
   */
  async acquireSession(
    req: DeviceStartPlaybackSessionRequest
  ): Promise<DeviceStartPlaybackSessionResponse> {
    return this.runSerialized(async () => {
      // 1. Caminho local via engine em memória se explicitamente configurado
      if (this.preferLocalEngine) {
        if (this.pendingCloseSessions.length > 0 || this.activeSessionOrigin === 'remote') {
          return {
            success: false,
            code: 'PREVIOUS_SESSION_CLOSE_INDETERMINATE',
            message: 'Não é permitido abrir sessão local enquanto houver sessão remota ativa ou pendente de encerramento.',
          };
        }
        const engine = getControlPlaneEngine();
        const res = await engine.startPlaybackSession(req);
        if (res.success && res.sessionId && res.sessionToken) {
          this.activeSession = {
            sessionId: res.sessionId,
            sessionToken: res.sessionToken,
            licenseId: req.licenseId,
            deviceId: req.deviceId,
            status: 'ACTIVE',
            heartbeatIntervalSeconds: res.heartbeatIntervalSeconds || 60,
            staleSessionSeconds: res.staleSessionSeconds || 120,
          };
          this.activeSessionOrigin = 'local';
        }
        return res;
      }

      // 2. Caminho remoto via Supabase RPC
      const client = this.getRpcClient();
      if (!client) {
        // Proibido fallback local que contorne uma sessão remota pendente ou ativa
        if (this.pendingCloseSessions.length > 0 || this.activeSessionOrigin === 'remote') {
          return {
            success: false,
            code: 'PREVIOUS_SESSION_CLOSE_INDETERMINATE',
            message: 'Cliente remoto indisponível para reconciliar a sessão anterior.',
          };
        }
        // Fallback gracioso para engine local apenas quando não há pendência remota
        const engine = getControlPlaneEngine();
        const res = await engine.startPlaybackSession(req);
        if (res.success && res.sessionId && res.sessionToken) {
          this.activeSession = {
            sessionId: res.sessionId,
            sessionToken: res.sessionToken,
            licenseId: req.licenseId,
            deviceId: req.deviceId,
            status: 'ACTIVE',
            heartbeatIntervalSeconds: res.heartbeatIntervalSeconds || 60,
            staleSessionSeconds: res.staleSessionSeconds || 120,
          };
          this.activeSessionOrigin = 'local';
        }
        return res;
      }

      if (this.pendingCloseSessions.length > 0) {
        const reconciled = await this.reconcilePendingClosesInternal();
        if (!reconciled) {
          return {
            success: false,
            code: 'PREVIOUS_SESSION_CLOSE_INDETERMINATE',
            message: 'Não foi possível confirmar o encerramento da sessão anterior antes de abrir uma nova sessão.',
          };
        }
      }

      try {
        const { data, error } = await client.rpc('rpc_device_start_playback_session', {
          p_license_id: req.licenseId,
          p_device_id: req.deviceId,
          p_device_token: req.deviceToken,
          p_metadata: req.metadata || {},
        });

        if (error) {
          return {
            success: false,
            code: 'RPC_EXECUTION_ERROR',
            message: error.message || 'Falha ao iniciar sessão de reprodução no servidor.',
          };
        }

        const res = data as DeviceStartPlaybackSessionResponse;
        if (res && res.success && res.sessionId && res.sessionToken) {
          this.activeSession = {
            sessionId: res.sessionId,
            sessionToken: res.sessionToken,
            licenseId: req.licenseId,
            deviceId: req.deviceId,
            status: 'ACTIVE',
            heartbeatIntervalSeconds: res.heartbeatIntervalSeconds || 60,
            staleSessionSeconds: res.staleSessionSeconds || 120,
          };
          this.activeSessionOrigin = 'remote';
        }
        return res || {
          success: false,
          code: 'RPC_INVALID_RESPONSE',
          message: 'Resposta inválida ao iniciar sessão de reprodução.',
        };
      } catch (err: unknown) {
        return {
          success: false,
          code: 'NETWORK_ERROR',
          message: err instanceof Error ? err.message : 'Falha de comunicação com o plano de controle.',
        };
      }
    });
  }

  /**
   * Envia pulso de heartbeat para renovação do lease de sessão no servidor.
   */
  async sendHeartbeat(
    req: DeviceHeartbeatPlaybackSessionRequest
  ): Promise<DeviceHeartbeatPlaybackSessionResponse> {
    if (this.preferLocalEngine && this.activeSessionOrigin !== 'remote') {
      const engine = getControlPlaneEngine();
      return engine.heartbeatPlaybackSession(req);
    }

    const client = this.getRpcClient();
    if (!client) {
      if (this.activeSessionOrigin === 'remote') {
        return {
          success: false,
          code: 'REMOTE_CLIENT_UNAVAILABLE',
          message: 'Cliente remoto indisponível para heartbeat de sessão remota.',
        };
      }
      const engine = getControlPlaneEngine();
      return engine.heartbeatPlaybackSession(req);
    }

    try {
      const { data, error } = await client.rpc('rpc_device_heartbeat_playback_session', {
        p_session_id: req.sessionId,
        p_device_id: req.deviceId,
        p_session_token: req.sessionToken,
      });

      if (error) {
        return {
          success: false,
          code: 'RPC_EXECUTION_ERROR',
          message: error.message,
        };
      }

      return data as DeviceHeartbeatPlaybackSessionResponse;
    } catch (err: unknown) {
      return {
        success: false,
        code: 'NETWORK_ERROR',
        message: err instanceof Error ? err.message : 'Falha de comunicação no heartbeat.',
      };
    }
  }

  /**
   * Encerra a sessão de reprodução ativamente liberando o slot imediatamente.
   */
  async closeSession(
    closeReason: string = 'USER_EXIT'
  ): Promise<DeviceClosePlaybackSessionResponse> {
    return this.runSerialized(async () => {
      this.stopHeartbeatLoop();

      const current = this.activeSession;
      const origin = this.activeSessionOrigin;
      if (!current) {
        return {
          success: true,
          status: 'CLOSED',
          message: 'Nenhuma sessão ativa para encerrar.',
        };
      }

      this.activeSession = null;
      this.activeSessionOrigin = null;

      // Uma sessão remota ativa nunca pode ser encerrada localmente mesmo após mudança de preferLocalEngine
      if (origin === 'local') {
        const engine = getControlPlaneEngine();
        return engine.closePlaybackSession({
          sessionId: current.sessionId,
          deviceId: current.deviceId,
          sessionToken: current.sessionToken,
          closeReason,
        });
      }

      const entry: PendingCloseSession = {
        sessionId: current.sessionId,
        deviceId: current.deviceId,
        sessionToken: current.sessionToken,
        closeReason,
      };

      const client = this.getRpcClient();
      if (!client) {
        // Sessão remota nunca pode sofrer fallback local silencioso
        this.enqueuePendingClose(entry);
        return {
          success: false,
          code: 'REMOTE_CLIENT_UNAVAILABLE',
          message: 'Cliente remoto indisponível para encerrar a sessão ativa.',
        };
      }

      const { confirmed, response } = await this.invokeCloseRpcWithTimeout(client, entry, this.closeSessionTimeoutMs);
      if (!confirmed) {
        this.enqueuePendingClose(entry);
      }
      return response;
    });
  }

  /**
   * Inicia o loop automático de heartbeat a cada 60s (ou intervalo retornado pelo servidor).
   */
  startHeartbeatLoop(intervalMs?: number): void {
    this.stopHeartbeatLoop();

    const interval = intervalMs ?? (this.activeSession?.heartbeatIntervalSeconds ? this.activeSession.heartbeatIntervalSeconds * 1000 : 60000);

    this.heartbeatTimer = setInterval(async () => {
      const session = this.activeSession;
      if (!session) {
        this.stopHeartbeatLoop();
        return;
      }

      const expectedSessionId = session.sessionId;
      const hbRes = await this.sendHeartbeat({
        sessionId: session.sessionId,
        deviceId: session.deviceId,
        sessionToken: session.sessionToken,
      });

      // Heartbeat antigo nunca pode invalidar uma sessão nova ou já encerrada
      if (!this.activeSession || this.activeSession.sessionId !== expectedSessionId) {
        return;
      }

      if (!hbRes.success) {
        this.stopHeartbeatLoop();
        this.activeSession = null;
        this.activeSessionOrigin = null;
        for (const callback of this.terminationCallbacks) {
          callback(
            hbRes.message || 'Sessão revogada ou expirada pelo plano de controle.',
            hbRes.code
          );
        }
      }
    }, interval);
  }

  /**
   * Para o loop de heartbeat.
   */
  stopHeartbeatLoop(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * Lista sessões pertencentes ao cliente autenticado (Customer Portal).
   */
  static async listCustomerSessions(licenseId?: string): Promise<CustomerPlaybackSessionListItem[]> {
    const client = getSupabaseBrowserClient();
    if (!client) {
      const engine = getControlPlaneEngine();
      return engine.listPlaybackSessions({ licenseId });
    }

    try {
      const { data, error } = await client.rpc('rpc_customer_list_playback_sessions', {
        p_license_id: licenseId || null,
      });

      if (error || !data || !data.success || !Array.isArray(data.sessions)) {
        return [];
      }

      return data.sessions as CustomerPlaybackSessionListItem[];
    } catch {
      return [];
    }
  }
}

export interface AuthorizedPlaybackSessionGuard {
  acquireSession(metadata?: Record<string, unknown>): Promise<{ allowed: boolean; code?: string; message?: string }>;
  releaseSession(reason?: string): Promise<void>;
  onTermination?(callback: PlaybackTerminationHandler): () => void;
}

/** Adapta a identidade autorizada ao contrato C9 sem persistir sessionId. */
export function getAuthorizedPlaybackSessionGuard(): AuthorizedPlaybackSessionGuard {
  const sessionService = getPlaybackSessionService();

  return {
    async acquireSession(metadata?: Record<string, unknown>) {
      const activation = await DeviceIdentityService.loadActivationState();
      if (
        !activation ||
        activation.status !== 'AUTHORIZED' ||
        !activation.licenseId ||
        !activation.deviceAuthToken
      ) {
        return {
          allowed: false,
          code: 'DEVICE_NOT_AUTHORIZED',
          message: 'Dispositivo sem autorização ativa para reproduzir mídia.',
        };
      }

      const result = await sessionService.acquireSession({
        licenseId: activation.licenseId,
        deviceId: activation.deviceId,
        deviceToken: activation.deviceAuthToken,
        metadata,
      });

      if (!result.success || !result.sessionId || !result.sessionToken) {
        return { allowed: false, code: result.code, message: result.message };
      }

      // Usa o intervalo retornado pelo servidor (fallback canônico do service: 60s).
      sessionService.startHeartbeatLoop();
      return { allowed: true };
    },
    async releaseSession(reason?: string) {
      await sessionService.closeSession(reason || 'USER_EXIT');
    },
    onTermination(callback: PlaybackTerminationHandler) {
      return sessionService.onTermination(callback);
    },
  };
}

let defaultPlaybackSessionService: PlaybackSessionService | null = null;
export function getPlaybackSessionService(preferLocalEngine?: boolean): PlaybackSessionService {
  if (!defaultPlaybackSessionService) {
    defaultPlaybackSessionService = new PlaybackSessionService({ preferLocalEngine });
  } else if (preferLocalEngine !== undefined) {
    defaultPlaybackSessionService.setPreferLocalEngine(preferLocalEngine);
  }
  return defaultPlaybackSessionService;
}
