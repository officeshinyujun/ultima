import { Fragment, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';
import { IconButton } from '../primitives/Button';
import { useStrings } from '../i18n';

// ───────────────────────── Pagination
type PageItem = number | 'start-ellipsis' | 'end-ellipsis';

/** 1 … 4 5 6 … 20 — 양 끝 boundaryCount개, 현재 양옆 siblingCount개. 접히는 칸이 한 장뿐이면 숫자로 보여준다 */
export function paginationRange(page: number, count: number, siblingCount = 1, boundaryCount = 1): PageItem[] {
  const range = (a: number, b: number) => Array.from({ length: Math.max(b - a + 1, 0) }, (_, i) => a + i);
  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);
  const siblingsStart = Math.max(Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1), boundaryCount + 2);
  const siblingsEnd = Math.min(Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2), endPages.length > 0 ? endPages[0] - 2 : count - 1);
  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2 ? ['start-ellipsis' as const] : boundaryCount + 1 < count - boundaryCount ? [boundaryCount + 1] : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaryCount - 1 ? ['end-ellipsis' as const] : count - boundaryCount > boundaryCount ? [count - boundaryCount] : []),
    ...endPages,
  ];
}

export interface PaginationProps {
  /** 전체 페이지 수 */
  count: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  siblingCount?: number;
  boundaryCount?: number;
  'aria-label'?: string;
  className?: string;
}

/**
 * 페이지 이동 (Figma: Pagination · Pagination Item). 항목 32×32 radius/md, 현재 페이지 state/selected + text/primary,
 * 이전/다음은 Ghost Icon Button md. aria-current="page".
 */
export function Pagination({ count, page, defaultPage = 1, onPageChange, siblingCount = 1, boundaryCount = 1, className, 'aria-label': labelProp }: PaginationProps) {
  const t = useStrings();
  const label = labelProp ?? t.pagination;
  const [cur, setCur] = useControllable(page, defaultPage, onPageChange);
  const go = (p: number) => { if (p >= 1 && p <= count && p !== cur) setCur(p); };
  return (
    <nav aria-label={label} className={cx('ult-pagination', className)}>
      <IconButton icon={<ChevronLeft />} aria-label={t.previousPage} disabled={cur <= 1} onClick={() => go(cur - 1)} />
      <ul className="ult-pagination__list">
        {paginationRange(cur, count, siblingCount, boundaryCount).map((it) => (
          <li key={it}>
            {typeof it === 'number' ? (
              <button type="button" className="ult-pagination__item" aria-current={it === cur ? 'page' : undefined}
                aria-label={t.pageN(it)} onClick={() => go(it)}>{it}</button>
            ) : (
              <span className="ult-pagination__item" data-ellipsis aria-hidden>…</span>
            )}
          </li>
        ))}
      </ul>
      <IconButton icon={<ChevronRight />} aria-label={t.nextPage} disabled={cur >= count} onClick={() => go(cur + 1)} />
    </nav>
  );
}

// ───────────────────────── Stepper
export interface StepItem {
  label: ReactNode;
  description?: ReactNode;
}
export interface StepperProps {
  steps: StepItem[];
  /** 지금 단계 (0부터). steps.length면 모두 끝남 */
  current: number;
  'aria-label'?: string;
  className?: string;
}

/**
 * 진행 단계 (Figma: Stepper · Step). 원 24 + 라벨 B3 (+ 설명 C1), 단계 사이 1px 선이 남은 폭을 채운다.
 * 끝남 = action/primary + check, 지금 = 1px text/primary 테두리, 남음 = border/default + text/tertiary. aria-current="step".
 */
export function Stepper({ steps, current, className, 'aria-label': label }: StepperProps) {
  const t = useStrings();
  return (
    <ol aria-label={label ?? t.stepper} className={cx('ult-stepper', className)}>
      {steps.map((s, i) => {
        const state = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
        return (
          <Fragment key={i}>
            <li className="ult-step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="ult-step__dot" aria-hidden>{state === 'complete' ? <Check /> : i + 1}</span>
              <span className="ult-step__text">
                <span className="ult-step__label">{s.label}{state === 'complete' && <span className="ult-visually-hidden"> ({t.stepComplete})</span>}</span>
                {s.description && <span className="ult-step__desc">{s.description}</span>}
              </span>
            </li>
            {i < steps.length - 1 && <li className="ult-step__line" data-done={i < current || undefined} aria-hidden role="presentation" />}
          </Fragment>
        );
      })}
    </ol>
  );
}
