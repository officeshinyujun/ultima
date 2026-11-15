import {
  cloneElement, useCallback, useEffect, useId, useRef,
  type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode,
} from 'react';
import { cx } from '../utils/cx';
import { childRef, focusables, mergeRefs, Portal, useAnchoredPosition, useControllable, type Placement } from '../utils/overlay';
import { Menu } from './Menu';

interface LayerOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
}

/** 트리거에 붙는 떠 있는 레이어 공통 동작: 토글, 바깥 클릭 · Esc 닫기, 닫으면 트리거로 포커스 복귀 */
function useLayer({ open, defaultOpen = false, onOpenChange, placement = 'bottom-start' }: LayerOptions) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const anchor = useRef<HTMLElement | null>(null);
  const floating = useRef<HTMLElement | null>(null);
  const pos = useAnchoredPosition(isOpen, anchor, floating, placement, 6);
  const close = useCallback((restore = true) => {
    setOpen(false);
    if (restore) anchor.current?.focus();
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (floating.current?.contains(t) || anchor.current?.contains(t)) return;
      close(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [isOpen, close]);

  return { isOpen, setOpen, anchor, floating, pos, close };
}

export interface PopoverProps extends LayerOptions {
  /** 여닫는 요소 하나 (Button 등) */
  trigger: ReactElement;
  children: ReactNode;
  /** 패널 폭 (기본 280) */
  width?: number | string;
  'aria-label'?: string;
  className?: string;
}

/** 트리거에 붙는 패널 (Figma: Popover). Elevation 2 — surface-2 + border/default + Shadow/400, 패딩 16 */
export function Popover({ trigger, children, width = 280, className, 'aria-label': label, ...opts }: PopoverProps) {
  const { isOpen, setOpen, anchor, floating, pos } = useLayer(opts);
  const id = useId();
  useEffect(() => {
    if (isOpen) requestAnimationFrame(() => (focusables(floating.current)[0] ?? floating.current)?.focus());
  }, [isOpen, floating]);
  const tp = trigger.props as { onClick?: (e: ReactMouseEvent) => void };
  return (
    <>
      {cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        ref: mergeRefs(anchor, childRef(trigger)),
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? id : undefined,
        onClick: (e: ReactMouseEvent) => { tp.onClick?.(e); setOpen(!isOpen); },
      })}
      {isOpen && (
        <Portal>
          <div
            ref={floating as React.MutableRefObject<HTMLDivElement | null>}
            id={id}
            role="dialog"
            aria-label={label}
            tabIndex={-1}
            className={cx('ult-popover', className)}
            data-side={pos.placement.split('-')[0]}
            style={{ left: pos.x, top: pos.y, width }}
          >
            {children}
          </div>
        </Portal>
      )}
    </>
  );
}

export interface DropdownMenuProps extends LayerOptions {
  trigger: ReactElement;
  /** MenuItem · MenuSeparator */
  children: ReactNode;
  width?: number | string;
  'aria-label'?: string;
}

/**
 * 버튼에 붙는 메뉴 (Figma: Dropdown Menu). 열면 첫 항목에 포커스, 항목을 고르면 닫힌다.
 * 트리거에서 ↓ · Enter · Space로도 열린다.
 */
export function DropdownMenu({ trigger, children, width = 220, 'aria-label': label, ...opts }: DropdownMenuProps) {
  const { isOpen, setOpen, anchor, floating, pos, close } = useLayer(opts);
  const id = useId();
  useEffect(() => {
    if (!isOpen) return;
    requestAnimationFrame(() => floating.current?.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)')?.focus());
  }, [isOpen, floating]);
  const tp = trigger.props as { onClick?: (e: ReactMouseEvent) => void; onKeyDown?: (e: ReactKeyboardEvent) => void };
  return (
    <>
      {cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        ref: mergeRefs(anchor, childRef(trigger)),
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? id : undefined,
        onClick: (e: ReactMouseEvent) => { tp.onClick?.(e); setOpen(!isOpen); },
        onKeyDown: (e: ReactKeyboardEvent) => { tp.onKeyDown?.(e); if (e.key === 'ArrowDown' && !isOpen) { e.preventDefault(); setOpen(true); } },
      })}
      {isOpen && (
        <Portal>
          <Menu
            ref={floating as React.MutableRefObject<HTMLDivElement | null>}
            id={id}
            aria-label={label}
            width={width}
            className="ult-floating"
            style={{ left: pos.x, top: pos.y }}
            onClick={(e) => {
              const item = (e.target as HTMLElement).closest('[role^="menuitem"]') as HTMLButtonElement | null;
              // 하위 메뉴 트리거(aria-haspopup)는 메뉴를 닫지 않는다
              if (item && !item.disabled && !item.hasAttribute('aria-haspopup')) close();
            }}
            onKeyDown={(e) => { if (e.key === 'Tab') close(false); }}
          >
            {children}
          </Menu>
        </Portal>
      )}
    </>
  );
}
