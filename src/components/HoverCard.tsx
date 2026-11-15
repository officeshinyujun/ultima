import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { childRef, mergeRefs, Portal, useAnchoredPosition, type Placement } from '../utils/overlay';

export interface HoverCardProps {
  /** ref를 받을 수 있는 요소 하나 (링크 · 버튼 · 아바타 등) */
  children: ReactElement;
  content: ReactNode;
  /** 폭 (기본 280) */
  width?: number;
  placement?: Placement;
  /** 열리기까지 (ms, 기본 400) */
  openDelay?: number;
  /** 닫히기까지 (ms, 기본 200) */
  closeDelay?: number;
  className?: string;
}

/**
 * 올려 두면 뜨는 미리보기 카드 (Figma: Hover Card). 400ms 뒤 열리고, 떠나면 200ms 뒤 닫힘 (카드 위에 있으면 유지).
 * 키보드 포커스로도 열리고 Esc로 닫힘. 떠 있는 패널 모양, 폭 280 · 패딩 16, 트리거 아래 8.
 */
export function HoverCard({ children, content, width = 280, placement = 'bottom-start', openDelay = 400, closeDelay = 200, className }: HoverCardProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement | null>(null);
  const floating = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const pos = useAnchoredPosition(open, anchor, floating as React.MutableRefObject<HTMLElement | null>, placement, 8);
  const show = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(true), openDelay); };
  const hide = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), closeDelay); };
  const keep = () => window.clearTimeout(timer.current);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { window.clearTimeout(timer.current); setOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const p = children.props as Record<string, (e: unknown) => void>;
  const trigger = cloneElement(children as ReactElement<Record<string, unknown>>, {
    ref: mergeRefs(anchor, childRef(children)),
    'aria-describedby': open ? id : undefined,
    onMouseEnter: (e: unknown) => { p.onMouseEnter?.(e); show(); },
    onMouseLeave: (e: unknown) => { p.onMouseLeave?.(e); hide(); },
    onFocus: (e: unknown) => { p.onFocus?.(e); if ((e as { target: Element }).target.matches(':focus-visible')) show(); },
    onBlur: (e: unknown) => { p.onBlur?.(e); hide(); },
  });
  return (
    <>
      {trigger}
      {open && (
        <Portal>
          <div ref={floating} id={id} className={cx('ult-popover', 'ult-hover-card', className)} data-side={pos.placement.split('-')[0]}
            style={{ left: pos.x, top: pos.y, width }} onMouseEnter={keep} onMouseLeave={hide}>
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}
