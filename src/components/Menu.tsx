import { forwardRef, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Check } from 'lucide-react';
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
    const items = Array.from(local.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)') ?? []);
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
