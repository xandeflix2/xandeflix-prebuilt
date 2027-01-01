import type { LivePlaybackDiagnosticSnapshot } from './live-playback-diagnostic.ts';

/** Local live recovery only. No media requests or authorization are performed here. */
export const COLD_START_TIMEOUT_MS = 15000;
export const MID_STREAM_STALL_TIMEOUT_MS = 8000;
export const MAX_CHANNEL_BUDGET_MS = 30000;
export const MAX_CONSECUTIVE_AUTO_SWITCHES = 3;
const BUFFER_PROGRESS_DELTA_MS = 250;

export interface LiveRecoveryState {
  previewId: string;
  requestId: string;
  state: 'IDLE' | 'BUFFERING' | 'READY' | 'ENDED';
  playWhenReady: boolean;
  foreground: boolean;
  suppressed: boolean;
  obscured: boolean;
  bufferedMs?: number;
  candidateIndex?: number;
  hasReachedReady?: boolean;
  firstFrameMs?: number;
}

export type LiveRecoveryReason =
  | 'BUFFER_TIMEOUT'
  | 'COLD_START_TIMEOUT'
  | 'MID_STREAM_STALL'
  | 'MEDIA_ERROR'
  | 'STREAM_ENDED';

export interface LiveRecoveryErrorEvent {
  requestId?: string;
  previewId?: string;
  errorCode?: string;
  media3ErrorCode?: number;
  errorCategory?: string;
  httpStatus?: number;
  candidateIndex?: number;
  hasReachedReady?: boolean;
  firstFrameMs?: number;
  bufferedMs?: number;
}

export interface LiveRecoveryClock {
  now(): number;
  schedule(callback: () => void, delay: number): unknown;
  cancel(timer: unknown): void;
}

export interface LiveRecoveryOptions {
  coldStartTimeoutMs?: number;
  midStreamStallTimeoutMs?: number;
  maxBudgetMs?: number;
}

const clock: LiveRecoveryClock = {
  now: () => performance.now(),
  schedule: (callback, delay) => setTimeout(callback, delay),
  cancel: timer => clearTimeout(timer as ReturnType<typeof setTimeout>),
};

/** One decision per tune; the view ID alone is insufficient because the view is reused. */
export class LiveAutoRecovery {
  private active = true;
  private previewId: string | undefined;
  private eligible = false;
  private bufferedSince: number | undefined;
  private tuneStartedAt: number | undefined;
  private hasReachedReady = false;
  private firstFrameMs: number | undefined;
  private lastBufferedMs: number | undefined;
  private candidateIndex = 0;
  private lastErrorCategory = 'UNKNOWN';
  private lastMedia3ErrorCode: number | undefined;
  private lastHttpStatus: number | undefined;
  private timer: unknown;
  private requestId: string;
  private recover: (reason: LiveRecoveryReason, diagnostic: LivePlaybackDiagnosticSnapshot) => void;
  private time: LiveRecoveryClock;
  private readonly coldStartTimeoutMs: number;
  private readonly midStreamStallTimeoutMs: number;
  private readonly maxBudgetMs: number;

  constructor(
    requestId: string,
    recover: (reason: LiveRecoveryReason, diagnostic: LivePlaybackDiagnosticSnapshot) => void,
    time: LiveRecoveryClock = clock,
    options: LiveRecoveryOptions = {},
  ) {
    this.requestId = requestId;
    this.recover = recover;
    this.time = time;
    this.coldStartTimeoutMs = options.coldStartTimeoutMs ?? COLD_START_TIMEOUT_MS;
    this.midStreamStallTimeoutMs = options.midStreamStallTimeoutMs ?? MID_STREAM_STALL_TIMEOUT_MS;
    this.maxBudgetMs = options.maxBudgetMs ?? MAX_CHANNEL_BUDGET_MS;
  }

  bind(previewId: string): void {
    if (this.previewId && this.previewId !== previewId) this.cancel();
    else this.previewId = previewId;
  }

  getDiagnosticSnapshot(recoveryReason = 'NONE'): LivePlaybackDiagnosticSnapshot {
    return {
      correlationId: this.requestId,
      recoveryReason,
      errorCategory: this.lastErrorCategory,
      media3ErrorCode: this.lastMedia3ErrorCode,
      httpStatus: this.lastHttpStatus,
      candidateIndex: this.candidateIndex,
      hasReachedReady: this.hasReachedReady,
      firstFrameMs: this.firstFrameMs,
      bufferedMs: this.lastBufferedMs,
    };
  }

  private matches(event: { requestId?: string; previewId?: string }): boolean {
    if (!this.active || event.requestId !== this.requestId || !event.previewId) return false;
    if (this.previewId && this.previewId !== event.previewId) return false;
    this.previewId = event.previewId;
    return true;
  }

  state(event: LiveRecoveryState): void {
    if (!this.matches(event)) return;
    const now = this.time.now();
    if (this.tuneStartedAt === undefined) this.tuneStartedAt = now;

    if (typeof event.candidateIndex === 'number' && Number.isInteger(event.candidateIndex) && event.candidateIndex >= 0) {
      if (event.candidateIndex !== this.candidateIndex) {
        this.candidateIndex = event.candidateIndex;
        // Candidate switch resets the active stall timer (still bounded by maxBudgetMs).
        this.clearBuffer();
        this.lastBufferedMs = typeof event.bufferedMs === 'number' ? event.bufferedMs : undefined;
      }
    }

    if (event.hasReachedReady === true || event.state === 'READY') {
      if (!this.hasReachedReady) {
        this.hasReachedReady = true;
        this.firstFrameMs = typeof event.firstFrameMs === 'number' && event.firstFrameMs >= 0
          ? Math.round(event.firstFrameMs)
          : Math.max(0, Math.round(now - this.tuneStartedAt));
      }
    }

    this.eligible = event.playWhenReady === true && event.foreground === true
      && event.suppressed === false && event.obscured === false;

    if (this.eligible && event.state === 'ENDED') {
      this.fire('STREAM_ENDED');
      return;
    }
    if (!this.eligible || event.state !== 'BUFFERING') {
      if (typeof event.bufferedMs === 'number' && event.bufferedMs >= 0) {
        this.lastBufferedMs = Math.round(event.bufferedMs);
      }
      this.clearBuffer();
      return;
    }

    // Effective buffer progress extends the wait within the global channel budget.
    if (typeof event.bufferedMs === 'number' && event.bufferedMs >= 0) {
      const rounded = Math.round(event.bufferedMs);
      if (this.lastBufferedMs !== undefined && rounded >= this.lastBufferedMs + BUFFER_PROGRESS_DELTA_MS) {
        this.bufferedSince = now;
        if (this.timer !== undefined) {
          this.time.cancel(this.timer);
          this.timer = undefined;
        }
      }
      this.lastBufferedMs = rounded;
    }

    if (this.bufferedSince === undefined) this.bufferedSince = now;
    if (this.timer === undefined) this.schedule();
  }

  error(event: LiveRecoveryErrorEvent): boolean {
    if (!this.matches(event)) return false;
    if (typeof event.errorCategory === 'string') this.lastErrorCategory = event.errorCategory;
    if (typeof event.media3ErrorCode === 'number') this.lastMedia3ErrorCode = event.media3ErrorCode;
    if (typeof event.httpStatus === 'number') this.lastHttpStatus = event.httpStatus;
    if (typeof event.candidateIndex === 'number') this.candidateIndex = event.candidateIndex;
    if (event.hasReachedReady === true) this.hasReachedReady = true;
    if (typeof event.firstFrameMs === 'number' && event.firstFrameMs >= 0) this.firstFrameMs = Math.round(event.firstFrameMs);
    if (typeof event.bufferedMs === 'number' && event.bufferedMs >= 0) this.lastBufferedMs = Math.round(event.bufferedMs);

    // Authorization/access denials must NEVER auto-skip to bypass provider restrictions.
    if (event.httpStatus === 401 || event.httpStatus === 403) {
      this.cancel();
      return false;
    }

    if (this.eligible && event.errorCode === 'LIVE_PREVIEW_PLAYBACK_FAILED') {
      this.fire('MEDIA_ERROR');
      return true;
    }
    return false;
  }

  private activeTimeoutMs(): number {
    return this.hasReachedReady ? this.midStreamStallTimeoutMs : this.coldStartTimeoutMs;
  }

  private schedule(): void {
    const now = this.time.now();
    const limit = this.activeTimeoutMs();
    const elapsedBuffer = now - this.bufferedSince!;
    const elapsedBudget = this.tuneStartedAt !== undefined ? now - this.tuneStartedAt : elapsedBuffer;
    const remainingBuffer = limit + 1 - elapsedBuffer;
    const remainingBudget = this.maxBudgetMs + 1 - elapsedBudget;
    const delay = Math.max(1, Math.min(remainingBuffer, remainingBudget));

    this.timer = this.time.schedule(() => {
      this.timer = undefined;
      if (!this.active || !this.eligible || this.bufferedSince === undefined) return;
      const current = this.time.now();
      const bufferElapsed = current - this.bufferedSince;
      const budgetElapsed = this.tuneStartedAt !== undefined ? current - this.tuneStartedAt : bufferElapsed;
      if (bufferElapsed > this.activeTimeoutMs() || budgetElapsed > this.maxBudgetMs) {
        this.lastErrorCategory = 'NETWORK_TIMEOUT';
        this.fire(this.hasReachedReady ? 'MID_STREAM_STALL' : 'COLD_START_TIMEOUT');
      } else {
        this.schedule();
      }
    }, delay);
  }

  private clearBuffer(): void {
    if (this.timer !== undefined) this.time.cancel(this.timer);
    this.timer = undefined;
    this.bufferedSince = undefined;
  }

  private fire(reason: LiveRecoveryReason): void {
    if (!this.active) return;
    const snapshot = this.getDiagnosticSnapshot(reason);
    this.cancel();
    this.recover(reason, snapshot);
  }

  cancel(): void {
    this.active = false;
    this.clearBuffer();
  }
}

/** Handoff cannot select a new channel until the previous native/C9 cleanup settles. */
export async function recoverNextLiveChannel<T>(port: {
  current(): boolean;
  cleanup(): Promise<void>;
  next(): Promise<T | undefined>;
  permitted(channel: T): Promise<boolean>;
  select(channel: T): void;
}): Promise<'SELECTED' | 'CANCELLED' | 'END' | 'BLOCKED'> {
  if (!port.current()) return 'CANCELLED';
  await port.cleanup();
  if (!port.current()) return 'CANCELLED';
  const next = await port.next();
  if (!port.current()) return 'CANCELLED';
  if (!next) return 'END';
  const permitted = await port.permitted(next);
  if (!port.current()) return 'CANCELLED';
  if (!permitted) return 'BLOCKED';
  port.select(next);
  return 'SELECTED';
}
