import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getPlaybackErrorReportService,
  type ManagerPlaybackReport,
  type PlaybackReportInbox,
} from '../../control-plane/client/playback-error-report.service.ts';
import {
  decryptPlaybackDiagnosticV2,
  unwrapMasterDiagnosticVaultV1,
  type PlaybackDiagnosticPayloadV2,
} from '../../playback/playback-diagnostic-crypto.ts';
import { copyDiagnostic } from '../../ui/components/PlaybackErrorNotice.tsx';
import { navigateErrorControls } from '../../ui/dpad-error-controls.ts';

const empty: PlaybackReportInbox = { unreadCount: 0, reports: [], hasMore: false };

export function ManagerPlaybackErrors({
  userId,
  isMaster = false,
}: {
  userId?: string;
  isMaster?: boolean;
}): React.JSX.Element | null {
  const service = useMemo(() => getPlaybackErrorReportService(), []);
  const dialog = useRef<HTMLDialogElement>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const controller = useRef<AbortController | null>(null);
  const generation = useRef(0), revision = useRef(0), pending = useRef(false), actionPending = useRef(false);
  const openRef = useRef(false);

  const [inbox, setInbox] = useState(empty);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [masterPrivateKey, setMasterPrivateKey] = useState('');
  const [vaultRawJson, setVaultRawJson] = useState('');
  const [vaultFileName, setVaultFileName] = useState('');
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [vaultMeta, setVaultMeta] = useState<{ keyId: string; keyVersion: number; publicKeySha256: string } | null>(null);
  const [unlockingVault, setUnlockingVault] = useState(false);
  const [decryptedByReport, setDecryptedByReport] = useState<Record<string, PlaybackDiagnosticPayloadV2>>({});
  const [decryptError, setDecryptError] = useState('');

  const allowed = Boolean(userId && isMaster);

  const refresh = useCallback(async (beforeId?: string) => {
    if (!allowed || pending.current || actionPending.current || !controller.current) return;
    const epoch = generation.current, version = revision.current;
    pending.current = true; setLoading(true);
    try {
      const next = await service.inbox(beforeId, controller.current.signal);
      if (epoch !== generation.current || version !== revision.current) return;
      setInbox((previous) => ({
        ...next,
        reports: beforeId
          ? [...previous.reports, ...next.reports.filter((report) => !previous.reports.some((old) => old.id === report.id))]
          : next.reports,
      }));
      setFeedback('');
    } catch {
      if (epoch === generation.current) setFeedback('Não foi possível consultar os relatos. Tente atualizar.');
    } finally {
      if (epoch === generation.current) { pending.current = false; setLoading(false); }
    }
  }, [service, allowed]);

  useEffect(() => {
    generation.current++; revision.current++; pending.current = false; actionPending.current = false;
    controller.current = new AbortController();
    setInbox(empty); setOpen(false); setSelected(null); setFeedback(''); setLoading(false); setBusy(false);
    setDecryptedByReport({}); setDecryptError('');
    if (allowed) void refresh();
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible' && !openRef.current && allowed) void refresh();
    }, 30_000);
    return () => { generation.current++; controller.current?.abort(); window.clearInterval(poll); };
  }, [allowed, refresh]);

  useEffect(() => {
    openRef.current = open;
    if (open && allowed) {
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    } else dialog.current?.close();
  }, [open, allowed]);

  const close = () => { dialog.current?.close(); setOpen(false); bell.current?.focus({ preventScroll: true }); };

  const read = async (report: ManagerPlaybackReport) => {
    setSelected(report.id);
    setDecryptError('');
    if (report.read || actionPending.current || pending.current || !controller.current) return;
    const epoch = generation.current;
    actionPending.current = true; setBusy(true); setFeedback('');
    try {
      await service.markRead(report.id, controller.current.signal);
      if (epoch !== generation.current) return;
      revision.current++;
      setInbox((previous) => ({
        ...previous,
        unreadCount: Math.max(0, previous.unreadCount - (previous.reports.some((item) => item.id === report.id && !item.read) ? 1 : 0)),
        reports: previous.reports.map((item) => (item.id === report.id ? { ...item, read: true } : item)),
      }));
    } catch {
      if (epoch === generation.current) setFeedback('Não foi possível marcar como lido. Tente abrir o relato novamente.');
    } finally {
      if (epoch === generation.current) { actionPending.current = false; setBusy(false); }
    }
  };

  const handleVaultFileSelect = async (file: File | null) => {
    setDecryptError('');
    if (!file) {
      setVaultRawJson('');
      setVaultFileName('');
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { schema?: string; keyId?: string; keyVersion?: number };
      if (parsed?.schema !== 'XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1') {
        setDecryptError('Arquivo inválido: selecione um cofre XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1 (.private.enc.json).');
        return;
      }
      setVaultRawJson(text);
      setVaultFileName(file.name);
    } catch {
      setDecryptError('Não foi possível ler o arquivo de cofre selecionado.');
    }
  };

  const handleUnlockVault = async () => {
    if (!vaultRawJson || !vaultPassphrase) {
      setDecryptError('Selecione o arquivo do cofre (.private.enc.json) e informe a passphrase local.');
      return;
    }
    setUnlockingVault(true);
    setDecryptError('');
    try {
      const unlocked = await unwrapMasterDiagnosticVaultV1(vaultRawJson, vaultPassphrase);
      setMasterPrivateKey(unlocked.privateKeyPkcs8B64);
      setVaultMeta({ keyId: unlocked.keyId, keyVersion: unlocked.keyVersion, publicKeySha256: unlocked.publicKeySha256 });
      setVaultPassphrase('');
    } catch {
      setDecryptError('Falha ao desbloquear o cofre: passphrase incorreta ou arquivo adulterado.');
    } finally {
      setUnlockingVault(false);
    }
  };

  const handleDecryptV2 = async (report: ManagerPlaybackReport) => {
    if (!report.encryptedEnvelope) return;
    const trimmedKey = masterPrivateKey.trim();
    if (!trimmedKey) {
      setDecryptError('Informe a chave privada MASTER em memória para descriptografar este relato V2.');
      return;
    }
    setDecryptError('');
    try {
      const decrypted = await decryptPlaybackDiagnosticV2(report.encryptedEnvelope, trimmedKey);
      setDecryptedByReport((prev) => ({ ...prev, [report.id]: decrypted }));
    } catch {
      setDecryptError('Falha ao descriptografar: chave incorreta ou envelope adulterado.');
    }
  };

  const detail = inbox.reports.find((report) => report.id === selected);
  const decryptedDetail = detail ? decryptedByReport[detail.id] : undefined;

  // Restrição visual (além do enforcement obrigatório no backend PostgreSQL)
  if (!allowed) return null;

  return (
    <div className="manager-playback-notifications">
      <button
        ref={bell}
        type="button"
        className="focusable-item btn-secondary manager-error-bell"
        aria-label={`Relatos de erro: ${inbox.unreadCount} não lidos`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => { setOpen(true); void refresh(); }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM9 21h6M12 2V1" />
        </svg>
        {inbox.unreadCount > 0 && <span className="manager-error-count">{inbox.unreadCount > 99 ? '99+' : inbox.unreadCount}</span>}
      </button>
      <dialog
        ref={dialog}
        data-detail-modal
        className="modal-content manager-playback-inbox"
        aria-labelledby="manager-errors-title"
        onKeyDown={(event) => {
          const tag = (event.target as HTMLElement | null)?.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          navigateErrorControls(event, close);
        }}
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClose={() => setOpen(false)}
      >
        <header>
          <h2 id="manager-errors-title">Relatos de reprodução (Exclusivo MASTER)</h2>
          <button type="button" className="focusable-item btn-secondary" onClick={close}>Fechar</button>
        </header>
        <p>{inbox.unreadCount} não lidos</p>
        <button
          type="button"
          className="focusable-item btn-secondary"
          disabled={loading || busy}
          onClick={() => { setSelected(null); void refresh(); }}
        >
          Atualizar relatos
        </button>
        {loading && <p role="status">Carregando relatos…</p>}
        {feedback && <p role="status">{feedback}</p>}
        {!loading && !inbox.reports.length && !feedback && <p>Nenhum erro reportado.</p>}
        <ul className="manager-error-list">
          {inbox.reports.map((report) => (
            <li key={report.id}>
              <button
                type="button"
                className={`focusable-item manager-error-report${report.read ? '' : ' manager-error-report--unread'}`}
                aria-pressed={selected === report.id}
                disabled={busy || loading}
                onClick={() => { void read(report); }}
              >
                <strong>
                  {report.customerName || 'Usuário'} · {report.displayCode}{' '}
                  <small>[{report.payloadVersion === 'V2' ? `Criptografado V2 · ${report.keyId || 'key'} v${report.keyVersion || 1}` : 'Legado V1'}]</small>
                </strong>
                <span>{report.deviceLabel} · {report.deviceType}</span>
                <span>{new Date(report.receivedAt).toLocaleString()} · {report.read ? 'Lido' : 'Não lido'}</span>
              </button>
            </li>
          ))}
        </ul>

        {detail && (
          <section className="manager-error-detail" aria-label="Diagnóstico do relato">
            <h3>
              Dispositivo {detail.displayCode}{' '}
              <span>({detail.payloadVersion === 'V2' ? 'Envelope Criptografado V2' : 'Diagnóstico Legado V1'})</span>
            </h3>

            {detail.payloadVersion === 'V2' && detail.encryptedEnvelope ? (
              <div>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Chave: <code>{detail.encryptedEnvelope.keyId}</code> (v{detail.encryptedEnvelope.keyVersion}) · Algoritmo:{' '}
                  <code>{detail.encryptedEnvelope.algorithm}</code>
                </p>
                {!decryptedDetail ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.6rem' }}>
                    {vaultMeta ? (
                      <p style={{ fontSize: '0.8rem', color: '#34d399', margin: 0 }}>
                        Cofre desbloqueado em memória: <code>{vaultMeta.keyId}</code> (v{vaultMeta.keyVersion}) ·{' '}
                        <button
                          type="button"
                          className="focusable-item btn-secondary"
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                          onClick={() => {
                            setMasterPrivateKey('');
                            setVaultMeta(null);
                            setVaultRawJson('');
                            setVaultFileName('');
                            setVaultPassphrase('');
                          }}
                        >
                          Limpar chave da memória
                        </button>
                      </p>
                    ) : (
                      <>
                        <label style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                          Carregar cofre criptografado MASTER (<code>.private.enc.json</code> — processado localmente em memória):
                          <input
                            type="file"
                            accept=".json,application/json"
                            onChange={(e) => { void handleVaultFileSelect(e.target.files?.[0] ?? null); }}
                            style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.8rem', color: '#cbd5e1' }}
                          />
                        </label>
                        {vaultFileName && (
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <input
                              type="password"
                              value={vaultPassphrase}
                              onChange={(e) => setVaultPassphrase(e.target.value)}
                              placeholder={`Passphrase do cofre (${vaultFileName})`}
                              style={{ flex: 1, minWidth: '220px', padding: '0.5rem', background: '#0f172a', color: '#fff', border: '1px solid #334155', borderRadius: '6px' }}
                            />
                            <button
                              type="button"
                              className="focusable-item btn-secondary"
                              disabled={unlockingVault}
                              onClick={() => { void handleUnlockVault(); }}
                            >
                              {unlockingVault ? 'Desbloqueando…' : 'Desbloquear cofre'}
                            </button>
                          </div>
                        )}
                        <details style={{ marginTop: '0.25rem' }}>
                          <summary style={{ fontSize: '0.78rem', color: '#94a3b8', cursor: 'pointer' }}>
                            Modo avançado: informar chave privada PKCS#8 base64 diretamente
                          </summary>
                          <input
                            type="password"
                            value={masterPrivateKey}
                            onChange={(e) => setMasterPrivateKey(e.target.value)}
                            placeholder="Chave privada MASTER (PKCS#8 base64)"
                            style={{ width: '100%', marginTop: '0.35rem', padding: '0.5rem', background: '#0f172a', color: '#fff', border: '1px solid #334155', borderRadius: '6px' }}
                          />
                        </details>
                      </>
                    )}
                    <button
                      type="button"
                      className="focusable-item btn-primary"
                      onClick={() => { void handleDecryptV2(detail); }}
                    >
                      Descriptografar relato V2
                    </button>
                    {decryptError && <p role="alert" style={{ color: '#fca5a5', fontSize: '0.82rem', margin: 0 }}>{decryptError}</p>}
                  </div>
                ) : (
                  <div>
                    <pre>{JSON.stringify({
                      failureClass: decryptedDetail.failureClass,
                      failureStage: decryptedDetail.failureStage,
                      technicalCode: decryptedDetail.technicalCode,
                      httpStatus: decryptedDetail.httpStatus,
                      playerEngine: decryptedDetail.playerEngine,
                      appVersion: decryptedDetail.appVersion,
                      screen: decryptedDetail.screen,
                      capturedAtIso: decryptedDetail.capturedAtIso,
                    }, null, 2)}</pre>
                    <h4>Histórico cronológico de ações ({decryptedDetail.history.events.length})</h4>
                    <ol style={{ fontSize: '0.78rem', color: '#cbd5e1', paddingLeft: '1.25rem' }}>
                      {decryptedDetail.history.events.map((ev, idx) => (
                        <li key={`${ev.timestampIso}-${idx}`}>
                          <code>{ev.timestampIso}</code> · <strong>{ev.module}/{ev.screen}</strong> · {ev.action} ({ev.stage}
                          {ev.technicalCode ? ` · ${ev.technicalCode}` : ''}
                          {ev.httpStatus ? ` · HTTP ${ev.httpStatus}` : ''})
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ) : (
              <>
                <pre>{detail.diagnostic}</pre>
                <button
                  type="button"
                  className="focusable-item btn-secondary"
                  disabled={busy}
                  onClick={() => {
                    const epoch = generation.current;
                    void copyDiagnostic(detail.diagnostic).then(
                      () => { if (epoch === generation.current) setFeedback('Diagnóstico copiado.'); },
                      () => { if (epoch === generation.current) setFeedback('Não foi possível copiar. Selecione o texto do diagnóstico.'); },
                    );
                  }}
                >
                  Copiar diagnóstico
                </button>
              </>
            )}
          </section>
        )}

        {inbox.hasMore && (
          <button
            type="button"
            className="focusable-item btn-secondary"
            disabled={loading || busy}
            onClick={() => { void refresh(inbox.reports.at(-1)?.id); }}
          >
            Carregar mais relatos
          </button>
        )}
      </dialog>
    </div>
  );
}
