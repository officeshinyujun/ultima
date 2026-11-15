import {
  useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject,
} from 'react';
import { X } from 'lucide-react';
import { cx } from '../utils/cx';
import { Portal, useControllable } from '../utils/overlay';
import { IconButton } from '../primitives/Button';
import { useStrings } from '../i18n';

// ───────────────────────── 창 쌓기 순서 (여러 창 중 맨 앞 = 마지막)
const stack: string[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
function bringToFront(id: string) {
  const i = stack.indexOf(id);
  if (i === stack.length - 1 && i >= 0) return;
  if (i >= 0) stack.splice(i, 1);
  stack.push(id);
  emit();
}
function dropWindow(id: string) {
  const i = stack.indexOf(id);
  if (i >= 0) { stack.splice(i, 1); emit(); }
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** 창의 z-index 시작값 — 페이지 위, 팝오버(1000) · 모달(900)보다 아래 */
const Z_BASE = 800;

export interface WindowPosition { x: number; y: number }

export interface WindowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  children?: ReactNode;
  /** 아래 버튼 줄 (오른쪽 정렬) */
  footer?: ReactNode;
  /** 제목 줄 오른쪽, 닫기 앞 (IconButton sm 등) */
  actions?: ReactNode;
  /** 처음 위치 (화면 좌표). 없으면 가운데 약간 위 */
  defaultPosition?: WindowPosition;
  position?: WindowPosition;
  onPositionChange?: (p: WindowPosition) => void;
  /** 기본 360 */
  width?: number;
  /** 없으면 내용 높이 (resizable로 끌면 고정) */
  height?: number;
  /** 오른쪽 아래 12px 손잡이로 크기 조절 */
  resizable?: boolean;
  /** 기본 240 */
  minWidth?: number;
  /** 기본 160 */
  minHeight?: number;
  closeLabel?: string;
  /** 창 안에 포커스가 있을 때 Esc로 닫기 (기본 true) */
  closeOnEscape?: boolean;
  /** 열릴 때 포커스할 요소 (기본: 창 자체) */
  initialFocus?: RefObject<HTMLElement | null>;
  className?: string;
}

const EDGE = 8;

/**
 * 모달이 아닌 도구 창 (Figma: Window). 배경 막 없음 · 포커스를 가두지 않음 · 여러 개를 동시에 띄울 수 있고, 누른 창이 맨 앞으로 온다.
 * surface-2 + border/default + radius/lg + Shadow/500. 제목 줄 40을 끌어 옮기고(화면 밖으로는 못 나감), resizable이면 오른쪽 아래로 크기 조절.
 * 창 안에서 Esc → 닫기, 닫힐 때 포커스가 창 안에 있었으면 연 곳으로 돌려준다. role="dialog" aria-modal="false".
 */
export function Window({
  open, onOpenChange, title, children, footer, actions, defaultPosition, position, onPositionChange, width = 360, height,
  resizable, minWidth = 240, minHeight = 160, closeLabel, closeOnEscape = true, initialFocus, className,
}: WindowProps) {
  const t = useStrings();
  const uid = useId();
  const titleId = `${uid}-title`;
  const panel = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useControllable<WindowPosition | null>(position, defaultPosition ?? null, onPositionChange as ((p: WindowPosition | null) => void) | undefined);
  const [size, setSize] = useState<{ w: number; h: number | undefined }>({ w: width, h: height });
  useEffect(() => { setSize((s) => ({ w: width, h: height ?? s.h })); }, [width, height]);
  const top = useSyncExternalStore(subscribe, () => stack[stack.length - 1], () => undefined);
  const z = useSyncExternalStore(subscribe, () => Z_BASE + Math.max(0, stack.indexOf(uid)), () => Z_BASE);

  // 연 요소는 렌더 중에 잡는다 — 안쪽 autoFocus가 레이아웃 효과보다 먼저 포커스를 가져가므로
  const opener = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && typeof document !== 'undefined') opener.current = document.activeElement as HTMLElement | null;
  wasOpen.current = open;

  // 열 때: 맨 앞으로 + 위치 정하기 + 포커스. 닫힐 때: 창 안에 포커스가 있었으면 연 곳으로
  useLayoutEffect(() => {
    if (!open) return;
    const prev = opener.current;
    bringToFront(uid);
    const el = panel.current;
    if (el && !pos) {
      const w = el.offsetWidth, h = el.offsetHeight;
      setPos({ x: Math.round(Math.max(EDGE, (window.innerWidth - w) / 2)), y: Math.round(Math.max(EDGE, (window.innerHeight - h) / 2 - window.innerHeight * 0.1)) });
    }
    requestAnimationFrame(() => {
      if (initialFocus?.current) initialFocus.current.focus({ preventScroll: true });
      else if (!panel.current?.contains(document.activeElement)) panel.current?.focus({ preventScroll: true }); // 안쪽 autoFocus는 그대로
    });
    return () => {
      const inside = panel.current?.contains(document.activeElement) || document.activeElement === document.body;
      dropWindow(uid);
      if (inside && prev && prev.isConnected) prev.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const clampPos = useCallback((x: number, y: number): WindowPosition => {
    const el = panel.current;
    const w = el?.offsetWidth ?? size.w, h = el?.offsetHeight ?? 0;
    return {
      x: Math.round(Math.min(Math.max(x, EDGE), Math.max(EDGE, window.innerWidth - w - EDGE))),
      y: Math.round(Math.min(Math.max(y, EDGE), Math.max(EDGE, window.innerHeight - h - EDGE))),
    };
  }, [size.w]);

  // 화면 크기가 바뀌면 다시 안으로
  useEffect(() => {
    if (!open) return;
    const onResize = () => { if (pos) { const c = clampPos(pos.x, pos.y); if (c.x !== pos.x || c.y !== pos.y) setPos(c); } };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open, pos, clampPos, setPos]);

  // ── 제목 줄 끌기
  const moving = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const onBarDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, a, input, select, textarea, [role="button"]')) return;
    const r = panel.current!.getBoundingClientRect();
    moving.current = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  const onBarMove = (e: PointerEvent<HTMLDivElement>) => {
    const m = moving.current;
    if (!m || m.id !== e.pointerId) return;
    setPos(clampPos(e.clientX - m.dx, e.clientY - m.dy));
  };
  const onBarUp = (e: PointerEvent<HTMLDivElement>) => { if (moving.current?.id === e.pointerId) moving.current = null; };

  // ── 크기 조절
  const resizing = useRef<{ id: number; x: number; y: number; w: number; h: number } | null>(null);
  const onGripDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const r = panel.current!.getBoundingClientRect();
    resizing.current = { id: e.pointerId, x: e.clientX, y: e.clientY, w: r.width, h: r.height };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  const onGripMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = resizing.current;
    if (!r || r.id !== e.pointerId || !pos) return;
    const maxW = window.innerWidth - pos.x - EDGE, maxH = window.innerHeight - pos.y - EDGE;
    setSize({
      w: Math.round(Math.min(maxW, Math.max(minWidth, r.w + e.clientX - r.x))),
      h: Math.round(Math.min(maxH, Math.max(minHeight, r.h + e.clientY - r.y))),
    });
  };
  const onGripUp = (e: PointerEvent<HTMLDivElement>) => { if (resizing.current?.id === e.pointerId) resizing.current = null; };

  if (!open) return null;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    // 창 안(DOM)에서 누른 Esc만 — 창 안 버튼이 연 메뉴(포털)의 Esc는 그 메뉴가 처리
    if (e.key === 'Escape' && closeOnEscape && panel.current?.contains(e.target as Node) && !e.defaultPrevented) {
      e.stopPropagation();
      onOpenChange(false);
    }
  };

  return (
    <Portal>
      <div
        ref={panel}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx('ult-window', className)}
        data-front={top === uid || undefined}
        data-resizable={resizable || undefined}
        style={{
          left: pos?.x ?? -9999, top: pos?.y ?? -9999, width: size.w, height: size.h, zIndex: z,
          minWidth: resizable ? minWidth : undefined, minHeight: resizable && size.h ? minHeight : undefined,
        }}
        onKeyDown={onKey}
        onPointerDownCapture={() => bringToFront(uid)}
        onFocusCapture={() => bringToFront(uid)}
      >
        <div className="ult-window__bar" onPointerDown={onBarDown} onPointerMove={onBarMove} onPointerUp={onBarUp} onPointerCancel={onBarUp}>
          <h2 id={titleId} className="ult-window__title">{title}</h2>
          {actions && <div className="ult-window__actions">{actions}</div>}
          <IconButton className="ult-window__close" size="sm" icon={<X />} aria-label={closeLabel ?? t.close} onClick={() => onOpenChange(false)} />
        </div>
        <div className="ult-window__body">{children}</div>
        {footer && <div className="ult-window__footer">{footer}</div>}
        {resizable && (
          <div className="ult-window__grip" aria-hidden onPointerDown={onGripDown} onPointerMove={onGripMove} onPointerUp={onGripUp} onPointerCancel={onGripUp} />
        )}
      </div>
    </Portal>
  );
}
