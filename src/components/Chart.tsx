import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { cx } from '../utils/cx';

// ───────────────────────── 색 · 공용
/** 시리즈 색 — 새 토큰 없이 기존 semantic을 빌린다. 순서: brand → info → success → warning */
export type ChartColor = 'brand' | 'info' | 'success' | 'warning';
const COLOR_VAR: Record<ChartColor, string> = {
  brand: 'var(--color-brand-fg)', info: 'var(--color-feedback-info)', success: 'var(--color-feedback-success)', warning: 'var(--color-feedback-warning)',
};
const ORDER: ChartColor[] = ['brand', 'info', 'success', 'warning'];
const colorOf = (s: ChartSeries, i: number) => COLOR_VAR[s.color ?? ORDER[i % ORDER.length]];

export interface ChartSeries {
  /** data에서 값을 꺼낼 키 */
  key: string;
  label: string;
  color?: ChartColor;
}
export type ChartDatum = Record<string, string | number>;

interface ChartBase {
  data: ChartDatum[];
  /** x축 라벨 키 */
  index: string;
  series: ChartSeries[];
  /** 전체 높이 (기본 200) */
  height?: number;
  /** 값 표시 (기본: 천 단위 쉼표) */
  valueFormatter?: (v: number) => string;
  /** 범례 (기본: 시리즈가 2개 이상일 때) */
  legend?: boolean;
  /** 차트 설명 — svg 이름 · 숨은 데이터 표 제목 */
  'aria-label': string;
  className?: string;
}

const fmtDefault = (v: number) => v.toLocaleString('ko-KR');
const AXIS_W = 32, AXIS_GAP = 8, TOP = 8, X_H = 24;

/** 0부터 시작하는 보기 좋은 눈금 (4칸 안팎) */
function niceTicks(max: number): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => +(i * step).toFixed(6));
}

function useWidth() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** 범례 (Figma: Chart Legend). 점 8×8 radius 2 + 라벨 C1 text/secondary */
export function ChartLegend({ items, className }: { items: { label: ReactNode; color?: ChartColor }[]; className?: string }) {
  return (
    <ul className={cx('ult-chart-legend', className)}>
      {items.map((it, i) => (
        <li key={i}><span className="ult-chart-legend__dot" style={{ background: COLOR_VAR[it.color ?? ORDER[i % ORDER.length]] }} aria-hidden />{it.label}</li>
      ))}
    </ul>
  );
}

/** 차트 껍데기: 범례 · 크기 재기 · 축 · 툴팁 · 숨은 표 · 키보드(← →) */
function ChartFrame({
  kind, data, index, series, height = 200, valueFormatter = fmtDefault, legend, className, 'aria-label': label,
  plot,
}: ChartBase & {
  kind: 'bar' | 'line';
  plot: (g: { x0: number; w: number; y: (v: number) => number; band: number; base: number; active: number | null }) => ReactNode;
}) {
  const [wrap, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const n = data.length;
  const max = Math.max(0, ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] || 1;
  const x0 = AXIS_W + AXIS_GAP;
  const w = Math.max(width - x0, 0);
  const plotH = height - TOP - X_H;
  const base = TOP + plotH;
  const y = (v: number) => base - (plotH * v) / top;
  const band = n ? w / n : 0;
  const showLegend = legend ?? series.length > 1;

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left - x0;
    if (px < 0 || px > w || !n) { setActive(null); return; }
    setActive(Math.min(n - 1, Math.max(0, Math.floor(px / band))));
  };
  const onKey = (e: KeyboardEvent) => {
    if (!n) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); setActive((a) => (a === null ? 0 : Math.min(n - 1, a + 1))); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setActive((a) => (a === null ? n - 1 : Math.max(0, a - 1))); }
    else if (e.key === 'Escape') setActive(null);
  };
  const cx_ = active === null ? 0 : x0 + band * (active + 0.5);
  const flip = cx_ > x0 + w / 2;

  return (
    <figure className={cx('ult-chart', className)} data-kind={kind}>
      {showLegend && <ChartLegend items={series.map((s, i) => ({ label: s.label, color: s.color ?? ORDER[i % ORDER.length] }))} />}
      <div ref={wrap} className="ult-chart__plot" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={label} tabIndex={0} className="ult-chart__svg"
            onPointerMove={onMove} onPointerLeave={() => setActive(null)} onKeyDown={onKey} onBlur={() => setActive(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={x0} x2={width} y1={Math.round(y(t)) + 0.5} y2={Math.round(y(t)) + 0.5} className="ult-chart__grid" />
                <text x={AXIS_W} y={y(t) + 4} textAnchor="end" className="ult-chart__axis">{valueFormatter(t)}</text>
              </g>
            ))}
            {data.map((d, i) => (
              <text key={i} x={x0 + band * (i + 0.5)} y={height - 6} textAnchor="middle" className="ult-chart__axis">{String(d[index])}</text>
            ))}
            {plot({ x0, w, y, band, base, active })}
          </svg>
        )}
        {active !== null && data[active] && (
          <div className="ult-chart-tooltip" role="presentation" style={flip ? { left: cx_ - 12, transform: 'translateX(-100%)' } : { left: cx_ + 12 }}>
            <div className="ult-chart-tooltip__title">{String(data[active][index])}</div>
            {series.map((s, i) => (
              <div key={s.key} className="ult-chart-tooltip__row">
                <span className="ult-chart-legend__dot" style={{ background: colorOf(s, i) }} aria-hidden />
                <span className="ult-chart-tooltip__label">{s.label}</span>
                <span className="ult-chart-tooltip__value">{valueFormatter(Number(data[active][s.key]) || 0)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <table className="ult-visually-hidden">
        <caption>{label}</caption>
        <thead><tr><th scope="col">{index}</th>{series.map((s) => <th key={s.key} scope="col">{s.label}</th>)}</tr></thead>
        <tbody>{data.map((d, i) => <tr key={i}><th scope="row">{String(d[index])}</th>{series.map((s) => <td key={s.key}>{valueFormatter(Number(d[s.key]) || 0)}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}

// ───────────────────────── BarChart
export type BarChartProps = ChartBase;

/** 위 모서리만 둥근 막대 경로 */
function barPath(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h));
  return `M${x},${y + h}V${y + rr}A${rr},${rr} 0 0 1 ${x + rr},${y}H${x + w - rr}A${rr},${rr} 0 0 1 ${x + w},${y + rr}V${y + h}Z`;
}

/**
 * 세로 막대 (Figma: Bar Chart). 카테고리 사이 35%, 그룹 막대 사이 2, 위 모서리 radius/xs.
 * 가로 격자 border/subtle, 축 C1 text/tertiary, hover하면 그 칸에 state/hover 띠 + 툴팁. ← → 로도 옮겨 볼 수 있다.
 */
export function BarChart(props: BarChartProps) {
  const { data, series } = props;
  const k = series.length;
  return (
    <ChartFrame {...props} kind="bar" plot={({ x0, y, band, base, active }) => {
      const inner = band * (1 - 0.35);
      const bw = Math.max(1, (inner - 2 * (k - 1)) / k);
      return (
        <>
          {active !== null && <rect x={x0 + band * active} y={TOP} width={band} height={base - TOP} rx={4} className="ult-chart__hover" />}
          {data.map((d, i) => series.map((s, j) => {
            const v = Number(d[s.key]) || 0;
            const bx = x0 + band * i + (band - inner) / 2 + j * (bw + 2);
            const top = y(v);
            return <path key={`${i}-${s.key}`} d={barPath(bx, top, bw, base - top, 4)} style={{ fill: colorOf(s, j) }} />;
          }))}
        </>
      );
    }} />
  );
}

// ───────────────────────── LineChart
export interface LineChartProps extends ChartBase {
  /** 선 아래를 같은 색 10% → 0%로 채움 */
  area?: boolean;
}

/**
 * 꺾은선 (Figma: Line Chart). 선 1.5px, 점은 hover 때만 (보이는 반지름 3 + 바탕색 테두리 2), hover 기준선 border/default.
 * 점 테두리 색은 --ult-chart-bg (기본 bg/canvas)로 바꿀 수 있다.
 */
export function LineChart({ area, ...props }: LineChartProps) {
  const { data, series } = props;
  const gid = useId().replace(/[^a-zA-Z0-9-_]/g, '');
  return (
    <ChartFrame {...props} kind="line" plot={({ x0, y, band, base, active }) => {
      const px = (i: number) => x0 + band * (i + 0.5);
      return (
        <>
          {area && (
            <defs>
              {series.map((s, j) => (
                <linearGradient key={s.key} id={`${gid}-${j}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" style={{ stopColor: colorOf(s, j), stopOpacity: 0.1 }} />
                  <stop offset="100%" style={{ stopColor: colorOf(s, j), stopOpacity: 0 }} />
                </linearGradient>
              ))}
            </defs>
          )}
          {active !== null && <line x1={px(active)} x2={px(active)} y1={TOP} y2={base} className="ult-chart__cursor" />}
          {series.map((s, j) => {
            const pts = data.map((d, i) => `${px(i)},${y(Number(d[s.key]) || 0)}`);
            if (!pts.length) return null;
            return (
              <g key={s.key}>
                {area && <path d={`M${pts.join('L')}L${px(data.length - 1)},${base}L${px(0)},${base}Z`} fill={`url(#${gid}-${j})`} />}
                <path d={`M${pts.join('L')}`} className="ult-chart__line" style={{ stroke: colorOf(s, j) }} />
                {active !== null && data[active] && (
                  <circle cx={px(active)} cy={y(Number(data[active][s.key]) || 0)} r={4} className="ult-chart__dot" style={{ fill: colorOf(s, j) }} />
                )}
              </g>
            );
          })}
        </>
      );
    }} />
  );
}
