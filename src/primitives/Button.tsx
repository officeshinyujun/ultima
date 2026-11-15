import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cx } from '../utils/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ControlSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma: Variant */
  variant?: ButtonVariant;
  /** Figma: Size — sm 28 · md 32 · lg 40 */
  size?: ControlSize;
  /** 라벨 앞 아이콘 (Figma: Leading icon) */
  leadingIcon?: ReactNode;
  /** 라벨 뒤 아이콘 (Figma: Trailing icon) */
  trailingIcon?: ReactNode;
  /** 처리 중 — 앞 아이콘 자리에 스피너를 보이고 클릭을 막는다 */
  loading?: boolean;
  /** 부모 폭을 채운다 */
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', leadingIcon, trailingIcon, loading, fullWidth, disabled, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('ult-button', className)}
      data-variant={variant}
      data-size={size}
      data-full={fullWidth || undefined}
      data-loading={loading || undefined}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle className="ult-button__icon ult-spin" aria-hidden /> : leadingIcon && <span className="ult-button__icon" aria-hidden>{leadingIcon}</span>}
      {children !== undefined && <span className="ult-button__label">{children}</span>}
      {trailingIcon && <span className="ult-button__icon" aria-hidden>{trailingIcon}</span>}
    </button>
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma: Variant */
  variant?: 'ghost' | 'secondary';
  /** sm 28 · md 32 · lg 40 (lg는 radius/lg + 20px 아이콘) */
  size?: ControlSize;
  icon: ReactNode;
  /** 아이콘만 있으므로 접근성 이름이 꼭 필요하다 */
  'aria-label': string;
  /** 선택 상태 (Figma: State=Selected) — 토글이면 aria-pressed로 노출 */
  selected?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'ghost', size = 'md', icon, selected, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('ult-icon-button', className)}
      data-variant={variant}
      data-size={size}
      data-selected={selected || undefined}
      aria-pressed={selected === undefined ? undefined : selected}
      {...rest}
    >
      <span className="ult-icon-button__icon" aria-hidden>{icon}</span>
    </button>
  );
});
