export const APP_RUNTIME_VERSION = '1.0.59';

export interface LivePlaybackDiagnosticSnapshot {
  correlationId: string;
  recoveryReason: string;
  errorCategory: string;
  failureStage?: string;
  causeCode?: string;
  appVersion?: string;
  localSourceVersion?: number;
  remoteSourceVersion?: number;
  media3ErrorCode?: number;
  httpStatus?: number;
  candidateIndex: number;
  hasReachedReady: boolean;
  firstFrameMs?: number;
  bufferedMs?: number;
}

const HEADER = 'XANDEFLIX_LIVE_DIAGNOSTIC_V1';
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;
const SAFE_CODE = /^[A-Z0-9_]{1,64}$/;
const SAFE_VERSION = /^[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]{1,24})?$/;

function safeToken(value: unknown, fallback = 'UNKNOWN'): string {
  return typeof value === 'string' && SAFE_CODE.test(value) ? value : fallback;
}

function safeVersion(value: unknown, fallback = APP_RUNTIME_VERSION): string {
  return typeof value === 'string' && SAFE_VERSION.test(value) ? value : fallback;
}

function safeInt(value: unknown, min: number, max: number): string {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
    ? String(value)
    : 'UNAVAILABLE';
}

export function createDiagnosticCorrelationId(prefix = 'diag'): string {
  const safePrefix = /^[A-Za-z0-9_-]{1,12}$/.test(prefix) ? prefix : 'diag';
  return `${safePrefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Closed, sanitized diagnostic report: never contains URLs, passwords, tokens, keys or credentials. */
export function formatLivePlaybackDiagnostic(snapshot: LivePlaybackDiagnosticSnapshot): string {
  const correlationId = typeof snapshot.correlationId === 'string' && SAFE_ID.test(snapshot.correlationId)
    ? snapshot.correlationId
    : 'UNKNOWN';
  return [
    HEADER,
    `APP_VERSION=${safeVersion(snapshot.appVersion)}`,
    `CORRELATION_ID=${correlationId}`,
    `FAILURE_STAGE=${safeToken(snapshot.failureStage, 'PLAYBACK')}`,
    `CAUSE_CODE=${safeToken(snapshot.causeCode, safeToken(snapshot.errorCategory))}`,
    `RECOVERY_REASON=${safeToken(snapshot.recoveryReason)}`,
    `ERROR_CATEGORY=${safeToken(snapshot.errorCategory)}`,
    `LOCAL_SOURCE_VERSION=${safeInt(snapshot.localSourceVersion, 1, 1000000)}`,
    `REMOTE_SOURCE_VERSION=${safeInt(snapshot.remoteSourceVersion, 1, 1000000)}`,
    `MEDIA3_ERROR_CODE=${safeInt(snapshot.media3ErrorCode, 1000, 2147483647)}`,
    `HTTP_STATUS=${safeInt(snapshot.httpStatus, 400, 599)}`,
    `CANDIDATE_INDEX=${safeInt(snapshot.candidateIndex, 0, 16)}`,
    `HAS_REACHED_READY=${snapshot.hasReachedReady ? 'true' : 'false'}`,
    `FIRST_FRAME_MS=${safeInt(snapshot.firstFrameMs, 0, 600000)}`,
    `BUFFERED_MS=${safeInt(snapshot.bufferedMs, 0, 600000)}`,
  ].join('\n');
}

export function formatPlaybackFailureDiagnostic(params: {
  failureStage: string;
  causeCode: string;
  errorCategory: string;
  localSourceVersion?: number;
  remoteSourceVersion?: number;
  media3ErrorCode?: number;
  httpStatus?: number;
  correlationId?: string;
  appVersion?: string;
}): string {
  return formatLivePlaybackDiagnostic({
    correlationId: params.correlationId || createDiagnosticCorrelationId('pb'),
    failureStage: params.failureStage,
    causeCode: params.causeCode,
    recoveryReason: 'NOT_APPLICABLE',
    errorCategory: params.errorCategory,
    appVersion: params.appVersion,
    localSourceVersion: params.localSourceVersion,
    remoteSourceVersion: params.remoteSourceVersion,
    media3ErrorCode: params.media3ErrorCode,
    httpStatus: params.httpStatus,
    candidateIndex: 0,
    hasReachedReady: false,
  });
}

export async function copyDiagnosticText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below when Clipboard API is restricted in WebView.
  }
  try {
    if (typeof document !== 'undefined') {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', 'true');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const copied = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      document.body.removeChild(area);
      return copied;
    }
  } catch {
    return false;
  }
  return false;
}
