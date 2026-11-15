import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';

export interface SegmentOption<V extends string = string> {
  value: V;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<V extends string = string> {
  options: SegmentOption<V>[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** sm 28 · md 32 */
  size?: 'sm' | 'md';
  /** 부모 폭을 채우고 항목을 같은 폭으로 */
  fullWidth?: boolean;
  'aria-label': string;
  className?: string;
}

/**
 * 몇 가지 보기 중 하나를 고르는 컨트롤 (Figma: Segmented Control).
 * role="radiogroup" — ← → 로 이동하며 바로 선택, Tab은 선택된 항목에만 머문다.
 */
export function SegmentedControl<V extends string = string>({
  options, value, defaultValue, onValueChange, size = 'md', fullWidth, className, ...aria
}: SegmentedControlProps<V>) {
  const [current, setCurrent] = useControllable<V>(value, defaultValue ?? options[0]?.value, onValueChange);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  const onKey = (e: KeyboardEvent, i: number) => {
    const pos = enabled.indexOf(i);
    let next: number | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = enabled[(pos + 1) % enabled.length];
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = enabled[(pos - 1 + enabled.length) % enabled.length];
    if (e.key === 'Home') next = enabled[0];
    if (e.key === 'End') next = enabled[enabled.length - 1];
    if (next === undefined) return;
    e.preventDefault();
    setCurrent(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" className={cx('ult-segmented', className)} data-size={size} data-full={fullWidth || undefined} {...aria}>
      {options.map((o, i) => {
        const on = o.value === current;
        return (
          <button
            key={o.value}
            ref={(n) => { refs.current[i] = n; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            disabled={o.disabled}
            className="ult-segmented__item"
            data-selected={on || undefined}
            onClick={() => setCurrent(o.value)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {o.icon && <span className="ult-segmented__icon" aria-hidden>{o.icon}</span>}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
