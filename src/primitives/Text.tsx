import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

/** Figma 텍스트 스타일 (Text Font/*) */
export type TextVariant =
  | 'h1' | 'h2' | 'h3' | 'h4' | 'h5'
  | 's1' | 's2'
  | 'b1' | 'b2' | 'b3' | 'b4'
  | 'c1' | 'c2' | 'c3'
  | 'label';

export type TextTone = 'primary' | 'secondary' | 'tertiary' | 'brand' | 'danger' | 'success' | 'warning' | 'info' | 'inherit';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  variant?: TextVariant;
  tone?: TextTone;
  /** 한 줄로 자르고 … 표시 */
  truncate?: boolean;
}

const DEFAULT_TAG: Partial<Record<TextVariant, ElementType>> = {
  h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h5', s1: 'p', s2: 'p', label: 'span', c1: 'span', c2: 'span', c3: 'span',
};

export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as, variant = 'b3', tone = 'primary', truncate, className, ...rest },
  ref,
) {
  const Tag = as ?? DEFAULT_TAG[variant] ?? 'p';
  return (
    <Tag
      ref={ref}
      className={cx('ult-text', className)}
      data-variant={variant}
      data-tone={tone}
      data-truncate={truncate || undefined}
      {...rest}
    />
  );
});

export interface HeadingProps extends Omit<TextProps, 'variant'> {
  level?: 1 | 2 | 3 | 4 | 5;
}

/** 제목. level 1~5 → H1~H5 스타일 */
export const Heading = forwardRef<HTMLElement, HeadingProps>(function Heading({ level = 3, ...rest }, ref) {
  return <Text ref={ref} variant={`h${level}` as TextVariant} {...rest} />;
});
