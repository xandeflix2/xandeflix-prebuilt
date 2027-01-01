import React from 'react';
import ReactDOM from 'react-dom/client';
import { PublicDeviceActivationPage } from '../ui/pages/PublicDeviceActivationPage.tsx';
import { consumePublicActivationHandoff } from '../ui/activation/public-activation-url.ts';
import '../index.css';
import '../ui/pages/SelfActivationPage.css';

declare const __XANDEFLIX_MANAGER_PUBLIC_CONFIG__: { url: string; publishableKey: string };
if (typeof __XANDEFLIX_MANAGER_PUBLIC_CONFIG__ !== 'undefined') {
  const runtime = globalThis as typeof globalThis & {
    __XANDEFLIX_RUNTIME_CONFIG__?: { supabase: { url: string; publishableKey: string } };
  };
  runtime.__XANDEFLIX_RUNTIME_CONFIG__ = { supabase: __XANDEFLIX_MANAGER_PUBLIC_CONFIG__ };
}

const handoff = consumePublicActivationHandoff(window.location, window.history);
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PublicDeviceActivationPage handoff={handoff} defaultSourceMode="XTREAM" />
  </React.StrictMode>,
);
