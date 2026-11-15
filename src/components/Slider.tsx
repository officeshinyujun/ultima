import {
  forwardRef, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode,
} from 'react';
import { cx } from '../utils/cx';
import { mergeRefs, useControllable } from '../utils/overlay';
import { useStrings } from '../i18n';

export type SliderMark = number | { value: number; label: ReactNode };

interface SliderBase {
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** 값 → 글자 (aria-valuetext · showValue · marks 숫자 라벨) */
  format?: (value: number) => string;
  /** 오른쪽에 지금 값 (폭 40, 오른쪽 정렬) */
  showValue?: boolean;
  /** 아래 눈금 라벨 */
  marks?: SliderMark[];
  /** Field가 넘겨 준다 (thumb에 붙음) */
  id?: string;
  name?: string;
  invalid?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-required'?: boolean;
  onBlur?: () => void;
  className?: string;
  style?: CSSProperties;
}

export interface SliderProps extends SliderBase {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
}

export interface RangeSliderProps extends SliderBase {
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
  /** 두 값 사이 최소 간격 (기본 0 — 겹칠 수는 있어도 넘지는 못함) */
  minDistance?: number;
  /** 각 thumb 이름 (aria-label 뒤에 붙음) */
  thumbLabels?: [string, string];
}

const THUMB = 16; // thumb 지름 — thumb 중심이 양 끝에서 8px 안쪽에 머문다

function decimals(n: number) { const s = String(n); return s.includes('.') ? s.length - s.indexOf('.') - 1 : 0; }
function snap(v: number, min: number, max: number, step: number) {
  const s = Math.round((v - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number(s.toFixed(decimals(step)))));
}

interface CoreProps extends SliderBase {
  values: number[];
  onValues: (next: number[]) => void;
  minDistance?: number;
  thumbLabels?: string[];
}

/** 한 개 · 두 개 thumb 공용 (Figma: Slider · Range Slider) */
const SliderCore = forwardRef<HTMLDivElement, CoreProps>(function SliderCore(
  {
    values, onValues, min = 0, max = 100, step = 1, disabled, format, showValue, marks, minDistance = 0, thumbLabels,
    id, name, invalid, className, style, onBlur, ...aria
  },
  ref,
) {
  const control = useRef<HTMLDivElement | null>(null);
  const t = useStrings();
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const [drag, setDrag] = useState<number | null>(null);
  const range = max - min || 1;
  const pct = (v: number) => (v - min) / range;
  const fmt = (v: number) => (format ? format(v) : String(v));
  const range2 = values.length === 2;

  // i번째 thumb을 v로 — 두 thumb은 서로 넘지 못한다
  const setAt = (i: number, raw: number) => {
    let v = snap(raw, min, max, step);
    if (range2) v = i === 0 ? Math.min(v, values[1] - minDistance) : Math.max(v, values[0] + minDistance);
    if (v === values[i]) return;
    const next = [...values]; next[i] = v;
    onValues(next);
  };

  const valueAt = (clientX: number) => {
    const r = control.current!.getBoundingClientRect();
    const ratio = (clientX - r.left - THUMB / 2) / Math.max(1, r.width - THUMB);
    return min + Math.min(1, Math.max(0, ratio)) * range;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault(); // 글자 선택 · 포커스 이동을 막고 직접 thumb에 포커스
    const v = valueAt(e.clientX);
    // 가까운 thumb (같으면 누른 쪽 방향)
    let i = 0;
    if (range2) {
      const d0 = Math.abs(v - values[0]), d1 = Math.abs(v - values[1]);
      i = d0 < d1 ? 0 : d1 < d0 ? 1 : v < values[0] ? 0 : 1;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(i);
    thumbs.current[i]?.focus({ preventScroll: true });
    setAt(i, v);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => { if (drag !== null) setAt(drag, valueAt(e.clientX)); };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag === null) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDrag(null);
  };

  const onKey = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const big = step * 10;
    const v = values[i];
    const to: Record<string, number> = {
      ArrowLeft: v - step, ArrowDown: v - step, ArrowRight: v + step, ArrowUp: v + step,
      PageDown: v - big, PageUp: v + big, Home: min, End: max,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    setAt(i, to[e.key]);
  };

  // 위치: thumb 중심은 8px ~ (폭 − 8px) 사이
  const at = (p: number) => `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${p})`;
  const lo = range2 ? pct(values[0]) : 0;
  const hi = pct(values[range2 ? 1 : 0]);
  const fillStyle: CSSProperties = range2
    ? { left: at(lo), width: `calc((100% - ${THUMB}px) * ${hi - lo})` }
    : { left: 0, width: at(hi) };
  const markList = (marks ?? []).map((m) => (typeof m === 'number' ? { value: m, label: fmt(m) } : m));

  return (
    <div ref={ref} className={cx('ult-slider', className)} style={style} data-disabled={disabled || undefined} data-invalid={invalid || undefined}>
      <div className="ult-slider__body">
        <div
          ref={control}
          className="ult-slider__control"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div className="ult-slider__track"><div className="ult-slider__fill" style={fillStyle} /></div>
          {values.map((v, i) => {
            const label = range2
              ? [aria['aria-label'], thumbLabels?.[i] ?? (i === 0 ? t.minValue : t.maxValue)].filter(Boolean).join(' ')
              : aria['aria-label'];
            return (
              <div
                key={i}
                ref={(n) => { thumbs.current[i] = n; }}
                id={i === 0 ? id : id ? `${id}-end` : undefined}
                role="slider"
                tabIndex={disabled ? -1 : 0}
                className="ult-slider__thumb"
                style={{ left: `calc((100% - ${THUMB}px) * ${pct(v)})` }}
                data-dragging={drag === i || undefined}
                aria-valuemin={range2 && i === 1 ? values[0] + minDistance : min}
                aria-valuemax={range2 && i === 0 ? values[1] - minDistance : max}
                aria-valuenow={v}
                aria-valuetext={fmt(v)}
                aria-orientation="horizontal"
                aria-disabled={disabled || undefined}
                aria-invalid={invalid || undefined}
                aria-required={aria['aria-required'] || undefined}
                aria-label={label}
                aria-labelledby={aria['aria-labelledby']}
                aria-describedby={aria['aria-describedby']}
                onKeyDown={disabled ? undefined : onKey(i)}
                onBlur={onBlur}
              />
            );
          })}
        </div>
        {markList.length > 0 && (
          <div className="ult-slider__marks" aria-hidden>
            {markList.map((m) => <span key={m.value} style={{ left: at(pct(m.value)) }} data-edge={m.value <= min ? 'start' : m.value >= max ? 'end' : undefined}>{m.label}</span>)}
          </div>
        )}
      </div>
      {showValue && <output className="ult-slider__value" htmlFor={id} aria-hidden>{values.map(fmt).join(' – ')}</output>}
      {name && values.map((v, i) => <input key={i} type="hidden" name={range2 ? `${name}[${i}]` : name} value={v} />)}
    </div>
  );
});

/**
 * 값 하나 고르기 (Figma: Slider). track 4 · thumb 16, 아무 곳이나 눌러 이동 후 드래그.
 * ←↓ −step · →↑ +step · PageUp/Down ±step×10 · Home/End. ref는 thumb(role="slider").
 */
export const Slider = Object.assign(
  forwardRef<HTMLDivElement, SliderProps>(function Slider({ value, defaultValue, onChange, min = 0, ...rest }, ref) {
    const [v, setV] = useControllable<number>(value, defaultValue ?? min, onChange);
    const thumb = useRef<HTMLDivElement | null>(null);
    return (
      <SliderCore
        {...rest}
        min={min}
        ref={(root) => {
          thumb.current = root?.querySelector<HTMLDivElement>('[role="slider"]') ?? null;
          mergeRefs(ref)(thumb.current);
        }}
        values={[v]}
        onValues={(n) => setV(n[0])}
      />
    );
  }),
  { labelledBy: true as const },
);

/**
 * 범위 고르기 (Figma: Range Slider). 가까운 thumb을 잡고, 두 thumb은 서로 넘지 못한다 (minDistance).
 * ref는 첫 thumb.
 */
export const RangeSlider = Object.assign(
  forwardRef<HTMLDivElement, RangeSliderProps>(function RangeSlider({ value, defaultValue, onChange, min = 0, max = 100, ...rest }, ref) {
    const [v, setV] = useControllable<[number, number]>(value, defaultValue ?? [min, max], onChange);
    return (
      <SliderCore
        {...rest}
        min={min}
        max={max}
        ref={(root) => mergeRefs(ref)(root?.querySelector<HTMLDivElement>('[role="slider"]') ?? null)}
        values={v}
        onValues={(n) => setV([n[0], n[1]])}
      />
    );
  }),
  { labelledBy: true as const },
);
