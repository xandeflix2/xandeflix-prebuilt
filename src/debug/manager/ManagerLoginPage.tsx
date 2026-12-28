import React, { useEffect, useRef, useState } from 'react';
import { getManagerRemoteControlPlaneAuthority, sanitizeManagerErrorMessage } from '../../control-plane/client/manager-remote-control-plane-authority.ts';
import './ManagerLoginPage.css';

export function ManagerLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    const authority = getManagerRemoteControlPlaneAuthority();
    void (async () => {
      try {
        if (!authority?.auth || !authority.getAccessProfile) return;
        const session = await authority.auth.getSession();
        if (!session) return;
        const profile = await authority.getAccessProfile();
        if (profile.userId === session.userId && active) {
          window.location.replace('/manager.html');
          return;
        }
        await authority.auth.signOut().catch(() => undefined);
      } catch {
        const authority2 = getManagerRemoteControlPlaneAuthority();
        await authority2?.auth?.signOut().catch(() => undefined);
      } finally {
        if (active) { setChecking(false); emailRef.current?.focus(); }
      }
    })();
    return () => { active = false; };
  }, []);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const authority = getManagerRemoteControlPlaneAuthority();
    if (!authority?.auth || !authority.getAccessProfile) {
      setError('Serviço de acesso indisponível. Tente novamente em instantes.');
      return;
    }
    setBusy(true); setError(null);
    try {
      const session = await authority.auth.signInWithPassword(email.trim(), password);
      const profile = await authority.getAccessProfile();
      if (profile.userId !== session.userId) throw new Error('MANAGER_NOT_AUTHORIZED');
      setPassword('');
      window.location.replace('/manager.html');
    } catch (err) {
      await authority.auth.signOut().catch(() => undefined);
      setPassword('');
      const msg = sanitizeManagerErrorMessage(err);
      setError(/MANAGER_NOT_AUTHORIZED|not authorized|restrito/i.test(msg)
        ? 'Esta conta não tem autorização de gestor (MASTER ou ADMIN).'
        : 'E-mail ou senha inválidos. Confira os dados e tente novamente.');
    } finally { setBusy(false); }
  };

  return (
    <main className="mlogin">
      <section className="mlogin-card" aria-labelledby="mlogin-title">
        <div className="mlogin-brand" aria-hidden="true">XANDE<span>FLIX</span></div>
        <h1 id="mlogin-title">Acesso do gestor</h1>
        <p className="mlogin-sub">Entre para administrar fontes, licenças e dispositivos.</p>
        {checking ? (
          <p className="mlogin-checking" role="status">Verificando sessão…</p>
        ) : (
          <form onSubmit={(e) => void onSubmit(e)} noValidate={false}>
            <label htmlFor="mlogin-email">E-mail</label>
            <input id="mlogin-email" ref={emailRef} type="email" required autoComplete="username"
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="gestor@exemplo.com" />
            <label htmlFor="mlogin-password">Senha</label>
            <div className="mlogin-pass">
              <input id="mlogin-password" type={showPassword ? 'text' : 'password'} required
                autoComplete="current-password" value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" />
              <button type="button" className="mlogin-toggle" aria-pressed={showPassword}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setShowPassword((v) => !v)}>{showPassword ? 'Ocultar' : 'Mostrar'}</button>
            </div>
            {error && <p className="mlogin-error" role="alert">{error}</p>}
            <button type="submit" className="mlogin-submit" disabled={busy} aria-busy={busy}>
              {busy ? 'Entrando…' : 'Entrar no painel'}
            </button>
            <a className="mlogin-recover" href="/manager-reset-password">Esqueci minha senha</a>
          </form>
        )}
      </section>
    </main>
  );
}
