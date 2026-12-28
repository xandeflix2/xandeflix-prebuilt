import React, { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { DeviceCodeInput } from '../components/DeviceCodeInput.tsx';
import { getPublicDeviceActivationService, type PublicDeviceActivationSession } from '../../control-plane/client/public-device-activation.service.ts';
import type { PublicActivationHandoff } from '../activation/public-activation-url.ts';
import { firstNameOnly, type RegistrationPlatform } from '../../../supabase/functions/_shared/public-device-registration.ts';

interface PublicDeviceActivationPageProps {
  onBack?: () => void;
  handoff?: PublicActivationHandoff | null;
  defaultSourceMode?: 'XTREAM' | 'M3U';
}

type SourceMode = 'XTREAM' | 'M3U';

export const PublicDeviceActivationPage: React.FC<PublicDeviceActivationPageProps> = ({ onBack, handoff, defaultSourceMode = 'M3U' }) => {
  const [displayCode, setDisplayCode] = useState(handoff?.displayCode || '');
  const [activationKey, setActivationKey] = useState('');
  const [customerFirstName, setCustomerFirstName] = useState('');
  const [deviceLabel, setDeviceLabel] = useState('');
  const [platform, setPlatform] = useState<RegistrationPlatform>('ANDROID');
  const [sourceMode, setSourceMode] = useState<SourceMode>(defaultSourceMode);
  const [m3uType, setM3uType] = useState<'M3U' | 'M3U8'>('M3U');
  const [sourceUrl, setSourceUrl] = useState('');
  const [epgUrl, setEpgUrl] = useState('');
  const [xtreamScheme, setXtreamScheme] = useState<'http' | 'https'>('http');
  const [xtreamEndpoint, setXtreamEndpoint] = useState('');
  const [xtreamPort, setXtreamPort] = useState('80');
  const [xtreamUsername, setXtreamUsername] = useState('');
  const [xtreamPassword, setXtreamPassword] = useState('');
  const [session, setSession] = useState<PublicDeviceActivationSession | null>(null);
  const [completedCode, setCompletedCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(Boolean(handoff));
  const [testing, setTesting] = useState(false);
  const [resuming, setResuming] = useState(Boolean(handoff));
  const [testResult, setTestResult] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success' | 'info'; text: string } | null>(null);
  const resumeRequest = useRef<ReturnType<ReturnType<typeof getPublicDeviceActivationService>['resume']> | null>(null);

  const clearTestResult = () => {
    setTestResult(null);
  };

  useEffect(() => {
    if (!handoff || Capacitor.isNativePlatform()) return;
    let active = true;
    resumeRequest.current ??= getPublicDeviceActivationService().resume(handoff.displayCode, handoff.sessionToken);
    void resumeRequest.current.then((result) => {
      if (!active) return;
      if ('success' in result) {
        setFeedback({ type: 'error', text: result.message || 'A abertura expirou. Abra novamente pelo aplicativo.' });
      } else {
        setSession(result);
        setFeedback({ type: 'info', text: 'Código e chave validados. Escolha Xtream ou URL M3U para ativar este aparelho.' });
      }
    }).catch(() => {
      if (active) setFeedback({ type: 'error', text: 'Não foi possível validar o aparelho. Abra novamente pelo aplicativo.' });
    }).finally(() => { if (active) { setBusy(false); setResuming(false); } });
    return () => { active = false; };
  }, [handoff]);

  const startSession = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    setTestResult(null);
    setBusy(true);
    try {
      const result = await getPublicDeviceActivationService().start(displayCode, activationKey);
      if ('success' in result) {
        setFeedback({ type: 'error', text: result.message || 'Não foi possível validar o código e a chave.' });
        return;
      }
      setSession(result);
      setActivationKey('');
      setFeedback({ type: 'info', text: 'Código validado. Agora cadastre sua fonte via Xtream ou URL M3U/M3U8.' });
    } finally {
      setBusy(false);
    }
  };

  const buildSourcePayload = () => {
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
      epgUrl: epgUrl.trim() || undefined,
    };
  };

  const testSourceConnection = async () => {
    if (!session || busy || testing) return;
    setTesting(true);
    setTestResult(null);
    try {
      const result = await getPublicDeviceActivationService().testSource({
        displayCode: session.displayCode,
        sessionToken: session.sessionToken,
        ...buildSourcePayload(),
      });
      setTestResult({
        type: result.success ? 'success' : 'error',
        text: result.message,
      });
    } finally {
      setTesting(false);
    }
  };

  const completeActivation = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session) return;
    setFeedback(null);
    setBusy(true);
    try {
      const firstName = firstNameOnly(customerFirstName);
      const result = await getPublicDeviceActivationService().complete({
        displayCode: session.displayCode,
        sessionToken: session.sessionToken,
        customerFirstName: firstName,
        deviceLabel,
        platform,
        sourceName: `Fonte de ${firstName}`,
        initialScreens: 1,
        ...buildSourcePayload(),
      });
      if (!result.success) {
        setFeedback({ type: 'error', text: result.message || 'Não foi possível concluir a ativação.' });
        return;
      }
      setSourceUrl('');
      setEpgUrl('');
      setXtreamEndpoint('');
      setXtreamUsername('');
      setXtreamPassword('');
      setCustomerFirstName('');
      setDeviceLabel('');
      setTestResult(null);
      setCompletedCode(session.displayCode);
      setSession(null);
      setFeedback({ type: 'success', text: 'Dispositivo autorizado. A fonte foi protegida e vinculada; abra o aplicativo para sincronizar.' });
    } finally {
      setBusy(false);
    }
  };

  if (Capacitor.isNativePlatform()) {
    return (
      <main className="self-portal-shell">
        <section className="self-portal-card">
          <p className="self-portal-eyebrow">Ativação externa</p>
          <h1 className="self-portal-title">Abra esta página no navegador</h1>
          <p className="self-portal-subtitle">
            O formulário da fonte existe somente no navegador externo. Volte à tela de ativação do aplicativo e use o botão para abrir a página pública.
          </p>
          {onBack && <button type="button" onClick={onBack} className="self-portal-btn-secondary" style={{ marginTop: 20 }}>Voltar</button>}
        </section>
      </main>
    );
  }

  return (
    <main className="self-portal-shell">
      <section className="self-portal-card">
        <p className="self-portal-eyebrow">Ativação de dispositivo</p>
        <h1 className="self-portal-title">Ative seu novo aparelho</h1>
        <p className="self-portal-subtitle">
          Teste de sete dias, válido somente neste aparelho. O acesso expira ao final do teste, sem renovação automática.
        </p>

        {completedCode ? (
          <section role="status" aria-live="polite" className="self-portal-feedback self-portal-feedback--success" style={{ marginTop: 24 }}>
            <h2 style={{ marginTop: 0 }}>Dispositivo pronto para sincronizar</h2>
            <p>Código ID: <strong>{completedCode}</strong></p>
            <p>A fonte foi vinculada. Mantenha o Xandeflix aberto e conectado à internet neste aparelho. A sincronização e seu progresso aparecem na tela dele.</p>
            <p>Assim que terminar, o aplicativo abre o catálogo automaticamente.</p>
            <p style={{ marginBottom: 0 }}>O período de teste é de sete dias a partir da ativação. Após esse prazo, será necessária uma licença paga para continuar.</p>
          </section>
        ) : resuming ? <p role="status" style={{ marginTop: 24 }}>Validando o código e a chave do aparelho…</p> : !session ? (
          <form onSubmit={startSession} className="self-portal-form">
            <label className="self-portal-label">Código ID<DeviceCodeInput required disabled={busy} value={displayCode} onValueChange={setDisplayCode} className="self-portal-input" /></label>
            <label className="self-portal-label">Chave permanente (6 dígitos)<input required disabled={busy} value={activationKey} onChange={(event) => setActivationKey(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))} placeholder="6 dígitos exibidos no aplicativo" className="self-portal-input" autoComplete="off" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" /></label>
            <button type="submit" disabled={busy} className="self-portal-btn-primary">{busy ? 'Validando…' : 'Validar dispositivo'}</button>
          </form>
        ) : (
          <form onSubmit={completeActivation} className="self-portal-form">
            <div className="self-portal-session-badge">
              <strong>Código do dispositivo: {session.displayCode}</strong>
              <p style={{ margin: '4px 0 0', color: '#86efac', fontSize: '0.9rem' }}>Chave permanente validada. Ativação exclusiva deste aparelho.</p>
            </div>

            <div className="self-portal-grid-2">
              <label className="self-portal-label">Cliente — primeiro nome<input required disabled={busy} autoComplete="given-name" maxLength={80} value={customerFirstName} onChange={(event) => setCustomerFirstName(event.target.value)} onBlur={() => setCustomerFirstName(firstNameOnly(customerFirstName))} className="self-portal-input" /></label>
              <label className="self-portal-label">Local/Tipo<input required disabled={busy} maxLength={100} value={deviceLabel} onChange={(event) => setDeviceLabel(event.target.value)} placeholder="Ex.: TV da sala" className="self-portal-input" autoComplete="off" /></label>
            </div>

            <label className="self-portal-label">Plataforma
              <select disabled={busy} value={platform} onChange={(event) => setPlatform(event.target.value as RegistrationPlatform)} className="self-portal-select">
                <option value="ANDROID">Android / Fire TV</option>
                <option value="IOS">iOS</option>
                <option value="TIZEN">Samsung Tizen</option>
                <option value="WEBOS">LG webOS</option>
                <option value="WEB">Web</option>
                <option value="OTHER">Outra</option>
              </select>
            </label>

            <div>
              <p className="self-portal-label" style={{ marginBottom: 8 }}>Tipo de fonte</p>
              <div className="self-portal-mode-tabs" role="group" aria-label="Modo de fonte">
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
                <label className="self-portal-label">URL EPG (opcional)
                  <input disabled={busy || testing} type="url" value={epgUrl} onChange={(event) => { setEpgUrl(event.target.value); clearTestResult(); }} placeholder="http://exemplo.com/epg.xml" className="self-portal-input" autoComplete="off" />
                </label>
              </>
            )}

            {testResult && (
              <div role="status" className={`self-portal-feedback self-portal-feedback--${testResult.type}`} style={{ marginTop: 0 }}>
                {testResult.text}
              </div>
            )}

            <div className="self-portal-actions">
              <button type="button" disabled={busy || testing} onClick={() => void testSourceConnection()} className="self-portal-btn-secondary">
                {testing ? 'Testando conexão…' : 'Testar conexão'}
              </button>
              <button type="submit" disabled={busy || testing} className="self-portal-btn-success">
                {busy ? 'Protegendo e ativando…' : 'Ativar fonte neste dispositivo'}
              </button>
            </div>
          </form>
        )}

        {feedback && (
          <div role="status" className={`self-portal-feedback self-portal-feedback--${feedback.type}`}>
            {feedback.text}
          </div>
        )}

        {onBack && <button type="button" onClick={onBack} className="self-portal-btn-secondary" style={{ marginTop: 20 }}>Voltar</button>}
      </section>
    </main>
  );
};
