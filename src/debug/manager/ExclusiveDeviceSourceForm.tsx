import React, { useRef, useState } from 'react';
import { createExclusiveSourceReplacement, type ExclusiveSourceAuthority, type ExclusiveSourceTarget } from './exclusive-device-source.ts';
import { UnifiedSourceForm, type UnifiedSourceResolvedPayload } from './UnifiedSourceForm.tsx';

interface Props {
  authority: ExclusiveSourceAuthority;
  target: ExclusiveSourceTarget;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
  onApplied: () => void;
}

export const ExclusiveDeviceSourceForm: React.FC<Props> = ({ authority, target, onClose, onBusyChange, onApplied }) => {
  const [replacement] = useState(() => createExclusiveSourceReplacement(authority, target));
  const guard = useRef(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  const applyResolved = async (payload: UnifiedSourceResolvedPayload) => {
    if (guard.current || done || uncertain) return;
    guard.current = true;
    setBusy(true);
    onBusyChange(true);
    setMessage('Validando autorização e vínculo remoto...');
    try {
      await replacement.apply(
        {
          name: payload.name,
          protocol: payload.protocol,
          sourceConfig: payload.sourceConfig,
          confirmed: true,
        },
        () => {
          setPrepared(true);
          setResetSignal((n) => n + 1);
        },
      );
      setDone(true);
      setResetSignal((n) => n + 1);
      setMessage('Fonte exclusiva vinculada somente a este dispositivo. No aplicativo, revalide a entrega e importe o novo catálogo pela tela Ativação. Os outros aparelhos mantêm sua fonte.');
      onApplied();
    } catch (error) {
      setUncertain(replacement.isCreationUnconfirmed());
      if (replacement.isCreationUnconfirmed()) setResetSignal((n) => n + 1);
      setMessage(error instanceof Error ? error.message : 'Não foi possível confirmar a troca.');
    } finally {
      guard.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  };

  const retryPreparedSwitch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (guard.current || done || uncertain || !prepared || !confirmed) return;
    guard.current = true;
    setBusy(true);
    onBusyChange(true);
    setMessage('Verificando e concluindo vínculo remoto da fonte preparada...');
    try {
      await replacement.apply({ name: '', playlistUrl: '', confirmed: true }, () => { setPrepared(true); });
      setDone(true);
      setMessage('Fonte exclusiva vinculada somente a este dispositivo. No aplicativo, revalide a entrega e importe o novo catálogo pela tela Ativação. Os outros aparelhos mantêm sua fonte.');
      onApplied();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível confirmar a troca.');
    } finally {
      guard.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  };

  return (
    <div aria-label="Trocar fonte exclusiva do dispositivo" style={{ marginTop: '1rem', padding: '1rem', border: '1px solid #38bdf8', borderRadius: 6 }}>
      <h4 style={{ margin: '0 0 0.5rem', color: '#38bdf8' }}>Trocar fonte exclusiva</h4>
      <p>Cliente: <strong>{target.nickname}</strong> — dispositivo: <strong>{target.displayCode}</strong></p>
      <p>Será criada uma fonte nova (Xtream, M3U ou URL encurtada). A URL e os vínculos da fonte compartilhada não serão editados.</p>
      <p>Use credenciais próprias deste usuário. Testar a conexão não altera a fonte ativa do dispositivo. Não inclua credenciais no nome da fonte.</p>

      {!prepared && !done && !uncertain && (
        <UnifiedSourceForm
          areaLabel="Clientes — Fonte exclusiva por dispositivo"
          initialMode="XTREAM"
          initialName={`Fonte exclusiva ${target.displayCode}`}
          showNameField={true}
          showTokenField={false}
          disabled={busy}
          requireExplicitConfirmation={true}
          confirmationLabel={`Confirmo a troca somente no dispositivo ${target.displayCode}, sem alterar os demais.`}
          saveButtonLabel={busy ? 'Verificando...' : 'Aplicar somente neste dispositivo'}
          resetSignal={resetSignal}
          onValidateConnection={
            authority.validateSourceConnection
              ? (input, signal) => authority.validateSourceConnection!(input, signal)
              : undefined
          }
          onSave={applyResolved}
        />
      )}

      {prepared && !done && !uncertain && (
        <form onSubmit={retryPreparedSwitch} style={{ marginTop: '0.75rem' }}>
          <label style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', alignItems: 'center' }}>
            <input className="focusable-item" type="checkbox" checked={confirmed} disabled={busy} onChange={event => setConfirmed(event.target.checked)} />
            Confirmo a troca somente no dispositivo {target.displayCode}, sem alterar os demais.
          </label>
          <button className="focusable-item btn-primary" type="submit" disabled={busy || !confirmed}>
            {busy ? 'Verificando...' : 'Verificar / concluir vínculo'}
          </button>
        </form>
      )}

      {message && <p role="status" aria-live="polite" style={{ color: done ? '#34d399' : '#cbd5e1', marginTop: '0.75rem' }}>{message}</p>}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
        <button className="focusable-item btn-secondary" type="button" onClick={onClose} disabled={busy}>{done ? 'Concluir' : 'Fechar'}</button>
      </div>
    </div>
  );
};
