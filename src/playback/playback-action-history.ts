/**
 * Xandeflix Prebuilt — Playback Technical Action History (Circular Ring Buffer)
 * GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01
 *
 * Mantém um buffer circular em memória com os últimos 30 eventos técnicos
 * ocorridos nos últimos 5 minutos relevantes à reprodução.
 *
 * Regras de privacidade e segurança:
 * - NUNCA registra credenciais, senhas, URLs de transmissão, tokens, cookies,
 *   PINs, chaves de ativação ou dados pessoais alheios à falha.
 * - Congela um snapshot imutável no momento do erro.
 * - Nenhum relato é transmitido automaticamente sem ação expressa do usuário.
 */

import type { PlaybackFailureClass, PlaybackFailureStage } from './playback-error-classifier.ts';

export const ACTION_HISTORY_MAX_EVENTS = 30;
export const ACTION_HISTORY_WINDOW_MS = 5 * 60 * 1000;
export const CURRENT_APP_VERSION = '1.0.60';

export interface PlaybackActionEventInput {
  module: string;
  screen: string;
  action: string;
  stage?: PlaybackFailureStage | string;
  authState?: string;
  licenseState?: string;
  sourceState?: string;
  playerEngine?: string;
  technicalCode?: string;
  httpStatus?: number | null;
  observedAtMs?: number;
}

export interface PlaybackActionEvent {
  timestampIso: string;
  module: string;
  screen: string;
  action: string;
  stage: string;
  authState?: string;
  licenseState?: string;
  sourceState?: string;
  playerEngine?: string;
  technicalCode?: string;
  httpStatus?: number;
}

export interface FrozenPlaybackActionHistory {
  appVersion: string;
  deviceId: string;
  capturedAtIso: string;
  failureClass: PlaybackFailureClass;
  failureStage: PlaybackFailureStage;
  technicalCode: string;
  httpStatus: number | null;
  playerEngine: string;
  events: readonly PlaybackActionEvent[];
}

const SECRET_OR_URL_PATTERN = /(https?:\/\/|rtmp:\/\/|rtsp:\/\/|password|passwd|secret|token|cookie|bearer|authorization|pin=|puk=|activation[_-]?key|m3u_plus|get\.php)/i;

/** Sanitiza tokens curtos técnicos, rejeitando qualquer URL ou padrão de credencial. */
export function sanitizeTechnicalToken(value: unknown, maxLen = 64): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || SECRET_OR_URL_PATTERN.test(trimmed)) return undefined;
  const cleaned = trimmed.replace(/[\r\n\t]+/g, ' ').slice(0, maxLen);
  return cleaned || undefined;
}

export class PlaybackActionHistoryBuffer {
  private readonly maxEvents: number;
  private readonly windowMs: number;
  private buffer: Array<{ atMs: number; event: PlaybackActionEvent }> = [];

  constructor(maxEvents = ACTION_HISTORY_MAX_EVENTS, windowMs = ACTION_HISTORY_WINDOW_MS) {
    this.maxEvents = Math.max(1, maxEvents);
    this.windowMs = Math.max(1_000, windowMs);
  }

  private prune(nowMs: number): void {
    const cutoff = nowMs - this.windowMs;
    if (this.buffer.length === 0) return;
    this.buffer = this.buffer.filter((entry) => entry.atMs >= cutoff);
    if (this.buffer.length > this.maxEvents) {
      this.buffer = this.buffer.slice(this.buffer.length - this.maxEvents);
    }
  }

  record(input: PlaybackActionEventInput): PlaybackActionEvent | null {
    const nowMs = typeof input.observedAtMs === 'number' && Number.isFinite(input.observedAtMs)
      ? input.observedAtMs
      : Date.now();
    const mod = sanitizeTechnicalToken(input.module, 48);
    const screen = sanitizeTechnicalToken(input.screen, 48);
    const action = sanitizeTechnicalToken(input.action, 64);
    if (!mod || !screen || !action) return null;

    const event: PlaybackActionEvent = {
      timestampIso: new Date(nowMs).toISOString(),
      module: mod,
      screen,
      action,
      stage: sanitizeTechnicalToken(input.stage, 48) || 'UNKNOWN',
    };

    const authState = sanitizeTechnicalToken(input.authState, 40);
    if (authState) event.authState = authState;
    const licenseState = sanitizeTechnicalToken(input.licenseState, 40);
    if (licenseState) event.licenseState = licenseState;
    const sourceState = sanitizeTechnicalToken(input.sourceState, 40);
    if (sourceState) event.sourceState = sourceState;
    const playerEngine = sanitizeTechnicalToken(input.playerEngine, 40);
    if (playerEngine) event.playerEngine = playerEngine;
    const technicalCode = sanitizeTechnicalToken(input.technicalCode, 64);
    if (technicalCode) event.technicalCode = technicalCode;
    if (typeof input.httpStatus === 'number' && Number.isInteger(input.httpStatus) && input.httpStatus >= 100 && input.httpStatus <= 599) {
      event.httpStatus = input.httpStatus;
    }

    this.buffer.push({ atMs: nowMs, event });
    this.prune(nowMs);
    return event;
  }

  freeze(params: {
    deviceId?: string | null;
    appVersion?: string;
    failureClass: PlaybackFailureClass;
    failureStage: PlaybackFailureStage;
    technicalCode: string;
    httpStatus: number | null;
    playerEngine: string;
    capturedAtMs?: number;
  }): FrozenPlaybackActionHistory {
    const nowMs = typeof params.capturedAtMs === 'number' && Number.isFinite(params.capturedAtMs)
      ? params.capturedAtMs
      : Date.now();
    this.prune(nowMs);
    const frozenEvents = this.buffer.map((entry) => Object.freeze({ ...entry.event }));
    return Object.freeze({
      appVersion: sanitizeTechnicalToken(params.appVersion, 24) || CURRENT_APP_VERSION,
      deviceId: sanitizeTechnicalToken(params.deviceId, 64) || 'UNAVAILABLE',
      capturedAtIso: new Date(nowMs).toISOString(),
      failureClass: params.failureClass,
      failureStage: params.failureStage,
      technicalCode: sanitizeTechnicalToken(params.technicalCode, 64) || 'INDETERMINATE',
      httpStatus: params.httpStatus,
      playerEngine: sanitizeTechnicalToken(params.playerEngine, 48) || 'UNKNOWN',
      events: Object.freeze(frozenEvents),
    });
  }

  size(nowMs = Date.now()): number {
    this.prune(nowMs);
    return this.buffer.length;
  }

  clear(): void {
    this.buffer = [];
  }
}

export const playbackActionHistory = new PlaybackActionHistoryBuffer();
