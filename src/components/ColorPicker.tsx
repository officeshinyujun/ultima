import {
  forwardRef, useEffect, useRef, useState,
  type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent,
} from 'react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';
import { fillAttr, Input } from '../primitives/Field';
import { useStrings } from '../i18n';
import { Popover } from './Popover';

// ───────────────────────── 색 계산 (sRGB · HSV, 라이브러리 없이)
interface Hsva { h: number; s: number; v: number; a: number }
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();

/** '#RGB' · '#RRGGBB' · '#RRGGBBAA' (# 없어도 됨) → [r, g, b, a(0~1)] · 잘못되면 null */
function parseHex(input: string): [number, number, number, number] | null {
  let h = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3,4}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(h)) return null;
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
}
function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}
function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5) * 255, f(3) * 255, f(1) * 255];
}
function toHex({ h, s, v, a }: Hsva, alpha: boolean) {
  const [r, g, b] = hsvToRgb(h, s, v);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${alpha ? hex2(a * 255) : ''}`;
}
/** 값 → HSV. 회색 · 검정에서는 hue(· 채도)를 잃지 않게 이전 값을 유지 */
function fromHex(value: string, prev?: Hsva): Hsva {
  const p = parseHex(value);
  if (!p) return prev ?? { h: 0, s: 0, v: 0, a: 1 };
  const [h, s, v] = rgbToHsv(p[0], p[1], p[2]);
  return { h: s === 0 || v === 0 ? (prev?.h ?? h) : h, s: v === 0 ? (prev?.s ?? s) : s, v, a: p[3] };
}
const css = (c: Hsva, alpha = true) => { const [r, g, b] = hsvToRgb(c.h, c.s, c.v); return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)}${alpha ? ` / ${c.a}` : ''})`; };

// ───────────────────────── 끄는 영역 공용 (채도/명도 · 색상 · 투명도)
function useDrag(onPoint: (x: number, y: number) => void) {
  const active = useRef<number | null>(null);
  const at = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onPoint(clamp01((e.clientX - r.left) / r.width), clamp01((e.clientY - r.top) / r.height));
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.focus();
      e.currentTarget.setPointerCapture(e.pointerId);
      active.current = e.pointerId;
      at(e);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => { if (active.current === e.pointerId) at(e); },
    onPointerUp: (e: PointerEvent<HTMLElement>) => { if (active.current === e.pointerId) active.current = null; },
    onPointerCancel: () => { active.current = null; },
  };
}
/** ← → (↑ ↓) 한 칸, Shift ×10, Home · End */
function arrowDelta(e: KeyboardEvent, axis: 'x' | 'y'): number | 'min' | 'max' | null {
  const k = e.key;
  const big = e.shiftKey ? 10 : 1;
  if (k === 'Home') return 'min';
  if (k === 'End') return 'max';
  if (axis === 'x') return k === 'ArrowRight' ? big : k === 'ArrowLeft' ? -big : null;
  return k === 'ArrowUp' ? big : k === 'ArrowDown' ? -big : null;
}

export interface ColorPickerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange'> {
  /** '#RRGGBB' (alpha면 '#RRGGBBAA') */
  value?: string;
  defaultValue?: string;
  /** 끄는 동안에도 계속 불린다. 항상 대문자 '#RRGGBB' · '#RRGGBBAA' */
  onChange?: (value: string) => void;
  /** 투명도 막대 + % 입력 */
  alpha?: boolean;
  /** 고를 수 있는 견본 (8칸 격자) */
  swatches?: string[];
  /** sm 28 · md 32 (Input과 같음) */
  size?: 'sm' | 'md';
  /** field = 견본 + HEX 칸 · swatch = 정사각 버튼 (aria-label 필수) */
  variant?: 'field' | 'swatch';
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
}

/**
 * 색 고르기 (Figma: Color Picker). 트리거는 Select처럼 생긴 칸(견본 16 + HEX) 또는 견본만 있는 정사각 버튼.
 * 패널(Popover, 240): 채도/명도 영역 216×144 · 색상 막대 · (투명도 막대) · HEX 입력 · 견본 격자.
 * 영역 · 막대는 role="slider" — ← → ↑ ↓ (Shift ×10), Home · End. HEX는 Enter · 바깥 클릭 확정, 잘못되면 되돌림.
 */
export const ColorPicker = forwardRef<HTMLButtonElement, ColorPickerProps>(function ColorPicker(
  { value, defaultValue = '#CA5F28', onChange, alpha = false, swatches, size = 'md', variant = 'field', invalid, filled, disabled, className, ...rest },
  ref,
) {
  const t = useStrings();
  const [hex, setHex] = useControllable<string>(value, defaultValue, onChange);
  const [hsva, setHsva] = useState<Hsva>(() => fromHex(hex));
  const last = useRef(hex.toUpperCase());
  // 바깥에서 값이 바뀌면 따라간다 (내가 낸 값이면 그대로 — hue 유지)
  useEffect(() => {
    if (hex.toUpperCase() === last.current) return;
    last.current = hex.toUpperCase();
    setHsva((prev) => fromHex(hex, prev));
  }, [hex]);

  const emit = (next: Hsva) => {
    setHsva(next);
    const out = toHex(next, alpha);
    last.current = out;
    if (out !== hex.toUpperCase()) setHex(out);
  };
  const shown = toHex(hsva, alpha);
  const display = alpha && hsva.a < 1 ? `${shown.slice(0, 7)} · ${Math.round(hsva.a * 100)}%` : shown.slice(0, 7);

  const trigger = variant === 'swatch' ? (
    <button
      ref={ref}
      type="button"
      className={cx('ult-color-picker', 'ult-color-picker--swatch', className)}
      data-size={size}
      data-invalid={invalid || undefined}
      data-fill={fillAttr(filled)}
      disabled={disabled}
      {...rest}
    >
      <span className="ult-color-picker__chip" style={{ ['--_c' as string]: css(hsva) }} aria-hidden />
    </button>
  ) : (
    <button
      ref={ref}
      type="button"
      className={cx('ult-select', 'ult-color-picker', className)}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-fill={fillAttr(filled)}
      disabled={disabled}
      {...rest}
    >
      <span className="ult-color-picker__chip" style={{ ['--_c' as string]: css(hsva) }} aria-hidden />
      <span className="ult-color-picker__hex">{display}</span>
    </button>
  );

  return (
    <Popover trigger={trigger} width={240} aria-label={rest['aria-label'] ?? t.pickColor} className="ult-color-picker__panel">
      <ColorPanel hsva={hsva} alpha={alpha} swatches={swatches} onChange={emit} />
    </Popover>
  );
});

function ColorPanel({ hsva, alpha, swatches, onChange }: { hsva: Hsva; alpha: boolean; swatches?: string[]; onChange: (c: Hsva) => void }) {
  const t = useStrings();
  const sv = useDrag((x, y) => onChange({ ...hsva, s: x, v: 1 - y }));
  const hue = useDrag((x) => onChange({ ...hsva, h: x * 360 }));
  const op = useDrag((x) => onChange({ ...hsva, a: Math.round(x * 100) / 100 }));
  const hex6 = toHex(hsva, false);
  const [draft, setDraft] = useState<string | null>(null);
  const [aDraft, setADraft] = useState<string | null>(null);
  const S = Math.round(hsva.s * 100), V = Math.round(hsva.v * 100), H = Math.round(hsva.h), A = Math.round(hsva.a * 100);

  const commitHex = () => {
    if (draft === null) return;
    const p = parseHex(draft);
    if (p) { const n = fromHex(draft, hsva); onChange(alpha && draft.replace('#', '').length >= 8 ? n : { ...n, a: hsva.a }); }
    setDraft(null);
  };
  const commitAlpha = () => {
    if (aDraft === null) return;
    const n = Number(aDraft.replace('%', '').trim());
    if (aDraft.trim() !== '' && Number.isFinite(n)) onChange({ ...hsva, a: clamp01(n / 100) });
    setADraft(null);
  };

  return (
    <>
      <div
        className="ult-color-picker__sv"
        role="slider"
        tabIndex={0}
        aria-label={t.saturationBrightness}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={S}
        aria-valuetext={t.saturationBrightnessValue(S, V)}
        style={{ ['--_hue' as string]: `hsl(${H} 100% 50%)` }}
        {...sv}
        onKeyDown={(e) => {
          const dx = arrowDelta(e, 'x'), dy = arrowDelta(e, 'y');
          if (dx === 'min' || dx === 'max') { e.preventDefault(); onChange({ ...hsva, s: dx === 'min' ? 0 : 1 }); return; }
          if (typeof dx === 'number') { e.preventDefault(); onChange({ ...hsva, s: clamp01((S + dx) / 100) }); }
          else if (typeof dy === 'number') { e.preventDefault(); onChange({ ...hsva, v: clamp01((V + dy) / 100) }); }
        }}
      >
        <span className="ult-color-picker__thumb" style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, ['--_c' as string]: css(hsva, false) }} />
      </div>
      <div
        className="ult-color-picker__bar ult-color-picker__hue"
        role="slider"
        tabIndex={0}
        aria-label={t.hue}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={H}
        aria-orientation="horizontal"
        {...hue}
        onKeyDown={(e) => {
          const d = arrowDelta(e, 'x') ?? arrowDelta(e, 'y');
          if (d === null) return;
          e.preventDefault();
          onChange({ ...hsva, h: d === 'min' ? 0 : d === 'max' ? 360 : Math.min(360, Math.max(0, H + d)) });
        }}
      >
        <span className="ult-color-picker__thumb" style={{ left: `${(hsva.h / 360) * 100}%`, ['--_c' as string]: `hsl(${H} 100% 50%)` }} />
      </div>
      {alpha && (
        <div
          className="ult-color-picker__bar ult-color-picker__alpha"
          role="slider"
          tabIndex={0}
          aria-label={t.alpha}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={A}
          aria-valuetext={`${A}%`}
          aria-orientation="horizontal"
          style={{ ['--_c' as string]: css(hsva, false) }}
          {...op}
          onKeyDown={(e) => {
            const d = arrowDelta(e, 'x') ?? arrowDelta(e, 'y');
            if (d === null) return;
            e.preventDefault();
            onChange({ ...hsva, a: d === 'min' ? 0 : d === 'max' ? 1 : clamp01((A + d) / 100) });
          }}
        >
          <span className="ult-color-picker__thumb" style={{ left: `${hsva.a * 100}%`, ['--_c' as string]: css(hsva) }} />
        </div>
      )}
      <div className="ult-color-picker__inputs">
        <Input
          size="sm"
          className="ult-color-picker__hex-input"
          aria-label={t.hex}
          spellCheck={false}
          maxLength={9}
          value={draft ?? hex6}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitHex}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitHex(); } else if (e.key === 'Escape' && draft !== null) { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setDraft(null); } }}
        />
        {alpha && (
          <Input
            size="sm"
            className="ult-color-picker__alpha-input"
            aria-label={t.alpha}
            inputMode="numeric"
            value={aDraft ?? `${A}%`}
            onChange={(e) => setADraft(e.target.value)}
            onBlur={commitAlpha}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitAlpha(); } }}
          />
        )}
      </div>
      {swatches && swatches.length > 0 && (
        <div className="ult-color-picker__swatches" role="group" aria-label={t.swatches}>
          {swatches.map((sw) => {
            const p = parseHex(sw);
            if (!p) return null;
            const norm = `#${hex2(p[0])}${hex2(p[1])}${hex2(p[2])}`;
            const on = norm === hex6 && (!alpha || Math.abs(p[3] - hsva.a) < 0.01);
            return (
              <button
                key={sw}
                type="button"
                className="ult-color-picker__swatch"
                aria-label={sw.toUpperCase()}
                aria-pressed={on}
                data-selected={on || undefined}
                style={{ ['--_c' as string]: sw }}
                onClick={() => onChange({ ...fromHex(norm, hsva), a: alpha && sw.replace('#', '').length === 8 ? p[3] : hsva.a })}
              />
            );
          })}
        </div>
      )}
    </>
  );
}
