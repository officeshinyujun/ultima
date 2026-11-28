import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { useStrings } from '../i18n';

// ───────────────────────── Kbd
export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** 배경. 'none' = 테두리 · 글자만, 색 문자열 = 그 색 (예: 'var(--color-bg-surface-3)'). 기본 bg/surface-2.
   *  앱 전체는 CSS 변수 --ult-kbd-bg로 바꿀 수 있다 */
  background?: 'none' | (string & {});
}

/** 키보드 단축키 표시 (Figma: Kbd). 높이 20, radius/xs */
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({ background, className, style, ...rest }, ref) {
  const custom = background && background !== 'none' ? background : undefined;
  return (
    <kbd
      ref={ref}
      className={cx('ult-kbd', className)}
      data-bg={background === 'none' ? 'none' : undefined}
      style={custom ? ({ '--ult-kbd-bg': custom, ...style } as CSSProperties) : style}
      {...rest}
    />
  );
});

// ───────────────────────── Spinner
export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** sm 16 · md 20 · lg 24 */
  size?: 'sm' | 'md' | 'lg';
  /** 스크린리더에 읽힐 말 */
  label?: string;
}

/** 로딩 표시 (Figma: Spinner). 트랙 border/default + 호 icon/primary */
export function Spinner({ size = 'md', label, className, ...rest }: SpinnerProps) {
  const t = useStrings();
  return (
    <span role="status" aria-label={label ?? t.loading} className={cx('ult-spinner', className)} data-size={size} {...rest}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="10" className="ult-spinner__track" />
        <circle cx="12" cy="12" r="10" className="ult-spinner__arc" />
      </svg>
    </span>
  );
}

// ───────────────────────── Skeleton
export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /** text: 한 줄 높이 12 · circle · rect */
  shape?: 'text' | 'circle' | 'rect';
  width?: number | string;
  height?: number | string;
  /** text 전용 — 여러 줄 (마지막 줄은 60%) */
  lines?: number;
}

/** 내용이 오기 전 자리 표시 (Figma: Skeleton). 스크린리더에는 숨긴다 — 감싸는 영역에 aria-busy를 주세요 */
export function Skeleton({ shape = 'text', width, height, lines = 1, className, style, ...rest }: SkeletonProps) {
  if (shape === 'text' && lines > 1) {
    return (
      <span className={cx('ult-skeleton-lines', className)} aria-hidden style={{ width, ...style }} {...rest}>
        {Array.from({ length: lines }, (_, i) => <span key={i} className="ult-skeleton" data-shape="text" style={{ width: i === lines - 1 ? '60%' : '100%' }} />)}
      </span>
    );
  }
  const s: CSSProperties = { width: width ?? (shape === 'circle' ? 32 : shape === 'rect' ? '100%' : '100%'), height: height ?? (shape === 'circle' ? 32 : shape === 'rect' ? 96 : 12), ...style };
  return <span aria-hidden className={cx('ult-skeleton', className)} data-shape={shape} style={s} {...rest} />;
}

// ───────────────────────── Progress
export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** 0 ~ max. 없으면 끝을 모르는 진행(왔다 갔다) */
  value?: number;
  max?: number;
  tone?: 'neutral' | 'success' | 'danger';
  /** 접근성 이름 (예: "업로드 진행률") */
  label?: string;
  /** 오른쪽에 % 표시 */
  showValue?: boolean;
  /** 막대 아래/옆 보조 내용 */
  children?: ReactNode;
}

/** 진행률 막대 (Figma: Progress). 높이 4, radius/full */
export function Progress({ value, max = 100, tone = 'neutral', label, showValue, className, children, ...rest }: ProgressProps) {
  const pct = value === undefined ? undefined : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('ult-progress', className)} data-tone={tone} {...rest}>
      <div
        className="ult-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        data-indeterminate={pct === undefined || undefined}
      >
        <span className="ult-progress__bar" style={pct === undefined ? undefined : { width: `${pct}%` }} />
      </div>
      {showValue && pct !== undefined && <span className="ult-progress__value">{Math.round(pct)}%</span>}
      {children}
    </div>
  );
}
