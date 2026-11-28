import {
  cloneElement, forwardRef, useEffect, useId, useMemo, useRef, useState,
  type KeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode,
} from 'react';
import { Search } from 'lucide-react';
import { cx } from '../utils/cx';
import { Portal, childRef, mergeRefs } from '../utils/overlay';
import { Input, type InputProps } from '../primitives/Field';
import { Kbd, type KbdProps } from '../primitives/Status';
import { formatHotkey, useHotkey } from '../hooks/useHotkey';
import { Menu } from './Menu';
import { useStrings } from '../i18n';

// ───────────────────────── SearchInput
export interface SearchInputProps extends Omit<InputProps, 'leadingIcon' | 'trailing'> {
  /** 이 단축키를 누르면 포커스 (예: "mod+k"). onHotkey가 있으면 그걸 대신 부른다 */
  hotkey?: string;
  onHotkey?: () => void;
  /** 오른쪽 단축키 박스(Kbd)를 보일지 (기본 true). false여도 단축키는 그대로 동작 */
  showHotkey?: boolean;
  /** 단축키 박스 배경 — Kbd의 background와 같음 ('none' = 배경 없이, 색 문자열 = 그 색) */
  hotkeyBackground?: KbdProps['background'];
}

/** 검색 입력 + 단축키 표시 (Figma: Search Input · Shortcut / Kbd Background) */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { hotkey, onHotkey, showHotkey = true, hotkeyBackground, placeholder, ...rest },
  ref,
) {
  const t = useStrings();
  const local = useRef<HTMLInputElement | null>(null);
  useHotkey(hotkey, () => (onHotkey ? onHotkey() : local.current?.focus()));
  return (
    <Input
      ref={mergeRefs(local, ref)}
      type="search"
      leadingIcon={<Search />}
      trailing={hotkey && showHotkey ? <Kbd background={hotkeyBackground}>{formatHotkey(hotkey)}</Kbd> : undefined}
      placeholder={placeholder ?? t.searchPlaceholder}
      {...rest}
    />
  );
});

// ───────────────────────── CommandMenu
export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  /** 표시용 단축키 ("mod+n") */
  shortcut?: string;
  /** 검색에 함께 쓰일 말 */
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  placeholder?: string;
  emptyText?: ReactNode;
  /** 열기 단축키 (기본 "mod+k"). null이면 등록하지 않음 */
  hotkey?: string | null;
  /** 하단 키 안내. false면 숨김, ReactNode면 그걸로 바꿈 (기본: locale의 이동 · 실행 · 닫기) */
  footer?: boolean | ReactNode;
}

/**
 * ⌘K로 여는 빠른 실행 (Figma: Command Menu). 입력하면 걸러지고 ↑ ↓ · Enter로 실행, Esc로 닫힘.
 * 입력은 role="combobox", 목록은 role="listbox" + aria-activedescendant.
 */
export function CommandMenu({ open, onOpenChange, items, placeholder, emptyText, hotkey = 'mod+k', footer = true }: CommandMenuProps) {
  const t = useStrings();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  useHotkey(hotkey ?? undefined, () => onOpenChange(!open));

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((it) => !s || [it.label, ...(it.keywords ?? [])].some((w) => w.toLowerCase().includes(s)));
  }, [items, q]);
  const enabled = filtered.filter((it) => !it.disabled);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    setQ(''); setActive(0);
    requestAnimationFrame(() => input.current?.focus());
    return () => prev?.focus?.();
  }, [open]);
  useEffect(() => setActive(0), [q]);

  if (!open) return null;
  const run = (it?: CommandItem) => { if (!it || it.disabled) return; onOpenChange(false); it.onSelect(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, enabled.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(enabled[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); onOpenChange(false); }
    else if (e.key === 'Tab') e.preventDefault();
  };
  const activeItem = enabled[active];
  let lastGroup: string | undefined;

  return (
    <Portal>
      <div className="ult-dialog-overlay ult-command-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onOpenChange(false); }}>
        <div className="ult-command" role="dialog" aria-modal="true" aria-label={t.commandMenu} onKeyDown={onKey}>
          <div className="ult-command__search">
            <Search aria-hidden />
            <input
              ref={input}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
              aria-autocomplete="list"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={placeholder ?? t.commandPlaceholder}
            />
            <Kbd>esc</Kbd>
          </div>
          <div id={listId} role="listbox" className="ult-command__list">
            {filtered.length === 0 && <div className="ult-command__empty">{emptyText ?? t.commandEmpty}</div>}
            {filtered.map((it) => {
              const head = it.group && it.group !== lastGroup ? it.group : null;
              lastGroup = it.group;
              const on = it === activeItem;
              return (
                <div key={it.id}>
                  {head && <div className="ult-command__group" role="presentation">{head}</div>}
                  <div
                    id={`${listId}-${it.id}`}
                    role="option"
                    aria-selected={on}
                    aria-disabled={it.disabled || undefined}
                    className="ult-command__item"
                    data-active={on || undefined}
                    onMouseMove={() => { const i = enabled.indexOf(it); if (i >= 0 && i !== active) setActive(i); }}
                    onClick={() => run(it)}
                  >
                    {it.icon && <span className="ult-command__icon" aria-hidden>{it.icon}</span>}
                    <span className="ult-command__label">{it.label}</span>
                    {it.shortcut && <Kbd>{formatHotkey(it.shortcut)}</Kbd>}
                  </div>
                </div>
              );
            })}
          </div>
          {footer !== false && (
            <div className="ult-command__footer" aria-hidden>
              {footer === true ? (
                <><span><Kbd>↑</Kbd><Kbd>↓</Kbd> {t.commandHintMove}</span><span><Kbd>↵</Kbd> {t.commandHintRun}</span><span><Kbd>esc</Kbd> {t.commandHintClose}</span></>
              ) : footer}
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
}

// ───────────────────────── ContextMenu
export interface ContextMenuProps {
  /** 우클릭할 영역 (요소 하나) */
  children: ReactElement;
  /** MenuItem · MenuSeparator */
  content: ReactNode;
  width?: number;
  'aria-label'?: string;
}

/**
 * 우클릭 메뉴 (Figma: Context Menu). 마우스 위치에 열리고, 키보드로는 Shift+F10 · 메뉴 키.
 * 항목을 고르거나 바깥을 누르거나 Esc · 스크롤하면 닫힌다.
 */
export function ContextMenu({ children, content, width = 220, 'aria-label': labelProp }: ContextMenuProps) {
  const t = useStrings();
  const label = labelProp ?? t.contextMenu;
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const target = useRef<HTMLElement | null>(null);
  const menu = useRef<HTMLDivElement | null>(null);
  const close = (restore = true) => { setPos(null); if (restore) target.current?.focus?.(); };

  const openAt = (x: number, y: number) => {
    setPos({ x, y });
    requestAnimationFrame(() => {
      const m = menu.current; if (!m) return;
      const r = m.getBoundingClientRect();
      setPos({ x: Math.min(x, window.innerWidth - r.width - 8), y: Math.min(y, window.innerHeight - r.height - 8) });
      m.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)')?.focus();
    });
  };
  useEffect(() => {
    if (!pos) return;
    const down = (e: PointerEvent) => { if (!menu.current?.contains(e.target as Node)) close(false); };
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const scroll = () => close(false);
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', scroll);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll, true); window.removeEventListener('resize', scroll); };
  });

  const p = children.props as { onContextMenu?: (e: ReactMouseEvent) => void; onKeyDown?: (e: KeyboardEvent) => void };
  return (
    <>
      {cloneElement(children as ReactElement<Record<string, unknown>>, {
        ref: mergeRefs(target, childRef(children)),
        onContextMenu: (e: ReactMouseEvent) => { p.onContextMenu?.(e); e.preventDefault(); openAt(e.clientX, e.clientY); },
        onKeyDown: (e: KeyboardEvent) => {
          p.onKeyDown?.(e);
          if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
            e.preventDefault();
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            openAt(r.left + 8, r.bottom + 4);
          }
        },
      })}
      {pos && (
        <Portal>
          <Menu
            ref={menu}
            aria-label={label}
            width={width}
            className="ult-floating"
            style={{ left: pos.x, top: pos.y }}
            onClick={(e) => { const it = (e.target as HTMLElement).closest('[role^="menuitem"]') as HTMLButtonElement | null; if (it && !it.disabled && !it.hasAttribute('aria-haspopup')) close(); }}
            onKeyDown={(e) => { if (e.key === 'Tab') { e.preventDefault(); close(); } }}
          >
            {content}
          </Menu>
        </Portal>
      )}
    </>
  );
}
