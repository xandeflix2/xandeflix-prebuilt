import React, { useEffect, useRef, useState } from 'react';
import {
  createPlaybackReportRequestId,
  getPlaybackErrorReportService,
} from '../../control-plane/client/playback-error-report.service.ts';
import {
  classifyPlaybackError,
  containsForbiddenTechnicalNoise,
} from '../../playback/playback-error-classifier.ts';
import {
  clearPlaybackError,
  getCurrentPlaybackError,
  subscribePlaybackError,
  type UnifiedPlaybackErrorNotice,
} from '../../playback/playback-error-bus.ts';
import {
  DIAGNOSTIC_SCHEMA_V2,
  type PlaybackDiagnosticPayloadV2,
} from '../../playback/playback-diagnostic-crypto.ts';
import { playbackActionHistory } from '../../playback/playback-action-history.ts';
import { navigateErrorControls } from '../dpad-error-controls.ts';

interface PlaybackErrorNoticeProps {
  message: string | null;
  diagnostic?: string | null;
  onDismiss: () => void;
}

/**
 * Helper mantido exclusivamente para uso interno no painel administrativo MASTER
 * (ManagerPlaybackErrors.tsx). NUNCA é exposto ao usuário final no pop-up de erro.
 */
export async function copyDiagnostic(text: string): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    /* Fallback local para WebViews sem Clipboard API */
  }
  const previous = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(field);
  try {
    field.select();
    if (!document.execCommand('copy')) throw new Error('COPY_UNAVAILABLE');
  } finally {
    field.remove();
    if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
  }
}

export function PlaybackErrorNotice({
  message,
  diagnostic,
  onDismiss,
}: PlaybackErrorNoticeProps): React.JSX.Element | null {
  const [busNotice, setBusNotice] = useState<UnifiedPlaybackErrorNotice | null>(() => getCurrentPlaybackError());
  const dialogRef = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const reportRequest = useRef<string | null>(null);
  const reportAbort = useRef<AbortController | null>(null);
  const dismissRef = useRef(onDismiss);
  const generation = useRef(0);
  const actionPending = useRef(false);

  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackTone, setFeedbackTone] = useState<'ok' | 'err' | null>(null);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => subscribePlaybackError((next) => setBusNotice(next)), []);

  // Unifica erro vindo do event bus (pré-player/pós-player) ou da prop legada de App.tsx
  const effectiveNotice: UnifiedPlaybackErrorNotice | null = React.useMemo(() => {
    if (busNotice) return busNotice;
    if (!message) return null;
    const classified = classifyPlaybackError({
      rawMessage: message,
      failureStage: 'PLAYER_RUNTIME',
    });
    const safeMessage = containsForbiddenTechnicalNoise(message)
      ? classified.userMessage
      : message;
    return {
      id: `prop-${message.slice(0, 24)}`,
      classified: { ...classified, userMessage: safeMessage },
      screen: 'player',
      frozenHistory: playbackActionHistory.freeze({
        failureClass: classified.failureClass,
        failureStage: classified.failureStage,
        technicalCode: classified.technicalCode,
        httpStatus: classified.httpStatus,
        playerEngine: classified.playerEngine,
      }),
      legacyV1Diagnostic: diagnostic ?? null,
    };
  }, [busNotice, message, diagnostic]);

  const activeKey = effectiveNotice?.id ?? null;

  const close = () => {
    clearPlaybackError();
    dismissRef.current();
    if (previousFocus.current?.isConnected) {
      previousFocus.current.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    generation.current += 1;
    actionPending.current = false;
    setBusy(false);
    setSent(false);
    setFeedback('');
    setFeedbackTone(null);
    reportRequest.current = null;
    reportAbort.current?.abort();
    return () => {
      generation.current += 1;
      reportAbort.current?.abort();
    };
  }, [activeKey]);

  useEffect(() => {
    if (!activeKey) return;
    const previous = document.activeElement;
    previousFocus.current =
      previous instanceof HTMLElement && !dialogRef.current?.contains(previous) ? previous : null;
    const frame = requestAnimationFrame(() => {
      const target =
        dialogRef.current?.querySelector<HTMLButtonElement>('[data-report-error]') ||
        dialogRef.current?.querySelector<HTMLButtonElement>('[data-close-error]');
      target?.focus({ preventScroll: true });
    });
    const onBack = (event: Event) => {
      event.preventDefault();
      close();
    };
    window.addEventListener('xandeflix:playback-error-back', onBack);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('xandeflix:playback-error-back', onBack);
    };
  }, [activeKey]);

  const handleSendReport = async () => {
    if (!effectiveNotice || actionPending.current || sent) return;
    const currentGen = generation.current;
    actionPending.current = true;
    setBusy(true);
    setFeedback('');
    setFeedbackTone(null);
    try {
      reportRequest.current ??= createPlaybackReportRequestId();
      const controller = new AbortController();
      reportAbort.current = controller;
      const payloadV2: PlaybackDiagnosticPayloadV2 = {
        schemaVersion: DIAGNOSTIC_SCHEMA_V2,
        packageName: 'com.xandeflix.prebuilt',
        appVersion: effectiveNotice.frozenHistory.appVersion,
        deviceId: effectiveNotice.frozenHistory.deviceId,
        capturedAtIso: effectiveNotice.frozenHistory.capturedAtIso,
        screen: effectiveNotice.screen,
        failureClass: effectiveNotice.classified.failureClass,
        failureStage: effectiveNotice.classified.failureStage,
        technicalCode: effectiveNotice.classified.technicalCode,
        httpStatus: effectiveNotice.classified.httpStatus,
        playerEngine: effectiveNotice.classified.playerEngine,
        legacyV1Summary: effectiveNotice.legacyV1Diagnostic ?? null,
        history: effectiveNotice.frozenHistory,
      };
      // Somente confirma envio após recebimento efetivo criptografado (zero fallback texto claro)
      await getPlaybackErrorReportService().sendEncryptedV2(
        payloadV2,
        reportRequest.current,
        controller.signal,
      );
      if (currentGen === generation.current) {
        setSent(true);
        setFeedbackTone('ok');
        setFeedback('Relato enviado com segurança ao gestor.');
      }
    } catch (error) {
      if (currentGen === generation.current) {
        setFeedbackTone('err');
        const code = error instanceof Error ? error.message : '';
        if (code === 'REPORT_RATE_LIMIT') {
          setFeedback('Muitos relatos enviados recentemente. Aguarde alguns instantes e tente novamente.');
        } else if (code === 'DEVICE_IDENTITY_REQUIRED') {
          setFeedback('Não foi possível validar a identidade deste aparelho para enviar o relato.');
        } else if (code === 'DIAGNOSTIC_ENCRYPTION_REQUIRED') {
          setFeedback('O envio seguro de relatos ainda não está ativo neste ambiente. Tente novamente mais tarde.');
        } else {
          setFeedback('Não foi possível enviar o relato agora. Verifique sua conexão e tente novamente.');
        }
      }
    } finally {
      if (currentGen === generation.current) {
        actionPending.current = false;
        setBusy(false);
      }
    }
  };

  if (!effectiveNotice) return null;

  const safeTitle = containsForbiddenTechnicalNoise(effectiveNotice.classified.userTitle)
    ? 'Não foi possível reproduzir'
    : effectiveNotice.classified.userTitle;
  const safeBody = containsForbiddenTechnicalNoise(effectiveNotice.classified.userMessage)
    ? 'Ocorreu uma falha ao tentar abrir este conteúdo. Tente novamente ou envie um relato ao gestor.'
    : effectiveNotice.classified.userMessage;

  return (
    <div
      className="playback-error-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        ref={dialogRef}
        className="playback-error-notice playback-error-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="playback-error-heading"
        aria-describedby="playback-error-description"
        onKeyDown={(event) => navigateErrorControls(event, close)}
      >
        <div className="playback-error-modal-body">
          <h2 id="playback-error-heading">{safeTitle}</h2>
          <p id="playback-error-description">{safeBody}</p>
          <p className="playback-error-privacy-note">
            O relato técnico é criptografado neste aparelho e enviado de forma sigilosa apenas ao gestor.
          </p>
        </div>

        <div className="playback-error-notice-actions">
          <button
            data-report-error
            type="button"
            className="focusable-item btn-primary"
            disabled={busy || sent}
            onClick={() => {
              void handleSendReport();
            }}
          >
            {busy ? 'Enviando relato…' : sent ? 'Relato enviado ao gestor' : 'Enviar relato ao gestor'}
          </button>
          <button
            data-close-error
            type="button"
            className="focusable-item btn-secondary"
            onClick={close}
          >
            Fechar
          </button>
        </div>

        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className={`playback-error-feedback ${feedbackTone === 'ok' ? 'playback-error-feedback--ok' : 'playback-error-feedback--err'}`}
          >
            {feedback}
          </p>
        )}
      </section>
    </div>
  );
}
