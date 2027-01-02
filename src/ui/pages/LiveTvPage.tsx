import { NetworkConnectionButton } from '../components/NetworkConnectionButton.tsx';
/**
 * Xandeflix Prebuilt — Live TV Three-Pane Layout (Gate R7C / Cycle R6B)
 *
 * Interface avançada de três painéis (Three-Pane Layout) para Live TV:
 * 1. Coluna Esquerda: Lista de Grupos / Categorias com contagem de canais
 * 2. Coluna Central: Lista de Canais do grupo selecionado com badges e logos
 * 3. Painel Direito: Preview Player com reprodução direta e seção inferior de EPG
 *
 * Princípios:
 * - PRESERVE_R6A_FIX: Derivação defensiva em memória de channelsByGroup; zero TypeError; zero tela preta.
 * - DETERMINISTIC_SELECTION: Seleção inicial do 1º canal; navegar grupos não troca o canal ativo.
 * - DIRECT_PLAYBACK: O player conecta diretamente da URL efêmera resolvida localmente sem proxies.
 * - SAFE_FALLBACK_EPG: Fallback visual seguro ("Guia de programação indisponível no momento.") sem dados fabricados.
 * - SAFE_STREAM_ERROR: Erro de reprodução exibido localmente no preview sem desmontar a página.
 * - DPAD_NAVIGATION_READY: Suporte a teclado/D-pad e retorno via Escape/Back.
 */

import React, { useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { LiveCatalog, LiveChannel } from '../../catalog/live/live-tv.types.ts';
import { LiveCatalogService, type LiveChannelPage } from '../../catalog/live/live-catalog.service.ts';
import {
  addNativePreviewErrorListener,
  addNativePreviewFullscreenListener,
  addNativePreviewTapListener,
  addNativePreviewPlayingListener,
  addNativePreviewStateListener,
  enterNativeAndroidPreviewFullscreen,
  exitNativeAndroidPreviewFullscreen,
  startNativeAndroidPreview,
  stopNativeAndroidPreview,
  updateNativeAndroidPreview,
} from '../../playback/native-android-player.bridge.ts';
import { getAuthorizedPlaybackSessionGuard } from '../../control-plane/client/playback-session.service.ts';
import { bootTelemetry } from '../../diagnostics/boot-telemetry.ts';
import { armCastAuthorization,stopGoogleCast } from '../../playback/google-cast.ts';
import { CastButton } from '../components/CastButton.tsx';
import { LiveEpgPanel } from '../components/LiveEpgPanel.tsx';
import { ContinuousLiveChannelList } from '../components/ContinuousLiveChannelList.tsx';
import { useLivePresentation } from '../hooks/useLivePresentation.ts';
import { chooseInitialLiveChannel, lastLiveChannel } from '../../playback/last-live-channel.ts';
import { liveChannelFingerprint } from '../../playback/last-live-channel.ts';
import { liveFavorites, liveFavoriteScope } from '../../playback/live-favorites.ts';
import { adjacentLiveChannel, favoriteLivePage, type FavoriteCursor } from '../../playback/live-player-navigation.ts';
import { LiveAutoRecovery, MAX_CONSECUTIVE_AUTO_SWITCHES, recoverNextLiveChannel } from '../../playback/live-auto-recovery.ts';
import {
  formatLivePlaybackDiagnostic,
  formatPlaybackFailureDiagnostic,
} from '../../playback/live-playback-diagnostic.ts';
import { AuthorizedRuntimeSourceContextProvider } from '../../playback/runtime-source-context-provider.ts';
import { DirectStreamResolver } from '../../playback/direct-stream-resolver.ts';
import { PlaybackError } from '../../playback/playback-errors.ts';
import {
  getCurrentPlaybackError,
  publishPlaybackError,
  subscribePlaybackError,
} from '../../playback/playback-error-bus.ts';
import { LIVE_FAVORITES_GROUP_ID, resolveLiveFavoriteCategory, favoriteChannelPage } from '../../playback/live-favorite-category.ts';
import { addNativeLiveActionListener, setNativeLiveControls, type NativeLiveActionEvent, type NativeLiveContext } from '../../playback/native-android-player.bridge.ts';
import {
  formatLiveEpgUnavailableMessage,
  liveEpgService,
  type LiveEpgResult,
} from '../../catalog/live/live-epg.service.ts';
import { getClientBootstrapService } from '../../bootstrap/client.ts';
import './LiveTvPage.css';
import { useParentalControl } from '../hooks/useParentalControl.ts';
import { parentalLiveCatalog, canShowParentalLive } from '../../parental/parental-content.ts';
import { authorizeParentalLive, parentalLiveNeedsPin, parentalErrorMessage } from '../../parental/parental-access.ts';
import { parentalControl } from '../../parental/parental-control.store.ts';
import { isAdultClassification } from '../../playback/content-adult-policy.ts';

interface LiveTvPageProps {
  onBack: () => void;
  onHome?: () => void;
  onOpenSourceSetup?: () => void;
  initialChannelId?: string;
  registerBeforeLeave?: (prepare: (() => Promise<void>) | null) => void;
}

const LIVE_GROUP_PAGE_SIZE = 48;
const EMPTY_LIVE_PAGE: LiveChannelPage = { channels: [], offset: 0, totalAvailable: 0, nextOffset: null };

export const LiveTvPage: React.FC<LiveTvPageProps> = ({ onBack, onHome, onOpenSourceSetup, initialChannelId, registerBeforeLeave }) => {
  const parental = useParentalControl();
  const [rawLiveCatalog, setLiveCatalog] = useState<LiveCatalog | null>(null);
  const liveCatalog = useMemo(() => rawLiveCatalog ? parentalLiveCatalog(rawLiveCatalog, true) : null,
    [rawLiveCatalog, parental.adultSession, parental.policy.allowAdult, parental.contentRevision, parental.status]);
  const [canonicalGroupCounts, setCanonicalGroupCounts] = useState<Record<string, number> | null>(null);
  const [groupPage, setGroupPage] = useState<LiveChannelPage>(EMPTY_LIVE_PAGE);
  const [isGroupPageLoading, setIsGroupPageLoading] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<LiveChannel | null>(null);
  useEffect(() => {
    if (selectedChannel && liveCatalog && !canShowParentalLive(selectedChannel, liveCatalog)) setSelectedChannel(null);
  }, [selectedChannel, liveCatalog]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const initialBrowsePage = useRef<{ groupId: string; offset: number } | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [channelFilter, setChannelFilter] = useState<string>('');
  const [previewRetryNonce, setPreviewRetryNonce] = useState(0);
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);
  const fullscreenStateRef = useRef(isPreviewFullscreen); fullscreenStateRef.current = isPreviewFullscreen;
  const [fullscreenReturnNonce, setFullscreenReturnNonce] = useState(0);
  const appliedFullscreenReturn = useRef(0);
  const { tabletPortrait, stackedLive: isMobile, squareLive } = useLivePresentation();
  const phoneLive = isMobile && !tabletPortrait && !squareLive;
  const [networkWindowOpen, setNetworkWindowOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'groups' | 'channels'>('channels');
  const [isEpgOpen, setIsEpgOpen] = useState(false);
  const [mobileHeaderTarget, setMobileHeaderTarget] = useState<HTMLElement | null>(null);
  const [favoriteKeys, setFavoriteKeys] = useState<Set<string>>(() => new Set());
  const [favoriteScope, setFavoriteScope] = useState('');
  const [favoriteChannels,setFavoriteChannels]=useState<LiveChannel[]>([]);
  const [favoriteCategoryVersion,setFavoriteCategoryVersion]=useState('');
  const favoriteChannelsRef=useRef(favoriteChannels);favoriteChannelsRef.current=favoriteChannels;
  const [favoriteCategoryError,setFavoriteCategoryError]=useState(false);
  const [livePanel, setLivePanel] = useState<string | null>(null);
  const nativeWindowRequest = useRef<AbortController | null>(null);
  const nativeWindowEpoch = useRef(0);
  const [nativeWindow, setNativeWindow] = useState<{ key: string; page: LiveChannelPage; failedOffset?: number } | null>(null);
  const [liveMessage, setLiveMessage] = useState('');
  const [liveDiagnostic, setLiveDiagnostic] = useState<string | null>(null);
  const [, setLiveDiagnosticCopied] = useState(false);
  const consecutiveAutoSwitches = useRef(0);
  useEffect(() => {
    if (!liveMessage || !/^Sinal interrompido\b/i.test(liveMessage)) return;
    const timer = window.setTimeout(() => {
      setLiveMessage((current) => (current === liveMessage ? '' : current));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [liveMessage]);
  const [liveBusy, setLiveBusy] = useState(false);
  const [controlsReady, setControlsReady] = useState(0);
  const [groupsOffset, setGroupsOffset] = useState(0);
  const [favoritePage, setFavoritePage] = useState<{ channels: LiveChannel[]; next: FavoriteCursor | null }>({ channels: [], next: null });
  const favoriteCursors = useRef<FavoriteCursor[]>([{ group: 0, offset: 0 }]);
  const [favoriteIndex, setFavoriteIndex] = useState(0);
  const [playerEpg, setPlayerEpg] = useState<LiveEpgResult | null>(null);
  const liveOperation = useRef<AbortController | null>(null);
  const previewLifecycle = useRef<Promise<void>>(Promise.resolve());
  const previewVisibility = useRef<Promise<void>>(Promise.resolve());
  const previewChannelId = useRef('');
  const resumeFullscreen = useRef(false);
  const switchingChannel = useRef(false);
  const previewMounted = useRef(false);
  const previewLeaving = useRef(false);
  const parentalSelectionIntent = useRef(0);
  const previewAttemptId = useRef('');
  const recoverySnapshot = useRef(liveCatalog?.snapshotId); recoverySnapshot.current = liveCatalog?.snapshotId;
  const cancelAutoRecovery = useRef<(() => void) | null>(null);
  const adultGroupRequest = useRef<AbortController>();
  useEffect(() => () => adultGroupRequest.current?.abort(), []);
  const cancelPreviewOperation = useRef<((cancelRecovery?: boolean, forceClose?: boolean) => Promise<void>) | null>(null);
  const desiredPreviewChannel = useRef(selectedChannel);
  desiredPreviewChannel.current = selectedChannel;
  useEffect(() => {
    previewMounted.current = true;
    return () => { previewMounted.current = false; };
  }, []);

  useEffect(() => {
    let disposed = false;
    setFavoriteScope(''); setFavoriteKeys(new Set());
    void getClientBootstrapService().getStorage().readActiveManifest().then(manifest => {
      if (disposed || !liveCatalog || manifest?.snapshotId !== liveCatalog.snapshotId) return;
      const sourceId = (manifest as { metadata?: { sourceId?: string } })?.metadata?.sourceId;
      if (!sourceId) return;
      const scope = liveFavoriteScope(sourceId), keys = liveFavorites.keys(scope);
      setFavoriteScope(scope); setFavoriteKeys(keys);
    }).catch(() => { if (!disposed) setLiveMessage('Não foi possível carregar os favoritos.'); });
    return () => { disposed = true; };
  }, [liveCatalog?.snapshotId]);

  useEffect(() => {
    setMobileHeaderTarget(isMobile && !tabletPortrait ? document.getElementById('live-header-actions') : null);
  }, [isMobile, tabletPortrait]);

  // A recuperação de totais usa somente segmentos locais e não hidrata canais.
  useEffect(() => {
    let cancelled = false;
    void LiveCatalogService.loadCanonicalGroupCounts().then((counts) => {
      if (!cancelled) setCanonicalGroupCounts(counts);
    });
    return () => { cancelled = true; };
  }, []);

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const favoriteButtonRef=useRef<HTMLButtonElement>(null);
  const favoriteReturnChannel=useRef('');
  const previewIdRef = useRef<string | null>(null);
  const fullscreenRequestIdRef = useRef<string | null>(null);

  const prepareToLeave = useCallback(async () => {
    previewLeaving.current = true;
    liveOperation.current?.abort();
    try {
      if (cancelPreviewOperation.current) await cancelPreviewOperation.current(true, true);
      else await previewLifecycle.current;
      const lingeringId = previewIdRef.current;
      if (lingeringId) {
        previewIdRef.current = null;
        previewChannelId.current = '';
        await stopNativeAndroidPreview({ previewId: lingeringId });
      }
    } catch {
      const lingeringId = previewIdRef.current;
      if (lingeringId) {
        previewIdRef.current = null;
        previewChannelId.current = '';
        await stopNativeAndroidPreview({ previewId: lingeringId }).catch(() => undefined);
      }
      setLiveDiagnostic(formatPlaybackFailureDiagnostic({
        failureStage: 'PRE_OPEN_PREPARE_LEAVE',
        causeCode: 'LIVE_PREVIEW_CLOSE_FAILED',
        errorCategory: 'LIVE_PREVIEW_OPEN_FAILED',
      }));
      setLiveDiagnosticCopied(false);
      setStreamError('LIVE_PREVIEW_OPEN_FAILED');
      throw new Error('LIVE_PREVIEW_CLOSE_FAILED');
    }
  }, []);
  useLayoutEffect(() => {
    registerBeforeLeave?.(prepareToLeave);
    return () => { registerBeforeLeave?.(null); };
  }, [registerBeforeLeave, prepareToLeave]);

  // Encerramento garantido em desmontagem inesperada ou suspensão temporária do app.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        void cancelPreviewOperation.current?.(true, true).catch(() => undefined);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      previewMounted.current = false;
      previewLeaving.current = true;
      const lingeringId = previewIdRef.current;
      if (lingeringId) {
        previewIdRef.current = null;
        previewChannelId.current = '';
        void stopNativeAndroidPreview({ previewId: lingeringId }).catch(() => undefined);
      }
    };
  }, []);

  const getPreviewBounds = useCallback(() => {
    const element = previewContainerRef.current;
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }, []);

  const mapPreviewErrorCode = useCallback((errorCode?: string) => {
    switch (errorCode) {
      case 'PREVIEW_UNAVAILABLE':
      case 'LIVE_PREVIEW_NATIVE_UNAVAILABLE':
        return 'LIVE_PREVIEW_NATIVE_UNAVAILABLE';
      case 'LIVE_PREVIEW_SURFACE_FAILED':
        return 'LIVE_PREVIEW_SURFACE_FAILED';
      case 'LIVE_PREVIEW_UNSUPPORTED_CONTAINER':
        return 'LIVE_PREVIEW_UNSUPPORTED_CONTAINER';
      case 'LIVE_PREVIEW_PLAYBACK_FAILED':
        return 'LIVE_PREVIEW_PLAYBACK_FAILED';
      default:
        return 'LIVE_PREVIEW_OPEN_FAILED';
    }
  }, []);

  // Carrega catálogo local ao inicializar e realiza seleção determinística
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    setIsLoading(true);
    setSelectionError(null);
    setSelectedChannel(null);
    setSelectedGroupId('');
    setGroupPage(EMPTY_LIVE_PAGE);
    initialBrowsePage.current = null;
    initialFocusDone.current = false;

    LiveCatalogService.loadLiveCatalog(false, true)
      .then(async (cat) => {
        if (!mounted) return;

        if (cat && Array.isArray(cat.groups) && cat.groups.length > 0) {
          const requested = initialChannelId ? await LiveCatalogService.loadChannelById(initialChannelId, {
            expectedSnapshotId: cat.snapshotId,
            signal: controller.signal,
            pageSize: LIVE_GROUP_PAGE_SIZE,
          }) : undefined;
          const channel = initialChannelId ? requested?.channel : await chooseInitialLiveChannel(cat, {
              loadPage: (groupId, offset, pageSize) => LiveCatalogService.loadChannelPageForGroup(groupId, offset, pageSize),
              activeSnapshot: async () => (await LiveCatalogService.loadLiveCatalog())?.snapshotId,
              signal: controller.signal,
            });
          if (!mounted) return;
          if (requested) initialBrowsePage.current = { groupId: requested.channel.groupId, offset: requested.pageOffset };
          if (initialChannelId && !channel) setSelectionError('O canal encontrado na busca não está disponível no catálogo ativo. Faça a busca novamente.');
          setSelectedGroupId(channel?.groupId || cat.groups.find(group => !isAdultClassification(group.name))?.id || cat.groups[0].id);
          setSelectedChannel(channel || null);
        }
        setLiveCatalog(cat);
        setIsLoading(false);
      })
      .catch(() => {
        if (mounted) {
          setSelectionError('Não foi possível carregar o canal. Volte à busca e tente novamente.');
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [initialChannelId]);

  // Grupo efetivo e canais do grupo
  const effectiveGroupId =
    selectedGroupId ||
    (liveCatalog && liveCatalog.groups && liveCatalog.groups.length > 0
      ? liveCatalog.groups[0].id
      : '');
  const favoritesSelected=effectiveGroupId===LIVE_FAVORITES_GROUP_ID;
  const favoriteRevision=useMemo(()=>[...favoriteKeys].join(':'),[favoriteKeys]);
  const expectedFavoriteVersion=[liveCatalog?.snapshotId,favoriteScope,favoriteRevision].join('|');
  const continuousNativeChannels = livePanel === 'channels' && isPreviewFullscreen;
  const nativeWindowKey = useMemo(() => 'live-window-' + (++nativeWindowEpoch.current), [
    continuousNativeChannels, effectiveGroupId, liveCatalog?.snapshotId, selectedChannel?.id,
    parental.status, parental.contentRevision, parental.adultSession, favoritesSelected ? expectedFavoriteVersion : '',
  ]);
  const currentNativeWindowKey = useRef(nativeWindowKey);
  currentNativeWindowKey.current = nativeWindowKey;
  const activeNativeWindow = nativeWindow?.key === nativeWindowKey ? nativeWindow : null;
  const nativePage = activeNativeWindow?.page ?? EMPTY_LIVE_PAGE;

  const groupRequest = useRef<AbortController | null>(null);
  const browseGroupRef = useRef(effectiveGroupId); browseGroupRef.current = effectiveGroupId;
  const browseFilterRef = useRef(channelFilter); browseFilterRef.current = channelFilter;
  const [channelScrollRequest, setChannelScrollRequest] = useState<{ groupId: string; offset: number; nonce: number; focus: boolean; index?: number }>({ groupId: '', offset: 0, nonce: 0, focus: false });
  const initialFocusDone = useRef(false);
  const [inspectedChannel, setInspectedChannel] = useState<{ scope: string; channel: LiveChannel } | null>(null);
  const guideScope = JSON.stringify([liveCatalog?.snapshotId, selectedChannel?.id, effectiveGroupId,
    channelFilter.trim().toLocaleLowerCase(), parental.contentRevision, parental.adultSession]);
  const guideChannel = inspectedChannel?.scope === guideScope && inspectedChannel.channel.id !== selectedChannel?.id
    && liveCatalog && canShowParentalLive(inspectedChannel.channel, liveCatalog) ? inspectedChannel.channel : selectedChannel;
  const browsingGuide = Boolean(guideChannel && guideChannel.id !== selectedChannel?.id);
  const handleChannelInspect = useCallback((channel: LiveChannel) => {
    if (!liveCatalog || parental.prompt || !canShowParentalLive(channel, liveCatalog)) return;
    initialFocusDone.current = true;
    setInspectedChannel(previous => previous?.scope === guideScope && previous.channel.id === channel.id
      ? previous : { scope: guideScope, channel });
  }, [guideScope, liveCatalog, parental.prompt]);
  const requestGroupPage = useCallback(async (
    groupId: string, offset: number, focusFirst = false, navigate = false, ownerSignal?: AbortSignal,
  ) => {
    if (!liveCatalog || !groupId || ownerSignal?.aborted) return;
    groupRequest.current?.abort();
    const controller = new AbortController(); groupRequest.current = controller;
    const cancelPage = () => controller.abort();
    ownerSignal?.addEventListener('abort', cancelPage, { once: true });
    setIsGroupPageLoading(true);
    try {
      const page = groupId === LIVE_FAVORITES_GROUP_ID
        ? favoriteChannelPage(favoriteChannelsRef.current, offset)
        : await LiveCatalogService.loadContinuousChannelPage(groupId, offset, {
            expectedSnapshotId: liveCatalog.snapshotId,
            signal: controller.signal,
          });
      const active = await LiveCatalogService.loadLiveCatalog();
      if (controller.signal.aborted || browseGroupRef.current !== groupId || active?.snapshotId !== liveCatalog.snapshotId) return;
      setGroupPage(page);
      if (navigate || focusFirst) setChannelScrollRequest(previous => ({ groupId, offset: page.offset, nonce: previous.nonce + 1, focus: focusFirst }));
    } catch {
      if (!controller.signal.aborted && browseGroupRef.current === groupId) {
        setLiveMessage('Não foi possível carregar os canais. Tente novamente.');
      }
    } finally {
      ownerSignal?.removeEventListener('abort', cancelPage);
      if (groupRequest.current === controller) { groupRequest.current = null; setIsGroupPageLoading(false); }
    }
  }, [liveCatalog?.snapshotId, parental.contentRevision, parental.adultSession]);
  // Hidrata uma página do grupo selecionado; nunca o catálogo Live completo.
  useEffect(() => {
    if (!liveCatalog || !effectiveGroupId || favoritesSelected) return;
    const initial = initialBrowsePage.current;
    initialBrowsePage.current = null;
    void requestGroupPage(effectiveGroupId, initial?.groupId === effectiveGroupId ? initial.offset : 0, false, initial?.groupId === effectiveGroupId);
    return () => { groupRequest.current?.abort(); };
  }, [effectiveGroupId, requestGroupPage, favoritesSelected]);

  useEffect(()=>{
    if(!favoritesSelected||!liveCatalog)return;
    const controller=new AbortController();
    setFavoriteChannels([]);setGroupPage(EMPTY_LIVE_PAGE);setFavoriteCategoryError(false);
    if(!favoriteScope){setIsGroupPageLoading(false);setFavoriteCategoryError(true);return()=>controller.abort();}
    setIsGroupPageLoading(true);
    const port={loadPage:(id:string,offset:number,size:number)=>LiveCatalogService.loadChannelPageForGroup(id,offset,size),activeSnapshot:async()=>(await LiveCatalogService.loadLiveCatalog())?.snapshotId};
    void resolveLiveFavoriteCategory(liveCatalog,favoriteKeys,port,controller.signal).then(channels=>{
      if(controller.signal.aborted)return;
      setFavoriteChannels(channels);setGroupPage(favoriteChannelPage(channels,0));setFavoriteCategoryVersion(expectedFavoriteVersion);
    }).catch(()=>{if(!controller.signal.aborted)setFavoriteCategoryError(true);})
      .finally(()=>{if(!controller.signal.aborted)setIsGroupPageLoading(false);});
    return()=>controller.abort();
  },[favoritesSelected,liveCatalog?.snapshotId,favoriteScope,favoriteKeys,expectedFavoriteVersion,parental.contentRevision,parental.adultSession]);

  const requestNativeWindow = useCallback(async (offset: number) => {
    if (!continuousNativeChannels || !liveCatalog || !effectiveGroupId) return;
    if (favoritesSelected && favoriteCategoryVersion !== expectedFavoriteVersion && !favoriteCategoryError) return;
    nativeWindowRequest.current?.abort();
    const controller = new AbortController();
    nativeWindowRequest.current = controller;
    const current = () => !controller.signal.aborted && currentNativeWindowKey.current === nativeWindowKey;
    try {
      if (favoritesSelected && favoriteCategoryError) throw new Error('LIVE_FAVORITES_UNAVAILABLE');
      const page = favoritesSelected
        ? favoriteChannelPage(favoriteChannelsRef.current, offset)
        : await LiveCatalogService.loadContinuousChannelPage(effectiveGroupId, offset, {
            expectedSnapshotId: liveCatalog.snapshotId, signal: controller.signal,
          });
      const active = await LiveCatalogService.loadLiveCatalog();
      if (!current() || active?.snapshotId !== liveCatalog.snapshotId) return;
      setNativeWindow({ key: nativeWindowKey, page });
    } catch {
      if (!current()) return;
      setNativeWindow(prior => ({
        key: nativeWindowKey, page: prior?.key === nativeWindowKey ? prior.page : EMPTY_LIVE_PAGE,
        failedOffset: offset,
      }));
    } finally {
      if (nativeWindowRequest.current === controller) nativeWindowRequest.current = null;
    }
  }, [
    continuousNativeChannels, effectiveGroupId, liveCatalog?.snapshotId, nativeWindowKey,
    favoritesSelected, favoriteCategoryVersion, expectedFavoriteVersion, favoriteCategoryError,
  ]);
  useEffect(() => {
    if (!continuousNativeChannels) return;
    void requestNativeWindow(0);
    return () => nativeWindowRequest.current?.abort();
  }, [continuousNativeChannels, requestNativeWindow]);

  const currentGroupChannels = useMemo(() => {
    return liveCatalog ? groupPage.channels.filter(c => canShowParentalLive(c, liveCatalog)) : [];
  }, [groupPage, liveCatalog]);

  const currentGroupTotal = favoritesSelected ? favoriteChannels.length : canonicalGroupCounts?.[effectiveGroupId]
    ?? groupPage.totalAvailable
    ?? 0;

  const loadContinuousPage = useCallback(async(offset: number, signal: AbortSignal) => {
    if(favoritesSelected){
      if(signal.aborted||(await LiveCatalogService.loadLiveCatalog())?.snapshotId!==liveCatalog?.snapshotId||signal.aborted)throw Error('LIVE_NAVIGATION_CHANGED');
      return favoriteChannelPage(favoriteChannels.filter(c=>!!liveCatalog&&canShowParentalLive(c,liveCatalog)),offset,channelFilter);
    }
    return LiveCatalogService.loadContinuousChannelPage(effectiveGroupId, offset, {
      expectedSnapshotId: liveCatalog?.snapshotId || '', signal, filter: channelFilter,
    });
  }, [liveCatalog, effectiveGroupId, channelFilter, favoritesSelected, favoriteChannels]);

  const focusInitialChannel = useCallback(async (signal: AbortSignal) => {
    if (signal.aborted || initialFocusDone.current || !selectedChannel || !liveCatalog || parental.prompt) return;
    if (effectiveGroupId !== selectedChannel.groupId || channelFilter.trim()) { initialFocusDone.current = true; return; }
    const selected = await LiveCatalogService.loadChannelById(selectedChannel.id, {
      expectedSnapshotId: liveCatalog.snapshotId, pageSize: LIVE_GROUP_PAGE_SIZE, signal,
    });
    if (signal.aborted || initialFocusDone.current) return;
    if (!selected || selected.channel.groupId !== effectiveGroupId) { initialFocusDone.current = true; return; }
    const page = await loadContinuousPage(selected.pageOffset, signal);
    if (signal.aborted || initialFocusDone.current) return;
    const position = page.channels.findIndex(channel => channel.id === selectedChannel.id);
    initialFocusDone.current = true;
    if (position >= 0) setChannelScrollRequest(previous => ({ groupId: effectiveGroupId, offset: page.offset,
      nonce: previous.nonce + 1, focus: true, index: page.offset + position }));
  }, [selectedChannel, liveCatalog?.snapshotId, effectiveGroupId, channelFilter, parental.prompt, loadContinuousPage]);
  useEffect(() => {
    const controller = new AbortController();
    void focusInitialChannel(controller.signal).catch(() => {
      if (!controller.signal.aborted && !initialFocusDone.current) {
        initialFocusDone.current = true; setLiveMessage('Não foi possível posicionar o canal ativo na lista.');
      }
    });
    return () => controller.abort();
  }, [focusInitialChannel]);

  const liveContext = useMemo<NativeLiveContext>(() => {
    const text = (value: string | undefined, max: number) => value && !/https?:\/\//i.test(value) ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max) : '';
    const groupChannels = continuousNativeChannels ? nativePage.channels : currentGroupChannels;
    const channels = (livePanel === 'favorites' ? favoritePage.channels : groupChannels)
      .filter(channel => !!liveCatalog && canShowParentalLive(channel, liveCatalog))
      .slice(0, LIVE_GROUP_PAGE_SIZE);
    const channelPage = continuousNativeChannels ? {
      windowKey: nativeWindowKey, offset: nativePage.offset, total: nativePage.totalAvailable,
      loaded: activeNativeWindow !== null, failedOffset: activeNativeWindow?.failedOffset,
    } : undefined;
    const epgMessage = !playerEpg ? 'Carregando programação…' : playerEpg.status === 'ready' && playerEpg.programs.length ? '' : formatLiveEpgUnavailableMessage(playerEpg);
    return {
      channelId: selectedChannel?.id || '', name: text(selectedChannel?.name, 180),
      groupName: text(selectedChannel?.groupName || liveCatalog?.groups.find(g => g.id === selectedChannel?.groupId)?.name, 120),
      favorite: !!selectedChannel && !!liveCatalog && favoriteKeys.has(liveChannelFingerprint(selectedChannel, liveCatalog)),
      browseName: livePanel === 'favorites' || favoritesSelected ? 'Favoritos' : text(liveCatalog?.groups.find(g => g.id === effectiveGroupId)?.name, 180),
      channels: channels.map(c => ({ id: c.id, name: text(c.name, 180), favorite: !!liveCatalog && favoriteKeys.has(liveChannelFingerprint(c, liveCatalog)) })),
      channelPage,
      groups: [{id:LIVE_FAVORITES_GROUP_ID,name:`Favoritos (${favoriteScope?favoriteKeys.size:'…'})`},...(liveCatalog?.groups || [])].slice(groupsOffset, groupsOffset + 48).map(g => ({ id: g.id, name: text(g.name, 180) })),
      nextPage: !continuousNativeChannels && (livePanel === 'favorites' ? favoritePage.next !== null : groupPage.nextOffset !== null),
      previousPage: !continuousNativeChannels && (livePanel === 'favorites' ? favoriteIndex > 0 : groupPage.offset > 0),
      nextGroups: groupsOffset + 48 < (liveCatalog?.groups.length || 0)+1, previousGroups: groupsOffset > 0,
      busy: liveBusy || (livePanel === 'channels' && !continuousNativeChannels && isGroupPageLoading),
      message: text(liveMessage, 240),
      epg: { message: epgMessage, programs: playerEpg?.status === 'ready' ? playerEpg.programs.filter(p => p.end > Date.now()).slice(0, 12).map(p => ({ title: text(p.title, 180), description: text(p.description, 700), start: p.start, end: p.end })) : [] },
    };
  }, [selectedChannel, liveCatalog, livePanel, currentGroupChannels, favoritePage, favoriteKeys, effectiveGroupId, groupsOffset, groupPage, favoriteIndex, liveBusy, isGroupPageLoading, liveMessage, playerEpg, favoritesSelected, favoriteScope,
    continuousNativeChannels, nativePage, nativeWindowKey, activeNativeWindow]);
  const liveContextRef = useRef(liveContext); liveContextRef.current = liveContext;
  useEffect(() => {
    const previewId = previewIdRef.current;
    if (previewId && previewChannelId.current === selectedChannel?.id) void setNativeLiveControls(previewId, liveContext).catch(() => {});
  }, [liveContext, controlsReady, selectedChannel?.id]);

  const [playbackErrorOpen, setPlaybackErrorOpen] = useState<boolean>(() => Boolean(getCurrentPlaybackError()));
  useEffect(() => subscribePlaybackError((next) => setPlaybackErrorOpen(Boolean(next))), []);

  useEffect(() => {
    const previewId = previewIdRef.current;
    if (!previewId) return;
    const obscured = Boolean(parental.prompt) || networkWindowOpen || playbackErrorOpen;
    // Separate from media handoff, which may itself be waiting for this PIN.
    previewVisibility.current = previewVisibility.current.then(async () => {
      if (!previewMounted.current || previewLeaving.current || previewIdRef.current !== previewId) return;
      await updateNativeAndroidPreview({ previewId, obscured });
    }).catch(() => {});
  }, [parental.prompt?.id, controlsReady, networkWindowOpen, playbackErrorOpen]);

  // O canal em reprodução independe da categoria, página ou filtro em navegação.
  const hasPreviewSurface = selectedChannel !== null;

  // Troca somente a lista de canais; preserva player, sessão e erro atuais.
  const handleGroupSelect = useCallback(
    async (groupId: string) => {
      adultGroupRequest.current?.abort();
      const request = new AbortController(); adultGroupRequest.current = request;
      if (isAdultClassification(liveCatalog?.groups.find(group => group.id === groupId)?.name)) {
        try { if (!await parentalControl.requestAdultSession(request.signal)) return; }
        catch (error) { if (!request.signal.aborted) setLiveMessage(parentalErrorMessage(error)); return; }
      }
      if (request.signal.aborted || !previewMounted.current || previewLeaving.current) return;
      setChannelFilter('');
      if (groupId !== effectiveGroupId) {
        groupRequest.current?.abort();
        browseGroupRef.current = groupId;
        setSelectedGroupId(groupId);
        setGroupPage(EMPTY_LIVE_PAGE);
        setIsGroupPageLoading(true);
      }
      if (isMobile) {
        setMobileTab('channels');
      }
    },
    [effectiveGroupId, isMobile, liveCatalog]
  );

  // Expande o PlayerView/ExoPlayer inline existente; não abre uma segunda Activity/player.
  const handleNativeLivePlayback = useCallback(async (channel: LiveChannel) => {
    if (!channel?.id) {
      setStreamError('LIVE_PREVIEW_NATIVE_UNAVAILABLE');
      return;
    }
    const previewId = previewIdRef.current;
    if (!previewId) {
      setStreamError('LIVE_PREVIEW_NATIVE_UNAVAILABLE');
      return;
    }
    if (fullscreenRequestIdRef.current === previewId) return;
    fullscreenRequestIdRef.current = previewId;

    try {
      const result = await enterNativeAndroidPreviewFullscreen({ previewId });
      if (previewIdRef.current !== previewId) return;

      if (!result.success) {
        setStreamError('LIVE_PREVIEW_FULLSCREEN_FAILED');
        return;
      }

      setIsPreviewFullscreen(true);
      resumeFullscreen.current = true;
      setStreamError(null);
    } catch {
      if (previewIdRef.current === previewId) setStreamError('LIVE_PREVIEW_FULLSCREEN_FAILED');
    } finally {
      if (fullscreenRequestIdRef.current === previewId) fullscreenRequestIdRef.current = null;
    }
  }, []);

  // O toque da camada Android usa o mesmo fullscreen do preview autorizado.
  useEffect(() => {
    let disposed = false;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    void addNativePreviewTapListener((event) => {
      if (disposed || !selectedChannel || !event.previewId
        || event.previewId !== previewIdRef.current) return;
      void handleNativeLivePlayback(selectedChannel);
    }).then((handle) => {
      if (disposed) void handle.remove();
      else listenerHandle = handle;
    }).catch(() => {
      // Confirmação pela lista permanece disponível se o gesto não existir.
    });
    return () => {
      disposed = true;
      if (listenerHandle) void listenerHandle.remove();
    };
  }, [handleNativeLivePlayback, selectedChannel]);

  // Escuta somente códigos sanitizados emitidos pelo ExoPlayer inline.
  useEffect(() => {
    let disposed = false;
    let listenerHandle: { remove: () => Promise<void> } | null = null;

    void addNativePreviewErrorListener((event) => {
      if (disposed) return;
      // Correlated attempts are handled by their own lifecycle below.
      if (event.requestId) return;
      if (event.previewId && previewIdRef.current && event.previewId !== previewIdRef.current) return;
      cancelAutoRecovery.current?.();
      setStreamError(mapPreviewErrorCode(event.errorCode));
      const failedPreviewId = previewIdRef.current;
      previewIdRef.current = null;
      if (failedPreviewId) void stopNativeAndroidPreview({ previewId: failedPreviewId });
      void getAuthorizedPlaybackSessionGuard().releaseSession('MEDIA_ERROR');
    })
      .then((handle) => {
        if (disposed) {
          void handle.remove();
        } else {
          listenerHandle = handle;
        }
      })
      .catch(() => {
        // O fallback visual permanece sanitizado; a ausência do listener não expõe detalhes.
      });

    return () => {
      disposed = true;
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, [mapPreviewErrorCode]);

  // BACK/saída do fullscreen atualiza apenas o estado visual; o player permanece o mesmo.
  useEffect(() => {
    let disposed = false;
    let listenerHandle: { remove: () => Promise<void> } | null = null;

    void addNativePreviewFullscreenListener((event) => {
      if (disposed) return;
      if (event.previewId && previewIdRef.current && event.previewId !== previewIdRef.current) return;
      const returning = fullscreenStateRef.current && !event.fullscreen;
      fullscreenStateRef.current = event.fullscreen;
      setIsPreviewFullscreen(event.fullscreen);
      if (!switchingChannel.current) resumeFullscreen.current = event.fullscreen;
      if (returning && !previewLeaving.current && event.previewId === previewIdRef.current)
        setFullscreenReturnNonce(value => value + 1);
    })
      .then((handle) => {
        if (disposed) {
          void handle.remove();
        } else {
          listenerHandle = handle;
        }
      })
      .catch(() => {
        // Sem fallback que exponha dados da source.
      });

    return () => {
      disposed = true;
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!fullscreenReturnNonce || appliedFullscreenReturn.current === fullscreenReturnNonce) return;
    appliedFullscreenReturn.current = fullscreenReturnNonce;
    const channel = desiredPreviewChannel.current, previewId = previewIdRef.current;
    const snapshotId = liveCatalog?.snapshotId;
    if (!channel || !previewId || !snapshotId) return;
    const controller = new AbortController();
    let expectedGroup = browseGroupRef.current, expectedFilter = browseFilterRef.current;
    const current = () => !controller.signal.aborted && previewMounted.current && !previewLeaving.current
      && !fullscreenStateRef.current && previewIdRef.current === previewId
      && desiredPreviewChannel.current?.id === channel.id && browseGroupRef.current === expectedGroup
      && browseFilterRef.current === expectedFilter && document.visibilityState !== 'hidden';
    void (async () => {
      const selected = await LiveCatalogService.loadChannelById(channel.id, {
        expectedSnapshotId: snapshotId, signal: controller.signal, pageSize: LIVE_GROUP_PAGE_SIZE,
      });
      if (!current() || !selected || selected.channel.groupId !== channel.groupId) return;
      const visible = [...document.querySelectorAll<HTMLElement>('.live-channel-list [data-live-channel]')]
        .find(button => button.dataset.liveChannel === channel.id);
      if ((expectedGroup === channel.groupId || expectedGroup === LIVE_FAVORITES_GROUP_ID) && visible) {
        visible.focus({ preventScroll: true });
        visible.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        return;
      }
      if(expectedGroup===LIVE_FAVORITES_GROUP_ID){
        const index=favoriteChannelsRef.current.findIndex(row=>row.id===channel.id);
        if(index>=0){
          expectedFilter='';browseFilterRef.current='';setChannelFilter('');
          const page=favoriteChannelPage(favoriteChannelsRef.current,Math.floor(index/48)*48);
          setGroupPage(page);
          if(isMobile)setMobileTab('channels');
          setChannelScrollRequest(previous=>({groupId:LIVE_FAVORITES_GROUP_ID,offset:page.offset,nonce:previous.nonce+1,focus:true}));return;
        }
      }
      expectedGroup = channel.groupId; expectedFilter = '';
      browseGroupRef.current = expectedGroup; browseFilterRef.current = expectedFilter;
      setChannelFilter(''); setSelectedGroupId(channel.groupId);
      if (isMobile) setMobileTab('channels');
      groupRequest.current?.abort();
      const page = await LiveCatalogService.loadChannelPageForGroup(channel.groupId, selected.pageOffset, LIVE_GROUP_PAGE_SIZE);
      const active = await LiveCatalogService.loadLiveCatalog();
      if (!current() || active?.snapshotId !== snapshotId || !page.channels.some(row => row.id === channel.id)) return;
      setGroupPage(page);
      setChannelScrollRequest(previous => ({ groupId: channel.groupId, offset: page.offset, nonce: previous.nonce + 1, focus: true }));
    })().catch(() => { if (current()) setLiveMessage('Não foi possível localizar o canal ativo na lista.'); });
    return () => controller.abort();
  }, [fullscreenReturnNonce, liveCatalog?.snapshotId, isMobile]);

  // Troca apenas a midia; superficie, fullscreen e PiP pertencem a pagina.
  useEffect(() => {
    if (!selectedChannel) return;

    let cancelled = false;
    let sessionGuard: ReturnType<typeof getAuthorizedPlaybackSessionGuard> | null = null;
    let sessionAcquired = false;
    let unsubscribeTermination: (() => void) | undefined;
    let playingListener: Awaited<ReturnType<typeof addNativePreviewPlayingListener>> | undefined;
    let stateListener: Awaited<ReturnType<typeof addNativePreviewStateListener>> | undefined;
    let errorListener: Awaited<ReturnType<typeof addNativePreviewErrorListener>> | undefined;
    let firstPlayingId: string | undefined;
    let recovering = false;
    const requestId = crypto.randomUUID();
    const recoveryAbort = new AbortController();
    const selectionIntent = parentalSelectionIntent.current;
    const current = () => !recoveryAbort.signal.aborted && previewMounted.current && !previewLeaving.current
      && previewAttemptId.current === requestId && desiredPreviewChannel.current?.id === selectedChannel.id
      && recoverySnapshot.current === liveCatalog?.snapshotId && parentalSelectionIntent.current === selectionIntent;
    const recovery = new LiveAutoRecovery(requestId, (_reason, diagnostic) => {
      if (!current() || !liveCatalog) return;
      setLiveDiagnostic(formatLivePlaybackDiagnostic(diagnostic));
      setLiveDiagnosticCopied(false);
      if (consecutiveAutoSwitches.current >= MAX_CONSECUTIVE_AUTO_SWITCHES) {
        setStreamError('LIVE_PREVIEW_PLAYBACK_FAILED');
        setLiveMessage('Sinal interrompido após múltiplas tentativas. Selecione outro canal ou envie um relato ao gestor.');
        void cleanup(false).catch(() => {});
        return;
      }
      consecutiveAutoSwitches.current += 1;
      recovering = true;
      const fullscreen = fullscreenStateRef.current;
      setStreamError('LIVE_PREVIEW_PLAYBACK_FAILED');
      setLiveMessage('Sinal interrompido. Abrindo o próximo canal da categoria…');
      const port = {
        loadPage: (id: string, offset: number, size: number) => LiveCatalogService.loadChannelPageForGroup(id, offset, size),
        activeSnapshot: async () => (await LiveCatalogService.loadLiveCatalog())?.snapshotId,
      };
      void recoverNextLiveChannel({
        current,
        cleanup: () => cleanup(false),
        next: () => adjacentLiveChannel(liveCatalog, selectedChannel, 1, port, recoveryAbort.signal),
        permitted: async channel => canShowParentalLive(channel, liveCatalog) && !parentalLiveNeedsPin(channel, liveCatalog)
          && await authorizeParentalLive(channel, liveCatalog),
        select: channel => {
          resumeFullscreen.current = fullscreen;
          switchingChannel.current = true;
          setSelectedChannel(channel); setStreamError(null);
          setLiveMessage('Sinal interrompido. Canal seguinte selecionado automaticamente.');
        },
      }).then(result => {
        if (!current()) return;
        if (result === 'END') setLiveMessage('Sinal interrompido. Não há outro canal nesta categoria.');
        if (result === 'BLOCKED') setLiveMessage('O próximo canal exige autorização. Selecione um canal para continuar.');
      }).catch(() => {
        if (current()) setLiveMessage('Não foi possível trocar o canal com segurança. Selecione um canal para tentar novamente.');
      });
    });
    cancelAutoRecovery.current = () => { recovery.cancel(); recoveryAbort.abort(); };
    const rememberPlayingChannel = () => {
      if (!cancelled && liveCatalog) {
        consecutiveAutoSwitches.current = 0;
        lastLiveChannel.remember(selectedChannel, liveCatalog);
      }
    };
    const closePreview = async () => {
      const id = previewIdRef.current;
      if (id) {
        const stopped = await stopNativeAndroidPreview({ previewId: id });
        if (!stopped.success) throw new Error('LIVE_PREVIEW_CLOSE_FAILED');
      }
      previewIdRef.current = null; previewChannelId.current = '';
      if (previewMounted.current) setIsPreviewFullscreen(false);
    };
    const startPreview = async () => {
      try {
        if (!liveCatalog || !await authorizeParentalLive(selectedChannel, liveCatalog) || cancelled) {
          if (!cancelled) setStreamError('Conteúdo protegido pelo controle parental.');
          return;
        }
      } catch (error) { if (!cancelled) setStreamError(parentalErrorMessage(error)); return; }
      bootTelemetry.mark('LIVE_CHANNEL_SELECTED');
      bootTelemetry.mark('LIVE_STREAMREF_REQUESTED');
      const streamRef = selectedChannel.streamRef;
      let resolvedDirectUrl = typeof streamRef?.directStreamUrl === 'string' ? streamRef.directStreamUrl.trim() : '';
      let resolvedHeaders: Record<string, string> = { 'User-Agent': 'Xandeflix/1.0 (Android)', Accept: '*/*' };
      let extension = streamRef?.containerExtension?.replace(/^\.+/, '').toLowerCase();

      const recordPreOpenDiagnostic = (
        failureStage: string,
        causeCode: string,
        errorCategory: string,
        extra?: { localSourceVersion?: number; remoteSourceVersion?: number },
      ) => {
        setLiveDiagnostic(formatPlaybackFailureDiagnostic({
          failureStage,
          causeCode,
          errorCategory,
          correlationId: requestId,
          localSourceVersion: extra?.localSourceVersion,
          remoteSourceVersion: extra?.remoteSourceVersion,
        }));
        setLiveDiagnosticCopied(false);
      };

      if (!streamRef) {
        await closePreview();
        bootTelemetry.mark('NATIVE_PREVIEW_ERROR_STAGE');
        recordPreOpenDiagnostic('PRE_OPEN_NO_URL', 'STREAM_REF_MISSING', 'LIVE_PREVIEW_OPEN_FAILED');
        setStreamError('LIVE_PREVIEW_OPEN_FAILED');
        return;
      }

      if (!resolvedDirectUrl) {
        const contextProvider = new AuthorizedRuntimeSourceContextProvider();
        try {
          const runtimeContext = await contextProvider.resolve();
          if (cancelled) return;
          if (!runtimeContext) {
            const failure = contextProvider.getLastFailure();
            const diag = contextProvider.getLastDiagnostic();
            await closePreview();
            bootTelemetry.mark('NATIVE_PREVIEW_ERROR_STAGE');
            recordPreOpenDiagnostic(
              'PRE_OPEN_RESOLUTION',
              diag?.reason || failure?.category || 'SOURCE_CONTEXT_UNAVAILABLE',
              failure?.category || 'LIVE_PREVIEW_OPEN_FAILED',
              { localSourceVersion: diag?.localSourceVersion, remoteSourceVersion: diag?.remoteSourceVersion },
            );
            setStreamError('LIVE_PREVIEW_OPEN_FAILED');
            return;
          }
          const resolver = new DirectStreamResolver();
          const normalizedRef = {
            ...streamRef,
            id: `live:${selectedChannel.id}`,
            contentKind: 'live',
            containerExtension: extension || 'ts',
          } as unknown as Parameters<DirectStreamResolver['resolve']>[0];
          const resolvedRequest = await resolver.resolve(normalizedRef, runtimeContext, {
            title: selectedChannel.name,
          });
          if (cancelled) return;
          resolvedDirectUrl = resolvedRequest.uri;
          resolvedHeaders = {
            ...resolvedRequest.headers,
            'User-Agent': 'Xandeflix/1.0 (Android)',
            Accept: '*/*',
          };
          if (!extension) {
            extension = resolvedDirectUrl.toLowerCase().includes('.m3u8') ? 'm3u8' : 'ts';
          }
        } catch (resolveErr: unknown) {
          const diag = contextProvider.getLastDiagnostic();
          const category = resolveErr instanceof PlaybackError ? resolveErr.category : 'RESOLUTION_FAILED';
          await closePreview();
          bootTelemetry.mark('NATIVE_PREVIEW_ERROR_STAGE');
          recordPreOpenDiagnostic(
            'PRE_OPEN_RESOLUTION',
            diag?.reason || category,
            category,
            { localSourceVersion: diag?.localSourceVersion, remoteSourceVersion: diag?.remoteSourceVersion },
          );
          setStreamError('LIVE_PREVIEW_OPEN_FAILED');
          return;
        }
      }

      if (extension !== 'ts' && extension !== 'm3u8') {
        await closePreview();
        bootTelemetry.mark('NATIVE_PREVIEW_ERROR_STAGE');
        recordPreOpenDiagnostic('PRE_OPEN_UNSUPPORTED_CONTAINER', 'UNSUPPORTED_CONTAINER', 'LIVE_PREVIEW_UNSUPPORTED_CONTAINER');
        setStreamError('LIVE_PREVIEW_UNSUPPORTED_CONTAINER');
        return;
      }

      const bounds = getPreviewBounds();
      if (!bounds) {
        await closePreview();
        bootTelemetry.mark('NATIVE_PREVIEW_ERROR_STAGE');
        recordPreOpenDiagnostic('PRE_OPEN_SURFACE', 'SURFACE_BOUNDS_UNAVAILABLE', 'LIVE_PREVIEW_SURFACE_FAILED');
        setStreamError('LIVE_PREVIEW_SURFACE_FAILED');
        return;
      }

      try {
        playingListener = await addNativePreviewPlayingListener(event => {
          if (cancelled) return;
          if (event.requestId && event.requestId !== requestId) return;
          if (event.previewId === previewIdRef.current) rememberPlayingChannel();
          else firstPlayingId = event.previewId;
        });
        if (cancelled) { void playingListener.remove(); return; }
        stateListener = await addNativePreviewStateListener(event => { if (!cancelled) recovery.state(event); });
        if (cancelled) { void stateListener.remove(); return; }
        errorListener = await addNativePreviewErrorListener(event => {
          if (cancelled || event.requestId !== requestId) return;
          if (!event.previewId || (previewIdRef.current && event.previewId !== previewIdRef.current)) return;
          if (!recovery.error(event) && !recovering) {
            const isAccessDenied =
              event.httpStatus === 401
              || event.httpStatus === 403;
            setLiveDiagnostic(formatLivePlaybackDiagnostic({
              ...recovery.getDiagnosticSnapshot(
                isAccessDenied ? 'ACCESS_DENIED' : 'MEDIA_ERROR',
              ),
              failureStage: 'MEDIA3_ERROR',
              causeCode: isAccessDenied
                ? (event.httpStatus === 401 ? 'HTTP_401_ACCESS_DENIED' : 'HTTP_403_ACCESS_DENIED')
                : (event.errorCategory || event.errorCode || 'MEDIA_ERROR'),
            }));
            setLiveDiagnosticCopied(false);
            setStreamError(isAccessDenied ? 'LIVE_PREVIEW_ACCESS_DENIED' : mapPreviewErrorCode(event.errorCode));
            // Encerramento completo (forceClose=true) remove o PlayerView nativo
            // para evitar superfície preta órfã e exibir o erro com envio seguro ao gestor.
            void cleanup(true, true).catch(() => {});
          }
        });
        if (cancelled) { void errorListener.remove(); return; }
        bootTelemetry.mark('LIVE_STREAMREF_RESOLVED');
        sessionGuard = getAuthorizedPlaybackSessionGuard();
        bootTelemetry.mark('C9_ACQUIRE_REQUESTED');
        const sessionResult = await sessionGuard.acquireSession({
          contentKind: 'live',
          channelId: selectedChannel.id,
        });

        if (!sessionResult.allowed) {
          await closePreview();
          if (!cancelled) {
            const code = sessionResult.code === 'SESSION_LIMIT_REACHED'
              ? 'SESSION_LIMIT_REACHED'
              : 'LIVE_PREVIEW_OPEN_FAILED';
            recordPreOpenDiagnostic(
              'PRE_OPEN_SESSION_C9',
              sessionResult.code || 'SESSION_DENIED',
              code,
            );
            setStreamError(code);
          }
          return;
        }
        sessionAcquired = true;
        bootTelemetry.mark('C9_ACQUIRED');
        await armCastAuthorization();
        if (cancelled) { sessionAcquired = false; await sessionGuard.releaseSession('USER_EXIT'); return; }

        bootTelemetry.mark('NATIVE_PREVIEW_START_REQUESTED');
        previewAttemptId.current = requestId;
        const retainedId = previewIdRef.current;
        const result = retainedId
          ? await updateNativeAndroidPreview({ previewId: retainedId, requestId, uri: resolvedDirectUrl, headers: resolvedHeaders, ...bounds })
          : await startNativeAndroidPreview({ requestId, uri: resolvedDirectUrl, kind: 'live', headers: resolvedHeaders, liveContext: liveContextRef.current, ...bounds });
        if (result.success && result.previewId) previewIdRef.current = result.previewId;
        if (result.success && result.previewId) recovery.bind(result.previewId);

        if (cancelled) {
          // Cleanup serializado suspende antes de liberar C9, inclusive em troca rapida.
          return;
        }

        if (!result.success || !result.previewId) {
          await closePreview();
          sessionAcquired = false;
          await sessionGuard.releaseSession('PLAYER_START_FAILED');
          const mapped = mapPreviewErrorCode(result.errorCode);
          recordPreOpenDiagnostic(
            'PRE_OPEN_BRIDGE_FAILED',
            result.errorCode || 'BRIDGE_START_FAILED',
            mapped,
          );
          setStreamError(mapped);
          return;
        }

        previewIdRef.current = result.previewId;
        previewChannelId.current = selectedChannel.id;
        setControlsReady(v => v + 1);
        if (!retainedId && resumeFullscreen.current) {
          const full = await enterNativeAndroidPreviewFullscreen({ previewId: result.previewId });
          if (!cancelled) setIsPreviewFullscreen(full.success);
        }
        switchingChannel.current = false;
        if (firstPlayingId === result.previewId) rememberPlayingChannel();
        bootTelemetry.mark('NATIVE_PREVIEW_STARTED');
        setStreamError(null);
        unsubscribeTermination = sessionGuard.onTermination?.(() => {
          recovery.cancel(); recoveryAbort.abort();
          void stopGoogleCast();
          sessionAcquired = false;
          const activePreviewId = previewIdRef.current;
          previewIdRef.current = null;
          if (activePreviewId) void stopNativeAndroidPreview({ previewId: activePreviewId });
          if (!cancelled) {
            recordPreOpenDiagnostic('PRE_OPEN_SESSION_TERMINATED', 'SESSION_TERMINATED', 'LIVE_PREVIEW_OPEN_FAILED');
            setStreamError('LIVE_PREVIEW_OPEN_FAILED');
          }
        });
      } catch {
        bootTelemetry.mark('NATIVE_PREVIEW_ERROR_STAGE');
        await closePreview();
        if (sessionAcquired && sessionGuard) {
          sessionAcquired = false;
          await sessionGuard.releaseSession('MEDIA_ERROR');
        }
        if (!cancelled) {
          recordPreOpenDiagnostic('PRE_OPEN_EXCEPTION', 'NATIVE_BRIDGE_EXCEPTION', 'LIVE_PREVIEW_OPEN_FAILED');
          setStreamError('LIVE_PREVIEW_OPEN_FAILED');
        }
      } finally {
        if (!cancelled) switchingChannel.current = false;
        if (cancelled || !previewIdRef.current) void playingListener?.remove();
      }
    };

    const task = previewLifecycle.current.then(() => { if (!cancelled && !previewLeaving.current) return startPreview(); });
    previewLifecycle.current = task.catch(() => {});

    let cleanupTask: Promise<void> | null = null;
    let cleanupClosed = false;
    const cleanup = (cancelRecovery = true, forceClose = false) => {
      cancelled = true;
      recovery.cancel();
      if (cancelRecovery) recoveryAbort.abort();
      void playingListener?.remove();
      void stateListener?.remove();
      void errorListener?.remove();
      unsubscribeTermination?.();
      unsubscribeTermination = undefined;
      const mustClose = forceClose || previewLeaving.current || !previewMounted.current || !desiredPreviewChannel.current;
      if (cleanupTask) {
        if (mustClose && !cleanupClosed) {
          cleanupClosed = true;
          cleanupTask = cleanupTask.catch(() => {}).then(async () => {
            await closePreview();
            await stopGoogleCast();
            if (sessionAcquired && sessionGuard) {
              sessionAcquired = false;
              await sessionGuard.releaseSession('USER_EXIT');
            }
          });
          previewLifecycle.current = cleanupTask.catch(() => { cleanupTask = null; cleanupClosed = false; });
        }
        return cleanupTask;
      }
      if (mustClose) cleanupClosed = true;
      cleanupTask = task.catch(() => {}).then(async () => {
        const previewId = previewIdRef.current;
        const shouldSuspendOnly = !mustClose && !cleanupClosed
          && Boolean(previewId)
          && previewMounted.current
          && !previewLeaving.current
          && Boolean(desiredPreviewChannel.current);
        if (shouldSuspendOnly && previewId) {
          const suspended = await updateNativeAndroidPreview({ previewId, suspendPlayback: true });
          if (!suspended.success) {
            cleanupClosed = true;
            await closePreview();
          }
        } else {
          cleanupClosed = true;
          await closePreview();
        }
        await stopGoogleCast();
        if (sessionAcquired && sessionGuard) {
          sessionAcquired = false;
          await sessionGuard.releaseSession('USER_EXIT');
        }
      });
      previewLifecycle.current = cleanupTask.catch(() => { cleanupTask = null; cleanupClosed = false; });
      return cleanupTask;
    };
    cancelPreviewOperation.current = cleanup;
    return () => { void cleanup(true, false).catch(() => {}); };
  }, [getPreviewBounds, mapPreviewErrorCode, previewRetryNonce, selectedChannel, liveCatalog?.snapshotId]);

  // Mantém a PlayerView nativa alinhada à área DOM em resize, orientação, layout e scroll.
  useEffect(() => {
    const element = previewContainerRef.current;
    if (!element) return;

    const updateGeometry = () => {
      const previewId = previewIdRef.current;
      const bounds = getPreviewBounds();
      if (!previewId || !bounds || isPreviewFullscreen) return;
      void updateNativeAndroidPreview({ previewId, ...bounds });
    };

    let frame = 0;
    const scheduleGeometry = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(updateGeometry); };
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleGeometry) : null;
    resizeObserver?.observe(element);
    window.addEventListener('resize', scheduleGeometry);
    window.addEventListener('orientationchange', scheduleGeometry);
    window.addEventListener('scroll', scheduleGeometry, true);
    window.addEventListener('pageshow', scheduleGeometry);
    document.addEventListener('visibilitychange', scheduleGeometry);
    window.visualViewport?.addEventListener('resize', scheduleGeometry);
    scheduleGeometry();
    const timers = [80, 250, 600].map(delay => setTimeout(scheduleGeometry, delay));

    return () => {
      resizeObserver?.disconnect(); cancelAnimationFrame(frame); timers.forEach(clearTimeout);
      window.removeEventListener('resize', scheduleGeometry);
      window.removeEventListener('orientationchange', scheduleGeometry);
      window.removeEventListener('scroll', scheduleGeometry, true);
      window.removeEventListener('pageshow', scheduleGeometry);
      document.removeEventListener('visibilitychange', scheduleGeometry);
      window.visualViewport?.removeEventListener('resize', scheduleGeometry);
    };
  }, [getPreviewBounds, hasPreviewSurface, isPreviewFullscreen, isMobile, isEpgOpen, squareLive]);

  // Handler de seleção de canal
  const handleChannelSelect = useCallback(async (channel: LiveChannel) => {
    initialFocusDone.current = true;
    const sameChannel = selectedChannel?.id === channel.id;
    const intent = sameChannel ? parentalSelectionIntent.current : ++parentalSelectionIntent.current;
    if (!sameChannel) cancelAutoRecovery.current?.();
    if (switchingChannel.current) return;
    if (!liveCatalog) return;
    try {
      if (parentalLiveNeedsPin(channel, liveCatalog) && isPreviewFullscreen && previewIdRef.current) {
        await exitNativeAndroidPreviewFullscreen({ previewId: previewIdRef.current });
        setIsPreviewFullscreen(false); resumeFullscreen.current = false;
      }
      if (!await authorizeParentalLive(channel, liveCatalog)) return;
      if (intent !== parentalSelectionIntent.current || !previewMounted.current || previewLeaving.current) return;
    } catch (error) { setLiveMessage(parentalErrorMessage(error)); return; }
    if (selectedChannel?.id === channel.id) {
      if (previewIdRef.current) void handleNativeLivePlayback(channel);
      return;
    }
    resumeFullscreen.current = isPreviewFullscreen;
    consecutiveAutoSwitches.current = 0;
    switchingChannel.current = true;
    setSelectedChannel(channel);
    setStreamError(null);
    setLiveMessage('');
  }, [handleNativeLivePlayback, selectedChannel, isPreviewFullscreen, liveCatalog]);

  const toggleFavorite = useCallback((channel:LiveChannel|null=selectedChannel) => {
    if (!channel || !liveCatalog || !favoriteScope) { setLiveMessage('Favoritos ainda indisponíveis. Aguarde o catálogo carregar.'); return; }
    try {
      const next = liveFavorites.toggle(favoriteScope, channel, liveCatalog);
      setFavoriteKeys(next); setLiveMessage(next.has(liveChannelFingerprint(channel, liveCatalog)) ? 'Canal adicionado aos favoritos.' : 'Canal removido dos favoritos.');
    } catch { setLiveMessage('Não foi possível salvar os favoritos neste aparelho.'); }
  }, [selectedChannel, liveCatalog, favoriteScope]);
  const isFavoriteChannel=useCallback((channel:LiveChannel)=>!!liveCatalog&&favoriteKeys.has(liveChannelFingerprint(channel,liveCatalog)),[liveCatalog,favoriteKeys]);
  const focusFavorite=useCallback((channel:LiveChannel)=>{favoriteReturnChannel.current=channel.id;favoriteButtonRef.current?.focus({preventScroll:true});},[]);

  const handleLiveAction = useCallback(async (event: NativeLiveActionEvent) => {
    if (!liveCatalog || !selectedChannel || event.previewId !== previewIdRef.current || event.channelId !== selectedChannel.id) return;
    const action = event.action;
    if (action === 'closePanel') {
      liveOperation.current?.abort();
      nativeWindowRequest.current?.abort();
      liveOperation.current = null;
      setLiveBusy(false);
      setLivePanel(null);
      return;
    }
    if (action === 'loadChannelWindow') {
      const request = event.id?.match(/^(live-window-\d+):(\d+)$/);
      const offset = request ? Number(request[2]) : NaN;
      if (continuousNativeChannels && request?.[1] === nativeWindowKey && Number.isSafeInteger(offset)
          && offset >= 0 && offset % LIVE_GROUP_PAGE_SIZE === 0 && offset < nativePage.totalAvailable) {
        await requestNativeWindow(offset);
      }
      return;
    }
    if (liveOperation.current && !liveOperation.current.signal.aborted) return;
    setLiveMessage('');
    if (action === 'favorite') { toggleFavorite(); return; }
    if (action === 'guide' || action === 'categories') { setLivePanel(action); return; }
    if (action === 'groupPrevious') { setGroupsOffset(v => Math.max(0, v - 48)); return; }
    if (action === 'groupNext') { setGroupsOffset(v => v + 48 < liveCatalog.groups.length+1 ? v + 48 : v); return; }
    if (action === 'selectGroup') {
      if (event.id!==LIVE_FAVORITES_GROUP_ID && !liveCatalog.groups.some(g => g.id === event.id)) return;
      setLivePanel('channels'); handleGroupSelect(event.id!); return;
    }
    if (action === 'selectChannel' && !continuousNativeChannels) {
      const channels = livePanel === 'favorites' ? favoritePage.channels : currentGroupChannels;
      const channel = channels.find(c => c.id === event.id);
      if (channel) { setLivePanel(null); if (selectedChannel.id !== channel.id) handleChannelSelect(channel); }
      return;
    }
    const controller = new AbortController(); liveOperation.current = controller; setLiveBusy(true);
    const current = () => !controller.signal.aborted && event.previewId === previewIdRef.current && event.channelId === selectedChannel.id;
    const port = { loadPage: (id: string, offset: number, size: number) => LiveCatalogService.loadChannelPageForGroup(id, offset, size), activeSnapshot: async () => (await LiveCatalogService.loadLiveCatalog())?.snapshotId };
    try {
      if (action === 'channels') {
        setLivePanel('channels');
        const fullscreen = fullscreenStateRef.current;
        const groupId = fullscreen ? selectedChannel.groupId : effectiveGroupId;
        if (groupId !== effectiveGroupId) {
          await handleGroupSelect(groupId);
        } else if (!fullscreen) {
          await requestGroupPage(groupId, groupPage.offset, false, false, controller.signal);
        }
      } else if (action === 'selectChannel') {
        setLivePanel(null);
        if (!event.id) return;
        const resolved = await LiveCatalogService.loadChannelById(event.id, {
          expectedSnapshotId: liveCatalog.snapshotId, signal: controller.signal,
        });
        const channel = resolved?.channel;
        if (!current() || browseGroupRef.current !== effectiveGroupId || !channel
            || !canShowParentalLive(channel, liveCatalog)) return;
        const belongsToGroup = favoritesSelected
          ? favoriteChannelsRef.current.some(row => row.id === channel.id)
          : channel.groupId === effectiveGroupId;
        if (!belongsToGroup) return;
        if (channel.id !== selectedChannel.id) await handleChannelSelect(channel);
      } else if (action === 'previous' || action === 'next') {
        const channel = await adjacentLiveChannel(liveCatalog, selectedChannel, action === 'previous' ? -1 : 1, port, controller.signal);
        if (!current()) return;
        if (channel) { handleGroupSelect(channel.groupId); handleChannelSelect(channel); }
        else setLiveMessage(action === 'previous' ? 'Este é o primeiro canal da categoria.' : 'Este é o último canal da categoria.');
      } else if (action === 'favorites' || ((action === 'pageNext' || action === 'pagePrevious') && livePanel === 'favorites')) {
        const index = action === 'favorites' ? 0 : action === 'pageNext' ? favoriteIndex + 1 : Math.max(0, favoriteIndex - 1);
        const cursor = action === 'favorites' ? { group: 0, offset: 0 } : action === 'pageNext' ? favoritePage.next : favoriteCursors.current[index];
        if (!cursor) return;
        setLivePanel('favorites');
        const page = await favoriteLivePage(liveCatalog, favoriteKeys, port, controller.signal, cursor);
        if (!current()) return;
        if (action === 'favorites') favoriteCursors.current = [cursor]; else favoriteCursors.current[index] = cursor;
        setFavoriteIndex(index); setFavoritePage(page);
        if (!page.channels.length) setLiveMessage('Nenhum canal favorito disponível. Marque um canal com a estrela.');
      } else if (!continuousNativeChannels && (action === 'pageNext' || action === 'pagePrevious')) {
        const offset = action === 'pageNext' ? groupPage.nextOffset : Math.max(0, groupPage.offset - LIVE_GROUP_PAGE_SIZE);
        if (offset === null || offset === groupPage.offset) return;
        await requestGroupPage(effectiveGroupId, offset, false, true, controller.signal);
      }
    } catch { if (current()) setLiveMessage('Não foi possível carregar os canais. Tente novamente.'); }
    finally { if (liveOperation.current === controller) { liveOperation.current = null; setLiveBusy(false); } }
  }, [liveCatalog, selectedChannel, toggleFavorite, livePanel, favoritePage, currentGroupChannels, handleGroupSelect, handleChannelSelect, favoriteIndex, favoriteKeys, groupPage, effectiveGroupId, requestGroupPage,
    continuousNativeChannels, nativeWindowKey, nativePage.totalAvailable, requestNativeWindow, favoritesSelected]);
  const liveActionRef = useRef(handleLiveAction); liveActionRef.current = handleLiveAction;
  useEffect(() => {
    let disposed = false;
    let handle: Awaited<ReturnType<typeof addNativeLiveActionListener>> | undefined;
    void addNativeLiveActionListener(event => { if (!disposed) void liveActionRef.current(event); }).then(value => { if (disposed) void value.remove(); else handle = value; }).catch(() => {});
    return () => { disposed = true; void handle?.remove(); liveOperation.current?.abort(); };
  }, []);
  useEffect(() => { liveOperation.current?.abort(); liveOperation.current = null; setLiveBusy(false); }, [selectedChannel?.id, liveCatalog?.snapshotId]);
  useEffect(() => {
    if (livePanel !== 'guide' || !selectedChannel) return;
    let disposed = false, controller: AbortController | undefined;
    setPlayerEpg(null);
    const refresh = async () => {
      controller?.abort(); const request = new AbortController(); controller = request;
      const result = await liveEpgService.load(selectedChannel, request.signal);
      if (!disposed && !request.signal.aborted) setPlayerEpg(result);
    };
    void refresh(); const timer = setInterval(() => { void refresh(); }, 60000);
    return () => { disposed = true; controller?.abort(); clearInterval(timer); };
  }, [livePanel, selectedChannel]);

  const handleBackNavigation = useCallback(() => {
    if (isMobile) {
      if (isEpgOpen) {
        setIsEpgOpen(false);
        return;
      }
      if (mobileTab === 'channels') {
        setMobileTab('groups');
        return;
      }
    }
    onBack();
  }, [isMobile, isEpgOpen, mobileTab, onBack]);

  useEffect(() => {
    if (!isMobile) setIsEpgOpen(false);
    const handleNativeBack = (event: Event) => {
      if (!isMobile || !isEpgOpen || isPreviewFullscreen) return;
      event.preventDefault();
      setIsEpgOpen(false);
    };
    window.addEventListener('xandeflix:live-epg-back', handleNativeBack);
    return () => window.removeEventListener('xandeflix:live-epg-back', handleNativeBack);
  }, [isMobile, isEpgOpen, isPreviewFullscreen]);

  // Escape/Back primeiro restaura o preview inline; só depois retorna à tela anterior.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Back' || e.keyCode === 4) {
        if (e.defaultPrevented || document.querySelector('.parental-dialog[open], [data-network-dialog][open]')) return;
        e.preventDefault();
        if (isPreviewFullscreen) {
          void exitNativeAndroidPreviewFullscreen({ previewId: previewIdRef.current || undefined });
          return;
        }
        handleBackNavigation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleBackNavigation, isPreviewFullscreen]);

  const favoriteButton=<button ref={favoriteButtonRef} type="button" className="focusable-item live-favorite-toggle" disabled={!favoriteScope} aria-pressed={liveContext.favorite}
    title={liveContext.favorite?'Remover canal dos favoritos':'Adicionar canal aos favoritos'} aria-label={liveContext.favorite?'Remover canal dos favoritos':'Adicionar canal aos favoritos'}
    onClick={()=>toggleFavorite()} onKeyDown={event=>{
      if(event.key!=='ArrowLeft')return;
      const networkButton=event.currentTarget.closest('.live-channel-status, .live-preview-legacy-title')?.querySelector<HTMLButtonElement>('.network-connection-button');
      if(networkButton){event.preventDefault();event.stopPropagation();networkButton.focus({preventScroll:true});return;}
      const rows=[...document.querySelectorAll<HTMLButtonElement>('.live-channel-list [data-live-channel]')];
      const target=rows.find(row=>row.dataset.liveChannel===favoriteReturnChannel.current)||rows.find(row=>row.dataset.liveChannel===selectedChannel?.id)||rows[0];
      if(target){event.preventDefault();event.stopPropagation();target.focus({preventScroll:true});}
    }}><svg viewBox="0 0 24 24" aria-hidden="true" fill={liveContext.favorite?'currentColor':'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/></svg></button>;
  const previewNetworkActions = !phoneLive ? <div className="live-preview-network-actions"><CastButton /><NetworkConnectionButton onOpenChange={setNetworkWindowOpen} /></div> : null;
  const pageHeader = phoneLive ? (
    <div className="live-page-header">
      <div>
        <h1 title="Canais ao Vivo"><span aria-hidden="true">📺</span> Canais ao Vivo</h1>
        {onHome && <button type="button" className="focusable-item live-page-home" onClick={onHome} aria-label="Ir para Início" title="Início">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/></svg>
        </button>}
        <NetworkConnectionButton onOpenChange={setNetworkWindowOpen} />
        <CastButton iconOnly />
      </div>
    </div>
  ) : null;
  const headerPortal = mobileHeaderTarget ? createPortal(pageHeader, mobileHeaderTarget) : null;

  if (isLoading) {
    return (
      <>{headerPortal}
      <div className="bootstrap-state-container" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ color: '#f8fafc' }}>Carregando Canais ao Vivo...</h2>
      </div>
      </>
    );
  }

  if (!liveCatalog || !Array.isArray(liveCatalog.channels) || liveCatalog.channels.length === 0) {
    return (
      <>{headerPortal}
      <div className="bootstrap-state-container" role="alert" style={{ padding: '3rem', textAlign: 'center' }}>
        <div className="bootstrap-state-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📺</div>
          <h1 className="bootstrap-state-title">{selectionError ? 'Não foi possível abrir o canal' : 'Nenhum Canal ao Vivo Disponível'}</h1>
          <p className="bootstrap-state-desc">
            {selectionError || 'A fonte configurada atualmente não possui canais ao vivo importados ou a importação ainda não foi executada.'}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button type="button" className="focusable-item btn-primary" onClick={onBack}>
              ← Voltar
            </button>
            {onOpenSourceSetup && (
              <button
                type="button"
                className="focusable-item"
                onClick={onOpenSourceSetup}
                style={{
                  backgroundColor: '#0284c7',
                  color: '#ffffff',
                  border: 'none',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '4px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ⚙️ Configurar Fonte
              </button>
            )}
          </div>
        </div>
      </div>
      </>
    );
  }

  const currentGroupName =
    favoritesSelected?'Favoritos':liveCatalog.groups?.find((g) => g.id === effectiveGroupId)?.name || 'Canais';

  return (
    <>{headerPortal}
    <div
      className={`live-tv-page${phoneLive ? ' live-tv-page--phone' : ''}${squareLive ? ' live-tv-page--square' : ''}${isMobile ? ' live-tv-page--mobile' : ''}${isMobile && isEpgOpen ? ' live-tv-page--epg-open' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: '#070b14',
        color: '#f8fafc',
        overflow: 'hidden',
      }}
    >
      {!mobileHeaderTarget && pageHeader}
      {!phoneLive && <h1 className="live-page-title-sr">Canais ao Vivo</h1>}

      {/* TABS DE NAVEGAÇÃO MOBILE EM SMARTPHONE */}
      {isMobile && (
        <div
          className="mobile-live-tabs"
          style={{
            display: 'flex',
            borderBottom: '1px solid #1e293b',
            backgroundColor: '#090d16',
          }}
        >
          <button
            type="button"
            className={`focusable-item ${mobileTab === 'groups' ? 'active-tab' : ''}`}
            onClick={() => setMobileTab('groups')}
            aria-pressed={mobileTab === 'groups'}
            style={{
              flex: 1,
              padding: '0.65rem 0.5rem',
              background: mobileTab === 'groups' ? '#1e293b' : 'transparent',
              color: mobileTab === 'groups' ? '#38bdf8' : '#94a3b8',
              border: 'none',
              borderBottom: mobileTab === 'groups' ? '2px solid #38bdf8' : '2px solid transparent',
              fontWeight: mobileTab === 'groups' ? 700 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            📂 Categorias ({(liveCatalog.groups?.length || 0)+1})
          </button>
          <button
            type="button"
            className={`focusable-item ${mobileTab === 'channels' ? 'active-tab' : ''}`}
            onClick={() => setMobileTab('channels')}
            aria-pressed={mobileTab === 'channels'}
            style={{
              flex: 1,
              padding: '0.65rem 0.5rem',
              background: mobileTab === 'channels' ? '#1e293b' : 'transparent',
              color: mobileTab === 'channels' ? '#38bdf8' : '#94a3b8',
              border: 'none',
              borderBottom: mobileTab === 'channels' ? '2px solid #38bdf8' : '2px solid transparent',
              fontWeight: mobileTab === 'channels' ? 700 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            📺 Canais ({currentGroupTotal})
          </button>
        </div>
      )}

      {/* 2. THREE-PANE CONTAINER (LAYOUT RESPONSIVO DESKTOP OU MOBILE) */}
      <div className="live-columns" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* PAINEL 1: COLUNA DE CATEGORIAS / GRUPOS */}
        {!squareLive && (!isMobile || mobileTab === 'groups') && (
          <div
            data-dpad-region="live-categories"
            style={{
              width: isMobile ? '100%' : '240px',
              minWidth: isMobile ? '100%' : '240px',
              borderRight: isMobile ? 'none' : '1px solid #1e293b',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#090d16',
            }}
          >
          <div
            style={{
              padding: '0.85rem 1rem 0.5rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#94a3b8',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              borderBottom: '1px solid #131d2e',
            }}
          >
            Categorias ({(liveCatalog.groups?.length || 0)+1})
          </div>

          <div className="live-category-list" style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
            <button type="button" className={`focusable-item live-favorites-category ${favoritesSelected?'active-group':''}`}
              aria-pressed={favoritesSelected} onClick={()=>handleGroupSelect(LIVE_FAVORITES_GROUP_ID)}>
              <span>★ Favoritos</span><span className="live-favorite-count" aria-label="Quantidade de canais favoritos">{favoriteScope?favoriteKeys.size:'…'}</span></button>
            {(liveCatalog.groups || []).map((group) => {
              const isSelected = group.id === effectiveGroupId;
              const count = canonicalGroupCounts?.[group.id];
              return (
                <button
                  key={group.id}
                  type="button"
                  className={`focusable-item ${isSelected ? 'active-group' : ''}`}
                  onClick={() => handleGroupSelect(group.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    marginBottom: '0.25rem',
                    backgroundColor: isSelected ? '#1e293b' : 'transparent',
                    color: isSelected ? '#38bdf8' : '#cbd5e1',
                    border: isSelected ? '1px solid #38bdf8' : '1px solid transparent',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.85rem',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {isAdultClassification(group.name) && !parental.adultSession ? '🔒 ' : ''}{group.name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      color: isSelected ? '#38bdf8' : '#64748b',
                      backgroundColor: isSelected ? '#0f172a' : 'transparent',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '4px',
                      marginLeft: '0.5rem',
                    }}
                  >
                    {count === undefined ? '…' : count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        )}

        {/* PAINEL 2: COLUNA DE CANAIS DO GRUPO */}
        {(!isMobile || mobileTab === 'channels') && (
          <div
            className="live-channel-column"
            style={{
              width: isMobile ? '100%' : '320px',
              minWidth: isMobile ? '100%' : '320px',
              borderRight: isMobile ? 'none' : '1px solid #1e293b',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#0c1220',
            }}
          >
          {/* Cabeçalho da coluna central com contador e filtro */}
          <div
            style={{
              padding: '0.85rem 1rem 0.5rem',
              borderBottom: '1px solid #1e293b',
              backgroundColor: '#0f172a',
            }}
          >
            {squareLive && <label className="live-square-category">
              <span>Categoria</span>
              <select className="focusable-item" value={effectiveGroupId} onChange={event => handleGroupSelect(event.target.value)}>
                <option value={LIVE_FAVORITES_GROUP_ID}>★ Favoritos ({favoriteScope?favoriteKeys.size:'…'})</option>
                {(liveCatalog.groups || []).map(group => <option key={group.id} value={group.id}>
                  {isAdultClassification(group.name) && !parental.adultSession ? '🔒 ' : ''}{group.name}{canonicalGroupCounts?.[group.id] === undefined ? '' : ` (${canonicalGroupCounts[group.id]})`}
                </option>)}
              </select>
            </label>}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#e2e8f0',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentGroupName}
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  backgroundColor: '#1e293b',
                  color: '#94a3b8',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                }}
              >
                {isGroupPageLoading ? '…' : `${currentGroupTotal} canais`}
              </span>
            </div>

            {/* Input de filtro de canal */}
            <input
              aria-label="Filtrar canais nesta categoria"
              type="text"
              placeholder="Filtrar canal neste grupo..."
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '0.4rem 0.6rem',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '4px',
                color: '#f8fafc',
                fontSize: '0.8rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Uma rolagem contínua, com janela local bounded em todos os layouts. */}
          {isAdultClassification(liveCatalog?.groups.find(group => group.id === effectiveGroupId)?.name) && !parental.adultSession
            ? <div className="live-window-status"><p>Categoria protegida pelo controle parental.</p><button type="button" className="focusable-item btn-secondary" onClick={() => void handleGroupSelect(effectiveGroupId)}>Acessar com PIN</button></div>
            :favoritesSelected&&favoriteCategoryError?<div role="alert" className="live-window-status">Não foi possível consultar os favoritos. Selecione outra categoria e tente novamente.</div>
            :favoritesSelected&&(isGroupPageLoading||favoriteCategoryVersion!==expectedFavoriteVersion)?<div role="status" className="live-window-status">Carregando favoritos…</div>
            :<ContinuousLiveChannelList key={[liveCatalog?.snapshotId, effectiveGroupId, channelFilter.trim().toLocaleLowerCase(),favoritesSelected?favoriteRevision:'',parental.status,parental.contentRevision,parental.adultSession].join(':')}
            total={channelFilter.trim() ? 0 : currentGroupTotal}
            seed={channelFilter.trim() || parental.status !== 'unconfigured' ? undefined : groupPage}
            selectedId={selectedChannel?.id}
            request={!channelFilter.trim() && channelScrollRequest.groupId === effectiveGroupId ? channelScrollRequest : { offset: 0, nonce: 0, focus: false }}
            loadPage={loadContinuousPage} onSelect={handleChannelSelect} onInspect={handleChannelInspect} focusBlocked={Boolean(parental.prompt)}
            isFavorite={isFavoriteChannel} onFavorite={toggleFavorite} favoriteReady={!!favoriteScope} pressScope={favoriteScope} onFocusFavorite={focusFavorite}
            onWindowPage={channelFilter.trim() ? undefined : setGroupPage}/>}
        </div>
        )}

        {/* PAINEL 3: PREVIEW DO CANAL + GUIA EPG */}
          <div
            className="live-preview-panel"
            style={{
              flex: 1,
              width: isMobile ? '100%' : undefined,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#070b14',
              overflowY: 'auto',
            }}
          >
          {selectedChannel ? (
            <>
              {/* SEÇÃO SUPERIOR: PREVIEW PLAYER */}
              <div
                className="live-preview-section"
                style={{
                  padding: '1.25rem 1.5rem 0.75rem',
                  borderBottom: '1px solid #1e293b',
                  backgroundColor: '#0b101d',
                }}
              >
                {/* Identificação do preview; tela cheia por confirmação/toque. */}
                <div
                  className="live-preview-controls"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                  }}
                >
                  <div className="live-preview-legacy-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                    <span
                      className="live-preview-live-badge"
                      style={{
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        letterSpacing: '0.05em',
                      }}
                    >
                      ● AO VIVO
                    </span>
                    {!phoneLive && (isMobile||squareLive) && previewNetworkActions}
                    {(isMobile||squareLive)&&favoriteButton}
                    <h2
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        margin: 0,
                        color: '#f8fafc',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {selectedChannel.name}
                    </h2>
                  </div>

                </div>

                {/* Superfície nativa inline; o PlayerView Android é sobreposto via geometria segura. */}
                <div
                  className="live-preview-surface"
                  data-preview-fullscreen={isPreviewFullscreen}
                  ref={previewContainerRef}
                  style={{
                    width: '100%',
                    aspectRatio: '16/9',
                    maxHeight: '440px',
                    backgroundColor: '#000000',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    position: 'relative',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                    border: '1px solid #1e293b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {streamError ? (
                    <div
                      style={{
                        color: '#ef4444',
                        textAlign: 'center',
                        padding: '1.5rem',
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>⚠️</div>
                      <h3 style={{ fontSize: '1rem', margin: '0 0 0.5rem', color: '#fca5a5' }}>
                        {streamError === 'LIVE_PREVIEW_ACCESS_DENIED'
                          ? 'Não foi possível validar o canal'
                          : streamError === 'SESSION_LIMIT_REACHED'
                            ? 'Limite de telas simultâneas atingido'
                            : 'Não foi possível iniciar o canal'}
                      </h3>
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8', maxWidth: '400px', margin: '0 0 1rem' }}>
                        {streamError === 'LIVE_PREVIEW_ACCESS_DENIED'
                          ? 'A transmissão deste canal não pôde ser autorizada no momento. Tente novamente ou envie um relato ao gestor.'
                          : streamError === 'SESSION_LIMIT_REACHED'
                            ? 'Limite de sessões simultâneas atingido para esta licença.'
                            : 'Não foi possível iniciar esta transmissão no momento. Tente novamente ou envie um relato ao gestor.'}
                      </p>
                      <button
                        type="button"
                        className="focusable-item"
                        onClick={() => setPreviewRetryNonce((value) => value + 1)}
                        style={{
                          backgroundColor: '#1e293b',
                          color: '#f8fafc',
                          border: '1px solid #475569',
                          padding: '0.4rem 0.9rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                        }}
                      >
                        🔄 Tentar Preview
                      </button>
                      {liveDiagnostic && (
                        <button
                          type="button"
                          className="focusable-item"
                          onClick={() => {
                            publishPlaybackError({
                              rawCode: streamError || 'LIVE_PREVIEW_PLAYBACK_FAILED',
                              errorCategory: 'MEDIA_ERROR',
                              failureStage: 'LIVE_TV',
                              screen: 'live',
                              playerEngine: 'NATIVE_MEDIA3',
                            });
                          }}
                          style={{
                            marginTop: '0.5rem',
                            backgroundColor: '#1e293b',
                            color: '#f8fafc',
                            border: 'none',
                            padding: '0.42rem 0.9rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                          }}
                        >
                          Enviar relato ao gestor
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.75rem',
                        color: '#cbd5e1',
                        textAlign: 'center',
                        padding: '1.5rem',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ fontSize: '2.5rem' }}>▶</div>
                      <strong>Abrindo transmissão…</strong>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        Aguarde alguns instantes para assistir ao canal.
                      </span>
                      <button
                        type="button"
                        className="focusable-item"
                        onClick={() => setPreviewRetryNonce((value) => value + 1)}
                        style={{
                          backgroundColor: '#2563eb',
                          color: '#ffffff',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        Tentar novamente
                      </button>
                    </div>
                  )}
                </div>
                {squareLive && <button type="button" className="focusable-item live-square-fullscreen" onClick={() => void handleNativeLivePlayback(selectedChannel)} aria-label="Abrir canal em tela cheia">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg>
                  <span>Tela cheia</span>
                </button>}
                {liveMessage && (
                  <p
                    className={`live-action-message${/^Sinal interrompido\b/i.test(liveMessage) ? ' live-action-message--signal-alert' : ''}`}
                    role="status"
                  >
                    {liveMessage}
                  </p>
                )}
              </div>

              {/* SEÇÃO INFERIOR: GUIA DE PROGRAMAÇÃO (EPG) */}
              {isMobile || squareLive ? <LiveEpgPanel channel={guideChannel ?? selectedChannel} browsing={browsingGuide} inline={squareLive} open={squareLive || isEpgOpen} onToggle={() => setIsEpgOpen(v => !v)}/> : <div className="live-epg-section" style={{ padding: '1.25rem 1.5rem', flex: 1 }}>
                <div
                  className="live-epg-header"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1rem',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      color: '#cbd5e1',
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <span>📋</span> Guia de Programação (EPG)
                  </h3>

                  <span
                    style={{
                      fontSize: '0.7rem',
                      color: '#64748b',
                      backgroundColor: '#0f172a',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                    }}
                  >
                    {selectedChannel.groupName || liveCatalog.groups.find((group) => group.id === selectedChannel.groupId)?.name || ''}
                  </span>
                </div>

                {/* Informações detalhadas do canal selecionado */}
                <div
                  className="live-channel-summary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.85rem 1rem',
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    border: '1px solid #1e293b',
                    marginBottom: '1rem',
                  }}
                >
                  {selectedChannel.logoUrl ? (
                    <img
                      src={selectedChannel.logoUrl}
                      alt={selectedChannel.name}
                      style={{
                        width: '44px',
                        height: '44px',
                        objectFit: 'contain',
                        borderRadius: '6px',
                        backgroundColor: '#090d16',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#1e293b',
                        borderRadius: '6px',
                        fontSize: '1.4rem',
                      }}
                    >
                      📺
                    </div>
                  )}

                  <div className="live-channel-details" style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>
                      {selectedChannel.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                      Identificador: {selectedChannel.id} • Formato: {selectedChannel.streamRef.containerExtension?.toUpperCase() || 'TS'}
                    </div>
                  </div>
                  <div className="live-channel-status"><span className="live-channel-live-badge">● AO VIVO</span>{previewNetworkActions}{favoriteButton}</div>
                </div>

                <LiveEpgPanel channel={guideChannel ?? selectedChannel} browsing={browsingGuide} inline open embedded onToggle={() => {}}/>
              </div>}
            </>
          ) : (
            <div
              role={selectionError ? 'alert' : undefined}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
                padding: '2rem',
              }}
            >
              {selectionError || 'Selecione um canal para visualizar a transmissão e a programação.'}
            </div>
          )}
        </div>
      </div>

    </div>
    </>
  );
};
