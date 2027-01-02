/**
 * Xandeflix Prebuilt — Main Application Entry (Cycles G6, C11-P5B, C11-P5B1)
 *
 * Interface funcional de catálogo consumindo exclusivamente o catálogo local ativo.
 *
 * Princípios:
 * - NON_BLOCKING_FIRST_INSTALL: Shell interativo em segundos no primeiro boot;
 *   sincronização do catálogo comercial real ocorre em segundo plano.
 * - ZERO_SYNTHETIC_LEAK: Fixture sintética nunca é apresentada como conteúdo comercial.
 * - LOCAL_FIRST_RETURNING: Dispositivos com catálogo REAL válido abrem instantaneamente.
 * - ACTIVE_LOCAL_CATALOG_ONLY: Zero chamadas remotas no path de renderização da UI.
 * - DPAD / TV NAVIGATION: Suporte a teclado/D-pad com retorno via Back/Escape.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { useActiveCatalog } from './ui/hooks/useActiveCatalog.ts';
import { useDpadNavigation } from './ui/hooks/useDpadNavigation.ts';
import { useCatalogReturnNavigation } from './ui/hooks/useCatalogReturnNavigation.ts';
import { requestFeaturedRotation } from './ui/hooks/useFeaturedRotation.ts';
import {
  type NavigationState,
  type AppView,
  createInitialRoute,
  navigateTo,
  navigateBack,
  isAdultLocation,
} from './ui/navigation/route-state.ts';
import type { CatalogItemViewModel } from './catalog/catalog-view-model.ts';
import { AppShell } from './ui/components/AppShell.tsx';
import { NewContentProvider } from './ui/components/NewContentProvider.tsx';
import { PlaybackErrorNotice } from './ui/components/PlaybackErrorNotice.tsx';
import { StartupLoadingScreen } from './ui/components/StartupLoadingScreen.tsx';
import { NoActiveCatalogState } from './ui/components/NoActiveCatalogState.tsx';
import { EmptyState } from './ui/components/EmptyState.tsx';
import {
  FirstRealSyncState,
  type FirstRealSyncCatalogState,
} from './ui/components/FirstRealSyncState.tsx';
import {
  getBootSyncCoordinator,
  type BootSyncState,
  type BootSyncProgress,
} from './bootstrap/boot-sync-coordinator.ts';
import { HomePage } from './ui/pages/HomePage.tsx';
import { HomeCollectionPage, isHomeCollectionId } from './ui/pages/HomeCollectionPage.tsx';
import { MoviesPage } from './ui/pages/MoviesPage.tsx';
import { SeriesPage } from './ui/pages/SeriesPage.tsx';
import { SearchPage } from './ui/pages/SearchPage.tsx';
import { SavedPage } from './ui/pages/SavedPage.tsx';
import { isSearchReturnRoute } from './ui/navigation/search-return.ts';
import { MovieDetailPage } from './ui/pages/MovieDetailPage.tsx';
import { SeriesDetailPage, type SeriesEpisodeReturnState } from './ui/pages/SeriesDetailPage.tsx';
import { LocalSourceProvisioningPage } from './ui/pages/LocalSourceProvisioningPage.tsx';
import { ActivationPage } from './ui/pages/ActivationPage.tsx';
import { SettingsPage } from './ui/pages/SettingsPage.tsx';
import { ParentalControlPage } from './ui/pages/ParentalControlPage.tsx';
import { ExitConfirmModal } from './ui/components/ExitConfirmModal.tsx';
import { AdultPage } from './ui/pages/AdultPage.tsx';
import { parentalControl } from './parental/parental-control.store.ts';
import { ParentalDetailGate } from './ui/components/ParentalDetailGate.tsx';
import { PublicDeviceActivationPage } from './ui/pages/PublicDeviceActivationPage.tsx';
import { ManagerPanelPage } from './debug/manager/ManagerPanelPage.tsx';
import { LiveTvPage } from './ui/pages/LiveTvPage.tsx';
import { CustomerPortalPage } from './ui/portal/CustomerPortalPage.tsx';
import {
  addNativeAndroidBackButtonListener,
  addNativePlayerResumeListener,
  NativeAndroidPlayer,
  finishNativeAndroidApp,
} from './playback/native-android-player.bridge.ts';
import { defaultPlaybackService } from './playback/playback.service.ts';
import { AutomaticSourceRefresh, canRefreshCatalog } from './bootstrap/automatic-source-refresh.ts';
import { canUseSourceCatalog, finishSourceRestart } from './bootstrap/source-replacement.ts';
import { GoogleCast, hasGoogleCast } from './playback/google-cast.ts';
import { handleNativePlayerReturn, getNativePlaybackErrorNotice } from './playback/native-playback-error-notice.ts';
import { capturePlaybackSupportDiagnostic } from './playback/playback-support-diagnostic.ts';
import { clearPlaybackError, publishPlaybackError } from './playback/playback-error-bus.ts';
import { InstallationRegistryService } from './control-plane/client/installation-registry.service.ts';
import { DeviceIdentityService } from './device/device-identity.service.ts';
import { bootTelemetry } from './diagnostics/boot-telemetry.ts';
import { ensurePendingDeviceActivationRequest, syncPendingDeviceActivation } from './control-plane/client/device-activation-sync.service.ts';
import { installViewportMetricsDiagnostic } from './ui/layout/viewport-metrics.ts';

declare const __XANDEFLIX_DEBUG_BUILD__: boolean;
import { isWebValidation } from './web/validation.ts';

if (typeof __XANDEFLIX_DEBUG_BUILD__ !== 'undefined' && __XANDEFLIX_DEBUG_BUILD__) {
  import('./debug/debug-import.ts').then(({ initDebugImport }) => {
    initDebugImport();
  });
  import('./debug/debug-compact-search-v2.ts').then(({ initDebugCompactSearchV2 }) => {
    initDebugCompactSearchV2();
  });
  import('./debug/debug-pending-device-reactivation.ts').then(({ initDebugPendingDeviceReactivation }) => {
    initDebugPendingDeviceReactivation();
  });
}

export default function App(): React.JSX.Element {
  const {
    activeCatalog,
    readModel,
    isLoading,
    isNoActiveCatalog,
    isValidEmptyCatalog,
    importWarning,
    summary,
    refresh,
  } = useActiveCatalog();

  useEffect(() => { void parentalControl.load(); }, []);

  const [bootSyncState, setBootSyncState] = useState<BootSyncState>(() => getBootSyncCoordinator().getState());
  const [bootSyncProgress, setBootSyncProgress] = useState<BootSyncProgress | undefined>(() =>
    getBootSyncCoordinator().getProgress()
  );
  const [bootSyncError, setBootSyncError] = useState<string | undefined>();
  const [sourceReadiness, setSourceReadiness] = useState(() => getBootSyncCoordinator().getSourceReadiness());
  const sourceRestartRef = useRef(false);
  const [nativePlaybackErrorNotice, setNativePlaybackErrorNotice] = useState<string | null>(null);
  const [playbackSupportDiagnostic, setPlaybackSupportDiagnostic] = useState<string | null>(null);

  const [routeState, setRouteState] = useState<NavigationState>(createInitialRoute());
  // Survive the parental gate's temporary unmount, only within this catalog/route.
  const seriesEpisodeReturnRef = useRef<{ model: NonNullable<typeof readModel>; seriesId: string; position: SeriesEpisodeReturnState } | null>(null);
  if (routeState.current.view !== 'series-detail' || !routeState.current.itemId || !readModel) {
    seriesEpisodeReturnRef.current = null;
  } else if (seriesEpisodeReturnRef.current?.model !== readModel || seriesEpisodeReturnRef.current.seriesId !== routeState.current.itemId) {
    seriesEpisodeReturnRef.current = { model: readModel, seriesId: routeState.current.itemId, position: {} };
  }
  const sourceRefreshView = useRef(routeState.current.view);
  sourceRefreshView.current = routeState.current.view;
  const [authorizationGate, setAuthorizationGate] = useState<'CHECKING' | 'UNAUTHORIZED' | 'AUTHORIZED'>('CHECKING');
  const authorizationGateRef = useRef(authorizationGate);
  authorizationGateRef.current = authorizationGate;
  const routeStateRef = useRef(routeState);
  routeStateRef.current = routeState;
  const catalogSnapshotRef = useRef(activeCatalog?.metadata.snapshotId);
  catalogSnapshotRef.current = activeCatalog?.metadata.snapshotId;
  const catalogReturn = useCatalogReturnNavigation(routeState.current, activeCatalog?.metadata.snapshotId);
  const beforeLiveLeaveRef = useRef<(() => Promise<void>) | null>(null);
  const navigationIntentRef = useRef(0);
  const registerBeforeLiveLeave = useCallback((prepare: (() => Promise<void>) | null) => {
    beforeLiveLeaveRef.current = prepare;
  }, []);

  useEffect(() => {
    installViewportMetricsDiagnostic();
  }, []);

  useEffect(() => {
    let disposed = false;
    let activationUpdated = false;
    const reconcileAuthorization = async () => {
      const state = await DeviceIdentityService.loadActivationState();
      if (!disposed && !activationUpdated) {
        setAuthorizationGate(state?.status === 'AUTHORIZED' ? 'AUTHORIZED' : 'UNAUTHORIZED');
      }
    };
    void reconcileAuthorization();
    const handleActivationUpdated = () => {
      if (disposed) return;
      activationUpdated = true;
      const wasAuthorized = authorizationGateRef.current === 'AUTHORIZED';
      const currentView = routeStateRef.current.current.view;
      const shouldRedirectToHome = !wasAuthorized || currentView === 'activation';
      if (Capacitor.isNativePlatform() && shouldRedirectToHome) {
        ++navigationIntentRef.current;
        setRouteState({ current: { view: 'home' }, history: [] });
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch { /* Route state still owns the return from activation. */ }
        void Browser.close().catch(() => { /* Loading also works after manual browser return. */ });
      }
      if (!wasAuthorized) {
        setAuthorizationGate('AUTHORIZED');
      }
    };
    const handleAuthorizationRevoked = () => {
      if (disposed) return;
      activationUpdated = true;
      const prepareLeave = routeStateRef.current.current.view === 'live' ? beforeLiveLeaveRef.current : null;
      if (prepareLeave) {
        void prepareLeave().catch(() => undefined);
      }
      void import('./control-plane/client/playback-session.service.ts')
        .then(mod => mod.getAuthorizedPlaybackSessionGuard().releaseSession('LICENSE_REVOKED'))
        .catch(() => undefined);
      setAuthorizationGate('UNAUTHORIZED');
    };
    window.addEventListener('xandeflix:activation-updated', handleActivationUpdated);
    window.addEventListener('xandeflix:authorization-revoked', handleAuthorizationRevoked);
    return () => {
      disposed = true;
      window.removeEventListener('xandeflix:activation-updated', handleActivationUpdated);
      window.removeEventListener('xandeflix:authorization-revoked', handleAuthorizationRevoked);
    };
  }, []);

  const commitRoute = useCallback((transition: (previous: NavigationState) => NavigationState) => {
    const previous = routeStateRef.current;
    const next = transition(previous);
    if (next === previous) return;
    const intent = ++navigationIntentRef.current;
    const commit = () => {
      if (navigationIntentRef.current !== intent) return;
      if ((isAdultLocation(previous.current) || previous.current.view === 'live' || previous.current.view === 'parental-control')
          && !isAdultLocation(next.current)) parentalControl.lock();
      setRouteState(current => current === previous ? next : current);
    };
    const prepare = previous.current.view === 'live' && next.current.view !== 'live'
      ? beforeLiveLeaveRef.current : null;
    if (prepare) void prepare().then(commit, () => { /* Live retains the error and allows retry. */ });
    else commit();
  }, []);

  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const exitConfirmOpenRef = useRef(false);
  exitConfirmOpenRef.current = exitConfirmOpen;

  const handleCancelExit = useCallback(() => {
    setExitConfirmOpen(false);
  }, []);

  const handleConfirmExit = useCallback(() => {
    setExitConfirmOpen(false);
    void finishNativeAndroidApp();
  }, []);

  const handleNavigate = useCallback((view: AppView, itemId?: string, adultArea = false) => {
    const current=routeStateRef.current.current,snapshot=catalogSnapshotRef.current;
    catalogReturn.remember(current,snapshot);
    catalogReturn.clearRequest();
    if(view==='home'&&!itemId){
      requestFeaturedRotation();
      catalogReturn.requestHome(snapshot);
      if(current.view==='home'&&!current.itemId){catalogReturn.apply(current,snapshot);return;}
    }
    commitRoute((prev) => navigateTo(prev, view, itemId, adultArea));
  }, [commitRoute, catalogReturn]);

  const handleBack = useCallback(() => {
    if (typeof exitConfirmOpenRef !== 'undefined' && exitConfirmOpenRef.current) {
      setExitConfirmOpen(false);
      return;
    }
    if (!window.dispatchEvent(new Event('xandeflix:parental-back', { cancelable: true }))) return;
    if (!window.dispatchEvent(new Event('xandeflix:playback-error-back', { cancelable: true }))) return;
    const settingsWindow = document.querySelector<HTMLDialogElement>('dialog[data-settings-modal][open]');
    if (settingsWindow) { settingsWindow.close(); return; }
    const dialog = document.querySelector<HTMLDialogElement>('dialog[data-detail-modal][open]');
    if (dialog) { dialog.close(); return; }
    const openTopNav = document.querySelector<HTMLElement>('.tv-top-nav[data-top-nav-overlay="true"]');
    if (openTopNav) {
      delete openTopNav.dataset.topNavOverlay;
      document.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn, .tv-side-rail .focusable-item')?.focus({ preventScroll: true });
      return;
    }
    const current = routeStateRef.current;
    const active = typeof HTMLElement !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const inMenu = Boolean(active?.closest?.('.tv-side-rail, .tv-top-nav'));
    const view = current.current.view;
    if (
      active && active !== document.body && !inMenu && (
        view === 'home' || view === 'movies' || view === 'series' ||
        ((view === 'movie-detail' || view === 'series-detail') && Boolean(active.closest?.('.media-rail-track, .media-card, .episode-card, .cast-card')))
      )
    ) {
      const menuBtn = document.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn, .tv-side-rail .tv-side-home-btn, .tv-side-rail .focusable-item');
      if (menuBtn) {
        menuBtn.focus({ preventScroll: true });
        return;
      }
    }
    const hasInternalRoute = current.history.length > 0 || current.current.view !== 'home';
    if (!hasInternalRoute) {
      if (Capacitor.isNativePlatform()) {
        setExitConfirmOpen(true);
      }
      return;
    }
    catalogReturn.requestBack(navigateBack(current).current,catalogSnapshotRef.current);
    commitRoute((prev) => navigateBack(prev));
  }, [commitRoute, catalogReturn]);

  const handleSelectItem = useCallback(
    (item: CatalogItemViewModel) => {
      if (getBootSyncCoordinator().getState() === 'PROMOTING') return;
      if (item.kind === 'movie') {
        handleNavigate('movie-detail', item.id, isAdultLocation(routeStateRef.current.current));
      } else {
        handleNavigate('series-detail', item.id, isAdultLocation(routeStateRef.current.current));
      }
    },
    [handleNavigate]
  );

  const handleSelectLive = useCallback((channelId: string) => {
    if (getBootSyncCoordinator().getState() === 'PROMOTING') return;
    handleNavigate('live', channelId);
  }, [handleNavigate]);

  const handleCatalogImported = useCallback(async () => {
    await refresh();
    handleNavigate('home');
  }, [handleNavigate, refresh]);

  const canGoBack = routeState.history.length > 0 || routeState.current.view !== 'home';

  // Instrumentação cronológica de marcos de boot
  useEffect(() => {
    bootTelemetry.mark('T2_REACT_MOUNT');
    void DeviceIdentityService.getOrCreateInstallationIdentity().then(() => {
      bootTelemetry.mark('T3_IDENTITY_READY');
    });
    void DeviceIdentityService.loadActivationState().then(() => {
      bootTelemetry.mark('T4_AUTHORIZATION_READY');
    });
  }, []);

  // O BACK físico Android chega por uma única ponte nativa e é adjudicado pelo
  // estado central de rotas. O keydown permanece apenas como suporte de teclado.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let disposed = false;
    let listenerHandle: { remove: () => Promise<void> } | null = null;

    void addNativeAndroidBackButtonListener(() => {
      if (exitConfirmOpenRef.current) {
        setExitConfirmOpen(false);
        return;
      }
      if (!window.dispatchEvent(new Event('xandeflix:device-presentation-back', { cancelable: true }))) return;
      if (document.querySelector('.playback-error-notice, dialog[data-detail-modal][open], dialog[data-settings-modal][open]')) { handleBack(); return; }
      const current = routeStateRef.current;
      if (current.current.view === 'live' && !window.dispatchEvent(new Event('xandeflix:live-epg-back', { cancelable: true }))) return;
      const openTopNav = document.querySelector<HTMLElement>('.tv-top-nav[data-top-nav-overlay="true"]');
      if (openTopNav) {
        delete openTopNav.dataset.topNavOverlay;
        document.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn, .tv-side-rail .focusable-item')?.focus({ preventScroll: true });
        return;
      }
      const active = typeof HTMLElement !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const inMenu = Boolean(active?.closest?.('.tv-side-rail, .tv-top-nav'));
      const view = current.current.view;
      if (
        active && active !== document.body && !inMenu && (
          view === 'home' || view === 'movies' || view === 'series' ||
          ((view === 'movie-detail' || view === 'series-detail') && Boolean(active.closest?.('.media-rail-track, .media-card, .episode-card, .cast-card')))
        )
      ) {
        const menuBtn = document.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn, .tv-side-rail .tv-side-home-btn, .tv-side-rail .focusable-item');
        if (menuBtn) {
          menuBtn.focus({ preventScroll: true });
          return;
        }
      }
      const hasInternalRoute = current.history.length > 0 || current.current.view !== 'home';
      if (hasInternalRoute) {
        handleBack();
        return;
      }
      setExitConfirmOpen(true);
    })
      .then((handle) => {
        if (disposed) {
          void handle.remove();
        } else {
          listenerHandle = handle;
        }
      })
      .catch(() => {
        // Sem fallback que antecipe o fechamento da Activity.
      });

    return () => {
      disposed = true;
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, [handleBack]);

  // A NativePlayerActivity comunica fim, Back e erro de mídia sem transportar
  // URL ou credenciais. O mesmo evento fecha o lease C9 no runtime web.
  useEffect(() => {
    if (!Capacitor.isNativePlatform() && !isWebValidation()) return;

    let disposed = false;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    void addNativePlayerResumeListener((event) => {
      if (disposed) return;
      void handleNativePlayerReturn(event, (reason) => defaultPlaybackService.stopPlayback(reason), (notice) => {
        const legacyDiag = notice ? capturePlaybackSupportDiagnostic(event, routeStateRef.current.current.view) : null;
        setPlaybackSupportDiagnostic(legacyDiag);
        setNativePlaybackErrorNotice(notice);
        if (notice) {
          publishPlaybackError({
            rawCode: event.errorCode || 'NATIVE_ERROR',
            errorCategory: event.errorCategory || 'MEDIA_ERROR',
            rawMessage: notice,
            httpStatus: typeof event.httpStatus === 'number' ? event.httpStatus : null,
            failureStage: 'PLAYER_RUNTIME',
            screen: routeStateRef.current.current.view,
            playerEngine: 'NATIVE_MEDIA3',
            legacyV1Diagnostic: legacyDiag,
          });
        }
      });
    })
      .then((handle) => {
        if (disposed) {
          void handle.remove();
        } else {
          listenerHandle = handle;
        }
      })
      .catch(() => {
        // Em web ou bridge antigo, o cleanup do componente continua válido.
      });

    return () => {
      disposed = true;
      if (listenerHandle) void listenerHandle.remove();
    };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform() && !isWebValidation()) return;
    let disposed = false;
    let handle: { remove: () => Promise<void> } | undefined;
    void NativeAndroidPlayer.addListener('episodeNavigation', event => {
      if (!disposed) void defaultPlaybackService.navigateEpisode(event);
    }).then(value => { if (disposed) void value.remove(); else handle = value; }).catch(() => {});
    return () => { disposed = true; if (handle) void handle.remove(); };
  }, []);

  // A new attempt clears only the prior playback notice, not activation/catalog state.
  useEffect(() => defaultPlaybackService.subscribe((session) => {
    if (session.state === 'RESOLVING') {
      setNativePlaybackErrorNotice(null);
      clearPlaybackError();
    }
    if (session.state === 'ERROR' && session.nativeErrorCode) {
      const event = { errorCode: session.nativeErrorCode };
      const legacyDiag = capturePlaybackSupportDiagnostic(event, routeStateRef.current.current.view);
      const notice = getNativePlaybackErrorNotice(event);
      setPlaybackSupportDiagnostic(legacyDiag);
      setNativePlaybackErrorNotice(notice);
      publishPlaybackError({
        rawCode: session.nativeErrorCode,
        errorCategory: 'PLAYER_INIT_FAILED',
        rawMessage: notice,
        failureStage: 'PLAYER_INIT',
        screen: routeStateRef.current.current.view,
        playerEngine: 'NATIVE_MEDIA3',
        legacyV1Diagnostic: legacyDiag,
      });
    }
  }), []);

  // Registro best-effort de instalação no boot (C2 Installation Registry)
  useEffect(() => {
    void InstallationRegistryService.reportInstallationBestEffort().catch(() => {});
  }, []);

  // A página externa conclui a ativação enquanto o app pode estar em qualquer
  // tela. O app observa a capability pendente e reconcilia o estado sem
  // reinstalação, sem nova URL e sem exigir login.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let disposed = false;
    const sync = () => {
      if (!disposed) void syncPendingDeviceActivation().catch(() => {});
    };
    void ensurePendingDeviceActivationRequest().then(sync).catch(() => {});
    const retry = () => {
      if (!disposed) void ensurePendingDeviceActivationRequest().then(sync).catch(() => {});
    };
    window.addEventListener('online', retry);
    const interval = window.setInterval(() => {
      sync();
      void ensurePendingDeviceActivationRequest().then(sync).catch(() => {});
    }, 5000);
    const onVisible = () => { if (document.visibilityState === 'visible') void ensurePendingDeviceActivationRequest(true).then(sync).catch(() => {}); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      disposed = true;
      window.clearInterval(interval);
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Sincronização e promoção automática do catálogo comercial real no boot (P5B1)
  // Princípio Fundamental: Dispara em SEGUNDO PLANO sem bloquear o boot da UI.
  useEffect(() => {
    if (authorizationGate !== 'AUTHORIZED') return;
    const coordinator = getBootSyncCoordinator();
    const unsubscribe = coordinator.subscribe((state, result, progress) => {
      setSourceReadiness(coordinator.getSourceReadiness());
      setBootSyncState(state);
      if (progress) {
        setBootSyncProgress(progress);
      }
      if (result?.error) {
        setBootSyncError(result.error);
      }
      if (result?.outcome === 'SOURCE_RESET_REQUIRED' && !sourceRestartRef.current) {
        sourceRestartRef.current = true;
        void (async () => {
          // Close through the normal C9/player APIs before discarding this runtime.
          await beforeLiveLeaveRef.current?.();
          await defaultPlaybackService.stopPlayback('SOURCE_CHANGED');
          if (Capacitor.isNativePlatform()) {
            await NativeAndroidPlayer.stopPreview();
            await NativeAndroidPlayer.stopPlayback();
          }
          finishSourceRestart(window.localStorage, () => window.location.reload());
        })().catch(() => {
          sourceRestartRef.current = false;
          setBootSyncState('ERROR');
          setBootSyncError('Não foi possível preparar a troca da fonte. Tente novamente.');
        });
      }
      if (result?.outcome === 'PROMOTED') {
        setRouteState(current => ({ ...current, history: current.history.filter(route => route.view !== 'movie-detail' && route.view !== 'series-detail') }));
        void refresh();
      }
    });

    // Início assíncrono não-bloqueante
    const canApplyCatalog = () => canRefreshCatalog({ visible: document.visibilityState === 'visible',
      online: navigator.onLine !== false, view: sourceRefreshView.current,
      playbackState: defaultPlaybackService.getCurrentSession().state,
      modalOpen: !!document.querySelector('[data-detail-modal]'),
    });
    const automaticRefresh = new AutomaticSourceRefresh({
      check: () => coordinator.coordinateBootSync({ checkContent: true, canPromote: canApplyCatalog }),
      canRun: async () => {
        if (!canApplyCatalog()) return false;
        if (hasGoogleCast()) {
          try { if ((await GoogleCast.status()).active) return false; } catch { return false; }
        }
        return canApplyCatalog();
      },
    });
    // Legacy configuration reconciliation still runs on every authorized boot.
    void coordinator.coordinateBootSync({ canPromote: canApplyCatalog }).then(result => {
      if (result.outcome === 'PROMOTED') automaticRefresh.recordSuccessfulCheck();
      return automaticRefresh.tick();
    }).catch(() => automaticRefresh.tick());
    const tick = () => { void automaticRefresh.tick(); };
    const interval = window.setInterval(tick, 60000);
    window.addEventListener('online', tick);
    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', tick);

    return () => {
      unsubscribe();
      automaticRefresh.stop();
      window.clearInterval(interval);
      window.removeEventListener('online', tick);
      window.removeEventListener('focus', tick);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [authorizationGate, refresh]);

  // Registra pontes globais para navegação e testes de automação
  useEffect(() => {
    (window as any).__XANDEFLIX_OPEN_ACTIVATION__ = () => {
      handleNavigate('activation');
    };
    (window as any).__XANDEFLIX_OPEN_LIVE__ = () => {
      handleNavigate('live');
    };
    (window as any).__XANDEFLIX_OPEN_PORTAL__ = () => {
      handleNavigate('portal');
    };
    (window as any).__XANDEFLIX_SYNC_CATALOG__ = () => {
      return getBootSyncCoordinator().coordinateBootSync({ checkContent: true }).then((res) => {
        if (res.outcome === 'PROMOTED') {
          void refresh();
        }
        return res;
      });
    };
    if (typeof __XANDEFLIX_DEBUG_BUILD__ !== 'undefined' && __XANDEFLIX_DEBUG_BUILD__) {
      (window as any).__XANDEFLIX_DEBUG_OPEN_SOURCE_SETUP__ = () => {
        handleNavigate('debug-source-setup');
      };
      (window as any).__XANDEFLIX_DEBUG_OPEN_MANAGER__ = () => {
        handleNavigate('manager-panel');
      };
    }

    const handleHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, '').trim();
      const valid: AppView[] = [
        'home',
        'movies',
        'series',
        'live',
        'search',
        'adult',
        'activation',
        'activate-device',
        'debug-source-setup',
        'manager-panel',
        'portal',
      ];
      if (raw.startsWith('portal')) {
        handleNavigate('portal');
        return;
      }
      if (valid.includes(raw as AppView)) {
        handleNavigate(raw as AppView);
      }
    };

    window.addEventListener('hashchange', handleHash);
    return () => {
      window.removeEventListener('hashchange', handleHash);
    };
  }, [handleNavigate, refresh]);

  // Habilita navegação D-pad / teclado
  useDpadNavigation({
    onBack: handleBack,
    enabled: true,
    autoFocusFirst: true,
  });

  // Instrumenta marcos T5 e T6 imediatamente na montagem do shell
  useEffect(() => {
    if (!isLoading) {
      bootTelemetry.mark('T5_HOME_SHELL_VISIBLE');
      bootTelemetry.mark('T6_NAV_INTERACTIVE');
    }
  }, [isLoading]);

  // 1. Estado transitório mínimo de leitura do ponteiro local inicial
  if (isLoading && !readModel) {
    return <StartupLoadingScreen stage="reading" previewEnabled={false}/>;
  }

  if (routeState.current.view === 'settings' || routeState.current.view === 'parental-control') {
    return <AppShell currentView={routeState.current.view} onNavigate={handleNavigate} onBack={handleBack} canGoBack={canGoBack}>
      {routeState.current.view === 'parental-control' ? <ParentalControlPage readModel={canUseSourceCatalog(sourceReadiness, summary?.activePointer) ? readModel : null} onBack={handleBack} onOpenAdult={() => handleNavigate('adult')}/>
        : <SettingsPage onOpenActivation={() => handleNavigate('activation')} onOpenParental={() => handleNavigate('parental-control')} onOpenAdult={() => handleNavigate('adult')}/>}
    </AppShell>;
  }

  if (authorizationGate === 'CHECKING') {
    return <StartupLoadingScreen stage="checking" previewEnabled={false}/>;
  }

  const isDebugManagerRoute =
    routeState.current.view === 'manager-panel' &&
    typeof __XANDEFLIX_DEBUG_BUILD__ !== 'undefined' &&
    __XANDEFLIX_DEBUG_BUILD__;
  const isPublicActivationRoute = routeState.current.view === 'activate-device';

  if (authorizationGate === 'UNAUTHORIZED' && !isDebugManagerRoute && !isPublicActivationRoute) {
    return (
      <ActivationPage
        onBack={() => undefined}
        onOpenSettings={() => handleNavigate('settings')}
        onOpenSourceSetup={() => undefined}
        onCatalogImported={async () => undefined}
      />
    );
  }

  const isExistingRealCatalog = canUseSourceCatalog(sourceReadiness, summary?.activePointer);

  // 2. Determinação de estado de catálogo da primeira sincronização real
  const getFirstRealSyncCatalogState = (): FirstRealSyncCatalogState => {
    if (bootSyncState === 'OFFLINE') {
      return 'OFFLINE_WAITING_FOR_SYNC';
    }
    if (bootSyncState === 'ERROR' || bootSyncState === 'CATALOG_SYNC_ERROR') {
      return 'CATALOG_SYNC_ERROR';
    }
    return 'SYNCING_FIRST_REAL_CATALOG';
  };

  // First sync is a dedicated screen; a usable local catalog still opens immediately.
  if (!isExistingRealCatalog && ['home', 'movies', 'series', 'search', 'live', 'movie-detail', 'series-detail', 'adult'].includes(routeState.current.view)) {
    if (sourceReadiness.state === 'CHECKING') return <StartupLoadingScreen stage="checking" previewEnabled={false}/>;
    return <FirstRealSyncState catalogState={getFirstRealSyncCatalogState()} progress={bootSyncProgress}
      errorMessage={bootSyncError}
      onOpenActivation={() => handleNavigate('activation')} onOpenPortal={() => handleNavigate('portal')}
      onRetry={() => { setBootSyncError(undefined); getBootSyncCoordinator().startNonBlockingSync(); }}/>;
  }

  // 3. Renderização da View Ativa
  const renderCurrentView = () => {
    const { view, itemId } = routeState.current;

    switch (view) {
      case 'home':
        if (!isExistingRealCatalog) {
          return (
            <FirstRealSyncState
              catalogState={getFirstRealSyncCatalogState()}
              progressText={bootSyncProgress?.progressText}
              errorMessage={bootSyncError}
              onOpenActivation={() => handleNavigate('activation')}
              onOpenPortal={() => handleNavigate('portal')}
              onRetry={() => {
                setBootSyncError(undefined);
                getBootSyncCoordinator().startNonBlockingSync();
              }}
            />
          );
        }
        if (!readModel) {
          return <EmptyState message="Preparando catálogo..." />;
        }
        if (isHomeCollectionId(itemId)) return <HomeCollectionPage key={`${activeCatalog?.metadata.snapshotId}:${itemId}`} collection={itemId} readModel={readModel} onSelectItem={handleSelectItem} onBack={handleBack}/>;
        return <HomePage readModel={readModel} onSelectItem={handleSelectItem} onSelectCategory={(kind, id) => handleNavigate(kind, id)} onSelectCollection={id => handleNavigate('home', id)} />;

      case 'movies':
        if (!isExistingRealCatalog) {
          return (
            <FirstRealSyncState
              catalogState={getFirstRealSyncCatalogState()}
              progressText="Filmes comerciais serão exibidos após a conclusão da sincronização."
              errorMessage={bootSyncError}
              onOpenActivation={() => handleNavigate('activation')}
              onOpenPortal={() => handleNavigate('portal')}
            />
          );
        }
        if (!readModel) return <EmptyState />;
        return <MoviesPage readModel={readModel} onSelectItem={handleSelectItem} categoryId={itemId}
          onSelectCategory={id => handleNavigate('movies', id)} onSelectCollection={id => handleNavigate('home', id)} />;

      case 'series':
        if (!isExistingRealCatalog) {
          return (
            <FirstRealSyncState
              catalogState={getFirstRealSyncCatalogState()}
              progressText="Séries comerciais serão exibidas após a conclusão da sincronização."
              errorMessage={bootSyncError}
              onOpenActivation={() => handleNavigate('activation')}
              onOpenPortal={() => handleNavigate('portal')}
            />
          );
        }
        if (!readModel) return <EmptyState />;
        return <SeriesPage readModel={readModel} onSelectItem={handleSelectItem} categoryId={itemId}
          onSelectCategory={id => handleNavigate('series', id)} onSelectCollection={id => handleNavigate('home', id)} />;

      case 'adult':
        return readModel ? <AdultPage readModel={readModel} onSelectItem={handleSelectItem} onOpenParental={() => handleNavigate('parental-control')}/> : <EmptyState/>;

      case 'live':
        return <LiveTvPage initialChannelId={itemId} onBack={handleBack} onHome={() => handleNavigate('home')} onOpenSourceSetup={() => handleNavigate('debug-source-setup')} registerBeforeLeave={registerBeforeLiveLeave} />;

      case 'search':
        // The search visit is mounted separately while its content is open.
        return null;

      case 'saved':
        return readModel && isExistingRealCatalog ? (
          <SavedPage
            readModel={readModel}
            onSelectItem={handleSelectItem}
            onSelectLive={handleSelectLive}
          />
        ) : (
          <EmptyState message="Nenhum conteúdo salvo disponível no momento." />
        );

      case 'activation':
        return (
          <ActivationPage
            onBack={handleBack}
            showBackButton={!canGoBack}
            onOpenSettings={() => handleNavigate('settings')}
            onOpenSourceSetup={() => handleNavigate('debug-source-setup')}
            onCatalogImported={handleCatalogImported}
          />
        );

      case 'activate-device':
        return <PublicDeviceActivationPage onBack={handleBack} />;

      case 'debug-source-setup':
        if (typeof __XANDEFLIX_DEBUG_BUILD__ !== 'undefined' && __XANDEFLIX_DEBUG_BUILD__) {
          return <LocalSourceProvisioningPage authorizationMetadata={null} onBack={handleBack} />;
        }
        return <HomePage readModel={readModel!} onSelectItem={handleSelectItem} onSelectCategory={(kind, id) => handleNavigate(kind, id)} onSelectCollection={id => handleNavigate('home', id)} />;

      case 'manager-panel':
        if (typeof __XANDEFLIX_DEBUG_BUILD__ !== 'undefined' && __XANDEFLIX_DEBUG_BUILD__) {
          return <ManagerPanelPage onBack={handleBack} />;
        }
        return <HomePage readModel={readModel!} onSelectItem={handleSelectItem} onSelectCategory={(kind, id) => handleNavigate(kind, id)} onSelectCollection={id => handleNavigate('home', id)} />;

      case 'portal':
        return <CustomerPortalPage onBack={handleBack} />;

      case 'movie-detail':
        if (!readModel) return <EmptyState />;
        return (
          <ParentalDetailGate key={`${readModel.catalog.metadata.snapshotId}:movie:${itemId}`} kind="movie" itemId={itemId || ''} readModel={readModel} onBack={handleBack}>
          <MovieDetailPage
            key={itemId}
            movieId={itemId || ''}
            readModel={readModel}
            onBack={handleBack}
            onSelectItem={handleSelectItem}
            onHome={() => handleNavigate('home')}
          />
          </ParentalDetailGate>
        );

      case 'series-detail':
        if (!readModel) return <EmptyState />;
        return (
          <ParentalDetailGate key={`${readModel.catalog.metadata.snapshotId}:series:${itemId}`} kind="series" itemId={itemId || ''} readModel={readModel} onBack={handleBack}>
          <SeriesDetailPage
            key={itemId}
            seriesId={itemId || ''}
            returnState={seriesEpisodeReturnRef.current?.position}
            readModel={readModel}
            onBack={handleBack}
            onSelectItem={handleSelectItem}
            onHome={() => handleNavigate('home')}
          />
          </ParentalDetailGate>
        );

      default:
        if (!isExistingRealCatalog) {
          return (
            <FirstRealSyncState
              catalogState={getFirstRealSyncCatalogState()}
              progressText={bootSyncProgress?.progressText}
              errorMessage={bootSyncError}
              onOpenActivation={() => handleNavigate('activation')}
              onOpenPortal={() => handleNavigate('portal')}
            />
          );
        }
        return <HomePage readModel={readModel!} onSelectItem={handleSelectItem} onSelectCategory={(kind, id) => handleNavigate(kind, id)} onSelectCollection={id => handleNavigate('home', id)} />;
    }
  };

  // Se já há catálogo REAL ativo mas legitimamente vazio
  if (isExistingRealCatalog && isValidEmptyCatalog) {
    return (
      <NewContentProvider model={authorizationGate === 'AUTHORIZED' && isExistingRealCatalog ? readModel : null}>
      <AppShell
        currentView={routeState.current.view}
        onNavigate={handleNavigate}
        onBack={handleBack}
        canGoBack={canGoBack}
        snapshotId={activeCatalog?.metadata.snapshotId}
        catalogVersion={activeCatalog?.metadata.catalogVersion}
        warningNotice={importWarning}
      >
        <PlaybackErrorNotice message={nativePlaybackErrorNotice} diagnostic={playbackSupportDiagnostic} onDismiss={() => setNativePlaybackErrorNotice(null)} />
        <EmptyState />
      </AppShell>
      </NewContentProvider>
    );
  }

  // Se o catálogo estiver ausente e não for primeira sincronização
  if (isExistingRealCatalog && (isNoActiveCatalog || !activeCatalog || !readModel)) {
    return (
      <NoActiveCatalogState
        onRefresh={refresh}
        onOpenPortal={() => handleNavigate('portal')}
        onOpenDebugSource={() => handleNavigate('debug-source-setup')}
        onOpenActivation={() => handleNavigate('activation')}
        onOpenManager={() => handleNavigate('manager-panel')}
      />
    );
  }

  return (
    <NewContentProvider model={authorizationGate === 'AUTHORIZED' && isExistingRealCatalog ? readModel : null}>
    <AppShell
      currentView={routeState.current.view}
      onNavigate={handleNavigate}
      onBack={handleBack}
      canGoBack={canGoBack}
      snapshotId={isExistingRealCatalog ? activeCatalog?.metadata.snapshotId : undefined}
      catalogVersion={isExistingRealCatalog ? activeCatalog?.metadata.catalogVersion : 'Sincronizando...'}
      warningNotice={importWarning}
    >
      <PlaybackErrorNotice message={nativePlaybackErrorNotice} diagnostic={playbackSupportDiagnostic} onDismiss={() => setNativePlaybackErrorNotice(null)} />
      {readModel && isExistingRealCatalog && isSearchReturnRoute(routeState) ? (
        <SearchPage key={activeCatalog?.metadata.snapshotId} readModel={readModel}
          active={routeState.current.view === 'search'}
          onSelectItem={handleSelectItem} onSelectLive={handleSelectLive}
          onSelectCategory={(kind, id) => handleNavigate(kind, id)} />
      ) : null}
      {routeState.current.view === 'search' ? null : renderCurrentView()}
      <ExitConfirmModal
        open={exitConfirmOpen}
        onCancel={handleCancelExit}
        onConfirmExit={handleConfirmExit}
      />
    </AppShell>
    </NewContentProvider>
  );
}
