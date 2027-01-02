/**
 * Xandeflix Prebuilt — Virtualized Manager Table & List
 *
 * Componente reutilizável de virtualização vertical para tabelas e listas
 * administrativas (GATE XANDEFLIX-MANAGER-TABLE-VIRTUALIZATION-01):
 * - Zero dependências externas (preserva bundle, contratos canônicos e harnesses Node).
 * - Renderização convencional automática abaixo do threshold (padrão: 40 itens).
 * - Suporte a alturas variáveis e expansão inline multi-<tr> (ex.: Inspecionar cliente/licença/fonte).
 * - Cabeçalhos fixos (sticky <thead>) e alinhamento nativo de colunas (<table>/<colgroup>).
 * - Compatível com desktop, tablet e smartphone (incluindo modo card <= 820px).
 * - Preserva acessibilidade (aria-rowcount, aria-rowindex), foco e navegação por teclado.
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

export interface VirtualWindowParams {
  itemKeys: readonly string[];
  scrollTop: number;
  viewportHeight: number;
  estimatedItemHeight: number;
  measuredHeights: ReadonlyMap<string, number>;
  overscan?: number;
  virtualizeThreshold?: number;
}

export interface VirtualWindowResult {
  virtualized: boolean;
  startIndex: number;
  endIndex: number;
  topSpacerHeight: number;
  bottomSpacerHeight: number;
  totalHeight: number;
}

export const DEFAULT_VIRTUALIZE_THRESHOLD = 40;
export const DEFAULT_OVERSCAN = 8;

/**
 * Calcula a janela visível (startIndex..endIndex) e alturas de spacer top/bottom
 * com busca binária O(log N) sobre o vetor de offsets acumulados.
 * Função pura e determinística, testável diretamente em Node.
 */
export function computeVirtualWindow(params: VirtualWindowParams): VirtualWindowResult {
  const {
    itemKeys,
    scrollTop,
    viewportHeight,
    estimatedItemHeight,
    measuredHeights,
    overscan = DEFAULT_OVERSCAN,
    virtualizeThreshold = DEFAULT_VIRTUALIZE_THRESHOLD,
  } = params;

  const count = itemKeys.length;
  const safeEst = Math.max(24, estimatedItemHeight || 60);

  if (count === 0) {
    return {
      virtualized: false,
      startIndex: 0,
      endIndex: -1,
      topSpacerHeight: 0,
      bottomSpacerHeight: 0,
      totalHeight: 0,
    };
  }

  if (count <= virtualizeThreshold) {
    let total = 0;
    for (let i = 0; i < count; i++) {
      total += measuredHeights.get(itemKeys[i]) ?? safeEst;
    }
    return {
      virtualized: false,
      startIndex: 0,
      endIndex: count - 1,
      topSpacerHeight: 0,
      bottomSpacerHeight: 0,
      totalHeight: total,
    };
  }

  // Vetor de offsets acumulados (length = count + 1)
  const offsets = new Float64Array(count + 1);
  for (let i = 0; i < count; i++) {
    const h = measuredHeights.get(itemKeys[i]);
    offsets[i + 1] = offsets[i] + (h !== undefined && h > 0 ? h : safeEst);
  }
  const totalHeight = offsets[count];
  const safeViewport = Math.max(200, viewportHeight || 600);
  const clampedScroll = Math.max(0, Math.min(scrollTop, Math.max(0, totalHeight - safeViewport)));

  // Busca binária para o primeiro item cujo fundo ultrapassa clampedScroll
  let lo = 0;
  let hi = count - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid + 1] <= clampedScroll) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const firstVisible = lo;

  // Busca binária para o último item cujo topo está antes de clampedScroll + safeViewport
  const viewportBottom = clampedScroll + safeViewport;
  lo = firstVisible;
  hi = count - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if (offsets[mid] < viewportBottom) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  const lastVisible = lo;

  const startIndex = Math.max(0, firstVisible - overscan);
  const endIndex = Math.min(count - 1, lastVisible + overscan);
  const topSpacerHeight = offsets[startIndex];
  const bottomSpacerHeight = Math.max(0, totalHeight - offsets[endIndex + 1]);

  return {
    virtualized: true,
    startIndex,
    endIndex,
    topSpacerHeight,
    bottomSpacerHeight,
    totalHeight,
  };
}

export interface VirtualizedManagerTableProps<T> {
  items: readonly T[];
  getRowKey: (item: T, index: number) => string;
  colCount: number;
  header: React.ReactNode;
  colgroup?: React.ReactNode;
  renderItem: (item: T, index: number) => React.ReactNode;
  tableClassName?: string;
  tableStyle?: React.CSSProperties;
  containerClassName?: string;
  containerStyle?: React.CSSProperties;
  estimatedRowHeight?: number;
  overscan?: number;
  virtualizeThreshold?: number;
  maxHeight?: string;
  ariaLabel?: string;
  /** Chave ou contador que muda quando expansões inline alteram a altura das linhas */
  layoutVersion?: string | number | null;
}

export function VirtualizedManagerTable<T>({
  items,
  getRowKey,
  colCount,
  header,
  colgroup,
  renderItem,
  tableClassName,
  tableStyle,
  containerClassName,
  containerStyle,
  estimatedRowHeight = 62,
  overscan = DEFAULT_OVERSCAN,
  virtualizeThreshold = DEFAULT_VIRTUALIZE_THRESHOLD,
  maxHeight = 'min(68dvh, 720px)',
  ariaLabel,
  layoutVersion,
}: VirtualizedManagerTableProps<T>): React.JSX.Element {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const measuredHeightsRef = useRef<Map<string, number>>(new Map());
  const rafRef = useRef<number | null>(null);

  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(640);
  const [measureTick, setMeasureTick] = useState(0);

  const itemKeys = useMemo(
    () => items.map((item, idx) => getRowKey(item, idx)),
    [items, getRowKey]
  );

  const shouldVirtualize = items.length > virtualizeThreshold;

  const win = useMemo(
    () =>
      computeVirtualWindow({
        itemKeys,
        scrollTop,
        viewportHeight,
        estimatedItemHeight: estimatedRowHeight,
        measuredHeights: measuredHeightsRef.current,
        overscan,
        virtualizeThreshold,
      }),
    // measureTick força recálculo quando alturas medidas mudam
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemKeys, scrollTop, viewportHeight, estimatedRowHeight, overscan, virtualizeThreshold, measureTick]
  );

  // Ajusta scrollTop se o conjunto filtrado encolheu abaixo da posição atual
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !shouldVirtualize) return;
    const maxScroll = Math.max(0, win.totalHeight - viewportHeight);
    if (el.scrollTop > maxScroll + estimatedRowHeight) {
      el.scrollTop = 0;
      setScrollTop(0);
    }
  }, [items.length, shouldVirtualize, win.totalHeight, viewportHeight, estimatedRowHeight]);

  // Observa altura do container de scroll
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const updateHeight = () => {
      const h = el.clientHeight;
      if (h > 0) setViewportHeight(h);
    };
    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [shouldVirtualize]);

  // Mede alturas reais dos itens visíveis (suporta múltiplos <tr> por item, ex.: expansão inline)
  const measureVisibleRows = useCallback(() => {
    const tbody = tbodyRef.current;
    if (!tbody || !shouldVirtualize) return;
    const heightsByKey = new Map<string, number>();
    const rows = tbody.children;
    for (let i = 0; i < rows.length; i++) {
      const tr = rows[i] as HTMLElement;
      const key = tr.getAttribute('data-vrow-key');
      if (!key) continue;
      const h = tr.getBoundingClientRect().height;
      if (h > 0) {
        heightsByKey.set(key, (heightsByKey.get(key) || 0) + h);
      }
    }
    let changed = false;
    heightsByKey.forEach((h, key) => {
      const prev = measuredHeightsRef.current.get(key);
      if (prev === undefined || Math.abs(prev - h) > 1.5) {
        measuredHeightsRef.current.set(key, h);
        changed = true;
      }
    });
    if (changed) {
      setMeasureTick((t) => t + 1);
    }
  }, [shouldVirtualize]);

  useLayoutEffect(() => {
    measureVisibleRows();
  }, [measureVisibleRows, win.startIndex, win.endIndex, layoutVersion, items]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const nextTop = e.currentTarget.scrollTop;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      setScrollTop(nextTop);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const visibleSlice = useMemo(() => {
    if (items.length === 0 || win.endIndex < win.startIndex) return [];
    const out: Array<{ item: T; index: number; key: string }> = [];
    for (let i = win.startIndex; i <= win.endIndex; i++) {
      out.push({ item: items[i], index: i, key: itemKeys[i] });
    }
    return out;
  }, [items, itemKeys, win.startIndex, win.endIndex]);

  const mergedContainerStyle: React.CSSProperties = shouldVirtualize
    ? { maxHeight, ...containerStyle }
    : { ...containerStyle };

  return (
    <div
      ref={scrollRef}
      className={`mgr-vtable-scroll${shouldVirtualize ? ' mgr-vtable-scroll--active' : ''}${containerClassName ? ` ${containerClassName}` : ''}`}
      style={mergedContainerStyle}
      onScroll={shouldVirtualize ? handleScroll : undefined}
      data-virtualized={shouldVirtualize ? 'true' : 'false'}
      data-total-rows={items.length}
      data-rendered-rows={visibleSlice.length}
    >
      <table
        className={tableClassName}
        style={tableStyle}
        aria-label={ariaLabel}
        aria-rowcount={items.length + 1}
      >
        {colgroup}
        <thead className={shouldVirtualize ? 'mgr-vtable-sticky-head' : undefined}>{header}</thead>
        <tbody ref={tbodyRef}>
          {win.virtualized && win.topSpacerHeight > 0 && (
            <tr className="mgr-vtable-spacer-row" aria-hidden="true">
              <td colSpan={colCount} style={{ height: `${Math.round(win.topSpacerHeight)}px`, padding: 0, border: 'none' }} />
            </tr>
          )}
          {visibleSlice.map(({ item, index, key }) => {
            const rendered = renderItem(item, index);
            return (
              <React.Fragment key={key}>
                {attachVirtualRowKey(rendered, key, index + 2)}
              </React.Fragment>
            );
          })}
          {win.virtualized && win.bottomSpacerHeight > 0 && (
            <tr className="mgr-vtable-spacer-row" aria-hidden="true">
              <td colSpan={colCount} style={{ height: `${Math.round(win.bottomSpacerHeight)}px`, padding: 0, border: 'none' }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Propaga data-vrow-key e aria-rowindex nos elementos <tr> diretos (ou dentro de React.Fragment)
 * retornados por renderItem, permitindo medição automática mesmo com múltiplas linhas por registro.
 */
function attachVirtualRowKey(node: React.ReactNode, key: string, ariaRowIndex: number): React.ReactNode {
  if (!React.isValidElement(node)) return node;
  if (node.type === React.Fragment) {
    const children = React.Children.map((node.props as { children?: React.ReactNode }).children, (child, childIdx) =>
      attachVirtualRowKey(child, key, childIdx === 0 ? ariaRowIndex : -1)
    );
    return <React.Fragment>{children}</React.Fragment>;
  }
  if (typeof node.type === 'string' && node.type === 'tr') {
    const extra: Record<string, unknown> = { 'data-vrow-key': key };
    if (ariaRowIndex > 0 && (node.props as Record<string, unknown>)['aria-rowindex'] === undefined) {
      extra['aria-rowindex'] = ariaRowIndex;
    }
    return React.cloneElement(node as React.ReactElement<Record<string, unknown>>, extra);
  }
  return node;
}

export interface VirtualizedManagerListProps<T> {
  items: readonly T[];
  getItemKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  estimatedItemHeight?: number;
  overscan?: number;
  virtualizeThreshold?: number;
  maxHeight?: string;
  gapPx?: number;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

export function VirtualizedManagerList<T>({
  items,
  getItemKey,
  renderItem,
  estimatedItemHeight = 120,
  overscan = 6,
  virtualizeThreshold = DEFAULT_VIRTUALIZE_THRESHOLD,
  maxHeight = 'min(68dvh, 720px)',
  gapPx = 10,
  className,
  style,
  ariaLabel,
}: VirtualizedManagerListProps<T>): React.JSX.Element {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const measuredHeightsRef = useRef<Map<string, number>>(new Map());
  const rafRef = useRef<number | null>(null);

  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(640);
  const [measureTick, setMeasureTick] = useState(0);

  const itemKeys = useMemo(
    () => items.map((item, idx) => getItemKey(item, idx)),
    [items, getItemKey]
  );

  const shouldVirtualize = items.length > virtualizeThreshold;

  const win = useMemo(
    () =>
      computeVirtualWindow({
        itemKeys,
        scrollTop,
        viewportHeight,
        estimatedItemHeight: estimatedItemHeight + gapPx,
        measuredHeights: measuredHeightsRef.current,
        overscan,
        virtualizeThreshold,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemKeys, scrollTop, viewportHeight, estimatedItemHeight, gapPx, overscan, virtualizeThreshold, measureTick]
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !shouldVirtualize) return;
    const maxScroll = Math.max(0, win.totalHeight - viewportHeight);
    if (el.scrollTop > maxScroll + estimatedItemHeight) {
      el.scrollTop = 0;
      setScrollTop(0);
    }
  }, [items.length, shouldVirtualize, win.totalHeight, viewportHeight, estimatedItemHeight]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const updateHeight = () => {
      const h = el.clientHeight;
      if (h > 0) setViewportHeight(h);
    };
    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [shouldVirtualize]);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner || !shouldVirtualize) return;
    let changed = false;
    const children = inner.children;
    for (let i = 0; i < children.length; i++) {
      const el = children[i] as HTMLElement;
      const key = el.getAttribute('data-vlist-key');
      if (!key) continue;
      const h = el.getBoundingClientRect().height + gapPx;
      const prev = measuredHeightsRef.current.get(key);
      if (h > 0 && (prev === undefined || Math.abs(prev - h) > 1.5)) {
        measuredHeightsRef.current.set(key, h);
        changed = true;
      }
    }
    if (changed) setMeasureTick((t) => t + 1);
  }, [shouldVirtualize, win.startIndex, win.endIndex, items, gapPx]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const nextTop = e.currentTarget.scrollTop;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      setScrollTop(nextTop);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const visibleSlice = useMemo(() => {
    if (items.length === 0 || win.endIndex < win.startIndex) return [];
    const out: Array<{ item: T; index: number; key: string }> = [];
    for (let i = win.startIndex; i <= win.endIndex; i++) {
      out.push({ item: items[i], index: i, key: itemKeys[i] });
    }
    return out;
  }, [items, itemKeys, win.startIndex, win.endIndex]);

  return (
    <div
      ref={scrollRef}
      role="list"
      aria-label={ariaLabel}
      className={`mgr-vlist-scroll${shouldVirtualize ? ' mgr-vlist-scroll--active' : ''}${className ? ` ${className}` : ''}`}
      style={shouldVirtualize ? { maxHeight, ...style } : style}
      onScroll={shouldVirtualize ? handleScroll : undefined}
      data-virtualized={shouldVirtualize ? 'true' : 'false'}
      data-total-rows={items.length}
      data-rendered-rows={visibleSlice.length}
    >
      {win.virtualized && win.topSpacerHeight > 0 && (
        <div aria-hidden="true" style={{ height: `${Math.round(win.topSpacerHeight)}px`, flexShrink: 0 }} />
      )}
      <div ref={innerRef} style={{ display: 'flex', flexDirection: 'column', gap: `${gapPx}px` }}>
        {visibleSlice.map(({ item, index, key }) => (
          <div key={key} role="listitem" data-vlist-key={key}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>
      {win.virtualized && win.bottomSpacerHeight > 0 && (
        <div aria-hidden="true" style={{ height: `${Math.round(win.bottomSpacerHeight)}px`, flexShrink: 0 }} />
      )}
    </div>
  );
}
