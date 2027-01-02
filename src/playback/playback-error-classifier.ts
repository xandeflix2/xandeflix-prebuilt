/**
 * Xandeflix Prebuilt — Unified Playback Error Classifier
 * GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01
 *
 * Classifica falhas de pré-reprodução e pós-abertura do player diferenciando
 * com rigor as causas reais sem inferir "assinatura expirada" a partir de
 * HTTP 403 genérico ou DIRECTORY_SOURCE_NOT_AUTHORIZED.
 *
 * Garantia de UI: `userTitle` e `userMessage` NUNCA contêm códigos técnicos,
 * HTTP status, stack traces, URLs ou nomes de exceções internas.
 */

export type PlaybackFailureClass =
  | 'XANDEFLIX_LICENSE_EXPIRED'
  | 'PROVIDER_SUBSCRIPTION_EXPIRED'
  | 'SOURCE_UNBOUND_OR_DISABLED'
  | 'DEVICE_REVOKED'
  | 'CONFIGURATION_OUTDATED'
  | 'SERVER_UNAVAILABLE'
  | 'HTTP_ERROR'
  | 'DNS_OR_NETWORK_ERROR'
  | 'DECODER_ERROR'
  | 'PARSER_ERROR'
  | 'CONCURRENT_SESSION_LIMIT'
  | 'INDETERMINATE';

export type PlaybackFailureStage =
  | 'PRE_PLAYBACK_AUTH'
  | 'SOURCE_RESOLUTION'
  | 'SERIES_DETAILS'
  | 'VOD_MOVIE'
  | 'VOD_SERIES'
  | 'LIVE_TV'
  | 'PLAYER_INIT'
  | 'PLAYER_RUNTIME'
  | 'UNKNOWN';

export interface ClassifyPlaybackErrorInput {
  rawCode?: string | null;
  errorCategory?: string | null;
  rawMessage?: string | null;
  httpStatus?: number | null;
  failureStage?: PlaybackFailureStage;
  /** Somente verdadeiro quando o provedor confirmou explicitamente vencimento de assinatura */
  providerSubscriptionProvenExpired?: boolean;
  licenseStatus?: string | null;
  sourceStatus?: string | null;
  deviceStatus?: string | null;
  playerEngine?: string | null;
}

export interface ClassifiedPlaybackError {
  failureClass: PlaybackFailureClass;
  userTitle: string;
  userMessage: string;
  technicalCode: string;
  failureStage: PlaybackFailureStage;
  httpStatus: number | null;
  playerEngine: string;
}

const FORBIDDEN_USER_PATTERNS: readonly RegExp[] = [
  /DIRECTORY_[A-Z0-9_]+/,
  /\bHTTP\s*[45]\d{2}\b/i,
  /\b(?:status|code|erro)\s*[:=]?\s*[45]\d{2}\b/i,
  /\bXANDEFLIX_PLAYBACK_DIAGNOSTIC/i,
  /\b(?:MEDIA3_ERROR_CODE|SOURCE_NOT_AUTHORIZED|PLAYER_INIT_FAILED|NATIVE_ERROR|RESOLUTION_FAILED)\b/,
  /\b(?:stage=|cause=|category=|httpStatus=)/i,
  /Referência técnica/i,
  /at\s+\S+\s+\([^)]+:\d+:\d+\)/,
  /https?:\/\/\S+/i,
];

/** Garante que nenhum texto exibido ao usuário contenha ruído técnico proibido. */
export function containsForbiddenTechnicalNoise(text: string): boolean {
  return FORBIDDEN_USER_PATTERNS.some((pattern) => pattern.test(text));
}

function normalizeToken(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().toUpperCase().slice(0, 96);
}

export function classifyPlaybackError(input: ClassifyPlaybackErrorInput): ClassifiedPlaybackError {
  const code = normalizeToken(input.rawCode);
  const category = normalizeToken(input.errorCategory);
  const msg = normalizeToken(input.rawMessage);
  const licenseStatus = normalizeToken(input.licenseStatus);
  const sourceStatus = normalizeToken(input.sourceStatus);
  const deviceStatus = normalizeToken(input.deviceStatus);
  const httpStatus =
    typeof input.httpStatus === 'number' && Number.isInteger(input.httpStatus) && input.httpStatus >= 100 && input.httpStatus <= 599
      ? input.httpStatus
      : null;
  const failureStage: PlaybackFailureStage = input.failureStage || 'UNKNOWN';
  const playerEngine = typeof input.playerEngine === 'string' && input.playerEngine.trim()
    ? input.playerEngine.trim().slice(0, 48)
    : 'UNKNOWN';

  const make = (
    failureClass: PlaybackFailureClass,
    userTitle: string,
    userMessage: string,
    technicalCode: string,
  ): ClassifiedPlaybackError => ({
    failureClass,
    userTitle,
    userMessage,
    technicalCode: technicalCode || 'INDETERMINATE_ERROR',
    failureStage,
    httpStatus,
    playerEngine,
  });

  // 1. Dispositivo revogado / bloqueado
  if (
    deviceStatus === 'REVOKED' ||
    deviceStatus === 'BLOCKED' ||
    code === 'DEVICE_REVOKED' ||
    code === 'DEVICE_NOT_AUTHORIZED'
  ) {
    return make(
      'DEVICE_REVOKED',
      'Aparelho sem autorização',
      'Este aparelho não está autorizado para reproduzir conteúdo no momento. Caso precise de ajuda, envie um relato ao gestor.',
      code || 'DEVICE_REVOKED',
    );
  }

  // 2. Licença Xandeflix expirada / suspensa / revogada
  if (
    licenseStatus === 'EXPIRED' ||
    licenseStatus === 'SUSPENDED' ||
    licenseStatus === 'REVOKED' ||
    code === 'LICENSE_EXPIRED' ||
    code === 'LICENSE_ACCESS_DENIED' ||
    code === 'LICENSE_SUSPENDED' ||
    category === 'LICENSE_ACCESS_DENIED'
  ) {
    return make(
      'XANDEFLIX_LICENSE_EXPIRED',
      'Licença indisponível',
      'Sua licença do aplicativo precisa ser regularizada para continuar assistindo. Você pode enviar um relato ao gestor para verificação.',
      code || category || 'LICENSE_EXPIRED',
    );
  }

  // 3. Limite de telas simultâneas
  if (code === 'CONCURRENT_SESSION_LIMIT' || category === 'CONCURRENT_SESSION_LIMIT') {
    return make(
      'CONCURRENT_SESSION_LIMIT',
      'Limite de telas atingido',
      'Sua conta já atingiu o limite de reproduções simultâneas. Feche a reprodução em outro aparelho e tente novamente.',
      'CONCURRENT_SESSION_LIMIT',
    );
  }

  // 4. Assinatura do fornecedor expirada — SOMENTE quando explicitamente comprovada
  // (NUNCA inferida a partir de HTTP 403 genérico ou DIRECTORY_SOURCE_NOT_AUTHORIZED)
  if (
    input.providerSubscriptionProvenExpired === true ||
    code === 'PROVIDER_SUBSCRIPTION_EXPIRED'
  ) {
    return make(
      'PROVIDER_SUBSCRIPTION_EXPIRED',
      'Acesso à lista indisponível',
      'O fornecedor da sua lista indicou que o acesso não está ativo no momento. Envie um relato ao gestor para verificação.',
      'PROVIDER_SUBSCRIPTION_EXPIRED',
    );
  }

  // 5. Fonte desvinculada ou desativada
  if (
    sourceStatus === 'DISABLED' ||
    sourceStatus === 'UNBOUND' ||
    code === 'SOURCE_ACTION_REQUIRED' ||
    code === 'SOURCE_DISABLED' ||
    code === 'SOURCE_UNBOUND' ||
    category === 'SOURCE_ACTION_REQUIRED'
  ) {
    return make(
      'SOURCE_UNBOUND_OR_DISABLED',
      'Lista de conteúdo indisponível',
      'A lista configurada para este aparelho está desativada ou não está vinculada no momento. Envie um relato ao gestor para regularização.',
      code || 'SOURCE_UNBOUND_OR_DISABLED',
    );
  }

  // 6. Configuração local desatualizada / incompatível
  if (
    code === 'DIRECTORY_SOURCE_CONFIGURATION_MISMATCH' ||
    code === 'DIRECTORY_GENERATION_CHANGED' ||
    code === 'LOCAL_SOURCE_CONFIG_VERSION_MISMATCH' ||
    code === 'LOCAL_SOURCE_CONFIG_PROTOCOL_MISMATCH' ||
    code === 'LOCAL_SOURCE_CONFIG_NOT_FOUND' ||
    code === 'LOCAL_SOURCE_CONFIG_UNAVAILABLE' ||
    code === 'SOURCE_CONTEXT_EXPIRED' ||
    category === 'LOCAL_CONFIG_FAILURE' ||
    category === 'LOCAL_SOURCE_CONFIG_VERSION_MISMATCH'
  ) {
    return make(
      'CONFIGURATION_OUTDATED',
      'Configuração desatualizada',
      'As informações da sua lista precisam ser atualizadas neste aparelho. Tente novamente em instantes ou envie um relato ao gestor.',
      code || category || 'CONFIGURATION_OUTDATED',
    );
  }

  // 7. DIRECTORY_SOURCE_NOT_AUTHORIZED / falha de autorização de fonte (NÃO assumir assinatura expirada!)
  if (
    code === 'DIRECTORY_SOURCE_NOT_AUTHORIZED' ||
    code === 'DIRECTORY_AUTHORIZATION_UNAVAILABLE' ||
    code === 'SOURCE_CONTEXT_UNAVAILABLE' ||
    category === 'AUTHORIZATION_FAILURE' ||
    category === 'SOURCE_CONTEXT_UNAVAILABLE'
  ) {
    return make(
      'SOURCE_UNBOUND_OR_DISABLED',
      'Não foi possível validar a fonte',
      'Não foi possível confirmar a autorização da lista ativa neste momento. Tente novamente ou envie um relato ao gestor para verificação.',
      code || category || 'SOURCE_AUTHORIZATION_UNCONFIRMED',
    );
  }

  // 8. Servidor indisponível (HTTP 5xx ou SOURCE_UNAVAILABLE explícito)
  if (
    (httpStatus !== null && httpStatus >= 500) ||
    code === 'SOURCE_UNAVAILABLE' ||
    category === 'SOURCE_UNAVAILABLE'
  ) {
    return make(
      'SERVER_UNAVAILABLE',
      'Serviço temporariamente indisponível',
      'O servidor de transmissão não respondeu no momento. Aguarde alguns instantes e tente novamente.',
      code || 'SERVER_UNAVAILABLE',
    );
  }

  // 9. Falhas HTTP 4xx (incluindo 403 genérico — NUNCA rotular como assinatura expirada)
  if ((httpStatus !== null && httpStatus >= 400 && httpStatus < 500) || category === 'HTTP_ERROR') {
    return make(
      'HTTP_ERROR',
      'Conteúdo indisponível no momento',
      'Não foi possível abrir este conteúdo agora. Tente novamente mais tarde ou envie um relato ao gestor para análise.',
      code || 'HTTP_ERROR',
    );
  }

  // 10. DNS / Rede / Timeout
  if (
    category === 'NETWORK_TIMEOUT' ||
    category === 'NETWORK_ERROR' ||
    code === 'DIRECTORY_JSON_FETCH_FAILED' ||
    code === 'DIRECTORY_JSON_TOO_LARGE' ||
    code === 'DIRECTORY_DETAILS_BUSY' ||
    msg.includes('TIMEOUT') ||
    msg.includes('NETWORK') ||
    msg.includes('DNS')
  ) {
    return make(
      'DNS_OR_NETWORK_ERROR',
      'Falha de conexão',
      'Não foi possível conectar para iniciar a reprodução. Verifique sua conexão com a internet e tente novamente.',
      code || category || 'NETWORK_ERROR',
    );
  }

  // 11. Decoder
  if (category === 'DECODER_ERROR' || code === 'DECODER_ERROR') {
    return make(
      'DECODER_ERROR',
      'Formato não compatível com o aparelho',
      'Este aparelho não conseguiu decodificar o vídeo deste título. Envie um relato ao gestor para verificarmos a compatibilidade.',
      code || 'DECODER_ERROR',
    );
  }

  // 12. Parser / Mídia inválida
  if (
    category === 'MEDIA_PARSER_FAILURE' ||
    category === 'EPISODE_PARSE_FAILURE' ||
    category === 'INCOMPATIBLE_RESPONSE' ||
    code === 'DIRECTORY_SERIES_DETAILS_INVALID' ||
    code === 'DIRECTORY_JSON_INVALID' ||
    code === 'DIRECTORY_SOURCE_UNSUPPORTED'
  ) {
    return make(
      'PARSER_ERROR',
      'Não foi possível ler este conteúdo',
      'Os dados deste conteúdo estão incompletos ou incompatíveis no momento. Envie um relato ao gestor para análise.',
      code || category || 'PARSER_ERROR',
    );
  }

  // 13. Causa indeterminada (fallback seguro)
  return make(
    'INDETERMINATE',
    'Não foi possível reproduzir',
    'Ocorreu uma falha inesperada ao tentar abrir este conteúdo. Tente novamente ou envie um relato ao gestor para investigação.',
    code || category || 'INDETERMINATE',
  );
}
