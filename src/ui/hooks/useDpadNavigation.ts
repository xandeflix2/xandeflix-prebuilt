/**
 * Xandeflix Prebuilt — useDpadNavigation Hook (Cycle C11 Ultra High Performance)
 *
 * Motor de navegação direcional D-pad de altíssimo desempenho para Android TV / Fire Stick Lite.
 *
 * Princípios de Performance:
 * - O(1) HIERARCHY-AWARE FAST-PATHS: Navegação horizontal em trilhas e cabeçalhos usa siblings diretos
 *   sem NENHUMA leitura síncrona de getBoundingClientRect() e sem querySelectorAll na árvore inteira.
 * - O(1) INDEX-ALIGNED VERTICAL NAVIGATION: Ao navegar entre trilhas verticais, preserva a coluna pelo índice
 *   de posição direta no track, eliminando completamente reflows síncronos e layout thrashing.
 * - VERTICAL RAIL CENTERING: Ao migrar entre faixas (ArrowUp / ArrowDown), centraliza o rail alvo diretamente
 *   na viewport ('center'), garantindo visibilidade cinematográfica impecável da linha inteira na TV.
 * - HORIZONTAL TRACK SCROLLING: Ao navegar entre cards da mesma trilha (ArrowLeft / ArrowRight), rola apenas
 *   o eixo inline ('center') sem perturbar o scroll vertical.
 * - REPEAT THROTTLE: Cadência de ~55ms só para auto-repeat; pressões discretas permanecem imediatas.
 * - SINGLE SCROLL: Foco sem scroll implícito, seguido de uma rolagem agrupada por frame.
 */

import { useEffect, useCallback, useRef } from 'react';
import {acceptDpadRepeat} from '../dpad-repeat.ts';
import {searchDpadTarget,rememberSearchResult} from '../search-dpad-navigation.ts';
import { parentalControls, parentalDpadTarget, parentalEntry } from '../parental-dpad-navigation.ts';

interface UseDpadNavigationOptions {
  onBack?: () => void;
  enabled?: boolean;
  autoFocusFirst?: boolean;
}

function isFocusable(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  if (!el.classList.contains('focusable-item')) return false;
  if ((el as any).disabled) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  return true;
}

type Direction = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';
interface GridNavigation { cards: HTMLElement[]; columns: number; }

function focusableSibling(current: HTMLElement, forward: boolean): HTMLElement | null {
  let sibling = forward ? current.nextElementSibling : current.previousElementSibling;
  while (sibling) {
    if (isFocusable(sibling)) return sibling;
    sibling = forward ? sibling.nextElementSibling : sibling.previousElementSibling;
  }
  return null;
}
function rememberedRailCard(rail:Element):HTMLElement|null {
  const track=rail.querySelector<HTMLElement>('.media-rail-track');
  if(!track)return null;
  if(track.hasAttribute('data-rail-window')){
    const index=Number(track.dataset.railCurrentIndex||0);
    const remembered=track.querySelector<HTMLElement>(`[data-rail-index="${index}"]`);
    if(isFocusable(remembered))return remembered;
  }
  return track.querySelector<HTMLElement>('.focusable-item:not([disabled])');
}

function adjacentRailTarget(current: HTMLElement, forward: boolean, preferAction = false): HTMLElement | null {
  const rail = current.closest('.media-rail');
  const main = current.closest('main');
  if (!rail || !main) return null;
  const currentTrack = rail.querySelector('.media-rail-track');
  let column = 0;
  if (current.hasAttribute('data-rail-index')) {
    column = Number(current.dataset.railIndex);
  } else if (currentTrack) {
    let idx = 0;
    for (let el = currentTrack.firstElementChild; el; el = el.nextElementSibling) {
      if (el === current) { column = idx; break; }
      if (isFocusable(el)) idx++;
    }
  }
  const pickFromRail = (candidateRail: Element): HTMLElement | null => {
    if (
      candidateRail.getAttribute('data-virtualized') === 'true' ||
      candidateRail.classList.contains('media-rail--virtual-placeholder')
    ) {
      return null;
    }
    const track = candidateRail.querySelector('.media-rail-track');
    if (!track) return null;
    if (preferAction) {
      const action = candidateRail.querySelector('.rail-view-all');
      if (isFocusable(action)) return action;
    }
    const virtualSlot = candidateRail.closest<HTMLElement>('[data-virtual-rail-slot]');
    if (virtualSlot) {
      const savedIdentity = virtualSlot.dataset.virtualRailSavedIdentity || null;
      const savedIndexRaw = virtualSlot.dataset.virtualRailSavedIndex;
      const savedIndex = savedIndexRaw !== undefined && savedIndexRaw !== '' ? Number(savedIndexRaw) : Number.NaN;
      if (savedIdentity || (Number.isInteger(savedIndex) && savedIndex >= 0)) {
        const cards = Array.from(track.querySelectorAll<HTMLElement>('.media-card, .focusable-item')).filter(isFocusable);
        if (cards.length > 0) {
          if (savedIdentity) {
            const exact = cards.find((c) => {
              const previewId = c.dataset.cardPreviewIdentity || c.getAttribute('data-card-preview-identity');
              if (previewId && previewId === savedIdentity) return true;
              const categoryId = c.dataset.categoryId || c.getAttribute('data-category-id');
              if (categoryId && `category:${categoryId}` === savedIdentity) return true;
              return false;
            });
            if (exact) return exact;
          }
          if (Number.isInteger(savedIndex) && savedIndex >= 0) {
            const byAttr = cards.find((c) => c.hasAttribute('data-rail-index') && Number(c.dataset.railIndex) === savedIndex);
            if (byAttr) return byAttr;
            const clamped = cards[Math.min(cards.length - 1, savedIndex)];
            if (clamped) return clamped;
          }
        }
      }
    }
    if (track.hasAttribute('data-rail-window')) return rememberedRailCard(candidateRail);
    let fallback: HTMLElement | null = null;
    let idx = 0;
    for (let el = track.firstElementChild; el; el = el.nextElementSibling) {
      if (!isFocusable(el)) continue;
      if (el.hasAttribute('data-rail-index') && Number(el.dataset.railIndex) === column) return el;
      if (idx === column) return el;
      fallback = el;
      idx++;
    }
    return fallback;
  };
  // Fast-path O(1): direct sibling rails inside the same container (.home-rails-container / .category-rails-container).
  let sibling = forward ? rail.nextElementSibling : rail.previousElementSibling;
  while (sibling) {
    if (sibling.classList.contains('media-rail')) {
      const hit = pickFromRail(sibling);
      if (hit) return hit;
    } else {
      const nested = sibling.querySelector('.media-rail');
      if (nested) {
        const hit = pickFromRail(nested);
        if (hit) return hit;
      }
    }
    sibling = forward ? sibling.nextElementSibling : sibling.previousElementSibling;
  }
  // Fallback for rails nested inside wrapper elements (e.g., FavoriteTitles / RecentTitles).
  const rails = Array.from(main.querySelectorAll('.media-rail'));
  const index = rails.indexOf(rail);
  if (index < 0) return null;
  for (let next = index + (forward ? 1 : -1); next >= 0 && next < rails.length; next += forward ? 1 : -1) {
    const hit = pickFromRail(rails[next]);
    if (hit) return hit;
  }
  return null;
}

function pageHeroControls(scope: ParentNode): HTMLElement[] {
  return Array.from(scope.querySelectorAll<HTMLElement>('.hero-actions .focusable-item, .detail-hero-wide .detail-actions .focusable-item'))
    .filter(control => isFocusable(control) && !control.closest('.modal-content, .player-overlay, [hidden], [aria-hidden="true"]')
      && control.getClientRects().length > 0);
}

function pageHeroTarget(current: HTMLElement): HTMLElement | null {
  return pageHeroControls(current.closest('main') || document)[0] || null;
}

function topNavTarget(): HTMLElement | null {
  const nav = document.querySelector<HTMLElement>('.tv-top-nav');
  if (!nav) return null;
  if ((nav.dataset.topNavInternalHidden === 'true' || nav.dataset.topNavScrolled === 'true') && nav.dataset.topNavOverlay !== 'true') {
    return null;
  }
  const el =
    nav.querySelector<HTMLElement>('.nav-link.active:not([disabled])') ||
    nav.querySelector<HTMLElement>('.nav-link[data-nav-view="home"]:not([disabled])') ||
    nav.querySelector<HTMLElement>('.focusable-item:not([disabled])');
  return el && isFocusable(el) && el.getClientRects().length > 0 ? el : null;
}

function activationControls(page: Element): HTMLElement[] {
  return Array.from(page.querySelectorAll('.focusable-item')).filter((control): control is HTMLElement =>
    isFocusable(control) && !control.closest('[hidden], [aria-hidden="true"]') && control.getClientRects().length > 0);
}

function findNextDpadTarget(current: HTMLElement, key: Direction, previousContent: HTMLElement | null, grids: WeakMap<Element, GridNavigation>): HTMLElement | null {
  const parentalDialog = current.closest('.parental-dialog[open]');
  if (parentalDialog) return parentalDpadTarget(parentalDialog, current, key, null, null);
  const searchTarget=searchDpadTarget(current,key);
  if(searchTarget!==undefined)return searchTarget;
  const sideShell = current.closest('.app-shell--side-nav');
  const sideMenu = sideShell && !current.closest('.modal-content, .player-overlay')
    ? sideShell.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn')
      || sideShell.querySelector<HTMLElement>('.tv-side-rail .tv-side-home-btn')
      || sideShell.querySelector<HTMLElement>('.header-nav .nav-link.active')
      || sideShell.querySelector<HTMLElement>('.header-nav .focusable-item')
    : null;
  if (sideMenu && key === 'ArrowLeft' && current.closest('[data-dpad-region="live-categories"]')) return sideMenu;
  const liveCategories = current.closest('[data-dpad-region="live-categories"]');
  if (liveCategories) {
    if (key === 'ArrowDown') return focusableSibling(current, true);
    if (key === 'ArrowUp') return focusableSibling(current, false) || topNavTarget();
    if (key === 'ArrowRight') {
      const activeChannel = document.querySelector<HTMLElement>('.live-channel-list .active-channel.focusable-item:not([disabled])')
        || document.querySelector<HTMLElement>('.live-channel-list .focusable-item:not([disabled])');
      if (activeChannel && isFocusable(activeChannel)) return activeChannel;
    }
  }
  const liveChannels = current.closest('.live-channel-list, .live-channel-column, [data-dpad-region="live-channels"]');
  if (liveChannels) {
    if (key === 'ArrowLeft') {
      const activeGroup = document.querySelector<HTMLElement>('[data-dpad-region="live-categories"] .active-group.focusable-item:not([disabled])')
        || document.querySelector<HTMLElement>('[data-dpad-region="live-categories"] .focusable-item:not([disabled])');
      if (activeGroup && isFocusable(activeGroup)) return activeGroup;
    }
    if (key === 'ArrowRight') {
      const previewAction = document.querySelector<HTMLElement>('.live-preview-panel .focusable-item:not([disabled])');
      if (previewAction && isFocusable(previewAction)) return previewAction;
    }
  }
  const livePreview = current.closest('.live-preview-panel, .live-preview-section, .live-epg-section');
  if (livePreview) {
    if (key === 'ArrowLeft') {
      const activeChannel = document.querySelector<HTMLElement>('.live-channel-list .active-channel.focusable-item:not([disabled])')
        || document.querySelector<HTMLElement>('.live-channel-list .focusable-item:not([disabled])');
      if (activeChannel && isFocusable(activeChannel)) return activeChannel;
    }
    if (key === 'ArrowDown') return focusableSibling(current, true);
    if (key === 'ArrowUp') return focusableSibling(current, false) || topNavTarget();
  }
  const rawPageBack = sideMenu ? sideShell?.querySelector<HTMLElement>('.page-back-row .focusable-item') : null;
  const pageBack = rawPageBack && isFocusable(rawPageBack) && rawPageBack.getClientRects().length > 0 ? rawPageBack : null;
  const parentalPage = !current.closest('.modal-content, .player-overlay')
    ? current.closest('.parental-page') : null;
  if (parentalPage && !current.closest('.catalog-grid')) return parentalDpadTarget(parentalPage, current, key, pageBack || null, sideMenu);
  const activationPage = !current.closest('.modal-content, .player-overlay, .catalog-grid') ? current.closest('.activation-page, .adult-page') : null;
  if (activationPage) {
    if (key === 'ArrowLeft') return sideMenu || pageBack || current;
    if (key === 'ArrowRight') return current;
    if (current.classList.contains('activation-page__diagnostic')) {
      const remaining = key === 'ArrowDown' ? current.scrollHeight - current.clientHeight - current.scrollTop : current.scrollTop;
      if (remaining > 1) {
        current.scrollTop += (key === 'ArrowDown' ? 1 : -1) * Math.max(40, current.clientHeight * .7);
        return current;
      }
    }
    const controls = activationControls(activationPage), index = controls.indexOf(current);
    return controls[index + (key === 'ArrowDown' ? 1 : -1)]
      || (key === 'ArrowUp' ? pageBack || topNavTarget() || sideMenu : null) || current;
  }
  if (pageBack && key === 'ArrowUp' && current.closest('.filter-bar, .hero-actions, .detail-hero-wide .detail-actions')) return pageBack;
  if (sideMenu && current.closest('.page-back-row')) {
    if (key === 'ArrowUp') return topNavTarget() || current;
    if (key === 'ArrowDown') {
      const content = sideShell?.querySelector('.app-content');
      const parental = content?.querySelector('.parental-page');
      if (parental) return parentalEntry(parental) || current;
      const activation = content?.querySelector('.activation-page, .adult-page');
      if (activation) return activationControls(activation)[0] || current;
      return (content ? pageHeroControls(content)[0] : null) || current;
    }
    if (key === 'ArrowLeft') return focusableSibling(current, false) || sideMenu;
    if (key === 'ArrowRight') return focusableSibling(current, true) || current;
  }
  // Episode actions can move horizontally when a resume notice is present.
  // Follow the mounted series hierarchy instead of comparing their geometry.
  const detail = !current.closest('.modal-content, .player-overlay') ? current.closest('.detail-page--wide') : null;
  const detailTabs = detail?.querySelector('.series-detail-tabs');
  if (detail && current.closest('.detail-hero-wide .detail-actions')) {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const controls = pageHeroControls(detail), index = controls.indexOf(current);
      return controls[index + (key === 'ArrowRight' ? 1 : -1)] || (key === 'ArrowLeft' ? sideMenu : null) || current;
    }
    if (key === 'ArrowUp') return pageBack || topNavTarget() || sideMenu || current;
  }
  if (detail && detailTabs) {
    const selectedTab = detailTabs.querySelector<HTMLElement>('.focusable-item[aria-selected="true"]:not([disabled])')
      || detailTabs.querySelector<HTMLElement>('.focusable-item:not([disabled])');
    const selectedSeason = detail.querySelector<HTMLElement>('.season-selector-tabs .active.focusable-item:not([disabled])')
      || detail.querySelector<HTMLElement>('.season-selector-tabs .focusable-item:not([disabled])');
    const episodes = Array.from(detail.querySelectorAll('.episodes-list .episode-card .focusable-item:not([disabled])')).filter(isFocusable);
    if (current.closest('.detail-hero-wide .detail-actions') && key === 'ArrowDown') return selectedTab || current;
    if (current.closest('.series-detail-tabs')) {
      if (key === 'ArrowLeft') return focusableSibling(current, false) || sideMenu || current;
      if (key === 'ArrowRight') return focusableSibling(current, true) || current;
      if (key === 'ArrowUp') return pageHeroTarget(current) || pageBack || sideMenu || current;
      if (key === 'ArrowDown') return selectedSeason || episodes[0]
        || detail.querySelector<HTMLElement>('.series-detail-panel .media-card:not([disabled])')
        || detail.querySelector<HTMLElement>('.series-detail-panel .focusable-item:not([disabled])') || current;
    }
    if (current.closest('.season-selector-tabs')) {
      if (key === 'ArrowUp') return selectedTab || pageHeroTarget(current) || current;
      if (key === 'ArrowDown') return episodes[0] || current;
      if (key === 'ArrowRight') return focusableSibling(current, true) || current;
      if (key === 'ArrowLeft') return focusableSibling(current, false) || sideMenu || current;
    }
    if (current.closest('.episodes-list')) {
      const index = episodes.indexOf(current);
      if (key === 'ArrowUp') return episodes[index - 1] || selectedSeason || selectedTab || pageHeroTarget(current) || current;
      if (key === 'ArrowDown') return episodes[index + 1] || current;
      if (key === 'ArrowLeft') return sideMenu || current;
      if (key === 'ArrowRight') return current;
    }
    if (current.closest('.series-detail-panel') && !current.closest('.media-rail')) {
      if (key === 'ArrowUp') return selectedTab || pageHeroTarget(current) || current;
      if (key === 'ArrowLeft') return sideMenu || current;
      if (key === 'ArrowRight' || key === 'ArrowDown') return current;
    }
    if (key === 'ArrowUp' && current.closest('.series-detail-panel .media-rail')) {
      return adjacentRailTarget(current, false) || selectedTab || pageHeroTarget(current) || current;
    }
  }
  // Category overview: the row action must be reachable without geometry scans.
  if (current.classList.contains('rail-view-all')) {
    const rail = current.closest('.media-rail');
    if (key === 'ArrowDown') return rail?rememberedRailCard(rail):null;
    if (key === 'ArrowLeft') return sideMenu || rail?.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])') || null;
    if (key === 'ArrowUp') {
      return adjacentRailTarget(current, false, false) || pageHeroTarget(current) || topNavTarget() || sideMenu || null;
    }
  }
  // 1. FAST-PATH: Trilhas Horizontais de Mídia (.media-rail-track)
  const railTrack = current.closest<HTMLElement>('.media-rail-track');
  if (railTrack) {
    if (key === 'ArrowRight') {
      const next = focusableSibling(current, true);
      if (next) return next;
      if (railTrack.dataset.infiniteLoop === 'true') {
        const mainItems = Array.from(railTrack.querySelectorAll<HTMLElement>('.focusable-item')).filter(isFocusable);
        const firstMain = mainItems[0] || null;
        if (firstMain && firstMain !== current) {
          const cycleW = Number(railTrack.dataset.infiniteCycleWidth || 0);
          if (cycleW > 0) {
            railTrack.dataset.dpadAnimating = 'true';
            railTrack.scrollLeft = Math.max(0, railTrack.scrollLeft - cycleW);
          }
          return firstMain;
        }
      }
      return null;
    }
    if (key === 'ArrowLeft') {
      const prev = focusableSibling(current, false);
      if (prev) return prev;
      if (railTrack.dataset.infiniteLoop === 'true') {
        const mainItems = Array.from(railTrack.querySelectorAll<HTMLElement>('.focusable-item')).filter(isFocusable);
        const lastMain = mainItems[mainItems.length - 1] || null;
        if (lastMain && lastMain !== current) {
          const cycleW = Number(railTrack.dataset.infiniteCycleWidth || 0);
          if (cycleW > 0) {
            railTrack.dataset.dpadAnimating = 'true';
            railTrack.scrollLeft = railTrack.scrollLeft + cycleW;
          }
          return lastMain;
        }
      }
      return sideMenu;
    }

    if (key === 'ArrowDown') {
      return adjacentRailTarget(current, true, false);
    }

    if (key === 'ArrowUp') {
      const currentRail = current.closest('.media-rail');
      if (currentRail) {
        const viewAll = currentRail.querySelector<HTMLElement>('.rail-view-all');
        if (isFocusable(viewAll)) return viewAll;
        const previous = adjacentRailTarget(current, false, false);
        if (previous) return previous;

        // Não há rail anterior: subida para o Hero ou Header
        const heroBtn = pageHeroTarget(current);
        if (heroBtn && isFocusable(heroBtn)) return heroBtn;

        const tvTop = topNavTarget();
        if (tvTop) return tvTop;

        const headerActive = document.querySelector<HTMLElement>('.header-nav .nav-link.active');
        if (headerActive && isFocusable(headerActive)) return headerActive;

        const headerFirst = document.querySelector<HTMLElement>('.header-nav .focusable-item:not([disabled])');
        if (headerFirst && isFocusable(headerFirst)) return headerFirst;
      }
      return null;
    }
  }

  // 0. FAST-PATH: Prime Video TV top bar (.tv-top-nav)
  const tvTopNav = current.closest('.tv-top-nav');
  if (tvTopNav) {
    const items = Array.from(tvTopNav.querySelectorAll<HTMLElement>('.focusable-item')).filter(isFocusable);
    const idx = items.indexOf(current);
    if (key === 'ArrowRight') return idx >= 0 && idx + 1 < items.length ? items[idx + 1] : current;
    if (key === 'ArrowLeft') {
      if (idx > 0) return items[idx - 1];
      const railMenu = document.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn')
        || document.querySelector<HTMLElement>('.tv-side-rail .focusable-item');
      return railMenu && isFocusable(railMenu) ? railMenu : current;
    }
    if (key === 'ArrowUp') return current;
    if (key === 'ArrowDown') {
      if (previousContent?.isConnected && isFocusable(previousContent) && !previousContent.closest('.tv-top-nav, .tv-side-rail') && previousContent.getClientRects().length > 0) {
        return previousContent;
      }
      const searchFilter = document.querySelector<HTMLElement>('.search-page-container .filter-chip[aria-selected="true"]:not([disabled])')
        || document.querySelector<HTMLElement>('.search-page-container .filter-chip:not([disabled])');
      if (searchFilter && isFocusable(searchFilter)) return searchFilter;
      const heroBtn = document.querySelector<HTMLElement>('.hero-actions .focusable-item:not([disabled]), .detail-hero-wide .focusable-item:not([disabled])');
      if (heroBtn && isFocusable(heroBtn)) return heroBtn;
      const firstRailCard = document.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])');
      if (firstRailCard && isFocusable(firstRailCard)) return firstRailCard;
      const firstMain = document.querySelector<HTMLElement>('main .focusable-item:not([disabled])');
      if (firstMain && isFocusable(firstMain)) return firstMain;
    }
    return null;
  }

  // 2. FAST-PATH: Header / Navegação Superior (.header-nav, .app-header)
  const headerNav = current.closest('.header-nav, .app-header');
  if (headerNav) {
    if (sideShell) {
      const panel = sideShell.querySelector('.app-header');
      const items = Array.from(panel?.querySelectorAll('.focusable-item') || []).filter(isFocusable);
      const index = items.indexOf(current);
      if (key === 'ArrowUp') return index > 0 ? items[index - 1] : null;
      if (key === 'ArrowDown') return index >= 0 && index + 1 < items.length ? items[index + 1] : null;
      if (key === 'ArrowLeft') return null;
      const content = sideShell.querySelector('.app-content');
      const parental = content?.querySelector('.parental-page');
      if (parental) return previousContent && parentalControls(parental).includes(previousContent)
        ? previousContent : parentalEntry(parental) || pageBack || current;
      if (previousContent?.isConnected && isFocusable(previousContent) && content?.contains(previousContent)
        && previousContent.getClientRects().length > 0) return previousContent;
      const activation = content?.querySelector('.activation-page, .adult-page');
      if (activation) return activationControls(activation)[0] || pageBack || current;
      return content?.querySelector<HTMLElement>('[data-dpad-region="live-categories"] .active-group.focusable-item:not([disabled])')
        || content?.querySelector<HTMLElement>('[data-dpad-region="live-categories"] .focusable-item:not([disabled])')
        || (content ? pageHeroControls(content)[0] : null)
        || content?.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])')
        || content?.querySelector<HTMLElement>('main .focusable-item:not([disabled])')
        || content?.querySelector<HTMLElement>(':scope > :not(.page-back-row) .focusable-item:not([disabled])')
        || content?.querySelector<HTMLElement>('.focusable-item:not([disabled])') || null;
    }
    const items = Array.from(headerNav.querySelectorAll('.focusable-item')).filter(isFocusable);
    const idx = items.indexOf(current);

    if (key === 'ArrowRight') {
      if (idx >= 0 && idx + 1 < items.length) {
        return items[idx + 1];
      }
      return null;
    }

    if (key === 'ArrowLeft') {
      if (idx > 0) {
        return items[idx - 1];
      }
      return null;
    }

    if (key === 'ArrowDown') {
      const heroBtn = document.querySelector<HTMLElement>('.hero-actions .focusable-item:not([disabled]), .detail-hero-wide .focusable-item:not([disabled])');
      if (heroBtn && isFocusable(heroBtn)) return heroBtn;

      const firstRailCard = document.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])');
      if (firstRailCard && isFocusable(firstRailCard)) return firstRailCard;

      const firstMain = document.querySelector<HTMLElement>('main .focusable-item:not([disabled])');
      if (firstMain && isFocusable(firstMain)) return firstMain;
    }
    return null;
  }

  // 3. FAST-PATH: Hero Banner (.hero-banner)
  if (current.closest('.hero-banner')) {
    if (key === 'ArrowUp') {
      const tvTopActive = document.querySelector<HTMLElement>('.tv-top-nav .nav-link.active')
        || document.querySelector<HTMLElement>('.tv-top-nav .nav-link[data-nav-view="home"]');
      if (tvTopActive && isFocusable(tvTopActive)) return tvTopActive;
      if (sideShell) return current;
      const headerActive = document.querySelector<HTMLElement>('.header-nav .nav-link.active');
      if (headerActive && isFocusable(headerActive)) return headerActive;

      const headerFirst = document.querySelector<HTMLElement>('.header-nav .focusable-item:not([disabled])');
      if (headerFirst && isFocusable(headerFirst)) return headerFirst;
    }

    if (key === 'ArrowDown') {
      const firstRailCard = document.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])');
      if (firstRailCard && isFocusable(firstRailCard)) return firstRailCard;
      const firstGridCard = document.querySelector<HTMLElement>('.catalog-grid .focusable-item:not([disabled])');
      if (firstGridCard && isFocusable(firstGridCard)) return firstGridCard;
    }
  }

  // 4. FAST-PATH: Grade de Catálogo (.catalog-grid)
  const grid = current.closest('.catalog-grid');
  if (grid) {
    let navigation = grids.get(grid);
    if (!navigation) {
      const cards = Array.from(grid.querySelectorAll<HTMLElement>('.focusable-item:not([disabled]):not([aria-hidden="true"])')).filter(isFocusable);
      const template = window.getComputedStyle(grid).gridTemplateColumns;
      const fallbackColumns = window.innerWidth >= 1280 ? 6 : window.innerWidth >= 1024 ? 5 : window.innerWidth >= 640 ? 4 : 2;
      const columns = template && template !== 'none' ? template.trim().split(/\s+/).length : fallbackColumns;
      navigation = { cards, columns };
      grids.set(grid, navigation);
    }
    const { cards, columns } = navigation;
    const index = cards.indexOf(current);

    if (index >= 0) {
      if (key === 'ArrowRight' && index + 1 < cards.length) {
        return cards[index + 1];
      }
      if (key === 'ArrowLeft') {
        if (sideMenu && index % columns === 0) return sideMenu;
        if (index - 1 >= 0) return cards[index - 1];
      }
      if (key === 'ArrowDown') {
        if (index + columns < cards.length) {
          return cards[index + columns];
        }
        const loadMore = document.querySelector<HTMLElement>('.btn-load-more.focusable-item');
        if (loadMore && isFocusable(loadMore)) return loadMore;
      }
      if (key === 'ArrowUp') {
        if (index - columns >= 0) {
          return cards[index - columns];
        }
        const heroBtn = pageHeroTarget(current);
        if (heroBtn && isFocusable(heroBtn)) return heroBtn;
        const firstFilter = document.querySelector<HTMLElement>('.filter-bar .focusable-item');
        if (firstFilter && isFocusable(firstFilter)) return firstFilter;
        if (pageBack && isFocusable(pageBack)) return pageBack;
        const tvTop = topNavTarget();
        if (tvTop) return tvTop;

        const headerFirst = document.querySelector<HTMLElement>('.header-nav .focusable-item');
        if (headerFirst && isFocusable(headerFirst)) return headerFirst;
      }
    }
  }

  // 5. FALLBACK: Busca Espacial Escopada (modais, formulários, telas avulsas)
  const scope = current.closest('.modal-content, .player-overlay, main')
    || (sideShell ? current.closest('.app-content') : null) || document.body;
  const currentRect = current.getBoundingClientRect();
  const cX = currentRect.left + currentRect.width / 2;
  const cY = currentRect.top + currentRect.height / 2;

  const candidates = Array.from(
    scope.querySelectorAll<HTMLElement>('.focusable-item:not([disabled]):not([aria-hidden="true"])')
  );

  let best: HTMLElement | null = null;
  let bestDist = Infinity;

  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    if (cand === current) continue;

    const r = cand.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const tX = r.left + r.width / 2;
    const tY = r.top + r.height / 2;
    const dx = tX - cX;
    const dy = tY - cY;

    let valid = false;
    if (key === 'ArrowRight' && dx > 10 && Math.abs(dy) <= Math.abs(dx) * 1.5) valid = true;
    else if (key === 'ArrowLeft' && dx < -10 && Math.abs(dy) <= Math.abs(dx) * 1.5) valid = true;
    else if (key === 'ArrowDown' && dy > 10 && Math.abs(dx) <= Math.abs(dy) * 1.5) valid = true;
    else if (key === 'ArrowUp' && dy < -10 && Math.abs(dx) <= Math.abs(dy) * 1.5) valid = true;

    if (valid) {
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        bestDist = dist;
        best = cand;
      }
    }
  }

  return best
    || (key === 'ArrowUp' && current.closest('.app-content') && !current.closest('.modal-content, .player-overlay') ? topNavTarget() : null)
    || (key === 'ArrowLeft' && current.closest('.app-content') ? sideMenu : null);
}

export function useDpadNavigation(options: UseDpadNavigationOptions = {}): void {
  const { onBack, enabled = true, autoFocusFirst = true } = options;
  const previousContentRef = useRef<HTMLElement | null>(null);
  const gridsRef = useRef(new WeakMap<Element, GridNavigation>());
  const gridsDirtyRef = useRef(false);
  const scrollFrameRef = useRef(0);
  const smoothAnimRef = useRef(0);
  const scrollContainerCacheRef = useRef<{ root: HTMLElement | null; container: HTMLElement | null }>({ root: null, container: null });

  useEffect(() => {
    if (!enabled) return;
    const invalidate = () => {
      gridsDirtyRef.current = true;
      scrollContainerCacheRef.current = { root: null, container: null };
    };
    const observer = new MutationObserver(invalidate);
    // Only watch structural DOM changes (childList) — never class/style attribute churn on document.body.
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', invalidate);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', invalidate);
      invalidate();
      if (scrollFrameRef.current) cancelAnimationFrame(scrollFrameRef.current);
      if (smoothAnimRef.current) cancelAnimationFrame(smoothAnimRef.current);
      scrollFrameRef.current = 0;
      smoothAnimRef.current = 0;
      previousContentRef.current = null;
    };
  }, [enabled]);

  const scheduleScroll = useCallback((target: HTMLElement, key: Direction, current: HTMLElement | null) => {
    if (scrollFrameRef.current) cancelAnimationFrame(scrollFrameRef.current);
    if (smoothAnimRef.current) {
      cancelAnimationFrame(smoothAnimRef.current);
      smoothAnimRef.current = 0;
    }
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = 0;
      if (!target.isConnected || document.activeElement !== target) return;
      if (target.closest('.tv-top-nav, .tv-side-rail')) {
        if (current?.closest('.hero-banner, .home-hero-carousel')) {
          window.scrollTo({ top: 0, left: window.scrollX, behavior: 'auto' });
        }
        return;
      }
      // Virtual keyboard / filter sidebar on Fire TV Search must never scroll the whole page.
      if (target.closest('.search-page-top, .search-tv-keyboard-panel, .search-filters-bar, .search-vk-grid, .search-vk-history')) {
        return;
      }
      const sideShell = target.closest('.app-shell--side-nav');
      if (sideShell && target.closest('.app-header')) {
        const panel = target.closest<HTMLElement>('.app-header')!;
        const bounds = panel.getBoundingClientRect(), rect = target.getBoundingClientRect();
        if (rect.top < bounds.top + 6) panel.scrollTop -= bounds.top + 6 - rect.top;
        else if (rect.bottom > bounds.bottom - 6) panel.scrollTop += rect.bottom - bounds.bottom + 6;
        return;
      }
      const pageHero = target.closest<HTMLElement>('.home-page .hero-banner, .movies-page .hero-banner, .series-page .hero-banner, .home-collection-page .hero-banner, .category-collection-page .hero-banner')
        || (!target.closest('.modal-content, .player-overlay') ? target.closest<HTMLElement>('.detail-page--wide .detail-hero-wide') : null);
      if (pageHero?.closest('.home-collection-page, .category-collection-page')) {
        window.scrollTo({ top: 0, left: window.scrollX, behavior: 'auto' });
        return;
      }
      if (pageHero && target.closest('.app-shell--fire-stick, .app-shell--prime-tv')) {
        // Keep the top of the Hero cleanly below the fixed .tv-top-nav so its top rounded corners are never clipped.
        window.scrollTo({ top: 0, left: window.scrollX, behavior: 'auto' });
        return;
      }
      const track = target.closest<HTMLElement>('.media-rail-track');
      const animateTrackScrollLeft = (el: HTMLElement, desiredLeft: number, durationMs = 170) => {
        const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
        const clamped = Math.max(0, Math.min(maxLeft, Math.round(desiredLeft)));
        const startLeft = el.scrollLeft;
        const delta = clamped - startLeft;
        const prevRaf = Number(el.dataset.dpadScrollRaf || 0);
        if (prevRaf) cancelAnimationFrame(prevRaf);
        if (Math.abs(delta) < 2) {
          el.scrollLeft = clamped;
          delete el.dataset.dpadAnimating;
          delete el.dataset.dpadScrollRaf;
          return;
        }
        el.dataset.dpadAnimating = 'true';
        const t0 = performance.now();
        const step = (now: number) => {
          if (!el.isConnected) return;
          const p = Math.min(1, (now - t0) / durationMs);
          const eased = 1 - Math.pow(1 - p, 3);
          el.scrollLeft = startLeft + delta * eased;
          if (p < 1) {
            el.dataset.dpadScrollRaf = String(requestAnimationFrame(step));
          } else {
            el.scrollLeft = clamped;
            delete el.dataset.dpadAnimating;
            delete el.dataset.dpadScrollRaf;
          }
        };
        el.dataset.dpadScrollRaf = String(requestAnimationFrame(step));
      };
      const computeAnchoredTrackLeft = (el: HTMLElement, item: HTMLElement): number | null => {
        if (el.classList.contains('top10-brazil-track')) {
          // Prime Video Top 10: keep focused rank card anchored at the leading focus slot while cards slide behind it all the way to #10
          return Math.max(0, item.offsetLeft - 8);
        }
        if (el.classList.contains('category-carousel-track')) {
          // Category carousels: anchor focused category cleanly at the leading edge right under the rail title while cards loop infinitely
          return Math.max(0, item.offsetLeft - 4);
        }
        return null;
      };
      if ((key === 'ArrowLeft' || key === 'ArrowRight') && track && current?.closest('.media-rail-track') === track) {
        if(document.documentElement.dataset.cardInput==='dpad'&&track.hasAttribute('data-card-dpad-ready'))return;
        const anchoredLeft = computeAnchoredTrackLeft(track, target);
        if (anchoredLeft !== null) {
          animateTrackScrollLeft(track, anchoredLeft, 170);
          return;
        }
        const bounds = track.getBoundingClientRect(), rect = target.getBoundingClientRect();
        if (rect.left < bounds.left + 6) track.scrollLeft -= bounds.left + 6 - rect.left;
        else if (rect.right > bounds.right - 6) track.scrollLeft += rect.right - bounds.right + 6;
        return;
      }
      if (sideShell && current?.closest('.app-header')) {
        target.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        const verticalTrack = target.closest<HTMLElement>('.media-rail-track');
        if (verticalTrack) {
          const anchoredLeft = computeAnchoredTrackLeft(verticalTrack, target);
          if (anchoredLeft !== null) {
            verticalTrack.scrollLeft = Math.max(0, Math.min(Math.max(0, verticalTrack.scrollWidth - verticalTrack.clientWidth), Math.round(anchoredLeft)));
          } else {
            const tBounds = verticalTrack.getBoundingClientRect();
            const itemRect = target.getBoundingClientRect();
            if (itemRect.width > 0 && tBounds.width > 0) {
              if (itemRect.left < tBounds.left + 4) {
                verticalTrack.scrollLeft = Math.max(0, verticalTrack.scrollLeft - (tBounds.left + 6 - itemRect.left));
              } else if (itemRect.right > tBounds.right - 4) {
                verticalTrack.scrollLeft += itemRect.right - tBounds.right + 6;
              }
            }
          }
        }
        const isVirtualizedFireTv = Boolean(target.closest('[data-virtualized-rails="true"]'));
        const alignVertical = () => {
          if (!target.isConnected || document.activeElement !== target) return;
          const focusAnchor = (target.closest<HTMLElement>('.media-rail, .episode-card') || target);
          const topNav = document.querySelector<HTMLElement>('.tv-top-nav');
          const topOffset = topNav ? Math.max(0, topNav.getBoundingClientRect().bottom) : 0;
          const rect = focusAnchor.getBoundingClientRect();
          const cardRect = target.getBoundingClientRect();
          const vh = window.innerHeight || 540;
          const safeTopMargin = topOffset + 10;
          const safeBottomMargin = Math.max(safeTopMargin + 40, vh - 8);
          const visibleHeight = Math.max(200, vh - topOffset);
          const desiredCenter = topOffset + visibleHeight / 2;
          const currentCenter = rect.top + rect.height / 2;
          let delta = currentCenter - desiredCenter;

          const minElemTop = Math.min(rect.top, cardRect.top);
          if (minElemTop - delta < safeTopMargin) {
            delta = minElemTop - safeTopMargin;
          }
          if (cardRect.bottom - delta > safeBottomMargin) {
            const bottomDelta = cardRect.bottom - safeBottomMargin;
            if (minElemTop - bottomDelta >= safeTopMargin) {
              delta = bottomDelta;
            }
          }
          if (Math.abs(delta) < 2) return;

          const mainRoot = focusAnchor.closest<HTMLElement>('main');
          let scrollContainer: HTMLElement | null = null;
          if (mainRoot && scrollContainerCacheRef.current.root === mainRoot) {
            const cached = scrollContainerCacheRef.current.container;
            if (!cached || cached.isConnected) scrollContainer = cached;
          } else {
            let cur = focusAnchor.parentElement;
            while (cur) {
              const oy = getComputedStyle(cur).overflowY;
              if ((oy === 'auto' || oy === 'scroll') && cur.scrollHeight > cur.clientHeight + 2) {
                scrollContainer = cur;
                break;
              }
              cur = cur.parentElement;
            }
            if (mainRoot) scrollContainerCacheRef.current = { root: mainRoot, container: scrollContainer };
          }

          const startTop = scrollContainer ? scrollContainer.scrollTop : window.scrollY;
          const maxTop = scrollContainer
            ? Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight)
            : Math.max(0, (document.documentElement.scrollHeight || document.body.scrollHeight) - vh);
          const targetTop = Math.min(maxTop, Math.max(0, startTop + delta));
          const distance = targetTop - startTop;
          if (Math.abs(distance) < 2) return;

          const behavior: ScrollBehavior = isVirtualizedFireTv ? 'auto' : 'smooth';
          if (scrollContainer) {
            scrollContainer.scrollTo({ top: targetTop, behavior });
          } else {
            window.scrollTo({ top: targetTop, left: window.scrollX, behavior });
          }
        };

        alignVertical();
        if (isVirtualizedFireTv) {
          // One post-commit verification frame guarantees alignment if a remounting rail above settled in the same render.
          smoothAnimRef.current = requestAnimationFrame(() => {
            smoothAnimRef.current = 0;
            alignVertical();
          });
        }
      } else {
        target.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
      }
    });
  }, []);

  // Release a departed page; one remembered control must not retain its DOM tree.
  useEffect(() => {
    if (previousContentRef.current && !previousContentRef.current.isConnected) previousContentRef.current = null;
  });

  // Foco inicial rápido
  useEffect(() => {
    if (!enabled || !autoFocusFirst) return;

    const timer = setTimeout(() => {
      const active = document.activeElement;
      const isAlreadyFocused = active && active.classList.contains('focusable-item');

      if (!isAlreadyFocused) {
        const first =
          topNavTarget() ||
          document.querySelector<HTMLElement>('.header-nav .nav-link.active') ||
          document.querySelector<HTMLElement>('.hero-actions .focusable-item:not([disabled])') ||
          document.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])') ||
          document.querySelector<HTMLElement>('.focusable-item:not([disabled]):not([aria-hidden="true"])');
        first?.focus({ preventScroll: true });
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [enabled, autoFocusFirst]);

  // Manipulador de teclas direcionais de altíssimo desempenho
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled || event.defaultPrevented) return;

      const { key } = event;

      // 1. Back / Escape
      if (key === 'Escape' || (key === 'Backspace' && !(event.target instanceof HTMLInputElement))) {
        if (onBack) {
          event.preventDefault();
          onBack();
          return;
        }
      }

      // 2. DPAD_CENTER / Enter / Espaço
      if (key === 'Enter' || (event as any).keyCode === 23 || key === ' ') {
        const active = document.activeElement as HTMLElement;
        // Preserve the trusted native activation/IME and spaces in a PUK.
        // The parental editor separately rejects implicit submission from inputs.
        if (active instanceof HTMLInputElement && active.type !== 'checkbox'
          && active.closest('.parental-page, .parental-dialog')) return;
        if (active && active.classList.contains('focusable-item')) {
          active.click();
          event.preventDefault();
          return;
        }
      }

      // 3. Teclas direcionais
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        return;
      }

      const focused = document.activeElement as HTMLElement | null;
      if ((key === 'ArrowLeft' || key === 'ArrowRight') && focused?.closest('.app-shell--side-nav, .parental-dialog')
        && (focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement || focused.isContentEditable)) {
        return;
      }

      // Interrompe imediatamente o scroll nativo concorrente do WebView!
      event.preventDefault();

      if(!acceptDpadRepeat(event))return;

      const active = document.activeElement as HTMLElement | null;
      let current = isFocusable(active) ? active : null;

      if (!current) {
        const parentalDialog = document.querySelector('.parental-dialog[open]');
        const fallback =
          (parentalDialog ? parentalEntry(parentalDialog) : null) ||
          document.querySelector<HTMLElement>('.header-nav .nav-link.active') ||
          document.querySelector<HTMLElement>('.media-rail-track .focusable-item:not([disabled])') ||
          document.querySelector<HTMLElement>('.focusable-item:not([disabled])');
        if (fallback) {
          fallback.focus({ preventScroll: true });
          scheduleScroll(fallback, key as Direction, null);
        }
        return;
      }

      const sideShell = current.closest('.app-shell--side-nav');
      if (sideShell && current.closest('.app-content') && !current.closest('.modal-content, .player-overlay')) {
        previousContentRef.current = current;
      }
      if (gridsDirtyRef.current) {
        gridsRef.current = new WeakMap();
        gridsDirtyRef.current = false;
      }
      const target = findNextDpadTarget(current, key as Direction, previousContentRef.current, gridsRef.current);
      if (target) {
        rememberSearchResult(current);
        target.focus({ preventScroll: true });
        scheduleScroll(target, key as Direction, current);
      }
    },
    [enabled, onBack, scheduleScroll]
  );

  useEffect(() => {
    const handleHeroFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.closest('.app-shell--fire-stick')
        || !(target.closest('.home-page .hero-banner, .movies-page .hero-banner, .series-page .hero-banner, .home-collection-page .hero-banner, .category-collection-page .hero-banner')
          || (!target.closest('.modal-content, .player-overlay') && target.closest('.detail-page--wide .detail-hero-wide')))) return;
      scheduleScroll(target, 'ArrowUp', null);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('focusin', handleHeroFocus);
    return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('focusin', handleHeroFocus); };
  }, [handleKeyDown, scheduleScroll]);
}
