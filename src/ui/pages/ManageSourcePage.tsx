import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { DeviceCodeInput } from '../components/DeviceCodeInput.tsx';
import { getPublicDeviceActivationService, type PublicDeviceActivationSession } from '../../control-plane/client/public-device-activation.service.ts';
import './SelfActivationPage.css';

type SourceMode = 'XTREAM' | 'M3U';

export const ManageSourcePage: React.FC = () => {
  const [displayCode, setDisplayCode] = useState('');
  const [activationKey, setActivationKey] = useState('');
  const [session, setSession] = useState<PublicDeviceActivationSession | null>(null);
  const [sourceName, setSourceName] = useState('');
  const [sourceMode, setSourceMode] = useState<SourceMode>('XTREAM');
  const [m3uType, setM3uType] = useState<'M3U' | 'M3U8'>('M3U');
  const [sourceUrl, setSourceUrl] = useState('');
  const [xtreamScheme, setXtreamScheme] = useState<'http' | 'https'>('http');
  const [xtreamEndpoint, setXtreamEndpoint] = useState('');
  const [xtreamPort, setXtreamPort] = useState('80');
  const [xtreamUsername, setXtreamUsername] = useState('');
  const [xtreamPassword, setXtreamPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [replacedCode, setReplacedCode] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success' | 'info'; text: string } | null>(null);

  const clearTestResult = () => setTestResult(null);

  const startSession = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    setTestResult(null);
    setBusy(true);
    try {
      const result = await getPublicDeviceActivationService().start(displayCode, activationKey);
      if ('success' in result) {
        setFeedback({ type: 'error', text: result.message || 'Código ou chave inválidos.' });
        return;
      }
      setSession(result);
      setActivationKey('');
      setFeedback({ type: 'info', text: 'Dispositivo validado. Teste e confirme a nova fonte; em caso de falha, a fonte atual é preservada.' });
    } finally {
      setBusy(false);
    }
  };

  const buildPayload = () => {
    if (sourceMode === 'XTREAM') {
      const portNum = Number(xtreamPort.trim());
      return {
        sourceType: 'XTREAM' as const,
        scheme: xtreamScheme,
        endpoint: xtreamEndpoint.trim(),
        port: Number.isInteger(portNum) && portNum > 0 ? portNum : undefined,
        username: xtreamUsername.trim(),
        password: xtreamPassword,
      };
    }
    return {
      sourceType: m3uType,
      sourceUrl: sourceUrl.trim(),
    };
  };

  const handleTest = async () => {
    if (!session || busy || testing) return;
    setTesting(true);
    setTestResult(null);
    try {
      const result = await getPublicDeviceActivationService().testSource({
        displayCode: session.displayCode,
        sessionToken: session.sessionToken,
        ...buildPayload(),
      });
      setTestResult({
        type: result.success ? 'success' : 'error',
        text: result.message,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleReplace = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session) return;
    setFeedback(null);
    setBusy(true);
    try {
      const result = await getPublicDeviceActivationService().replaceSource({
        displayCode: session.displayCode,
        sessionToken: session.sessionToken,
        sourceName: sourceName.trim() || undefined,
        ...buildPayload(),
      });
      if (!result.success) {
        setFeedback({ type: 'error', text: result.message || 'Não foi possível substituir a fonte. A fonte anterior foi preservada.' });
        return;
      }
      setSourceUrl('');
      setXtreamEndpoint('');
      setXtreamUsername('');
      setXtreamPassword('');
      setSourceName('');
      setTestResult(null);
      setReplacedCode(session.displayCode);
      setSession(null);
      setFeedback({ type: 'success', text: 'Nova fonte vinculada com sucesso.' });
    } finally {
      setBusy(false);
    }
  };

  if (Capacitor.isNativePlatform()) {
    return (
      <main className="self-portal-shell">
        <section className="self-portal-card">
          <p className="self-portal-eyebrow">Minha fonte</p>
          <h1 className="self-portal-title">Abra esta página no navegador</h1>
          <p className="self-portal-subtitle">
            O gerenciamento autônomo de fontes deve ser acessado em um navegador externo (celular ou computador).
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="self-portal-shell">
      <section className="self-portal-card">
        <p className="self-portal-eyebrow">Gerenciamento autônomo</p>
        <h1 className="self-portal-title">Gerenciar ou trocar minha fonte</h1>
        <p className="self-portal-subtitle">
          Informe o Código ID e a chave permanente de 6 dígitos do seu aparelho para testar e substituir a fonte ativa com segurança.
        </p>

        {replacedCode ? (
          <section role="status" aria-live="polite" className="self-portal-feedback self-portal-feedback--success" style={{ marginTop: 24 }}>
            <h2 style={{ marginTop: 0 }}>Fonte substituída com sucesso</h2>
            <p>Código ID: <strong>{replacedCode}</strong></p>
            <p>O aplicativo sincroniza automaticamente a nova fonte em até 15 minutos, ou imediatamente em <strong>Configurações → Fonte e catálogo → Conferir fonte / Atualizar catálogo</strong>.</p>
          </section>
        ) : !session ? (
          <form onSubmit={startSession} className="self-portal-form">
            <label className="self-portal-label">Código ID<DeviceCodeInput required disabled={busy} value={displayCode} onValueChange={setDisplayCode} className="self-portal-input" /></label>
            <label className="self-portal-label">Chave permanente (6 dígitos)<input required disabled={busy} value={activationKey} onChange={(event) => setActivationKey(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))} placeholder="6 dígitos exibidos no aplicativo" className="self-portal-input" autoComplete="off" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" /></label>
            <button type="submit" disabled={busy} className="self-portal-btn-primary">{busy ? 'Validando…' : 'Validar dispositivo'}</button>
          </form>
        ) : (
          <form onSubmit={handleReplace} className="self-portal-form">
            <div className="self-portal-session-badge">
              <strong>Dispositivo autenticado: {session.displayCode}</strong>
              <p style={{ margin: '4px 0 0', color: '#86efac', fontSize: '0.9rem' }}>Se houver qualquer falha, a fonte anterior permanece ativa.</p>
            </div>

            <label className="self-portal-label">Nome da fonte (opcional)
              <input disabled={busy || testing} maxLength={100} value={sourceName} onChange={(event) => setSourceName(event.target.value)} placeholder="Ex.: Minha lista principal" className="self-portal-input" autoComplete="off" />
            </label>

            <div>
              <p className="self-portal-label" style={{ marginBottom: 8 }}>Tipo da nova fonte</p>
              <div className="self-portal-mode-tabs" role="group" aria-label="Modo da nova fonte">
                <button type="button" className="self-portal-mode-tab" aria-pressed={sourceMode === 'XTREAM'} disabled={busy || testing} onClick={() => { setSourceMode('XTREAM'); clearTestResult(); }}>Xtream (Servidor + Usuário + Senha)</button>
                <button type="button" className="self-portal-mode-tab" aria-pressed={sourceMode === 'M3U'} disabled={busy || testing} onClick={() => { setSourceMode('M3U'); clearTestResult(); }}>URL M3U / M3U8</button>
              </div>
            </div>

            {sourceMode === 'XTREAM' ? (
              <>
                <div className="self-portal-grid-xtream">
                  <label className="self-portal-label">Protocolo
                    <select disabled={busy || testing} value={xtreamScheme} onChange={(event) => { const next = event.target.value as 'http' | 'https'; setXtreamScheme(next); if (xtreamPort === '80' || xtreamPort === '443') setXtreamPort(next === 'https' ? '443' : '80'); clearTestResult(); }} className="self-portal-select">
                      <option value="http">HTTP</option>
                      <option value="https">HTTPS</option>
                    </select>
                  </label>
                  <label className="self-portal-label">Servidor / DNS
                    <input required disabled={busy || testing} value={xtreamEndpoint} onChange={(event) => { setXtreamEndpoint(event.target.value); clearTestResult(); }} placeholder="ex.: servidor.exemplo.com" className="self-portal-input" autoComplete="off" />
                  </label>
                  <label className="self-portal-label">Porta
                    <input disabled={busy || testing} value={xtreamPort} onChange={(event) => { setXtreamPort(event.target.value.replace(/[^0-9]/g, '').slice(0, 5)); clearTestResult(); }} placeholder="80" className="self-portal-input" inputMode="numeric" autoComplete="off" />
                  </label>
                </div>
                <div className="self-portal-grid-2">
                  <label className="self-portal-label">Usuário Xtream
                    <input required disabled={busy || testing} value={xtreamUsername} onChange={(event) => { setXtreamUsername(event.target.value); clearTestResult(); }} className="self-portal-input" autoComplete="off" />
                  </label>
                  <label className="self-portal-label">Senha Xtream
                    <input required disabled={busy || testing} type="password" value={xtreamPassword} onChange={(event) => { setXtreamPassword(event.target.value); clearTestResult(); }} className="self-portal-input" autoComplete="off" />
                  </label>
                </div>
              </>
            ) : (
              <>
                <label className="self-portal-label">Tipo da playlist
                  <select disabled={busy || testing} value={m3uType} onChange={(event) => { setM3uType(event.target.value as 'M3U' | 'M3U8'); clearTestResult(); }} className="self-portal-select">
                    <option value="M3U">M3U</option>
                    <option value="M3U8">M3U8</option>
                  </select>
                </label>
                <label className="self-portal-label">URL da playlist M3U/M3U8
                  <input required disabled={busy || testing} type="url" value={sourceUrl} onChange={(event) => { setSourceUrl(event.target.value); clearTestResult(); }} placeholder="http://exemplo.com/playlist.m3u" className="self-portal-input" autoComplete="off" />
                </label>
              </>
            )}

            {testResult && (
              <div role="status" className={`self-portal-feedback self-portal-feedback--${testResult.type}`} style={{ marginTop: 0 }}>
                {testResult.text}
              </div>
            )}

            <div className="self-portal-actions">
              <button type="button" disabled={busy || testing} onClick={() => void handleTest()} className="self-portal-btn-secondary">
                {testing ? 'Testando conexão…' : 'Testar conexão'}
              </button>
              <button type="submit" disabled={busy || testing} className="self-portal-btn-success">
                {busy ? 'Substituindo fonte…' : 'Substituir fonte ativa'}
              </button>
            </div>
          </form>
        )}

        {feedback && (
          <div role="status" className={`self-portal-feedback self-portal-feedback--${feedback.type}`}>
            {feedback.text}
          </div>
        )}
      </section>
    </main>
  );
};
