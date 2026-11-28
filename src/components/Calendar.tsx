import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '../utils/cx';
import { Portal, useAnchoredPosition, useControllable } from '../utils/overlay';
import { IconButton } from '../primitives/Button';
import { fillAttr } from '../primitives/Field';
import { useStrings } from '../i18n';

// ───────────────────────── 날짜 계산 (라이브러리 없이, 로컬 날짜만)
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), last));
};
const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const pad = (n: number) => String(n).padStart(2, '0');


/** "2026. 11. 15" */
export function formatDate(d: Date) { return `${d.getFullYear()}. ${pad(d.getMonth() + 1)}. ${pad(d.getDate())}`; }
/** "2026. 11. 10 – 11. 15" (해가 같으면 끝 날짜의 해를 생략) */
export function formatRange(a: Date | null, b: Date | null) {
  if (!a) return '';
  if (!b) return `${formatDate(a)} –`;
  return `${formatDate(a)} – ${a.getFullYear() === b.getFullYear() ? `${pad(b.getMonth() + 1)}. ${pad(b.getDate())}` : formatDate(b)}`;
}

export type DateRange = [Date | null, Date | null];

interface CalendarBase {
  /** 이 날짜보다 앞은 고를 수 없음 */
  min?: Date;
  max?: Date;
  /** 그 밖에 고를 수 없는 날 */
  isDateDisabled?: (d: Date) => boolean;
  /** 처음 보이는 달 (기본: 선택한 날 또는 오늘) */
  defaultMonth?: Date;
  /** 오늘 (테스트 · 서버 시각용) */
  today?: Date;
  className?: string;
  'aria-label'?: string;
  /** 열릴 때 포커스할지 (DatePicker가 씀) */
  autoFocus?: boolean;
}
export interface CalendarSingleProps extends CalendarBase {
  mode?: 'single';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (d: Date) => void;
}
export interface CalendarRangeProps extends CalendarBase {
  mode: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (r: DateRange) => void;
}
export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

/**
 * 달력 (Figma: Calendar · Calendar Day). 패딩 12, 헤더 32 (월 + 이전/다음), 요일 24, 날짜 32×32 격자 7×6, 일요일 시작.
 * 방향키 하루 · 한 주, PageUp/PageDown 한 달 (Shift는 1년), Home/End 주의 처음 · 끝, Enter/Space 선택. role="grid".
 * range: 첫 클릭 = 시작, 두 번째 = 끝 (앞을 고르면 서로 바꾼다).
 */
export function Calendar(props: CalendarProps) {
  const { min, max, isDateDisabled, defaultMonth, today: todayProp, className, autoFocus } = props;
  const today = startOfDay(todayProp ?? new Date());
  const isRange = props.mode === 'range';
  const t = useStrings();
  const [single, setSingle] = useControllable<Date | null>(
    isRange ? undefined : (props as CalendarSingleProps).value,
    isRange ? null : ((props as CalendarSingleProps).defaultValue ?? null),
    isRange ? undefined : ((props as CalendarSingleProps).onChange as ((d: Date | null) => void) | undefined),
  );
  const [range, setRange] = useControllable<DateRange>(
    isRange ? (props as CalendarRangeProps).value : undefined,
    isRange ? ((props as CalendarRangeProps).defaultValue ?? [null, null]) : [null, null],
    isRange ? (props as CalendarRangeProps).onChange : undefined,
  );
  const anchorDate = (isRange ? range[0] : single) ?? defaultMonth ?? today;
  const [focusDate, setFocusDate] = useState<Date>(startOfDay(anchorDate));
  const [month, setMonth] = useState<Date>(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1));
  const [hover, setHover] = useState<Date | null>(null);
  const grid = useRef<HTMLTableElement | null>(null);
  const moved = useRef(false);
  const labelId = useId();

  const disabled = (d: Date) => (min && d < startOfDay(min)) || (max && d > startOfDay(max)) || !!isDateDisabled?.(d);

  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);

  // 키보드로 옮기면 그 날짜에 포커스 (마우스 클릭 때는 브라우저가 알아서)
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${key(focusDate)}"]`)?.focus();
  }, [focusDate, month]);
  useEffect(() => {
    if (autoFocus) requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  }, [autoFocus]);

  const goto = (d: Date) => {
    moved.current = true;
    setFocusDate(d);
    if (!sameMonth(d, month)) setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };
  const pick = (d: Date) => {
    if (disabled(d)) return;
    if (!sameMonth(d, month)) setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setFocusDate(d);
    if (!isRange) { setSingle(d); return; }
    const [a, b] = range;
    if (!a || b) setRange([d, null]);
    else setRange(d < a ? [d, a] : [a, d]);
  };
  const onKey = (e: KeyboardEvent) => {
    const f = focusDate;
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(f, -1), ArrowRight: () => addDays(f, 1), ArrowUp: () => addDays(f, -7), ArrowDown: () => addDays(f, 7),
      PageUp: () => addMonths(f, e.shiftKey ? -12 : -1), PageDown: () => addMonths(f, e.shiftKey ? 12 : 1),
      Home: () => addDays(f, -f.getDay()), End: () => addDays(f, 6 - f.getDay()),
    };
    if (map[e.key]) { e.preventDefault(); goto(map[e.key]()); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(f); }
  };
  const shiftMonth = (n: number) => {
    const m = addMonths(month, n);
    setMonth(m);
    setFocusDate(sameMonth(focusDate, m) ? focusDate : new Date(m.getFullYear(), m.getMonth(), Math.min(focusDate.getDate(), new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())));
  };

  // range 미리보기: 시작만 고른 상태에서 hover한 날까지
  const [ra, rb] = isRange ? (range[0] && !range[1] && hover ? (hover < range[0] ? [hover, range[0]] : [range[0], hover]) : range) : [null, null];
  const tabDate = days.some((d) => sameDay(d, focusDate)) ? focusDate : days.find((d) => sameMonth(d, month))!;

  return (
    <div className={cx('ult-calendar', className)}>
      <div className="ult-calendar__header">
        <span id={labelId} className="ult-calendar__title" aria-live="polite">{t.monthTitle(month.getFullYear(), month.getMonth() + 1)}</span>
        <IconButton size="sm" icon={<ChevronLeft />} aria-label={t.previousMonth} onClick={() => shiftMonth(-1)} />
        <IconButton size="sm" icon={<ChevronRight />} aria-label={t.nextMonth} onClick={() => shiftMonth(1)} />
      </div>
      <table ref={grid} role="grid" className="ult-calendar__grid" aria-labelledby={labelId} aria-label={props['aria-label']} onKeyDown={onKey}
        onMouseLeave={() => setHover(null)}>
        <thead>
          <tr>{t.weekdaysShort.map((w, i) => <th key={i} scope="col" abbr={t.weekdaysLong[i]} className="ult-calendar__weekday">{w}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, r) => (
            <tr key={r}>
              {days.slice(r * 7, r * 7 + 7).map((d) => {
                const off = disabled(d);
                const sel = isRange ? sameDay(d, ra) || sameDay(d, rb) : sameDay(d, single);
                const mid = isRange && !!ra && !!rb && d > ra && d < rb;
                return (
                  <td key={key(d)} role="gridcell" aria-selected={sel || mid || undefined}>
                    <button
                      type="button"
                      className="ult-calendar__day"
                      data-date={key(d)}
                      data-today={sameDay(d, today) || undefined}
                      data-selected={sel || undefined}
                      data-range={mid || undefined}
                      data-range-start={(isRange && sel && !!rb && sameDay(d, ra) && !sameDay(ra, rb)) || undefined}
                      data-range-end={(isRange && sel && !!ra && sameDay(d, rb) && !sameDay(ra, rb)) || undefined}
                      data-outside={!sameMonth(d, month) || undefined}
                      tabIndex={sameDay(d, tabDate) ? 0 : -1}
                      disabled={off}
                      aria-label={t.dateLabel(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getDay(), sameDay(d, today))}
                      aria-current={sameDay(d, today) ? 'date' : undefined}
                      onClick={() => pick(d)}
                      onMouseEnter={() => setHover(d)}
                      onFocus={() => { if (!sameDay(d, focusDate)) setFocusDate(d); }}
                    >
                      {d.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ───────────────────────── DatePicker
interface DatePickerBase {
  size?: 'md' | 'lg';
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
  disabled?: boolean;
  placeholder?: string;
  min?: Date;
  max?: Date;
  isDateDisabled?: (d: Date) => boolean;
  today?: Date;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}
export interface DatePickerSingleProps extends DatePickerBase {
  mode?: 'single';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (d: Date) => void;
}
export interface DatePickerRangeProps extends DatePickerBase {
  mode: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (r: DateRange) => void;
}
export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;

/**
 * 날짜 고르기 필드 (Figma: Date Picker). 왼쪽 달력 아이콘(사방 8) + 값 "2026. 11. 15", 누르면 아래 4px에 Calendar 팝오버.
 * 하루를 고르면(range는 끝까지 고르면) 닫히고 트리거로 포커스가 돌아온다. Esc · 바깥 클릭으로 닫힘.
 */
export function DatePicker(props: DatePickerProps) {
  const { size = 'md', invalid, filled, disabled, placeholder: placeholderProp, min, max, isDateDisabled, today, id, className } = props;
  const isRange = props.mode === 'range';
  const t = useStrings();
  const placeholder = placeholderProp ?? (isRange ? t.pickRange : t.pickDate);
  const [single, setSingle] = useControllable<Date | null>(
    isRange ? undefined : (props as DatePickerSingleProps).value,
    isRange ? null : ((props as DatePickerSingleProps).defaultValue ?? null),
    isRange ? undefined : ((props as DatePickerSingleProps).onChange as ((d: Date | null) => void) | undefined),
  );
  const [range, setRange] = useControllable<DateRange>(
    isRange ? (props as DatePickerRangeProps).value : undefined,
    isRange ? ((props as DatePickerRangeProps).defaultValue ?? [null, null]) : [null, null],
    isRange ? (props as DatePickerRangeProps).onChange : undefined,
  );
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement | null>(null);
  const btn = useRef<HTMLButtonElement | null>(null);
  const floating = useRef<HTMLDivElement | null>(null);
  const pos = useAnchoredPosition(open, anchor as MutableRefObject<HTMLElement | null>, floating as MutableRefObject<HTMLElement | null>, 'bottom-start', 4);
  const pid = useId();

  const close = (restore = true) => { setOpen(false); if (restore) btn.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (floating.current?.contains(t) || anchor.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const text = isRange ? formatRange(range[0], range[1]) : single ? formatDate(single) : '';

  return (
    <div ref={anchor} className={cx('ult-input', 'ult-datepicker', className)} data-size={size} data-open={open || undefined}
      data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}
      onMouseDown={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.ult-input__icon')) { e.preventDefault(); btn.current?.focus(); if (!disabled) setOpen(!open); } }}>
      <span className="ult-input__icon" aria-hidden><CalendarDays /></span>
      <button
        ref={btn}
        id={id}
        type="button"
        className="ult-input__control ult-datepicker__button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? pid : undefined}
        aria-invalid={invalid || undefined}
        aria-label={props['aria-label']}
        aria-describedby={props['aria-describedby']}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}
      >
        <span className="ult-select__value" data-placeholder={!text || undefined}>{text || placeholder}</span>
      </button>
      {open && (
        <Portal>
          <div ref={floating} id={pid} role="dialog" aria-label={isRange ? t.pickRange : t.pickDate} className="ult-popover ult-datepicker__panel"
            data-side={pos.placement.split('-')[0]} style={{ left: pos.x, top: pos.y }}
            onKeyDown={(e) => { if (e.key === 'Tab') { e.preventDefault(); /* 패널 안에서만 돈다 */ const f = Array.from(floating.current?.querySelectorAll<HTMLElement>('button:not(:disabled)[tabindex="0"], .ult-icon-button') ?? []); const i = f.indexOf(document.activeElement as HTMLElement); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus(); } }}>
            {isRange ? (
              <Calendar mode="range" value={range} min={min} max={max} isDateDisabled={isDateDisabled} today={today} autoFocus
                onChange={(r) => { setRange(r); if (r[0] && r[1]) close(); }} />
            ) : (
              <Calendar value={single} min={min} max={max} isDateDisabled={isDateDisabled} today={today} autoFocus
                onChange={(d) => { setSingle(d); close(); }} />
            )}
          </div>
        </Portal>
      )}
    </div>
  );
}
