import {
  Children, cloneElement, createContext, isValidElement, useCallback, useContext, useId, useRef, useState,
  type HTMLAttributes, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode,
} from 'react';
import { cx } from '../utils/cx';
import { useStrings } from '../i18n';

interface PanelSpec { defaultSize: number; minSize: number; maxSize: number }
interface Ctx {
  direction: 'horizontal' | 'vertical';
  sizes: number[];
  specs: PanelSpec[];
  ids: string[];
  resize: (handle: number, delta: number) => void;
  setBefore: (handle: number, size: number) => void;
  reset: (handle: number) => void;
  root: React.MutableRefObject<HTMLDivElement | null>;
}
const PanelsCtx = createContext<Ctx | null>(null);

export interface ResizablePanelsProps extends HTMLAttributes<HTMLDivElement> {
  /** horizontal = 좌우로 나눔 (기본), vertical = 위아래 */
  direction?: 'horizontal' | 'vertical';
  /** 크기가 바뀔 때 (%, 패널 순서대로) */
  onLayout?: (sizes: number[]) => void;
  children: ReactNode;
}

/**
 * 크기 조절 패널 묶음 (Figma: Resizable). 자식은 Panel · Handle · Panel … 순서.
 * 크기는 %, min · max, 손잡이 더블클릭이면 기본 크기로. 손잡이: ← → (세로 ↑ ↓) 2%씩, Home/End = min/max.
 */
export function ResizablePanels({ direction = 'horizontal', onLayout, className, children, ...rest }: ResizablePanelsProps) {
  const root = useRef<HTMLDivElement | null>(null);
  const uid = useId();
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<Record<string, unknown>>[];
  const panels = items.filter((c) => c.type === ResizablePanel);
  const specs: PanelSpec[] = panels.map((p) => ({
    defaultSize: (p.props.defaultSize as number | undefined) ?? 100 / panels.length,
    minSize: (p.props.minSize as number | undefined) ?? 10,
    maxSize: (p.props.maxSize as number | undefined) ?? 90,
  }));
  const ids = panels.map((p, i) => (p.props.id as string | undefined) ?? `${uid}-p${i}`);
  const [sizes, setSizes] = useState<number[]>(() => specs.map((s) => s.defaultSize));
  const onLayoutRef = useRef(onLayout);
  onLayoutRef.current = onLayout;

  const apply = useCallback((next: number[]) => { setSizes(next); onLayoutRef.current?.(next); }, []);
  // handle k는 패널 k와 k+1 사이. 앞 패널을 delta만큼 키우고 뒤 패널을 그만큼 줄인다 (두 패널의 min · max 안에서)
  const resize = useCallback((k: number, delta: number) => {
    setSizes((cur) => {
      const a = cur[k], b = cur[k + 1], sa = specs[k], sb = specs[k + 1];
      if (a === undefined || b === undefined) return cur;
      const lo = Math.max(sa.minSize - a, b - sb.maxSize);
      const hi = Math.min(sa.maxSize - a, b - sb.minSize);
      const d = Math.max(lo, Math.min(hi, delta));
      if (d === 0) return cur;
      const next = cur.slice();
      next[k] = +(a + d).toFixed(3);
      next[k + 1] = +(b - d).toFixed(3);
      onLayoutRef.current?.(next);
      return next;
    });
  }, [specs]);
  const setBefore = useCallback((k: number, size: number) => resize(k, size - sizes[k]), [resize, sizes]);
  const reset = useCallback((k: number) => {
    const next = sizes.slice();
    const total = sizes[k] + sizes[k + 1];
    next[k] = specs[k].defaultSize;
    next[k + 1] = total - specs[k].defaultSize;
    apply(next);
  }, [sizes, specs, apply]);

  let pi = 0;
  let hi = 0;
  const content = items.map((c) => {
    if (c.type === ResizablePanel) { const i = pi++; return cloneElement(c, { key: ids[i], __index: i } as Record<string, unknown>); }
    if (c.type === ResizeHandle) { const i = hi++; return cloneElement(c, { key: `h${i}`, __index: i } as Record<string, unknown>); }
    return c;
  });
  return (
    <PanelsCtx.Provider value={{ direction, sizes, specs, ids, resize, setBefore, reset, root }}>
      <div ref={root} className={cx('ult-resizable', className)} data-direction={direction} {...rest}>{content}</div>
    </PanelsCtx.Provider>
  );
}

export interface ResizablePanelProps extends HTMLAttributes<HTMLDivElement> {
  /** 처음 크기 (%) */
  defaultSize?: number;
  /** 최소 (%, 기본 10) */
  minSize?: number;
  /** 최대 (%, 기본 90) */
  maxSize?: number;
  children?: ReactNode;
}

/** 패널 하나 (Figma: Resizable · Panel). 넘치면 스크롤 */
export function ResizablePanel({ defaultSize: _d, minSize: _mi, maxSize: _ma, className, style, children, ...rest }: ResizablePanelProps) {
  const ctx = useContext(PanelsCtx);
  const index = (rest as { __index?: number }).__index ?? 0;
  delete (rest as { __index?: number }).__index;
  const size = ctx?.sizes[index] ?? 50;
  return (
    <div id={ctx?.ids[index]} className={cx('ult-resizable__panel', 'ult-scroll', className)} style={{ flex: `${size} 1 0px`, ...style }} {...rest}>
      {children}
    </div>
  );
}

export interface ResizeHandleProps extends HTMLAttributes<HTMLDivElement> {
  /** 접근성 이름 (기본 "크기 조절") */
  'aria-label'?: string;
}

/**
 * 손잡이 (Figma: Resizable · Handle). 보이는 선 1px border/subtle, 잡는 영역 8.
 * Hover · 드래그 · 포커스 = 2px border/focus. role="separator" + aria-valuenow(앞 패널 %).
 */
export function ResizeHandle({ className, 'aria-label': labelProp, ...rest }: ResizeHandleProps) {
  const t = useStrings();
  const label = labelProp ?? t.resize;
  const ctx = useContext(PanelsCtx);
  const k = (rest as { __index?: number }).__index ?? 0;
  delete (rest as { __index?: number }).__index;
  const [dragging, setDragging] = useState(false);
  const last = useRef(0);
  if (!ctx) throw new Error('ResizeHandle은 <ResizablePanels> 안에서 써야 해요.');
  const horizontal = ctx.direction === 'horizontal';
  const before = ctx.sizes[k] ?? 0;
  const spec = ctx.specs[k];

  const total = () => {
    const r = ctx.root.current?.getBoundingClientRect();
    return Math.max(1, (horizontal ? r?.width : r?.height) ?? 1);
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    last.current = horizontal ? e.clientX : e.clientY;
    setDragging(true);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const pos = horizontal ? e.clientX : e.clientY;
    const d = ((pos - last.current) / total()) * 100;
    if (d !== 0) { ctx.resize(k, d); last.current = pos; }
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dec = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const inc = horizontal ? 'ArrowRight' : 'ArrowDown';
    if (e.key === dec) ctx.resize(k, -2);
    else if (e.key === inc) ctx.resize(k, 2);
    else if (e.key === 'Home') ctx.setBefore(k, spec.minSize);
    else if (e.key === 'End') ctx.setBefore(k, spec.maxSize);
    else if (e.key === 'Enter') ctx.reset(k);
    else return;
    e.preventDefault();
  };
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      aria-controls={ctx.ids[k]}
      aria-valuenow={Math.round(before)}
      aria-valuemin={spec?.minSize}
      aria-valuemax={spec?.maxSize}
      className={cx('ult-resize-handle', className)}
      data-dragging={dragging || undefined}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onDoubleClick={() => ctx.reset(k)}
      onKeyDown={onKey}
      {...rest}
    />
  );
}
