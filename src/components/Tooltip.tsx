import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { childRef, mergeRefs, Portal, useAnchoredPosition, type Placement } from '../utils/overlay';

export interface TooltipProps {
  content: ReactNode;
  /** 화면 밖이면 반대쪽으로 뒤집힌다 */
  placement?: 'top' | 'bottom' | 'left' | 'right';
  /** 나타나기까지 (ms) */
  delay?: number;
  /** ref를 받을 수 있는 요소 하나 (IconButton 등) */
  children: ReactElement;
}

/**
 * 아이콘 버튼 라벨 (Figma: Tooltip). 반전 색, radius/sm.
 * hover · 키보드 포커스에 뜨고, Esc · 떠나면 닫힌다. 트리거에 aria-describedby를 연결한다.
 */
export function Tooltip({ content, placement = 'top', delay = 400, children }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement | null>(null);
  const floating = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  // 누르면 닫고, 마우스가 떠날 때까지 다시 뜨지 않는다 (클릭한 버튼 위에 툴팁이 남아 가리지 않게)
  const pressed = useRef(false);
  const id = useId();
  const pos = useAnchoredPosition(open, anchor, floating as React.MutableRefObject<HTMLElement | null>, placement as Placement, 8);

  const show = (now = false) => { if (pressed.current) return; window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(true), now ? 0 : delay); };
  const hide = () => { window.clearTimeout(timer.current); setOpen(false); };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') hide(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const p = children.props as Record<string, (e: unknown) => void>;
  const trigger = cloneElement(children as ReactElement<Record<string, unknown>>, {
    ref: mergeRefs(anchor, childRef(children)),
    'aria-describedby': open ? id : undefined,
    onMouseEnter: (e: unknown) => { p.onMouseEnter?.(e); show(); },
    onMouseLeave: (e: unknown) => { p.onMouseLeave?.(e); pressed.current = false; hide(); },
    onPointerDown: (e: unknown) => { p.onPointerDown?.(e); pressed.current = true; hide(); },
    onFocus: (e: unknown) => { p.onFocus?.(e); if ((e as { target: Element }).target.matches(':focus-visible')) show(true); },
    onBlur: (e: unknown) => { p.onBlur?.(e); hide(); },
  });

  return (
    <>
      {trigger}
      {open && (
        <Portal>
          <div ref={floating} id={id} role="tooltip" className="ult-tooltip" data-side={pos.placement.split('-')[0]} style={{ left: pos.x, top: pos.y }}>
            {content}
            <span className="ult-tooltip__arrow" aria-hidden />
          </div>
        </Portal>
      )}
    </>
  );
}
