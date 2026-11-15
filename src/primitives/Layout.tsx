import { forwardRef, type CSSProperties, type ElementType, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

/** spacing 토큰 (Figma `spacing` 컬렉션의 s-4 ~ s-32) */
export type Space = 0 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32;

const gapVar = (g?: Space) => (g === undefined ? undefined : g === 0 ? '0px' : `var(--s-${g})`);

export interface StackProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** 아이템 사이 간격 (spacing 토큰) */
  gap?: Space;
  align?: CSSProperties['alignItems'];
  justify?: CSSProperties['justifyContent'];
}

/** 세로로 쌓는 레이아웃 */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { as: Tag = 'div', gap = 8, align, justify, className, style, ...rest },
  ref,
) {
  return (
    <Tag
      ref={ref}
      className={cx('ult-stack', className)}
      style={{ gap: gapVar(gap), alignItems: align, justifyContent: justify, ...style }}
      {...rest}
    />
  );
});

export interface InlineProps extends StackProps {
  /** 넘치면 다음 줄로 */
  wrap?: boolean;
}

/** 가로로 나열하는 레이아웃 */
export const Inline = forwardRef<HTMLElement, InlineProps>(function Inline(
  { as: Tag = 'div', gap = 8, align = 'center', justify, wrap = false, className, style, ...rest },
  ref,
) {
  return (
    <Tag
      ref={ref}
      className={cx('ult-inline', className)}
      data-wrap={wrap || undefined}
      style={{ gap: gapVar(gap), alignItems: align, justifyContent: justify, ...style }}
      {...rest}
    />
  );
});

/** 세로 스택 — Stack과 같다 (SwiftUI · Chakra에서 익숙한 이름) */
export const VStack = forwardRef<HTMLElement, StackProps>(function VStack(props, ref) {
  return <Stack ref={ref} {...props} />;
});

/** 가로 스택 — Inline과 같다 (세로 가운데 정렬 기본, wrap으로 줄바꿈) */
export const HStack = forwardRef<HTMLElement, InlineProps>(function HStack(props, ref) {
  return <Inline ref={ref} {...props} />;
});
