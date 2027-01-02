/**
 * Xandeflix Prebuilt — Unified Playback Error Event Bus
 * GATE XANDEFLIX-SECURE-PLAYBACK-ERROR-01
 *
 * Centraliza todos os erros de reprodução (pré-player e pós-player, filmes, séries
 * e TV ao vivo) no pop-up modal unificado PlaybackErrorNotice, eliminando mensagens
 * e botões técnicos inline ao lado dos botões de reprodução.
 */

import { classifyPlaybackError, type ClassifyPlaybackErrorInput, type ClassifiedPlaybackError } from './playback-error-classifier.ts';
import { playbackActionHistory, type FrozenPlaybackActionHistory } from './playback-action-history.ts';

export interface UnifiedPlaybackErrorNotice {
  id: string;
  classified: ClassifiedPlaybackError;
  screen: string;
  frozenHistory: FrozenPlaybackActionHistory;
  legacyV1Diagnostic?: string | null;
}

type Listener = (notice: UnifiedPlaybackErrorNotice | null) => void;

let currentNotice: UnifiedPlaybackErrorNotice | null = null;
const listeners = new Set<Listener>();

function emit(next: UnifiedPlaybackErrorNotice | null): void {
  currentNotice = next;
  listeners.forEach((fn) => {
    try {
      fn(next);
    } catch {
      /* Isola falhas de ouvintes individuais */
    }
  });
}

export function publishPlaybackError(
  input: ClassifyPlaybackErrorInput & {
    screen: string;
    deviceId?: string | null;
    legacyV1Diagnostic?: string | null;
  },
): UnifiedPlaybackErrorNotice {
  const classified = classifyPlaybackError(input);
  playbackActionHistory.record({
    module: 'playback',
    screen: input.screen,
    action: 'PLAYBACK_ERROR_CAPTURED',
    stage: classified.failureStage,
    technicalCode: classified.technicalCode,
    httpStatus: classified.httpStatus,
    playerEngine: classified.playerEngine,
    licenseState: input.licenseStatus || undefined,
    sourceState: input.sourceStatus || undefined,
    authState: input.deviceStatus || undefined,
  });

  const frozenHistory = playbackActionHistory.freeze({
    deviceId: input.deviceId,
    failureClass: classified.failureClass,
    failureStage: classified.failureStage,
    technicalCode: classified.technicalCode,
    httpStatus: classified.httpStatus,
    playerEngine: classified.playerEngine,
  });

  const notice: UnifiedPlaybackErrorNotice = {
    id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    classified,
    screen: input.screen,
    frozenHistory,
    legacyV1Diagnostic: input.legacyV1Diagnostic ?? null,
  };
  emit(notice);
  return notice;
}

export function clearPlaybackError(): void {
  if (currentNotice !== null) emit(null);
}

export function getCurrentPlaybackError(): UnifiedPlaybackErrorNotice | null {
  return currentNotice;
}

export function subscribePlaybackError(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
