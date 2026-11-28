import {
  forwardRef, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type FocusEvent, type KeyboardEvent, type MutableRefObject, type ReactNode,
} from 'react';
import { Check, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import { cx } from '../utils/cx';
import { mergeRefs, Portal, useAnchoredPosition, useControllable } from '../utils/overlay';
import { Tag } from '../primitives/Badge';
import { IconButton } from '../primitives/Button';
import { fillAttr } from '../primitives/Field';
import { useStrings } from '../i18n';

export interface PickerOption {
  value: string;
  /** 보이는 이름 (Combobox는 이 글자로 거른다) */
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** 검색에 함께 쓰일 말 (Combobox) */
  keywords?: string[];
}

interface FieldBase {
  /** md 32 · lg 40 */
  size?: 'md' | 'lg';
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-required'?: boolean;
  'aria-labelledby'?: string;
  /** 폼 이름 · blur (useForm의 field()를 펼쳐 넣을 때) */
  name?: string;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  className?: string;
}

// ───────────────────────── 공용: 필드 아래 4px에 붙는 리스트박스 (Figma: Menu 모양)
function useListPopup(open: boolean, onClose: () => void) {
  const anchor = useRef<HTMLDivElement | null>(null);
  const floating = useRef<HTMLDivElement | null>(null);
  const pos = useAnchoredPosition(open, anchor as MutableRefObject<HTMLElement | null>, floating as MutableRefObject<HTMLElement | null>, 'bottom-start', 4);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => { if (open && anchor.current) setWidth(anchor.current.offsetWidth); }, [open]);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (floating.current?.contains(t) || anchor.current?.contains(t)) return;
      closeRef.current();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);
  return { anchor, floating, pos, width };
}

/** 필드 DOM 안에서 일어난 이벤트인지. 목록은 Portal이라 DOM 밖이지만 React 이벤트는 필드까지 올라오므로 걸러야 한다
 *  (안 거르면 옵션을 누를 때 필드가 먼저 목록을 닫아 선택이 안 된다) */
const inField = (e: { currentTarget: EventTarget; target: EventTarget }) => (e.currentTarget as Node).contains(e.target as Node);

/** 사용 가능한 다음 항목 (dir = 1 · -1), 끝에서 멈춘다 */
function step(list: PickerOption[], from: number, dir: 1 | -1): number {
  for (let i = from + dir; i >= 0 && i < list.length; i += dir) if (!list[i].disabled) return i;
  return from;
}
const firstEnabled = (list: PickerOption[]) => list.findIndex((o) => !o.disabled);
const lastEnabled = (list: PickerOption[]) => { for (let i = list.length - 1; i >= 0; i--) if (!list[i].disabled) return i; return -1; };

/** ↑ ↓ Home End 로 active를 옮긴다. 다뤘으면 true */
function moveActive(e: KeyboardEvent, list: PickerOption[], active: number, set: (i: number) => void) {
  let next: number | null = null;
  if (e.key === 'ArrowDown') next = active < 0 ? firstEnabled(list) : step(list, active, 1);
  else if (e.key === 'ArrowUp') next = active < 0 ? lastEnabled(list) : step(list, active, -1);
  else if (e.key === 'Home') next = firstEnabled(list);
  else if (e.key === 'End') next = lastEnabled(list);
  if (next === null) return false;
  e.preventDefault();
  set(next);
  return true;
}

interface ListboxProps {
  id: string;
  open: boolean;
  options: PickerOption[];
  active: number;
  isSelected: (o: PickerOption) => boolean;
  onPick: (o: PickerOption) => void;
  onHover: (i: number) => void;
  floating: MutableRefObject<HTMLDivElement | null>;
  pos: { x: number; y: number; placement: string };
  width?: number;
  multiple?: boolean;
  emptyText?: ReactNode;
  label?: string;
}

function Listbox({ id, open, options, active, isSelected, onPick, onHover, floating, pos, width, multiple, emptyText, label }: ListboxProps) {
  const t = useStrings();
  // 키보드로 옮긴 항목이 보이도록
  useEffect(() => {
    if (!open || active < 0) return;
    floating.current?.querySelector<HTMLElement>(`#${CSS.escape(`${id}-o${active}`)}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id, floating]);
  if (!open) return null;
  return (
    <Portal>
      <div
        ref={floating}
        id={id}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple || undefined}
        className="ult-menu ult-floating ult-listbox"
        data-side={pos.placement.split('-')[0]}
        style={{ left: pos.x, top: pos.y, width }}
        onMouseDown={(e) => e.preventDefault() /* 포커스는 필드에 남긴다 */}
      >
        {options.length === 0 && <div className="ult-listbox__empty" role="presentation">{emptyText ?? t.noResults}</div>}
        {options.map((o, i) => {
          const sel = isSelected(o);
          return (
            <div
              key={o.value}
              id={`${id}-o${i}`}
              role="option"
              aria-selected={sel}
              aria-disabled={o.disabled || undefined}
              className="ult-menu-item ult-listbox__option"
              data-active={i === active || undefined}
              data-selected={(!multiple && sel) || undefined}
              data-disabled={o.disabled || undefined}
              onPointerMove={() => { if (!o.disabled && i !== active) onHover(i); }}
              onClick={() => { if (!o.disabled) onPick(o); }}
            >
              {multiple && (
                <span className="ult-checkbox" data-checked={sel || undefined} aria-hidden>
                  <Check className="ult-checkbox__check" />
                </span>
              )}
              {o.icon && <span className="ult-menu-item__icon" aria-hidden>{o.icon}</span>}
              <span className="ult-menu-item__label">{o.label}</span>
              {!multiple && sel && <Check className="ult-menu-item__check" aria-hidden />}
            </div>
          );
        })}
      </div>
    </Portal>
  );
}

/** 글자를 치면 그 글자로 시작하는 항목으로 (0.5초 안에 이어 치면 이어서 찾는다) */
function useTypeahead(options: PickerOption[], active: number, set: (i: number) => void) {
  const buf = useRef(''), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (e: KeyboardEvent) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || e.key === ' ') return false;
    clearTimeout(timer.current);
    buf.current += e.key.toLowerCase();
    timer.current = setTimeout(() => { buf.current = ''; }, 500);
    const n = options.length;
    for (let k = 1; k <= n; k++) {
      const i = (Math.max(active, 0) + (buf.current.length > 1 ? k - 1 : k)) % n;
      if (!options[i].disabled && options[i].label.toLowerCase().startsWith(buf.current)) { set(i); break; }
    }
    return true;
  };
}

// ───────────────────────── SelectMenu
export interface SelectMenuProps extends FieldBase {
  options: PickerOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string, option: PickerOption) => void;
  placeholder?: string;
  /** 리스트박스 이름 (기본: 트리거의 aria-label) */
  listLabel?: string;
}

/**
 * Menu 모양으로 여는 단일 선택 (Figma: Select Menu). 트리거는 Select 필드, 열면 border/focus + chevronUp.
 * ↑ ↓ Home End 이동 · Enter/Space 선택 · Esc 닫기 · 글자로 바로 찾기. 포커스는 트리거에 남고 aria-activedescendant로 알린다.
 */
export const SelectMenu = forwardRef<HTMLButtonElement, SelectMenuProps>(function SelectMenu(
  { options, value, defaultValue = null, onChange, placeholder: placeholderProp, size = 'md', invalid, filled, disabled, id, className, listLabel, ...aria },
  ref,
) {
  const t = useStrings();
  const placeholder = placeholderProp ?? t.select;
  const [sel, setSel] = useControllable<string | null>(value, defaultValue, undefined);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const { anchor, floating, pos, width } = useListPopup(open, () => setOpen(false));
  const lid = useId();
  const current = options.find((o) => o.value === sel);
  const typeahead = useTypeahead(options, active, (i) => { setActive(i); if (!open) choose(options[i], false); });

  const show = (at?: number) => {
    const si = options.findIndex((o) => o.value === sel);
    setActive(at ?? (si >= 0 ? si : firstEnabled(options)));
    setOpen(true);
  };
  function choose(o: PickerOption, close = true) {
    setSel(o.value);
    onChange?.(o.value, o);
    if (close) setOpen(false);
  }
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show(e.key === 'ArrowUp' ? lastEnabled(options) : undefined);
      } else typeahead(e);
      return;
    }
    if (moveActive(e, options, active, setActive)) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active] && !options[active].disabled) choose(options[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
    else typeahead(e);
  };

  return (
    <div ref={anchor} className={cx('ult-select', 'ult-select-menu', className)} data-size={size} data-open={open || undefined}
      data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}>
      <button
        ref={ref}
        id={id}
        type="button"
        role="combobox"
        className="ult-select__control ult-select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? lid : undefined}
        aria-activedescendant={open && active >= 0 ? `${lid}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        {...aria}
      >
        <span className="ult-select__value" data-placeholder={!current || undefined}>{current?.label ?? placeholder}</span>
      </button>
      {open ? <ChevronUp className="ult-select__chevron" aria-hidden /> : <ChevronDown className="ult-select__chevron" aria-hidden />}
      <Listbox id={lid} open={open} options={options} active={active} floating={floating} pos={pos} width={width}
        label={listLabel ?? aria['aria-label']}
        isSelected={(o) => o.value === sel} onPick={(o) => choose(o)} onHover={setActive} />
    </div>
  );
});

// ───────────────────────── Combobox
export interface ComboboxProps extends FieldBase {
  options: PickerOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string, option: PickerOption) => void;
  placeholder?: string;
  /** 걸러진 항목이 없을 때 (기본 "결과 없음") */
  emptyText?: ReactNode;
  /** 거르는 방법 (기본: 이름 · keywords에 포함) */
  filter?: (option: PickerOption, query: string) => boolean;
}

const defaultFilter = (o: PickerOption, q: string) => {
  const s = q.trim().toLowerCase();
  return !s || o.label.toLowerCase().includes(s) || (o.keywords ?? []).some((k) => k.toLowerCase().includes(s));
};

/**
 * 입력하면 목록이 걸러지는 선택 (Figma: Combobox). 고르면 입력에 이름이 들어가고, 나가면 고른 이름으로 돌아간다.
 * ↑ ↓ 이동 · Enter 선택 · Esc 닫기(닫혀 있으면 입력 지우기).
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  { options, value, defaultValue = null, onChange, placeholder: placeholderProp, emptyText, filter = defaultFilter, size = 'md', invalid, filled, disabled, id, className, ...aria },
  ref,
) {
  const [sel, setSel] = useControllable<string | null>(value, defaultValue, undefined);
  const current = options.find((o) => o.value === sel);
  const [text, setText] = useState(current?.label ?? '');
  const t = useStrings();
  const placeholder = placeholderProp ?? t.searchToSelect;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement | null>(null);
  const close = useCallback(() => { setOpen(false); setQuery(''); }, []);
  const { anchor, floating, pos, width } = useListPopup(open, close);
  const lid = useId();
  const list = useMemo(() => options.filter((o) => filter(o, query)), [options, filter, query]);

  // 바깥에서 값이 바뀌면 글자도 맞춘다
  useEffect(() => { if (!open) setText(current?.label ?? ''); }, [current, open]);

  const show = () => {
    const si = list.findIndex((o) => o.value === sel);
    setActive(si >= 0 ? si : firstEnabled(list));
    setOpen(true);
  };
  const choose = (o: PickerOption) => {
    setSel(o.value);
    onChange?.(o.value, o);
    setText(o.label);
    close();
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); }
      else if (e.key === 'Escape' && text) { e.preventDefault(); setText(''); }
      return;
    }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && moveActive(e, list, active, setActive)) return;
    if (e.key === 'Enter') { e.preventDefault(); if (list[active] && !list[active].disabled) choose(list[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); setText(current?.label ?? ''); }
    else if (e.key === 'Tab') { close(); setText(current?.label ?? ''); }
  };

  return (
    <div ref={anchor} className={cx('ult-input', 'ult-combobox', className)} data-size={size} data-open={open || undefined}
      data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}
      onMouseDown={(e) => { if (!inField(e)) return; if (e.target !== input.current) { e.preventDefault(); input.current?.focus(); if (!disabled) (open ? close() : show()); } }}>
      <input
        ref={mergeRefs(input, ref)}
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? lid : undefined}
        aria-activedescendant={open && active >= 0 && list[active] ? `${lid}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        className="ult-input__control"
        autoComplete="off"
        placeholder={placeholder}
        disabled={disabled}
        value={text}
        onChange={(e) => {
          const q = e.target.value;
          setText(q); setQuery(q);
          const next = options.filter((o) => filter(o, q));
          setActive(firstEnabled(next));
          setOpen(true);
        }}
        onClick={() => { if (!open) show(); }}
        {...aria}
        onBlur={(e) => { aria.onBlur?.(e); if (open) { close(); setText(current?.label ?? ''); } }}
        onKeyDown={onKey}
      />
      <span className="ult-input__trailing ult-combobox__chevron" aria-hidden>{open ? <ChevronUp /> : <ChevronDown />}</span>
      <Listbox id={lid} open={open} options={list} active={active} floating={floating} pos={pos} width={width} emptyText={emptyText}
        label={aria['aria-label']}
        isSelected={(o) => o.value === sel} onPick={choose} onHover={setActive} />
    </div>
  );
});

// ───────────────────────── MultiSelect
export interface MultiSelectProps extends FieldBase {
  options: PickerOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  listLabel?: string;
}

/**
 * 여러 개 고르기 (Figma: Multi Select). 고른 항목은 필드 안 Tag(24)로, 목록은 왼쪽 체크박스.
 * Enter/Space로 켜고 끄며 목록은 열린 채로 남는다. 닫힌 상태에서 Backspace는 마지막 태그를 지운다.
 */
export const MultiSelect = forwardRef<HTMLButtonElement, MultiSelectProps>(function MultiSelect(
  { options, value, defaultValue = [], onChange, placeholder: placeholderProp, size = 'md', invalid, filled, disabled, id, className, listLabel, ...aria },
  ref,
) {
  const t = useStrings();
  const placeholder = placeholderProp ?? t.select;
  const [sel, setSel] = useControllable<string[]>(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const btn = useRef<HTMLButtonElement | null>(null);
  const { anchor, floating, pos, width } = useListPopup(open, () => setOpen(false));
  const lid = useId();
  const chosen = sel.map((v) => options.find((o) => o.value === v)).filter(Boolean) as PickerOption[];
  const toggle = (o: PickerOption) => setSel(sel.includes(o.value) ? sel.filter((v) => v !== o.value) : [...sel, o.value]);
  const show = () => { setActive(firstEnabled(options)); setOpen(true); };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      else if (e.key === 'Backspace' && sel.length) { e.preventDefault(); setSel(sel.slice(0, -1)); }
      return;
    }
    if (moveActive(e, options, active, setActive)) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active] && !options[active].disabled) toggle(options[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={anchor} className={cx('ult-tagfield', 'ult-multiselect', className)} data-size={size} data-open={open || undefined}
      data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}
      onMouseDown={(e) => { if (!inField(e)) return; if (!(e.target as HTMLElement).closest('.ult-tag__remove, button')) { e.preventDefault(); btn.current?.focus(); if (!disabled) (open ? setOpen(false) : show()); } }}>
      {chosen.map((o) => (
        <Tag key={o.value} dot={false} removeLabel={t.removeItem(o.label)} onRemove={disabled ? undefined : () => { toggle(o); btn.current?.focus(); }}>{o.label}</Tag>
      ))}
      <button
        ref={mergeRefs(btn, ref)}
        id={id}
        type="button"
        role="combobox"
        className="ult-tagfield__control ult-multiselect__button"
        data-filled={chosen.length > 0 || undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? lid : undefined}
        aria-activedescendant={open && active >= 0 ? `${lid}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        {...aria}
      >
        {chosen.length === 0 ? <span className="ult-select__value" data-placeholder>{placeholder}</span> : <span className="ult-visually-hidden">{t.selectedCount(chosen.length)}</span>}
      </button>
      {open ? <ChevronUp className="ult-select__chevron" aria-hidden /> : <ChevronDown className="ult-select__chevron" aria-hidden />}
      <Listbox id={lid} open={open} options={options} active={active} floating={floating} pos={pos} width={width} multiple
        label={listLabel ?? aria['aria-label']}
        isSelected={(o) => sel.includes(o.value)} onPick={toggle} onHover={setActive} />
    </div>
  );
});

// ───────────────────────── TagInput
export interface TagInputProps extends FieldBase {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  /** 넣기 전에 다듬거나 거르기 — null을 돌려주면 넣지 않는다 */
  transform?: (raw: string) => string | null;
}

/**
 * 글자를 태그로 (Figma: Tag Input). Enter · 쉼표로 추가, 빈 입력에서 Backspace는 마지막 태그 삭제, 같은 태그는 무시.
 */
export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  { value, defaultValue = [], onChange, placeholder: placeholderProp, transform, size = 'md', invalid, filled, disabled, id, className, ...aria },
  ref,
) {
  const [tags, setTags] = useControllable<string[]>(value, defaultValue, onChange);
  const strings = useStrings();
  const placeholder = placeholderProp ?? strings.typeAndEnter;
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement | null>(null);
  const add = (raw: string) => {
    const t = transform ? transform(raw) : raw.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setText('');
  };
  return (
    <div className={cx('ult-tagfield', 'ult-taginput', className)} data-size={size} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}
      onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); input.current?.focus(); } }}>
      {tags.map((t) => (
        <Tag key={t} dot={false} removeLabel={strings.removeItem(t)} onRemove={disabled ? undefined : () => { setTags(tags.filter((x) => x !== t)); input.current?.focus(); }}>{t}</Tag>
      ))}
      <input
        ref={mergeRefs(input, ref)}
        id={id}
        className="ult-tagfield__control"
        value={text}
        placeholder={tags.length ? undefined : placeholder}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          const v = e.target.value;
          if (v.includes(',')) { v.split(',').slice(0, -1).forEach((p) => p.trim() && add(p)); setText(v.split(',').pop() ?? ''); }
          else setText(v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) add(text); }
          else if (e.key === 'Backspace' && !text && tags.length) { e.preventDefault(); setTags(tags.slice(0, -1)); }
        }}
        {...aria}
        onBlur={(e) => { aria.onBlur?.(e); if (text.trim()) add(text); }}
      />
    </div>
  );
});

// ───────────────────────── NumberStepper
export interface NumberStepperProps extends FieldBase {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 필드 폭 (기본 120) */
  width?: number | string;
  decrementLabel?: string;
  incrementLabel?: string;
}

/**
 * 수량 입력 (Figma: Number Stepper). [−] 값 [+], 양쪽 버튼 24 · 사방 4. 끝에 닿으면 버튼이 꺼진다.
 * ↑ ↓ = step, PageUp/PageDown = step×10, Home/End = min/max. 직접 입력은 나갈 때 범위 안으로 맞춘다.
 */
export const NumberStepper = forwardRef<HTMLInputElement, NumberStepperProps>(function NumberStepper(
  { value, defaultValue = 0, onChange, min = -Infinity, max = Infinity, step: stepBy = 1, width = 120, size = 'md', invalid, filled, disabled, id, className,
    decrementLabel, incrementLabel, ...aria },
  ref,
) {
  const t = useStrings();
  const [num, setNum] = useControllable<number>(value, defaultValue, onChange);
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const decimals = (String(stepBy).split('.')[1] ?? '').length;
  const set = (n: number) => { const v = clamp(Number(n.toFixed(decimals))); if (v !== num) setNum(v); };
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(/,/g, ''));
    if (draft.trim() !== '' && Number.isFinite(n)) set(n);
    setDraft(null);
  };
  return (
    <div className={cx('ult-input', 'ult-number', className)} data-size={size} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)} style={{ width }}>
      <IconButton className="ult-number__btn" icon={<Minus />} aria-label={decrementLabel ?? t.decrement} tabIndex={-1}
        disabled={disabled || num <= min} onMouseDown={(e) => e.preventDefault()} onClick={() => set(num - stepBy)} />
      <input
        ref={ref}
        id={id}
        role="spinbutton"
        inputMode="decimal"
        className="ult-input__control ult-number__value"
        aria-valuenow={num}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        value={draft ?? String(num)}
        onChange={(e) => setDraft(e.target.value)}
        {...aria}
        onBlur={(e) => { aria.onBlur?.(e); commit(); }}
        onKeyDown={(e) => {
          const d = { ArrowUp: stepBy, ArrowDown: -stepBy, PageUp: stepBy * 10, PageDown: -stepBy * 10 }[e.key];
          if (d !== undefined) { e.preventDefault(); setDraft(null); set(num + d); }
          else if (e.key === 'Home' && Number.isFinite(min)) { e.preventDefault(); set(min); }
          else if (e.key === 'End' && Number.isFinite(max)) { e.preventDefault(); set(max); }
          else if (e.key === 'Enter') commit();
        }}
      />
      <IconButton className="ult-number__btn" icon={<Plus />} aria-label={incrementLabel ?? t.increment} tabIndex={-1}
        disabled={disabled || num >= max} onMouseDown={(e) => e.preventDefault()} onClick={() => set(num + stepBy)} />
    </div>
  );
});
