import type { ManagerManagedSourceConfig, ManagerSourceType } from '../../control-plane/client/manager-remote-control-plane-authority.ts';

export type UnifiedSourceInputMode = 'XTREAM' | 'M3U' | 'SHORT_URL';
export type PreferredScheme = 'http' | 'https';

export interface XtreamInputDraft {
  host: string;
  scheme: PreferredScheme;
  port?: string;
  username: string;
  password: string;
  token?: string;
}

export interface M3uInputDraft {
  url: string;
  scheme: PreferredScheme;
  token?: string;
}

export interface ShortUrlInputDraft {
  shortUrl: string;
  scheme: PreferredScheme;
  resolvedUrl?: string;
  resolvedConfirmed?: boolean;
}

export interface DetectedXtreamFromM3u {
  endpoint: string;
  scheme: PreferredScheme;
  host: string;
  port: string;
  username: string;
  password: string;
  originalOutputParam: string | null;
  originalTypeParam: string | null;
}

export interface NormalizedSourceResult {
  ok: true;
  protocol: ManagerSourceType;
  sourceConfig: ManagerManagedSourceConfig;
  normalizedDisplayUrl: string;
  schemeAddedByAssistant: boolean;
  detectedXtreamCandidate?: DetectedXtreamFromM3u;
}

export interface NormalizedSourceError {
  ok: false;
  code:
    | 'INVALID_FORMAT'
    | 'INVALID_HOST'
    | 'INVALID_PORT'
    | 'EMBEDDED_CREDENTIALS_NOT_ALLOWED'
    | 'MISSING_CREDENTIALS'
    | 'SHORT_URL_UNRESOLVED'
    | 'SHORT_URL_UNCONFIRMED';
  message: string;
}

export type SourceNormalizationOutcome = NormalizedSourceResult | NormalizedSourceError;

const HAS_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
const CONTROL_CHARS_RE = /[\x00-\x1f\x7f\s]/;

export function sanitizeTextForDisplay(input: string): string {
  return String(input || '')
    .replace(/([?&](?:username|user|password|pass|token|key|auth)=)[^&#\s]+/gi, '$1<REDACTED>')
    .replace(/(https?:\/\/)([^/@\s]+):([^/@\s]+)@/gi, '$1<REDACTED>:<REDACTED>@')
    .replace(/(\/(?:p|live|movie|series|get)\/)([^/\s]+)\/([^/\s]+)(\/|$)/gi, '$1<REDACTED>/<REDACTED>$4');
}

export function sanitizeUrlOriginOnly(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
  } catch {
    return '<URL_INVALIDA>';
  }
}

function isValidPublicStyleHostname(hostname: string): boolean {
  const h = hostname.trim().toLowerCase();
  if (!h || h.length > 253) return false;
  if (h.endsWith('.') || h.startsWith('.') || h.includes('..')) return false;
  // IPv6 literal in brackets
  if (h.startsWith('[') && h.endsWith(']')) return true;
  // IPv4 literal
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h)) return true;
  // Domain name must contain at least one dot and a valid TLD (>= 2 alpha chars or punycode)
  const labels = h.split('.');
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(tld)) return false;
  return labels.every((lbl) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(lbl));
}

export function normalizeUrlWithAssistedScheme(
  rawInput: string,
  preferredScheme: PreferredScheme,
): { ok: true; url: URL; schemeAdded: boolean } | { ok: false; code: 'INVALID_FORMAT' | 'INVALID_HOST'; message: string } {
  const trimmed = rawInput.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Informe um endereço válido sem espaços ou quebras de linha.' };
  }

  let candidate = trimmed;
  let schemeAdded = false;
  if (!HAS_SCHEME_RE.test(candidate)) {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate) && !/^[a-zA-Z0-9.-]+:\d+(?:\/|$)/.test(candidate)) {
      return { ok: false, code: 'INVALID_FORMAT', message: 'Protocolo não suportado. Utilize apenas HTTP ou HTTPS.' };
    }
    candidate = `${preferredScheme}://${candidate.replace(/^\/+/, '')}`;
    schemeAdded = true;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Formato de endereço inválido. Verifique o domínio e os parâmetros.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, code: 'INVALID_FORMAT', message: 'Protocolo não suportado. Utilize apenas HTTP ou HTTPS.' };
  }
  if (!isValidPublicStyleHostname(parsed.hostname)) {
    return {
      ok: false,
      code: 'INVALID_HOST',
      message: 'Domínio inválido ou incompleto (verifique se a extensão do domínio foi informada corretamente).',
    };
  }
  return { ok: true, url: parsed, schemeAdded };
}

export function detectXtreamFromM3uUrl(rawUrl: string): DetectedXtreamFromM3u | undefined {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return undefined;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
  if (parsed.username || parsed.password) return undefined;
  if (!/\/(?:get|player_api)\.php$/i.test(parsed.pathname)) return undefined;

  const users = parsed.searchParams.getAll('username');
  const passes = parsed.searchParams.getAll('password');
  if (users.length !== 1 || passes.length !== 1) return undefined;
  const username = users[0]?.trim();
  const password = passes[0];
  if (!username || !password) return undefined;

  const basePath = parsed.pathname.replace(/\/(?:get|player_api)\.php$/i, '').replace(/\/+$/, '');
  const scheme: PreferredScheme = parsed.protocol === 'https:' ? 'https' : 'http';
  return {
    endpoint: `${parsed.origin}${basePath}`,
    scheme,
    host: parsed.hostname,
    port: parsed.port || '',
    username,
    password,
    originalOutputParam: parsed.searchParams.get('output'),
    originalTypeParam: parsed.searchParams.get('type'),
  };
}

export function normalizeXtreamInput(draft: XtreamInputDraft): SourceNormalizationOutcome {
  const rawHost = draft.host.trim();
  if (!rawHost) {
    return { ok: false, code: 'INVALID_HOST', message: 'Informe o DNS ou domínio do servidor Xtream.' };
  }

  const parsedRes = normalizeUrlWithAssistedScheme(rawHost, draft.scheme);
  if (!parsedRes.ok) return parsedRes;

  const parsed = parsedRes.url;
  if (parsed.username || parsed.password) {
    return {
      ok: false,
      code: 'EMBEDDED_CREDENTIALS_NOT_ALLOWED',
      message: 'Não informe usuário ou senha na URL do servidor Xtream; use os campos dedicados.',
    };
  }

  const cleanPort = (draft.port || '').trim();
  if (cleanPort) {
    if (!/^\d{1,5}$/.test(cleanPort)) {
      return { ok: false, code: 'INVALID_PORT', message: 'Porta inválida. Informe um número entre 1 e 65535.' };
    }
    const portNum = Number(cleanPort);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      return { ok: false, code: 'INVALID_PORT', message: 'Porta inválida. Informe um número entre 1 e 65535.' };
    }
    parsed.port = String(portNum);
  }

  const username = draft.username.trim();
  const password = draft.password;
  if (!username || !password) {
    return { ok: false, code: 'MISSING_CREDENTIALS', message: 'Informe o usuário e a senha da fonte Xtream.' };
  }

  const cleanPath = parsed.pathname.replace(/\/(?:get|player_api)\.php$/i, '').replace(/\/+$/, '');
  const endpoint = `${parsed.origin}${cleanPath}`;
  const token = draft.token?.trim();

  return {
    ok: true,
    protocol: 'XTREAM',
    sourceConfig: {
      endpoint,
      username,
      password,
      ...(token ? { token } : {}),
    },
    normalizedDisplayUrl: endpoint,
    schemeAddedByAssistant: parsedRes.schemeAdded,
  };
}

export function normalizeM3uInput(draft: M3uInputDraft): SourceNormalizationOutcome {
  const parsedRes = normalizeUrlWithAssistedScheme(draft.url, draft.scheme);
  if (!parsedRes.ok) return parsedRes;

  const playlistUrl = parsedRes.url.href;
  const token = draft.token?.trim();
  const detectedXtreamCandidate = detectXtreamFromM3uUrl(playlistUrl);

  return {
    ok: true,
    protocol: 'M3U',
    sourceConfig: {
      playlistUrl,
      ...(token ? { token } : {}),
    },
    normalizedDisplayUrl: sanitizeUrlOriginOnly(playlistUrl),
    schemeAddedByAssistant: parsedRes.schemeAdded,
    ...(detectedXtreamCandidate ? { detectedXtreamCandidate } : {}),
  };
}

export function normalizeShortUrlForProbe(
  draft: ShortUrlInputDraft,
): { ok: true; url: string; schemeAdded: boolean } | NormalizedSourceError {
  const parsedRes = normalizeUrlWithAssistedScheme(draft.shortUrl, draft.scheme);
  if (!parsedRes.ok) return parsedRes;
  return { ok: true, url: parsedRes.url.href, schemeAdded: parsedRes.schemeAdded };
}

export function normalizeConfirmedShortUrl(draft: ShortUrlInputDraft): SourceNormalizationOutcome {
  if (!draft.resolvedUrl) {
    return {
      ok: false,
      code: 'SHORT_URL_UNRESOLVED',
      message: 'Resolva e teste a URL encurtada antes de cadastrar a fonte.',
    };
  }
  if (!draft.resolvedConfirmed) {
    return {
      ok: false,
      code: 'SHORT_URL_UNCONFIRMED',
      message: 'Confirme o destino resolvido da URL encurtada antes de salvar.',
    };
  }
  return normalizeM3uInput({ url: draft.resolvedUrl, scheme: draft.scheme });
}
