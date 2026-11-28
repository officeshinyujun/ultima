import { forwardRef, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { fillAttr } from '../primitives/Field';
import { mergeRefs, useControllable } from '../utils/overlay';

export interface DragValueProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'prefix' | 'type'> {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** 한 칸 (↑ ↓ · 끌기 단위). 기본 1 */
  step?: number;
  /** 소수 자리 (기본: step의 소수 자리) */
  precision?: number;
  /** 몇 px 끌면 한 칸 움직일지 (기본 4) */
  speed?: number;
  /** 값 앞 글자 (X · Y · Z) — C1 text/tertiary */
  prefix?: ReactNode;
  /** 값 바로 뒤 단위 (°, px) — text/tertiary */
  suffix?: ReactNode;
  /** sm 28 · md 32 (Input과 같음) */
  size?: 'sm' | 'md';
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
  /** 칸 폭 (기본 96) */
  width?: number | string;
}

const decimalsOf = (n: number) => { const s = String(n); return s.includes('.') ? s.length - s.indexOf('.') - 1 : 0; };

/**
 * 끌어서 값 조절 (Figma: Drag Value). 생김새는 Input과 같고, 칸을 가로로 끌면 값이 바뀐다 (Shift ×10, Alt ×0.1).
 * 움직이지 않고 떼면 = 클릭 → 그 자리에서 입력 (Enter · 바깥 클릭 확정, Esc 되돌림). ↑ ↓ ±step (Shift ×10).
 * 실제 요소는 role="spinbutton"인 <input> — id · ref · aria-* 는 거기로 간다.
 */
export const DragValue = forwardRef<HTMLInputElement, DragValueProps>(function DragValue(
  { value, defaultValue = 0, onChange, min = -Infinity, max = Infinity, step = 1, precision, speed = 4, prefix, suffix,
    size = 'md', invalid, filled, width = 96, disabled, className, style, onKeyDown, onBlur, onFocus, ...rest },
  ref,
) {
  const [num, setNum] = useControllable<number>(value, defaultValue, onChange);
  const [draft, setDraft] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement | null>(null);
  const drag = useRef<{ id: number; x0: number; x: number; acc: number; start: number; moved: boolean } | null>(null);
  const digits = precision ?? decimalsOf(step);
  const editing = draft !== null;

  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const round = (n: number) => Number(clamp(n).toFixed(digits));
  const set = (n: number) => { const v = round(n); if (v !== num) setNum(v); };
  const text = num.toFixed(digits);

  const startEdit = (initial?: string) => {
    setDraft(initial ?? text);
    requestAnimationFrame(() => { const el = input.current; if (!el) return; el.focus(); if (initial === undefined) el.select(); });
  };
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(/,/g, '').trim());
    if (draft.trim() !== '' && Number.isFinite(n)) set(n);
    setDraft(null);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || editing || e.button !== 0) return;
    e.preventDefault(); // 캐럿 · 글자 선택 대신 끌기
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x0: e.clientX, x: e.clientX, acc: 0, start: num, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // 3px 넘게 움직여야 끌기 (그 전엔 클릭)
    if (!d.moved) { if (Math.abs(e.clientX - d.x0) < 3) return; d.moved = true; setDragging(true); }
    const dx = e.clientX - d.x;
    const mult = e.shiftKey ? 10 : e.altKey ? 0.1 : 1;
    d.acc += (dx / speed) * step * mult;
    d.x = e.clientX;
    set(d.start + d.acc);
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (e.type === 'pointercancel') return;
    if (d.moved) input.current?.focus({ preventScroll: true });
    else startEdit();
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (editing) {
      if (e.key === 'Enter') { e.preventDefault(); commit(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setDraft(null); }
      return;
    }
    const d = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
    if (d !== undefined) { e.preventDefault(); set(num + (e.shiftKey && Math.abs(d) === step ? d * 10 : d)); }
    else if (e.key === 'Home' && Number.isFinite(min)) { e.preventDefault(); set(min); }
    else if (e.key === 'End' && Number.isFinite(max)) { e.preventDefault(); set(max); }
    else if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); startEdit(); }
    else if (e.key.length === 1 && /[\d.\-+,]/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); startEdit(e.key); }
  };

  const shown = draft ?? text;
  const valueText = [typeof prefix === 'string' ? prefix : null, text + (typeof suffix === 'string' ? suffix : '')].filter(Boolean).join(' ');

  return (
    <div
      className={cx('ult-input', 'ult-drag-value', className)}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-fill={fillAttr(filled)}
      data-dragging={dragging || undefined}
      data-editing={editing || undefined}
      style={{ width, ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {prefix != null && <span className="ult-drag-value__prefix" aria-hidden>{prefix}</span>}
      <input
        ref={mergeRefs(input, ref)}
        role="spinbutton"
        inputMode="decimal"
        autoComplete="off"
        className="ult-input__control ult-drag-value__control"
        style={{ ['--_len' as string]: Math.max(1, shown.length) }}
        aria-valuenow={num}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={valueText}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        readOnly={!editing}
        value={shown}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKey}
        onFocus={onFocus}
        onBlur={(e) => { onBlur?.(e); commit(); }}
        {...rest}
      />
      {suffix != null && <span className="ult-drag-value__suffix" aria-hidden>{suffix}</span>}
    </div>
  );
});
