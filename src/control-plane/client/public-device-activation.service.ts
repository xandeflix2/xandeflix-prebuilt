import { getSupabaseBrowserClient, parseSanitizedFunctionError } from '../../integrations/supabase/client.ts';
import type { LicenseStatus } from '../control-plane.types.ts';
import { activationDeadline } from './activation-timeout.ts';
import { validatePublicDeviceRegistration, type PublicDeviceRegistration } from '../../../supabase/functions/_shared/public-device-registration.ts';

export interface PublicDeviceActivationSession {
  sessionToken: string;
  sessionId: string;
  displayCode: string;
  expiresAt: string;
}

export interface PublicDeviceActivationResult {
  success: boolean;
  status?: string;
  deviceAuthorizationState?: string;
  licenseId?: string;
  licenseStatus?: LicenseStatus;
  sourceId?: string;
  trial?: Record<string, unknown>;
  code?: string;
  message?: string;
}

declare const __XANDEFLIX_PUBLIC_ACTIVATION_FN__: string | undefined;

function publicActivationFunctionName(): 'device-public-activation' | 'device-public-activation-homolog' {
  return typeof __XANDEFLIX_PUBLIC_ACTIVATION_FN__ === 'string' &&
    __XANDEFLIX_PUBLIC_ACTIVATION_FN__ === 'device-public-activation-homolog'
    ? 'device-public-activation-homolog'
    : 'device-public-activation';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeMessage(value: unknown, fallback: string): string {
  return isRecord(value) && typeof value.message === 'string' ? value.message : fallback;
}

export class PublicDeviceActivationService {
  async registerPermanentKey(params: {
    activationId: string;
    deviceId: string;
    displayCode: string;
    activationKey: string;
  }): Promise<PublicDeviceActivationResult> {
    const client = getSupabaseBrowserClient();
    if (!client) return { success: false, code: 'CLIENT_UNAVAILABLE', message: 'Serviço de ativação indisponível.' };

    try {
      const { data, error } = await activationDeadline((signal) => client.functions.invoke(publicActivationFunctionName(), {
        body: { operation: 'REGISTER_KEY', ...params },
        signal,
      }));
      if (error) {
        const parsed = await parseSanitizedFunctionError(error);
        return { success: false, code: parsed.code || 'REMOTE_ERROR', message: parsed.message };
      }
      if (!isRecord(data)) return { success: false, code: 'INVALID_RESPONSE', message: 'Resposta de registro inválida.' };
      return {
        success: data.success === true,
        status: typeof data.status === 'string' ? data.status : undefined,
        code: typeof data.code === 'string' ? data.code : undefined,
        message: typeof data.message === 'string' ? data.message : undefined,
      };
    } catch (error) {
      return { success: false, code: 'NETWORK_ERROR', message: error instanceof Error ? error.message : 'Falha de rede.' };
    }
  }

  async start(displayCode: string, activationKey: string): Promise<PublicDeviceActivationSession | PublicDeviceActivationResult> {
    const client = getSupabaseBrowserClient();
    if (!client) return { success: false, code: 'CLIENT_UNAVAILABLE', message: 'Serviço de ativação indisponível.' };

    try {
      const { data, error } = await activationDeadline(signal => client.functions.invoke(publicActivationFunctionName(), {
        body: { operation: 'START', displayCode, activationKey }, signal,
      }));
      if (error) {
        const parsed = await parseSanitizedFunctionError(error);
        return { success: false, code: parsed.code || 'REMOTE_ERROR', message: parsed.message };
      }
      if (!isRecord(data) || data.success !== true || typeof data.sessionToken !== 'string' || typeof data.sessionId !== 'string') {
        return { success: false, code: isRecord(data) && typeof data.code === 'string' ? data.code : 'INVALID_RESPONSE', message: safeMessage(data, 'Não foi possível iniciar a ativação.') };
      }
      return {
        sessionToken: data.sessionToken,
        sessionId: data.sessionId,
        displayCode: typeof data.displayCode === 'string' ? data.displayCode : displayCode,
        expiresAt: typeof data.expiresAt === 'string' ? data.expiresAt : '',
      };
    } catch (error) {
      return { success: false, code: 'NETWORK_ERROR', message: error instanceof Error ? error.message : 'Falha de rede.' };
    }
  }

  async resume(displayCode: string, sessionToken: string): Promise<PublicDeviceActivationSession | PublicDeviceActivationResult> {
    const client = getSupabaseBrowserClient();
    if (!client) return { success: false, code: 'CLIENT_UNAVAILABLE', message: 'Serviço de ativação indisponível.' };
    try {
      const { data, error } = await activationDeadline(signal => client.functions.invoke(publicActivationFunctionName(), {
        body: { operation: 'RESUME', displayCode, sessionToken }, signal,
      }));
      if (error) {
        const parsed = await parseSanitizedFunctionError(error);
        return { success: false, code: parsed.code || 'REMOTE_ERROR', message: parsed.message };
      }
      if (!isRecord(data) || data.success !== true || data.displayCode !== displayCode
        || typeof data.sessionId !== 'string' || typeof data.expiresAt !== 'string') {
        return { success: false, code: 'ACTIVATION_SESSION_NOT_OPEN', message: 'A abertura expirou. Abra novamente a página pelo aplicativo.' };
      }
      return { displayCode, sessionToken, sessionId: data.sessionId, expiresAt: data.expiresAt };
    } catch {
      return { success: false, code: 'NETWORK_ERROR', message: 'Não foi possível validar o aparelho. Abra novamente a página pelo aplicativo.' };
    }
  }

  async testSource(params: {
    displayCode: string;
    sessionToken: string;
    sourceType: 'M3U' | 'M3U8' | 'XTREAM';
    sourceUrl?: string;
    endpoint?: string;
    scheme?: 'http' | 'https';
    port?: number;
    username?: string;
    password?: string;
  }): Promise<{ success: boolean; status?: string; httpStatus?: number; latencyMs?: number; code?: string; message: string }> {
    const client = getSupabaseBrowserClient();
    if (!client) return { success: false, code: 'CLIENT_UNAVAILABLE', message: 'Serviço de validação indisponível.' };
    try {
      const { data, error } = await activationDeadline((signal) => client.functions.invoke(publicActivationFunctionName(), {
        body: { operation: 'TEST_SOURCE', ...params },
        signal,
      }));
      if (error) {
        const parsed = await parseSanitizedFunctionError(error);
        return { success: false, code: parsed.code || 'REMOTE_ERROR', message: parsed.message || 'Falha ao testar a conexão.' };
      }
      if (!isRecord(data)) return { success: false, code: 'INVALID_RESPONSE', message: 'Resposta de teste inválida.' };
      return {
        success: data.success === true,
        status: typeof data.status === 'string' ? data.status : undefined,
        httpStatus: typeof data.httpStatus === 'number' ? data.httpStatus : undefined,
        latencyMs: typeof data.latencyMs === 'number' ? data.latencyMs : undefined,
        code: typeof data.code === 'string' ? data.code : undefined,
        message: safeMessage(data, data.success === true ? 'Conexão validada com sucesso.' : 'Não foi possível conectar à fonte.'),
      };
    } catch (error) {
      return { success: false, code: 'NETWORK_ERROR', message: error instanceof Error ? error.message : 'Falha de rede ao testar.' };
    }
  }

  async replaceSource(params: {
    displayCode: string;
    sessionToken: string;
    sourceName?: string;
    sourceType: 'M3U' | 'M3U8' | 'XTREAM';
    sourceUrl?: string;
    epgUrl?: string;
    endpoint?: string;
    scheme?: 'http' | 'https';
    port?: number;
    username?: string;
    password?: string;
  }): Promise<PublicDeviceActivationResult> {
    const client = getSupabaseBrowserClient();
    if (!client) return { success: false, code: 'CLIENT_UNAVAILABLE', message: 'Serviço de gerenciamento indisponível.' };
    try {
      const { data, error } = await client.functions.invoke(publicActivationFunctionName(), {
        body: { operation: 'REPLACE_SOURCE', ...params },
      });
      if (error) {
        const parsed = await parseSanitizedFunctionError(error);
        return { success: false, code: parsed.code || 'REMOTE_ERROR', message: parsed.message };
      }
      if (!isRecord(data)) return { success: false, code: 'INVALID_RESPONSE', message: 'Resposta de substituição inválida.' };
      return {
        success: data.success === true,
        status: typeof data.status === 'string' ? data.status : undefined,
        deviceAuthorizationState: typeof data.deviceAuthorizationState === 'string' ? data.deviceAuthorizationState : undefined,
        licenseId: typeof data.licenseId === 'string' ? data.licenseId : undefined,
        sourceId: typeof data.sourceId === 'string' ? data.sourceId : undefined,
        code: typeof data.code === 'string' ? data.code : undefined,
        message: typeof data.message === 'string' ? data.message : undefined,
      };
    } catch (error) {
      return { success: false, code: 'NETWORK_ERROR', message: error instanceof Error ? error.message : 'Falha de rede.' };
    }
  }

  async complete(params: {
    displayCode: string;
    sessionToken: string;
    sourceName: string;
    sourceType?: 'M3U' | 'M3U8' | 'XTREAM';
    initialScreens?: number;
    sourceUrl?: string;
    endpoint?: string;
    scheme?: 'http' | 'https';
    port?: number;
    epgUrl?: string;
    username?: string;
    password?: string;
  } & PublicDeviceRegistration): Promise<PublicDeviceActivationResult> {
    if ((params.initialScreens ?? 1) !== 1) return { success: false, code: 'INITIAL_SCREEN_LIMIT', message: 'A ativação inicial permite somente este aparelho.' };
    const registration = validatePublicDeviceRegistration(params);
    if (!registration.success) return { success: false, code: registration.code, message: 'Informe seu primeiro nome, o Local/Tipo e a plataforma do aparelho.' };
    const client = getSupabaseBrowserClient();
    if (!client) return { success: false, code: 'CLIENT_UNAVAILABLE', message: 'Serviço de ativação indisponível.' };

    try {
      const { data, error } = await client.functions.invoke(publicActivationFunctionName(), {
        body: { operation: 'COMPLETE', displayCode: params.displayCode, sessionToken: params.sessionToken,
          sourceName: params.sourceName, sourceType: params.sourceType ?? 'M3U', initialScreens: 1,
          sourceUrl: params.sourceUrl, endpoint: params.endpoint, scheme: params.scheme, port: params.port,
          epgUrl: params.epgUrl, username: params.username, password: params.password,
          ...registration.value },
      });
      if (error) {
        const parsed = await parseSanitizedFunctionError(error);
        return { success: false, code: parsed.code || 'REMOTE_ERROR', message: parsed.message };
      }
      if (!isRecord(data)) return { success: false, code: 'INVALID_RESPONSE', message: 'Resposta de ativação inválida.' };
      return {
        success: data.success === true,
        status: typeof data.status === 'string' ? data.status : undefined,
        deviceAuthorizationState: typeof data.deviceAuthorizationState === 'string' ? data.deviceAuthorizationState : undefined,
        licenseId: typeof data.licenseId === 'string' ? data.licenseId : undefined,
        licenseStatus: data.licenseStatus === 'TRIAL' || data.licenseStatus === 'ACTIVE' || data.licenseStatus === 'REVOKED' || data.licenseStatus === 'EXPIRED' || data.licenseStatus === 'SUSPENDED'
          ? data.licenseStatus
          : undefined,
        sourceId: typeof data.sourceId === 'string' ? data.sourceId : undefined,
        trial: isRecord(data.trial) ? data.trial : undefined,
        code: typeof data.code === 'string' ? data.code : undefined,
        message: typeof data.message === 'string' ? data.message : undefined,
      };
    } catch (error) {
      return { success: false, code: 'NETWORK_ERROR', message: error instanceof Error ? error.message : 'Falha de rede.' };
    }
  }
}

let defaultPublicDeviceActivationService: PublicDeviceActivationService | null = null;

export function getPublicDeviceActivationService(): PublicDeviceActivationService {
  if (!defaultPublicDeviceActivationService) defaultPublicDeviceActivationService = new PublicDeviceActivationService();
  return defaultPublicDeviceActivationService;
}
