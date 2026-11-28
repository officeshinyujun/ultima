import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { cx } from '../utils/cx';
import { useStrings } from '../i18n';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma: Variant */
  variant?: 'neutral' | 'brand' | 'danger';
  /** 숫자. max를 넘으면 `max+`로 표시 */
  count?: number;
  max?: number;
}

/** 숫자 배지 (트리 아이템 카운트 등). 높이 24 · 최소 폭 24 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = 'neutral', count, max = 99, className, children, ...rest },
  ref,
) {
  const content = count !== undefined ? (count > max ? `${max}+` : String(count)) : children;
  return <span ref={ref} className={cx('ult-badge', className)} data-variant={variant} {...rest}>{content}</span>;
});

export type TagColor = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma: Color */
  color?: TagColor;
  /** 앞 점 (Figma: Dot) */
  dot?: boolean;
  /** 있으면 지우기 버튼이 생긴다 (Figma: Removable) */
  onRemove?: () => void;
  removeLabel?: string;
}

export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  { color = 'neutral', dot = true, onRemove, removeLabel, className, children, ...rest },
  ref,
) {
  const t = useStrings();
  return (
    <span ref={ref} className={cx('ult-tag', className)} data-color={color} {...rest}>
      {dot && <span className="ult-tag__dot" aria-hidden />}
      <span className="ult-tag__label">{children}</span>
      {onRemove && (
        <button type="button" className="ult-tag__remove" onClick={onRemove} aria-label={removeLabel ?? (typeof children === 'string' || typeof children === 'number' ? t.removeItem(String(children)) : t.remove)}>
          <X aria-hidden />
        </button>
      )}
    </span>
  );
});

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 선택됨 (Figma: Selected=On) — aria-pressed */
  selected?: boolean;
  icon?: ReactNode;
}

/** 필터 · 선택 칩. 선택되면 중립 채움(state/selected) + 체크 */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { selected = false, icon, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cx('ult-chip', className)} data-selected={selected || undefined} aria-pressed={selected} {...rest}>
      {selected ? <Check className="ult-chip__icon" aria-hidden /> : icon && <span className="ult-chip__icon" aria-hidden>{icon}</span>}
      <span>{children}</span>
    </button>
  );
});
