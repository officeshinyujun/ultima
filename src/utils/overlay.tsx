import {
  useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type MutableRefObject, type ReactNode, type Ref, type RefCallback,
} from 'react';
import { createPortal } from 'react-dom';

// ───────────────────────── 위치 계산 (Tooltip · Popover · DropdownMenu 공용)
export type Placement = 'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
type Side = 'top' | 'bottom' | 'left' | 'right';
const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

export interface Position { x: number; y: number; placement: Placement }

/** anchor 옆에 floating을 두는 fixed 좌표. 화면 밖으로 나가면 반대쪽으로 뒤집고, 가장자리 8px 안으로 밀어 넣는다 */
export function computePosition(anchor: DOMRect, fw: number, fh: number, placement: Placement, offset = 6, pad = 8): Position {
  const vw = window.innerWidth, vh = window.innerHeight;
  const calc = (p: Placement) => {
    const [side, align] = p.split('-') as [Side, 'start' | 'end' | undefined];
    let x = 0, y = 0;
    if (side === 'top' || side === 'bottom') {
      y = side === 'top' ? anchor.top - fh - offset : anchor.bottom + offset;
      x = align === 'start' ? anchor.left : align === 'end' ? anchor.right - fw : anchor.left + anchor.width / 2 - fw / 2;
    } else {
      x = side === 'left' ? anchor.left - fw - offset : anchor.right + offset;
      y = anchor.top + anchor.height / 2 - fh / 2;
    }
    return { x, y, side, align };
  };
  let r = calc(placement);
  const overflow = (q: typeof r) =>
    (q.side === 'top' && q.y < pad) || (q.side === 'bottom' && q.y + fh > vh - pad) ||
    (q.side === 'left' && q.x < pad) || (q.side === 'right' && q.x + fw > vw - pad);
  let final = placement;
  if (overflow(r)) {
    const flipped = (OPPOSITE[r.side] + (r.align ? '-' + r.align : '')) as Placement;
    const f = calc(flipped);
    if (!overflow(f)) { r = f; final = flipped; }
  }
  return {
    x: Math.round(Math.min(Math.max(r.x, pad), vw - fw - pad)),
    y: Math.round(Math.min(Math.max(r.y, pad), vh - fh - pad)),
    placement: final,
  };
}

/** 열려 있는 동안 스크롤 · 리사이즈 · 크기 변화에 맞춰 위치를 다시 계산 */
export function useAnchoredPosition(
  open: boolean,
  anchor: MutableRefObject<HTMLElement | null>,
  floating: MutableRefObject<HTMLElement | null>,
  placement: Placement,
  offset = 6,
): Position {
  const [pos, setPos] = useState<Position>({ x: -9999, y: -9999, placement });
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const a = anchor.current, f = floating.current;
      if (!a || !f) return;
      setPos(computePosition(a.getBoundingClientRect(), f.offsetWidth, f.offsetHeight, placement, offset));
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && floating.current) ro.observe(floating.current);
    if (ro && anchor.current) ro.observe(anchor.current);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, [open, placement, offset, anchor, floating]);
  return pos;
}

// ───────────────────────── 포털 (SSR 안전)
// hydration 중에는 서버와 같게 아무것도 그리지 않고, 그 뒤에 새로 붙는 포털(메뉴 · 대화상자를 여는 순간)은 첫 렌더부터 바로 그린다.
// 한 박자 늦게 붙으면 열자마자 포커스 이동 · 위치 계산이 빈 요소를 보게 된다.
const noop = () => () => {};
export function Portal({ children }: { children: ReactNode }) {
  const client = useSyncExternalStore(noop, () => true, () => false);
  return client ? createPortal(children, document.body) : null;
}

// ───────────────────────── 제어 / 비제어 상태
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const cb = useRef(onChange);
  cb.current = onChange;
  const set = useCallback((v: T) => {
    if (!controlled) setInner(v);
    cb.current?.(v);
  }, [controlled]);
  return [current, set];
}

// ───────────────────────── ref 합치기 · 자식 ref 꺼내기 (React 18 · 19 모두)
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    for (const r of refs) {
      if (typeof r === 'function') r(node);
      else if (r) (r as MutableRefObject<T | null>).current = node;
    }
  };
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function childRef(el: any): Ref<HTMLElement> | undefined {
  return el?.props?.ref ?? el?.ref;
}

// ───────────────────────── 포커스 다루기
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
export function focusables(root: HTMLElement | null): HTMLElement[] {
  return root ? Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((e) => !e.hasAttribute('data-focus-skip')) : [];
}
