import React, { useEffect, useState } from 'react';
import { ManagerPanelPage } from '../debug/manager/ManagerPanelPage.tsx';
import { ManagerLoginPage } from '../debug/manager/ManagerLoginPage.tsx';
import { getManagerRemoteControlPlaneAuthority } from '../control-plane/client/manager-remote-control-plane-authority.ts';
import { ManagerPasswordRecovery } from '../debug/manager/ManagerPasswordRecovery.tsx';
import { isManagerRecoveryLocation } from '../debug/manager/manager-password-recovery.ts';
import { getSupabaseBrowserClient, createSupabaseManagerAuthClient } from '../integrations/supabase/client.ts';
import { getSupabaseRuntimeConfig } from '../integrations/supabase/runtime-config.ts';
import { SupabaseManagerRemoteControlPlaneAuthority, configureManagerRemoteControlPlaneAuthority } from '../control-plane/client/manager-remote-control-plane-authority.ts';
import { resolveManagerPublicConfig } from './public-config.ts';
import { PublicDeviceActivationPage } from '../ui/pages/PublicDeviceActivationPage.tsx';
import { isPublicActivationLocation, consumePublicActivationHandoff } from '../ui/activation/public-activation-url.ts';


/** ADM-UX-01: validate session + manager profile before mounting admin UI. */
function ManagerGate() {
  const [state, setState] = useState<'checking' | 'authorized'>('checking');
  useEffect(() => {
    let active = true;
    const authority = getManagerRemoteControlPlaneAuthority();
    void (async () => {
      try {
        if (!authority?.auth || !authority.getAccessProfile) throw new Error('MANAGER_AUTH_UNAVAILABLE');
        const session = await authority.auth.getSession();
        if (!session) throw new Error('MANAGER_NOT_AUTHENTICATED');
        const profile = await authority.getAccessProfile();
        if (profile.userId !== session.userId) throw new Error('MANAGER_NOT_AUTHORIZED');
        if (active) setState('authorized');
      } catch {
        await authority?.auth?.signOut().catch(() => undefined);
        if (active) window.location.replace('/manager-login.html');
      }
    })();
    return () => { active = false; };
  }, []);
  if (state !== 'authorized') {
    return <main style={{ padding: '2rem', color: '#e2e8f0', background: '#070b14', minHeight: '100dvh' }}>
      <p role="status">Verificando sessão do gestor…</p>
    </main>;
  }
  return <ManagerPanelPage onBack={() => window.location.assign('/')} />;
}

/** Capture recovery intent before the Auth SDK consumes its URL fragment. */
export function createManagerApplication(location: Pick<Location, 'pathname' | 'hash' | 'search'>): React.ReactElement {
  const recovery = isManagerRecoveryLocation(location);
  const hash = new URLSearchParams(location.hash.slice(1));
  const recoveryLink = hash.get('type') === 'recovery';
  const linkError = hash.has('error') || new URLSearchParams(location.search).has('error');
  const handoff = !recovery && isPublicActivationLocation(location)
    ? consumePublicActivationHandoff(location, typeof window !== 'undefined' ? window.history : undefined) : null;
  try {
    const config = getSupabaseRuntimeConfig();
    resolveManagerPublicConfig({ VITE_SUPABASE_URL: config?.url, VITE_SUPABASE_PUBLISHABLE_KEY: config?.key });
    const client = getSupabaseBrowserClient();
    if (!client) throw new Error('MANAGER_AUTH_UNAVAILABLE');
    if (!recovery && isPublicActivationLocation(location)) {
      return <PublicDeviceActivationPage handoff={handoff} onBack={() => window.location.assign('/')}/>;
    }
    configureManagerRemoteControlPlaneAuthority(new SupabaseManagerRemoteControlPlaneAuthority(createSupabaseManagerAuthClient(client)));
    if (recovery) return <ManagerPasswordRecovery client={client} recoveryLink={recoveryLink} linkError={linkError}/>;
    if (location.pathname.endsWith('manager-login.html') || location.pathname.endsWith('/manager-login')) {
      return <ManagerLoginPage />;
    }
    return <ManagerGate />;
  } catch {
    configureManagerRemoteControlPlaneAuthority(undefined);
    return <main style={{ padding: '2rem' }}>
      <h1>Painel administrativo Xandeflix</h1>
      <p role="alert">O serviço de acesso está indisponível. Confira a configuração de publicação do painel.</p>
    </main>;
  }
}
