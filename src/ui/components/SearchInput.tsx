/**
 * Xandeflix Prebuilt — SearchInput Component (Gate G7 / TV-SEARCH-KEYBOARD-01)
 *
 * Campo de texto focável compatível com teclado, mouse, touch e D-pad TV.
 * Em Fire TV / Fire Stick e TV Box, exibe teclado virtual integrado na lateral
 * esquerda para manter os resultados de busca visíveis em tempo real sem abrir
 * o IME nativo sobre a tela.
 */

import React, { useRef, useEffect, useState } from 'react';
import { devicePresentationStore } from '../device-presentation.ts';

interface SearchInputProps {
  query: string;
  onChange: (query: string) => void;
  onClear?: () => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
  disabled?: boolean;
  historyVersion?: number;
  tabletLayout?: boolean;
}

export const TV_VIRTUAL_KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ['a', 'b', 'c', 'd', 'e', 'f'],
  ['g', 'h', 'i', 'j', 'k', 'l'],
  ['m', 'n', 'o', 'p', 'q', 'r'],
  ['s', 't', 'u', 'v', 'w', 'x'],
  ['y', 'z', '1', '2', '3', '4'],
  ['5', '6', '7', '8', '9', '0'],
];

/**
 * Ativa o teclado virtual lateral exclusivamente em Fire TV / Fire Stick e TV Box.
 * Celular, Tablet e demais perfis mantêm o campo de busca padrão.
 */
export function isVirtualKeyboardSearchDevice(
  model: string | null | undefined = typeof document !== 'undefined' ? document.documentElement?.dataset?.deviceModel : undefined,
  presentation: string | null | undefined = typeof document !== 'undefined' ? document.documentElement?.dataset?.devicePresentation : undefined,
): boolean {
  const normalizedPresentation = (presentation || '').toLowerCase();
  if (normalizedPresentation === 'phone' || normalizedPresentation === 'tablet') return false;
  const normalizedModel = (model || '').toLowerCase();
  return normalizedModel === 'fire_tv' || normalizedModel === 'android_box';
}

export const TV_SEARCH_HISTORY_KEY = 'xandeflix.tv-search-history.v2';
export const TV_SEARCH_HISTORY_MAX = 5;

export function readTvSearchHistory(storage: Pick<Storage, 'getItem'> | undefined = typeof window !== 'undefined' ? window.localStorage : undefined): string[] {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(TV_SEARCH_HISTORY_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length >= 2)
      .map(item => item.trim())
      .slice(0, TV_SEARCH_HISTORY_MAX);
  } catch {
    return [];
  }
}

export function recordTvSearchHistory(
  rawTerm: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = typeof window !== 'undefined' ? window.localStorage : undefined,
): string[] {
  const term = rawTerm.trim();
  const current = readTvSearchHistory(storage);
  if (term.length < 2) return current;
  const lower = term.toLowerCase();
  const next = [term, ...current.filter(item => item.toLowerCase() !== lower)].slice(0, TV_SEARCH_HISTORY_MAX);
  try {
    storage?.setItem(TV_SEARCH_HISTORY_KEY, JSON.stringify(next));
  } catch { /* Storage quota or private mode; keep in-memory state. */ }
  return next;
}

/**
 * Mapeia botões de mídia de controles remotos (Fire Stick, TV Box e outros)
 * para atalhos de digitação no teclado virtual de busca:
 * - Avançar (Fast Forward): insere espaço
 * - Retroceder (Rewind): apaga 1 caractere
 */
export function resolveVirtualKeyboardMediaShortcut(
  event: { key?: string; code?: string; keyCode?: number },
): 'SPACE' | 'BACKSPACE' | null {
  const key = event.key || '';
  const code = event.code || '';
  const keyCode = event.keyCode ?? 0;
  if (
    key === 'MediaFastForward' ||
    key === 'FastFwd' ||
    code === 'MediaFastForward' ||
    keyCode === 228 ||
    keyCode === 90
  ) {
    return 'SPACE';
  }
  if (
    key === 'MediaRewind' ||
    key === 'Rewind' ||
    code === 'MediaRewind' ||
    keyCode === 227 ||
    keyCode === 89
  ) {
    return 'BACKSPACE';
  }
  return null;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  query,
  onChange,
  onClear,
  onSubmit,
  autoFocus = true,
  disabled = false,
  historyVersion = 0,
  tabletLayout = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const firstKeyRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const queryRef = useRef(query);
  queryRef.current = query;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [useVirtualKeyboard, setUseVirtualKeyboard] = useState<boolean>(() => isVirtualKeyboardSearchDevice());
  const [history, setHistory] = useState<string[]>(() => readTvSearchHistory());

  useEffect(() => {
    const sync = () => {
      const storeModel = devicePresentationStore.readModel()?.toLowerCase();
      const storePres = devicePresentationStore.read()?.toLowerCase();
      const domModel = typeof document !== 'undefined' ? document.documentElement?.dataset?.deviceModel : undefined;
      const domPres = typeof document !== 'undefined' ? document.documentElement?.dataset?.devicePresentation : undefined;
      setUseVirtualKeyboard(isVirtualKeyboardSearchDevice(domModel || storeModel, domPres || storePres));
    };
    sync();
    return devicePresentationStore.subscribe(sync);
  }, []);

  useEffect(() => {
    if (!autoFocus || disabled) return;
    if (useVirtualKeyboard) {
      firstKeyRef.current?.focus();
    } else if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus, disabled, useVirtualKeyboard]);

  useEffect(() => {
    if (!useVirtualKeyboard || disabled) return;
    const onWindowKeyDown = (e: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      const page = panel.closest<HTMLElement>('.search-page-container');
      if (!page || page.hidden || page.getAttribute('aria-hidden') === 'true') return;
      if (document.querySelector('.modal-content, .player-overlay')) return;
      const shortcut = resolveVirtualKeyboardMediaShortcut(e);
      if (!shortcut) return;
      e.preventDefault();
      e.stopPropagation();
      const current = queryRef.current;
      if (shortcut === 'SPACE') {
        if (current.length > 0 && !current.endsWith(' ')) onChangeRef.current(current + ' ');
      } else if (shortcut === 'BACKSPACE') {
        if (current.length > 0) onChangeRef.current(current.slice(0, -1));
      }
    };
    window.addEventListener('keydown', onWindowKeyDown, true);
    return () => window.removeEventListener('keydown', onWindowKeyDown, true);
  }, [useVirtualKeyboard, disabled]);

  useEffect(() => {
    if (!useVirtualKeyboard) return;
    setHistory(readTvSearchHistory());
  }, [useVirtualKeyboard, historyVersion]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (onSubmit) {
        onSubmit();
      }
    }
  };

  if (useVirtualKeyboard) {
    const appendChar = (ch: string) => {
      if (disabled) return;
      if (ch === ' ' && (query.length === 0 || query.endsWith(' '))) return;
      onChange(query + ch);
    };
    const backspace = () => {
      if (disabled || query.length === 0) return;
      onChange(query.slice(0, -1));
    };
    const clearAll = () => {
      if (disabled || query.length === 0) return;
      if (onClear) onClear();
      else onChange('');
    };
    const handleVirtualContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        appendChar(e.key);
      }
    };

    return (
      <div
        ref={panelRef}
        className="search-tv-keyboard-panel"
        data-search-virtual-keyboard="true"
        onKeyDown={handleVirtualContainerKeyDown}
      >
        <div
          className="search-input-wrapper search-tv-query-box"
          role="status"
          aria-live="polite"
          aria-label={query ? `Texto da busca: ${query}` : 'Campo de busca vazio'}
        >
          <span className="search-icon" aria-hidden="true">🔍</span>
          <span className="search-tv-query-field">
            {query ? (
              <span className="search-tv-query-text">
                {query}
                {!disabled && <span className="search-tv-query-cursor" aria-hidden="true" />}
              </span>
            ) : (
              <>
                {!disabled && <span className="search-tv-query-cursor" aria-hidden="true" />}
                <span className="search-tv-query-placeholder" aria-hidden="true">
                  Digite no teclado abaixo...
                </span>
              </>
            )}
          </span>
        </div>

        <div className="search-vk-grid" role="group" aria-label="Teclado virtual de busca">
          <button
            type="button"
            className="focusable-item search-vk-key search-vk-key--action"
            data-vk-row="0"
            data-vk-col="0"
            data-vk-key=" "
            disabled={disabled}
            onClick={() => appendChar(' ')}
            aria-label="Espaço"
          >
            ␣ Espaço
          </button>
          <button
            type="button"
            className="focusable-item search-vk-key search-vk-key--action"
            data-vk-row="0"
            data-vk-col="2"
            data-vk-key="BACKSPACE"
            disabled={disabled}
            onClick={backspace}
            aria-label="Apagar caractere"
          >
            ⌫ Apagar
          </button>
          <button
            type="button"
            className="focusable-item search-vk-key search-vk-key--action"
            data-vk-row="0"
            data-vk-col="4"
            data-vk-key="CLEAR"
            disabled={disabled}
            onClick={clearAll}
            aria-label="Limpar busca"
          >
            Limpar
          </button>

          {TV_VIRTUAL_KEYBOARD_ROWS.map((row, rowIdx) =>
            row.map((char, colIdx) => (
              <button
                key={char}
                ref={rowIdx === 0 && colIdx === 0 ? firstKeyRef : undefined}
                type="button"
                className="focusable-item search-vk-key"
                data-vk-row={String(rowIdx + 1)}
                data-vk-col={String(colIdx)}
                data-vk-key={char}
                disabled={disabled}
                onClick={() => appendChar(char)}
                aria-label={`Letra ${char}`}
              >
                {char}
              </button>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div className="search-vk-history" role="group" aria-label="Pesquisas recentes">
            <div className="search-vk-history-title">Pesquisas recentes</div>
            <div className="search-vk-history-list">
              {history.map((term, idx) => (
                <button
                  key={term.toLowerCase()}
                  type="button"
                  className="focusable-item search-vk-history-item"
                  data-vk-history-index={String(idx)}
                  disabled={disabled}
                  onClick={() => {
                    onChange(term);
                    setHistory(recordTvSearchHistory(term));
                  }}
                  aria-label={`Buscar novamente por ${term}`}
                >
                  <span className="search-vk-history-icon" aria-hidden="true">↺</span>
                  <span className="search-vk-history-text">{term}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tabletLayout) {
    return (
      <div className="search-input-wrapper search-input-wrapper--tablet">
        {query.length > 0 && onClear ? (
          <button
            type="button"
            className="focusable-item search-tablet-leading-btn"
            onClick={onClear}
            aria-label="Voltar e limpar busca"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        ) : (
          <span className="search-icon search-icon--tablet" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
        )}
        <input
          ref={inputRef}
          id="search-query-input"
          type="text"
          className="focusable-item search-input search-input--tablet"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Pesquise por ator, título..."
          disabled={disabled}
          autoComplete="off"
          spellCheck="false"
          aria-label="Pesquise por ator, título"
        />
        {query.length > 0 && onClear && (
          <button
            type="button"
            className="focusable-item search-clear-btn search-clear-btn--tablet"
            onClick={onClear}
            aria-label="Limpar texto de busca"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="search-input-wrapper">
      <span className="search-icon" aria-hidden="true">🔍</span>
      <input
        ref={inputRef}
        id="search-query-input"
        type="text"
        className="focusable-item search-input"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Buscar filmes, séries, gêneros..."
        disabled={disabled}
        autoComplete="off"
        spellCheck="false"
        aria-label="Campo de busca de filmes e séries"
      />
      {query.length > 0 && onClear && (
        <button
          type="button"
          className="focusable-item search-clear-btn"
          onClick={onClear}
          aria-label="Limpar texto de busca"
        >
          ✕
        </button>
      )}
    </div>
  );
};
