/**
 * Xandeflix Prebuilt — ExitConfirmModal
 *
 * Modal de segurança exibido ao acionar Voltar na última tela da pilha,
 * evitando saídas acidentais no Fire TV Stick, Tablet e Celular.
 */

import React, { useEffect, useRef } from 'react';

interface ExitConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirmExit: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  open,
  onCancel,
  onConfirmExit,
}) => {
  const stayButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = requestAnimationFrame(() => {
      stayButtonRef.current?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(raf);
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus({ preventScroll: true });
      }
      previousFocusRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay exit-confirm-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-confirm-title"
      aria-describedby="exit-confirm-description"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-content exit-confirm-modal">
        <h2 id="exit-confirm-title" className="exit-confirm-title">
          Deseja sair do Xandeflix?
        </h2>
        <p id="exit-confirm-description" className="exit-confirm-description">
          Você está na tela inicial. Confirme se deseja encerrar o aplicativo agora.
        </p>
        <div className="exit-confirm-actions">
          <button
            ref={stayButtonRef}
            type="button"
            className="focusable-item exit-confirm-btn exit-confirm-btn--stay"
            onClick={onCancel}
          >
            Permanecer
          </button>
          <button
            type="button"
            className="focusable-item exit-confirm-btn exit-confirm-btn--exit"
            onClick={onConfirmExit}
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  );
};
