import {
  forwardRef, useEffect, useId, useLayoutEffect, useRef, useState,
  type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode,
} from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { cx } from '../utils/cx';

export interface MenuProps extends HTMLAttributes<HTMLDivElement> {
  /** 메뉴 폭 (기본 220) */
  width?: number | string;
}

/**
 * 팝오버 안의 항목 목록 (Figma: Menu). Elevation Level 2 — surface-2 + border/default + Shadow/400.
 * ↑ ↓ Home End 로 항목 사이를 이동한다. 위치 잡기 · 열고 닫기는 3단계 DropdownMenu가 맡는다.
 */
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(
  { width = 220, className, style, onKeyDown, ...rest },
  ref,
) {
  const local = useRef<HTMLDivElement | null>(null);
  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    // 하위 메뉴(안에 들어 있는 다른 role="menu") 키는 그 메뉴가 처리한다
    if ((e.target as HTMLElement).closest('[role="menu"]') !== local.current) return;
    const items = Array.from(local.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)') ?? [])
      .filter((it) => it.closest('[role="menu"]') === local.current);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (e.key === 'ArrowDown') next = (i + 1) % items.length;
    else if (e.key === 'ArrowUp') next = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next >= 0) { e.preventDefault(); items[next].focus(); }
  };
  return (
    <div
      ref={(n) => { local.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; }}
      role="menu"
      tabIndex={-1}
      className={cx('ult-menu', className)}
      style={{ width, ...style }}
      onKeyDown={handleKey}
      {...rest}
    />
  );
});

export interface MenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 앞 아이콘 (Figma: Leading icon) */
  icon?: ReactNode;
  /** 선택됨 — 오른쪽 체크 (Figma: State=Selected) */
  selected?: boolean;
  /** 오른쪽 보조 텍스트 (단축키 등) */
  hint?: ReactNode;
  /** 지우기처럼 되돌리기 어려운 항목 — feedback/danger 색 */
  danger?: boolean;
}

export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  { icon, selected, hint, danger, className, children, type = 'button', onPointerMove, onPointerLeave, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      // 마우스를 올린 항목으로 포커스를 옮겨, 키보드 포커스와 hover가 따로 칠해지지 않게 한다
      onPointerMove={(e) => { onPointerMove?.(e); if (e.pointerType === 'mouse' && !e.currentTarget.disabled && document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true }); }}
      onPointerLeave={(e) => { onPointerLeave?.(e); if (e.pointerType === 'mouse' && document.activeElement === e.currentTarget) (e.currentTarget.closest('[role="menu"]') as HTMLElement | null)?.focus({ preventScroll: true }); }}
      role={selected === undefined ? 'menuitem' : 'menuitemcheckbox'}
      aria-checked={selected === undefined ? undefined : selected}
      className={cx('ult-menu-item', className)}
      data-selected={selected || undefined}
      data-danger={danger || undefined}
      {...rest}
    >
      {icon && <span className="ult-menu-item__icon" aria-hidden>{icon}</span>}
      <span className="ult-menu-item__label">{children}</span>
      {hint && <span className="ult-menu-item__hint">{hint}</span>}
      {selected && <Check className="ult-menu-item__check" aria-hidden />}
    </button>
  );
});

/** 항목 묶음 사이 구분선 */
export function MenuSeparator() {
  return <div role="separator" className="ult-menu__separator" />;
}

export interface SubMenuProps {
  /** 트리거 글자 */
  label: ReactNode;
  /** 트리거 앞 아이콘 */
  icon?: ReactNode;
  disabled?: boolean;
  /** 하위 메뉴 폭 (기본 220) */
  width?: number | string;
  /** MenuItem · MenuSeparator · SubMenu */
  children: ReactNode;
}

/** 트리거에서 하위 메뉴까지 마우스가 지나갈 여유 */
const SUB_OPEN_DELAY = 150;
const SUB_CLOSE_DELAY = 200;

/**
 * 하위 메뉴 (Figma: Submenu Trigger + Menu). Menu · DropdownMenu · ContextMenu 안에서 쓰고, 중첩할 수 있다.
 * 트리거 = 메뉴 항목 + 오른쪽 chevron-right(text/tertiary), 열려 있는 동안 state-hover 배경.
 * 패널은 부모 메뉴 오른쪽 바깥 + 4, 첫 항목이 트리거와 같은 줄 (오른쪽이 모자라면 왼쪽으로).
 * 열기: hover 150ms · → · Enter/Space (키보드로 열면 첫 항목 포커스). 닫기: ← · Esc(하위만) · 다른 항목으로 이동.
 */
export function SubMenu({ label, icon, disabled, width = 220, children }: SubMenuProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<'right' | 'left'>('right');
  const [shiftY, setShiftY] = useState(0);
  const wrap = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const later = (fn: () => void, ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(fn, ms); };
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);

  const focusFirst = () => requestAnimationFrame(() => {
    const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])
      .filter((it) => it.closest('[role="menu"]') === panel.current);
    items[0]?.focus();
  });
  const openNow = (focus = false) => { cancel(); if (disabled) return; setOpen(true); if (focus) focusFirst(); };
  const closeNow = (restore = false) => { cancel(); setOpen(false); if (restore) trigger.current?.focus(); };

  // 부모 메뉴에서 다른 항목으로 포커스가 가면 (마우스를 올려도 포커스가 옮겨간다) 닫는다
  useEffect(() => {
    if (!open) return;
    const parent = wrap.current?.closest('[role="menu"]');
    if (!parent) return;
    const onFocusIn = (e: FocusEvent) => {
      const tg = e.target as Node;
      if (wrap.current?.contains(tg)) { cancel(); return; }
      if (parent.contains(tg)) later(() => setOpen(false), SUB_CLOSE_DELAY);
    };
    parent.addEventListener('focusin', onFocusIn as EventListener);
    return () => parent.removeEventListener('focusin', onFocusIn as EventListener);
  }, [open]);

  // 오른쪽이 모자라면 왼쪽으로, 아래가 모자라면 위로 민다
  useLayoutEffect(() => {
    if (!open) { setShiftY(0); return; }
    const p = panel.current, menu = wrap.current?.closest('[role="menu"]');
    if (!p || !menu) return;
    const m = menu.getBoundingClientRect();
    const w = p.offsetWidth, h = p.offsetHeight;
    setSide(m.right + 4 + w > window.innerWidth - 8 && m.left - 4 - w >= 8 ? 'left' : 'right');
    const top = p.getBoundingClientRect().top - shiftY;
    const over = top + h - (window.innerHeight - 8);
    setShiftY(over > 0 ? -Math.min(over, top - 8) : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div ref={wrap} className="ult-submenu" role="none" onPointerLeave={(e) => { if (e.pointerType === 'mouse' && open) later(() => setOpen(false), SUB_CLOSE_DELAY); }}>
      <MenuItem
        ref={trigger}
        icon={icon}
        disabled={disabled}
        className="ult-submenu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-open={open || undefined}
        hint={<ChevronRight className="ult-submenu__chevron" aria-hidden />}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') later(() => setOpen(true), SUB_OPEN_DELAY); }}
        onClick={(e: MouseEvent<HTMLButtonElement>) => { if (open && e.detail > 0) return; openNow(e.detail === 0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); openNow(true); }
          else if (e.key === 'ArrowLeft' && open) { e.preventDefault(); e.stopPropagation(); closeNow(); }
        }}
      >
        {label}
      </MenuItem>
      {open && (
        <Menu
          ref={panel}
          id={id}
          width={width}
          className="ult-submenu__panel"
          data-side={side}
          style={{ marginTop: shiftY }}
          onPointerEnter={cancel}
          onKeyDown={(e) => {
            if ((e.target as HTMLElement).closest('[role="menu"]') !== panel.current) return;
            if (e.key === 'ArrowLeft' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeNow(true); }
          }}
        >
          {children}
        </Menu>
      )}
    </div>
  );
}
