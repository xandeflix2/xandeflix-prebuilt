export interface LivePlaybackDiagnosticSnapshot {
  correlationId: string;
  recoveryReason: string;
  errorCategory: string;
  media3ErrorCode?: number;
  httpStatus?: number;
  candidateIndex: number;
  hasReachedReady: boolean;
  firstFrameMs?: number;
  bufferedMs?: number;
}

const HEADER = 'XANDEFLIX_LIVE_DIAGNOSTIC_V1';
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;
const SAFE_CODE = /^[A-Z0-9_]{1,48}$/;

function safeToken(value: unknown, fallback = 'UNKNOWN'): string {
  return typeof value === 'string' && SAFE_CODE.test(value) ? value : fallback;
}

function safeInt(value: unknown, min: number, max: number): string {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
    ? String(value)
    : 'UNAVAILABLE';
}

/** Closed, sanitized diagnostic report: never contains URLs, passwords, tokens, keys or credentials. */
export function formatLivePlaybackDiagnostic(snapshot: LivePlaybackDiagnosticSnapshot): string {
  const correlationId = typeof snapshot.correlationId === 'string' && SAFE_ID.test(snapshot.correlationId)
    ? snapshot.correlationId
    : 'UNKNOWN';
  return [
    HEADER,
    `CORRELATION_ID=${correlationId}`,
    `RECOVERY_REASON=${safeToken(snapshot.recoveryReason)}`,
    `ERROR_CATEGORY=${safeToken(snapshot.errorCategory)}`,
    `MEDIA3_ERROR_CODE=${safeInt(snapshot.media3ErrorCode, 1000, 2147483647)}`,
    `HTTP_STATUS=${safeInt(snapshot.httpStatus, 400, 599)}`,
    `CANDIDATE_INDEX=${safeInt(snapshot.candidateIndex, 0, 16)}`,
    `HAS_REACHED_READY=${snapshot.hasReachedReady ? 'true' : 'false'}`,
    `FIRST_FRAME_MS=${safeInt(snapshot.firstFrameMs, 0, 600000)}`,
    `BUFFERED_MS=${safeInt(snapshot.bufferedMs, 0, 600000)}`,
  ].join('\n');
}
