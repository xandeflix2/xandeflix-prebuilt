/**
 * Xandeflix Prebuilt — Header Component (Gate G6)
 *
 * Barra de cabeçalho e navegação principal com suporte a mouse, touch e D-pad.
 */

import React from 'react';
import sidebarLogo from '../../assets/xandeflix-sidebar-logo.png';
import type { AppView } from '../navigation/route-state.ts';

declare const __XANDEFLIX_DEBUG_BUILD__: boolean;

const navigationIcons: Partial<Record<AppView, React.ReactNode>> = {
  home: <path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z" />,
  movies: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" /></>,
  series: <><rect x="6" y="6" width="15" height="15" rx="2" /><path d="M17 3H3v14M11 10l5 3.5-5 3.5z" /></>,
  live: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="m7 3 5 4 5-4M7 17h6M17 17h.01" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5.5 5.5" /></>,
  saved: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21z" />,
  settings: <><path d="m9.5 3-.7 2.3-2 .9-2.2-.5-2.5 4.3 1.6 1.8v2.4l-1.6 1.8 2.5 4.3 2.2-.5 2 .9.7 2.3h5l.7-2.3 2-.9 2.2.5 2.5-4.3-1.6-1.8v-2.4l1.6-1.8-2.5-4.3-2.2.5-2-.9-.7-2.3z"/><circle cx="12" cy="12" r="3"/></>,
  adult: <><path d="M12 3 3 7v6c0 4 5 7 9 9 4-2 9-5 9-9V7z"/><text x="12" y="14" textAnchor="middle" fontSize="8" fill="currentColor" stroke="none">18+</text></>,
};

const NavigationIcon: React.FC<{ view: AppView }> = ({ view }) => (
  <span className="nav-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {navigationIcons[view]}
    </svg>
  </span>
);

interface HeaderProps {
  parentalConfigured?: boolean;
  tabletPortrait?: boolean;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onBack?: () => void;
  canGoBack?: boolean;
  snapshotId?: string;
  catalogVersion?: string;
  primeTvLayout?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  parentalConfigured = false,
  tabletPortrait = false,
  onNavigate,
  onBack,
  canGoBack = false,
  catalogVersion,
  primeTvLayout = false,
}) => {
  const topNavRef = React.useRef<HTMLElement | null>(null);
  const overlayOpenRef = React.useRef(false);
  const overlayOpenedScrollYRef = React.useRef(0);
  const openOverlayRef = React.useRef<(() => void) | null>(null);
  const closeOverlayRef = React.useRef<(() => void) | null>(null);

  const isLiveView = currentView === 'live';
  const isBrowseTopNavView = currentView === 'home' || currentView === 'movies' || currentView === 'series' || currentView === 'adult';
  const isInternalTopNavHidden = !isBrowseTopNavView && !isLiveView;

  React.useEffect(() => {
    if (!primeTvLayout || isLiveView || typeof window === 'undefined' || typeof document === 'undefined') return;
    let rafId = 0;
    let lastOffset = Number.NaN;
    let lastScrolledAttr = '';
    const shell = document.querySelector<HTMLElement>('.app-shell--prime-tv');
    const topNav = topNavRef.current || shell?.querySelector<HTMLElement>('.tv-top-nav') || null;
    const appContent = shell?.querySelector<HTMLElement>(':scope > .app-content') || null;

    const getScrollY = () => Math.max(
      window.scrollY || 0,
      document.documentElement.scrollTop || 0,
      appContent?.scrollTop || 0,
    );

    const applyScrolledState = (scrollY: number) => {
      if (!topNav) return;
      if (isInternalTopNavHidden) {
        if (lastOffset !== 0) {
          lastOffset = 0;
          topNav.style.setProperty('--tv-top-nav-offset', '0px');
        }
        if (lastScrolledAttr !== '') {
          lastScrolledAttr = '';
          delete topNav.dataset.topNavScrolled;
        }
        return;
      }
      const navH = Math.max(32, topNav.offsetHeight || 41);
      const isScrolledAway = scrollY >= navH;
      const offset = isScrolledAway ? -(navH + 6) : (scrollY <= 0.5 ? 0 : -Math.round(scrollY));
      if (offset !== lastOffset) {
        lastOffset = offset;
        topNav.style.setProperty('--tv-top-nav-offset', `${offset}px`);
      }
      const nextAttr = isScrolledAway ? 'true' : '';
      if (nextAttr !== lastScrolledAttr) {
        lastScrolledAttr = nextAttr;
        if (nextAttr) topNav.dataset.topNavScrolled = 'true';
        else delete topNav.dataset.topNavScrolled;
      }
    };

    const closeOverlay = () => {
      if (!overlayOpenRef.current) return;
      overlayOpenRef.current = false;
      if (topNav) {
        delete topNav.dataset.topNavOverlay;
      }
      applyScrolledState(getScrollY());
    };

    const openOverlay = () => {
      if (!topNav) return;
      const scrollY = getScrollY();
      const navH = Math.max(32, topNav.offsetHeight || 41);
      overlayOpenRef.current = true;
      overlayOpenedScrollYRef.current = scrollY;
      // Ensure starting state is above viewport before sliding down if needed
      if (!isInternalTopNavHidden && !topNav.dataset.topNavScrolled) {
        lastOffset = -(navH + 6);
        lastScrolledAttr = 'true';
        topNav.style.setProperty('--tv-top-nav-offset', `${-(navH + 6)}px`);
        topNav.dataset.topNavScrolled = 'true';
        void topNav.offsetHeight;
      }
      topNav.dataset.topNavOverlay = 'true';
    };

    openOverlayRef.current = openOverlay;
    closeOverlayRef.current = closeOverlay;

    const syncTopNavBackdrop = () => {
      rafId = 0;
      if (!topNav) return;
      const scrollY = getScrollY();
      if (overlayOpenRef.current) {
        if (!isInternalTopNavHidden && scrollY <= 2) {
          closeOverlay();
          return;
        }
        if (Math.abs(scrollY - overlayOpenedScrollYRef.current) > 6) {
          closeOverlay();
          return;
        }
        return;
      }
      applyScrolledState(scrollY);
    };
    const scheduleSync = (event?: Event) => {
      // Ignore horizontal rail scrolling so it never triggers work on the top nav.
      const target = event?.target;
      if (target instanceof HTMLElement && (target.classList.contains('media-rail-track') || target.classList.contains('category-carousel-track'))) return;
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncTopNavBackdrop);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!overlayOpenRef.current) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('.tv-top-nav') || target.closest('.tv-side-menu-btn')) return;
      closeOverlay();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!overlayOpenRef.current) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('.tv-top-nav') || target.closest('.tv-side-menu-btn')) return;
      closeOverlay();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!overlayOpenRef.current) return;
      if (event.key === 'Escape' || event.key === 'Backspace' || event.key === 'GoBack') {
        closeOverlay();
      }
    };
    // Reset overlay on route change and re-sync after scroll resets settle
    overlayOpenRef.current = false;
    if (topNav) delete topNav.dataset.topNavOverlay;
    applyScrolledState(getScrollY());
    scheduleSync();
    window.addEventListener('scroll', scheduleSync, { passive: true, capture: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      openOverlayRef.current = null;
      closeOverlayRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleSync, true);
      window.removeEventListener('resize', scheduleSync);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [primeTvLayout, currentView, isLiveView, isInternalTopNavHidden]);

  React.useEffect(() => {
    if (!primeTvLayout || currentView !== 'home' || typeof document === 'undefined') return;
    const model = (document.documentElement?.dataset?.deviceModel || '').toLowerCase();
    const isTvHardware = model === 'fire_tv' || model === 'android_box'
      || Boolean(document.querySelector('.app-shell--fire-stick, .app-shell--television'));
    if (!isTvHardware) return;
    const focusInitialHome = () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && active.classList.contains('focusable-item') && active !== document.body) {
        return;
      }
      const topHome = document.querySelector<HTMLElement>('.tv-top-nav .nav-link[data-nav-view="home"]:not([disabled])');
      topHome?.focus({ preventScroll: true });
    };
    const rafId = window.requestAnimationFrame(focusInitialHome);
    const timerId = window.setTimeout(focusInitialHome, 180);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [primeTvLayout, currentView]);

  if (primeTvLayout) {
    const focusTopHome = () => {
      if (isLiveView) return;
      const topNav = topNavRef.current || document.querySelector<HTMLElement>('.tv-top-nav');
      const appContent = document.querySelector<HTMLElement>('.app-shell--prime-tv > .app-content');
      const scrollY = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        appContent?.scrollTop || 0,
      );
      const navH = Math.max(32, topNav?.offsetHeight || 41);
      const hero = document.querySelector<HTMLElement>('.hero-banner');
      const heroHidden = hero ? hero.getBoundingClientRect().bottom <= navH + 8 : scrollY > navH;
      const isHidden = isInternalTopNavHidden
        || topNav?.dataset.topNavScrolled === 'true'
        || scrollY > 4
        || heroHidden;

      if (isHidden) {
        if (overlayOpenRef.current) {
          closeOverlayRef.current?.();
          return;
        }
        openOverlayRef.current?.();
      }
      const topTarget =
        document.querySelector<HTMLElement>('.tv-top-nav .nav-link.active:not([disabled])') ||
        document.querySelector<HTMLElement>('.tv-top-nav .nav-link[data-nav-view="home"]:not([disabled])');
      if (topTarget) topTarget.focus({ preventScroll: true });
    };
    return (
      <>
        {!isLiveView && (
        <nav
          ref={topNavRef}
          className="tv-top-nav"
          data-top-nav-internal-hidden={isInternalTopNavHidden ? 'true' : undefined}
          aria-label="Navegação Principal"
        >
          <button
            type="button"
            className={`focusable-item nav-link tv-top-link ${currentView === 'home' ? 'active' : ''}`}
            data-nav-view="home"
            aria-current={currentView === 'home' ? 'page' : undefined}
            onClick={() => onNavigate('home')}
          >
            Início
          </button>
          <button
            type="button"
            className={`focusable-item nav-link tv-top-link ${currentView === 'movies' ? 'active' : ''}`}
            data-nav-view="movies"
            aria-current={currentView === 'movies' ? 'page' : undefined}
            onClick={() => onNavigate('movies')}
          >
            Filmes
          </button>
          <button
            type="button"
            className={`focusable-item nav-link tv-top-link ${currentView === 'series' ? 'active' : ''}`}
            data-nav-view="series"
            aria-current={currentView === 'series' ? 'page' : undefined}
            onClick={() => onNavigate('series')}
          >
            Séries
          </button>
          <button
            type="button"
            className="focusable-item nav-link tv-top-link"
            data-nav-view="live"
            onClick={() => onNavigate('live')}
          >
            TV ao vivo
          </button>
          {parentalConfigured && (
            <button
              type="button"
              className={`focusable-item nav-link tv-top-link ${currentView === 'adult' ? 'active' : ''}`}
              data-nav-view="adult"
              aria-current={currentView === 'adult' ? 'page' : undefined}
              onClick={() => onNavigate('adult')}
            >
              18+
            </button>
          )}
          {catalogVersion === 'Sincronizando...' && (
            <div className="header-sync-status tv-top-sync" role="status">
              <span className="badge-dot" />
              <span className="badge-text">{catalogVersion}</span>
            </div>
          )}
        </nav>
        )}

        <aside className="app-header tv-side-rail" aria-label="Atalhos laterais">
          <div className="header-left tv-side-brand">
            <div
              className="brand-container"
              onClick={() => onNavigate('home')}
              role="button"
              tabIndex={0}
              aria-label="Xandeflix Prebuilt - Início"
            >
              <span className="brand-mark" aria-hidden="true">
                <img src={sidebarLogo} width="32" height="24" alt="" decoding="async" className="sidebar-brand-image" />
              </span>
            </div>
          </div>

          <div className="header-nav tv-side-actions">
            {isLiveView && (
              <button
                type="button"
                className="focusable-item nav-link tv-side-btn tv-side-home-btn"
                data-nav-view="home"
                aria-label="Início"
                title="Início"
                onClick={() => onNavigate('home')}
              >
                <span className="tv-side-icon-box" aria-hidden="true">
                  <NavigationIcon view="home" />
                </span>
                <span className="tv-side-label">Início</span>
              </button>
            )}
            <button
              type="button"
              className={`focusable-item nav-link tv-side-btn ${currentView === 'search' ? 'active' : ''}`}
              data-nav-view="search"
              aria-current={currentView === 'search' ? 'page' : undefined}
              aria-label="Busca"
              title="Busca"
              onClick={() => onNavigate('search')}
            >
              <span className="tv-side-icon-box" aria-hidden="true">
                <NavigationIcon view="search" />
              </span>
              <span className="tv-side-label">Busca</span>
            </button>
            {!isLiveView && (
            <button
              type="button"
              className="focusable-item nav-link tv-side-btn tv-side-menu-btn"
              data-nav-action="top-menu"
              aria-label="Menu principal"
              title="Menu principal"
              onClick={focusTopHome}
            >
              <span className="tv-side-icon-box" aria-hidden="true">
                <span className="nav-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
                    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
                    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
                    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
                  </svg>
                </span>
              </span>
              <span className="tv-side-label">Menu principal</span>
            </button>
            )}
            <button
              type="button"
              className={`focusable-item nav-link tv-side-btn tv-side-saved-btn ${currentView === 'saved' ? 'active' : ''}`}
              data-nav-view="saved"
              aria-current={currentView === 'saved' ? 'page' : undefined}
              aria-label="Salvos"
              title="Salvos"
              onClick={() => onNavigate('saved')}
            >
              <span className="tv-side-icon-box" aria-hidden="true">
                <span className="nav-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21z" />
                  </svg>
                </span>
              </span>
              <span className="tv-side-label">Salvos</span>
            </button>
          </div>

          <div className="header-right tv-side-footer">
            <button
              type="button"
              className={`focusable-item nav-link tv-side-btn ${currentView === 'settings' ? 'active' : ''}`}
              data-nav-view="settings"
              aria-current={currentView === 'settings' ? 'page' : undefined}
              aria-label="Configurações"
              title="Configurações"
              onClick={() => onNavigate('settings')}
            >
              <span className="tv-side-icon-box" aria-hidden="true">
                <NavigationIcon view="settings" />
              </span>
              <span className="tv-side-label">Configurações</span>
            </button>
          </div>
        </aside>
      </>
    );
  }
  return (
    <>
      <header className="app-header">
      <div className="header-left">
        {currentView !== 'manager-panel' && canGoBack && onBack && (
          <button
            type="button"
            className="focusable-item btn-back"
            onClick={onBack}
            aria-label="Voltar para a tela anterior"
          >
            <span className="back-icon" aria-hidden="true">
              <span className="back-arrow-glyph">←</span>
              <svg className="back-arrow-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                <path d="M19 12H5m6-6-6 6 6 6" />
              </svg>
            </span><span className="back-label"> Voltar</span>
          </button>
        )}
        <div
          className="brand-container"
          onClick={() => onNavigate('home')}
          role="button"
          tabIndex={0}
          aria-label="Xandeflix Prebuilt - Início"
        >
          <span className="brand-mark" aria-hidden="true">
            <img src={sidebarLogo} width="40" height="30" alt="" decoding="async" className="sidebar-brand-image"/>
          </span>
          <span className="brand-logo">XANDEFLIX</span>
          <span className="brand-sub">PREBUILT</span>
        </div>
        {(currentView === 'movies' || currentView === 'series' || currentView === 'search' || currentView === 'saved' || currentView === 'activation' || currentView === 'settings' || currentView === 'parental-control' || currentView === 'adult' || currentView === 'movie-detail' || currentView === 'series-detail') && (
          <button
            type="button"
            className="focusable-item header-home-button"
            onClick={() => onNavigate('home')}
            aria-label="Ir para Início"
            title="Início"
          >
            <NavigationIcon view="home" />
          </button>
        )}
        {currentView === 'live' && <div id="live-header-actions" className="header-live-slot" />}
      </div>

      <nav className="header-nav" aria-label="Navegação Principal">
        <button
          type="button"
          className={`focusable-item nav-link ${currentView === 'home' ? 'active' : ''}`}
          aria-current={currentView === 'home' ? 'page' : undefined}
          aria-label="Início"
          title="Início"
          onClick={() => onNavigate('home')}
        >
          <NavigationIcon view="home" /><span className="nav-label">Início</span>
        </button>
        <button
          type="button"
          className={`focusable-item nav-link ${currentView === 'movies' ? 'active' : ''}`}
          aria-current={currentView === 'movies' ? 'page' : undefined}
          aria-label="Filmes"
          title="Filmes"
          onClick={() => onNavigate('movies')}
        >
          <NavigationIcon view="movies" /><span className="nav-label">Filmes</span>
        </button>
        <button
          type="button"
          className={`focusable-item nav-link ${currentView === 'series' ? 'active' : ''}`}
          aria-current={currentView === 'series' ? 'page' : undefined}
          aria-label="Séries"
          title="Séries"
          onClick={() => onNavigate('series')}
        >
          <NavigationIcon view="series" /><span className="nav-label">Séries</span>
        </button>
        <button
          type="button"
          className={`focusable-item nav-link ${currentView === 'live' ? 'active' : ''}`}
          aria-current={currentView === 'live' ? 'page' : undefined}
          aria-label="Canais"
          title="Canais"
          onClick={() => onNavigate('live')}
        >
          <NavigationIcon view="live" /><span className="nav-label">{tabletPortrait ? 'Canais' : '📺 Canais'}</span>
        </button>
        <button
          type="button"
          className={`focusable-item nav-link ${currentView === 'saved' ? 'active' : ''}`}
          aria-current={currentView === 'saved' ? 'page' : undefined}
          aria-label="Salvos"
          title="Salvos"
          onClick={() => onNavigate('saved')}
        >
          <NavigationIcon view="saved" /><span className="nav-label">Salvos</span>
        </button>
        <button
          type="button"
          className={`focusable-item nav-link ${currentView === 'search' ? 'active' : ''}`}
          aria-current={currentView === 'search' ? 'page' : undefined}
          aria-label="Busca"
          title="Busca"
          onClick={() => onNavigate('search')}
        >
          <NavigationIcon view="search" /><span className="nav-label">Busca</span>
        </button>
        {parentalConfigured && <button type="button" className={`focusable-item nav-link ${currentView === 'adult' ? 'active' : ''}`} onClick={() => onNavigate('adult')} aria-current={currentView === 'adult' ? 'page' : undefined} aria-label="Área 18+ protegida por PIN" title="Área 18+">
          <NavigationIcon view="adult" /><span className="nav-label">18+</span>
        </button>}
        <button type="button" className={`focusable-item nav-link nav-settings ${currentView === 'settings' ? 'active' : ''}`} onClick={() => onNavigate('settings')} aria-current={currentView === 'settings' ? 'page' : undefined} aria-label="Configurações" title="Configurações">
          <NavigationIcon view="settings" />
        </button>
        {typeof __XANDEFLIX_DEBUG_BUILD__ !== 'undefined' && __XANDEFLIX_DEBUG_BUILD__ && (
          <>
            <button
              type="button"
              className={`focusable-item nav-link ${currentView === 'debug-source-setup' ? 'active' : ''}`}
              onClick={() => onNavigate('debug-source-setup')}
              style={{ color: '#f87171' }}
            >
              ⚙️ Fonte (Debug)
            </button>
            <button
              type="button"
              className={`focusable-item nav-link ${currentView === 'manager-panel' ? 'active' : ''}`}
              onClick={() => onNavigate('manager-panel')}
              style={{ color: '#a855f7' }}
            >
              🛡️ Gestor (Lab)
            </button>
          </>
        )}
      </nav>

      <div className="header-right">
          {parentalConfigured && currentView !== 'live' && <button type="button" className="focusable-item header-adult-button" onClick={() => onNavigate('adult')} aria-label="Área 18+ protegida por PIN" title="Área 18+">18+</button>}
          <button
            type="button"
            className="focusable-item header-settings-button"
            onClick={() => onNavigate('settings')}
            aria-current={currentView === 'settings' ? 'page' : undefined}
            aria-label="Configurações"
            title="Configurações"
          >
            <NavigationIcon view="settings" />
          </button>
        {catalogVersion === 'Sincronizando...' && (
          <div className="header-sync-status" role="status">
            <span className="badge-dot" />
            <span className="badge-text">{catalogVersion}</span>
          </div>
        )}
      </div>
    </header>

    <nav className="mobile-bottom-nav" aria-label="Navegação Mobile Inferior">
      <button
        type="button"
        className={`focusable-item mobile-nav-btn ${currentView === 'movies' ? 'active' : ''}`}
        aria-current={currentView === 'movies' ? 'page' : undefined}
        onClick={() => onNavigate('movies')}
        aria-label="Ir para Filmes"
      >
        <span className="mobile-nav-icon"><NavigationIcon view="movies" /></span>
        <span className="mobile-nav-label">Filmes</span>
      </button>
      <button
        type="button"
        className={`focusable-item mobile-nav-btn ${currentView === 'series' ? 'active' : ''}`}
        aria-current={currentView === 'series' ? 'page' : undefined}
        onClick={() => onNavigate('series')}
        aria-label="Ir para Séries"
      >
        <span className="mobile-nav-icon"><NavigationIcon view="series" /></span>
        <span className="mobile-nav-label">Séries</span>
      </button>
      <button
        type="button"
        className={`focusable-item mobile-nav-btn ${currentView === 'live' ? 'active' : ''}`}
        aria-current={currentView === 'live' ? 'page' : undefined}
        onClick={() => onNavigate('live')}
        aria-label="Ir para Canais ao Vivo"
      >
        <span className="mobile-nav-icon"><NavigationIcon view="live" /></span>
        <span className="mobile-nav-label">Canais</span>
      </button>
      <button
        type="button"
        className={`focusable-item mobile-nav-btn ${currentView === 'saved' ? 'active' : ''}`}
        aria-current={currentView === 'saved' ? 'page' : undefined}
        onClick={() => onNavigate('saved')}
        aria-label="Ir para Salvos"
      >
        <span className="mobile-nav-icon"><NavigationIcon view="saved" /></span>
        <span className="mobile-nav-label">Salvos</span>
      </button>
      <button
        type="button"
        className={`focusable-item mobile-nav-btn ${currentView === 'search' ? 'active' : ''}`}
        aria-current={currentView === 'search' ? 'page' : undefined}
        onClick={() => onNavigate('search')}
        aria-label="Ir para Busca"
      >
        <span className="mobile-nav-icon"><NavigationIcon view="search" /></span>
        <span className="mobile-nav-label">Busca</span>
      </button>
    </nav>
  </>
  );
};
