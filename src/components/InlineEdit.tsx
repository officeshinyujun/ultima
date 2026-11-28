import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';
import { IconButton } from '../primitives/Button';
import { Input } from '../primitives/Field';
import { useStrings } from '../i18n';

export interface InlineEditProps {
  value?: string;
  defaultValue?: string;
  /** 저장할 때 (Enter · ✓ · 바깥 클릭) */
  onChange?: (value: string) => void;
  /** 무엇의 이름인지 (접근성: "폴더 이름 편집") */
  label: string;
  /** 비었을 때 보기 글자 */
  placeholder?: ReactNode;
  disabled?: boolean;
  /** false = 편집 칸 배경 없이 테두리만. 기본 true */
  filled?: boolean;
  className?: string;
}

/**
 * 그 자리에서 이름 바꾸기 (Figma: Inline Edit). 보기 = 글자(크기 상속) + hover 시 state/hover · pencil 14,
 * 편집 = Input sm(28) + ✓ · ✕ (사이 4). Enter 저장, Esc 취소, 바깥 클릭 = 저장, 빈 값이면 원래 값.
 */
export function InlineEdit({ value, defaultValue = '', onChange, label, placeholder: placeholderProp, disabled, filled, className }: InlineEditProps) {
  const t = useStrings();
  const placeholder = placeholderProp ?? t.untitled;
  const [cur, setCur] = useControllable(value, defaultValue, onChange);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(cur);
  const view = useRef<HTMLButtonElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const form = useRef<HTMLDivElement | null>(null);
  const backToView = useRef(false);

  useEffect(() => {
    if (editing) { input.current?.focus(); input.current?.select(); }
    else if (backToView.current) { backToView.current = false; view.current?.focus(); }
  }, [editing]);

  const start = () => { if (disabled) return; setDraft(cur); setEditing(true); };
  const finish = (save: boolean, refocus = true) => {
    if (save) { const v = draft.trim(); if (v && v !== cur) setCur(v); }
    backToView.current = refocus;
    setEditing(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
  };

  if (editing) {
    return (
      <div ref={form} className={cx('ult-inline-edit', 'ult-inline-edit__form', className)}
        onBlur={(e) => { if (!form.current?.contains(e.relatedTarget as Node)) finish(true, false); }}>
        <Input ref={input} size="sm" filled={filled} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} aria-label={t.edit(label)} />
        <IconButton size="sm" icon={<Check />} aria-label={t.save} onMouseDown={(e) => e.preventDefault()} onClick={() => finish(true)} />
        <IconButton size="sm" icon={<X />} aria-label={t.cancel} onMouseDown={(e) => e.preventDefault()} onClick={() => finish(false)} />
      </div>
    );
  }
  return (
    <button ref={view} type="button" className={cx('ult-inline-edit', 'ult-inline-edit__view', className)} disabled={disabled}
      aria-label={t.editValue(label, cur || t.none)} onClick={start}>
      <span className="ult-inline-edit__text" data-empty={!cur || undefined}>{cur || placeholder}</span>
      <Pencil className="ult-inline-edit__icon" aria-hidden />
    </button>
  );
}
