import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { mergeRefs } from '../utils/overlay';

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  /** 가운데 글자 (C1 text/tertiary, 양쪽 선) */
  label?: ReactNode;
  /** 꾸밈용이면 읽지 않음 (기본 true) */
  decorative?: boolean;
}

/** 구분선 (Figma: Separator). 1px border/subtle, 가로 · 세로, label이면 글자와 선 사이 12 */
export function Separator({ orientation = 'horizontal', label, decorative = true, className, ...rest }: SeparatorProps) {
  const a11y = decorative ? { role: 'none' as const } : { role: 'separator' as const, 'aria-orientation': orientation };
  return (
    <div className={cx('ult-separator', className)} data-orientation={orientation} data-label={label ? true : undefined} {...a11y} {...rest}>
      {label && <span className="ult-separator__label">{label}</span>}
    </div>
  );
}

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** 최대 높이 (넘치면 세로 스크롤) */
  maxHeight?: number | string;
  /** 가로 스크롤도 */
  horizontal?: boolean;
  children: ReactNode;
}

/**
 * 얇은 스크롤바 영역 (Figma: Scroll Area). thumb 6 (hover 8) · radius full · border/default (hover border/strong),
 * 스크롤 · hover 중에만 보인다. 키보드로도 스크롤되게 tabIndex 0 (aria-label 권장).
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { maxHeight, horizontal, className, style, children, onScroll, ...rest },
  ref,
) {
  const el = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div
      ref={mergeRefs(el, ref)}
      tabIndex={0}
      className={cx('ult-scroll-area', 'ult-scroll', className)}
      data-horizontal={horizontal || undefined}
      style={{ maxHeight, ...style }}
      onScroll={(e) => {
        onScroll?.(e);
        el.current?.setAttribute('data-scrolling', '');
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => el.current?.removeAttribute('data-scrolling'), 800);
      }}
      {...rest}
    >
      {children}
    </div>
  );
});
