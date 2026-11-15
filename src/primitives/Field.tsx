import {
  cloneElement, forwardRef, isValidElement, useId,
  type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../utils/cx';

export interface FieldProps {
  /** 위 라벨 (Figma: Label · Show label) */
  label?: ReactNode;
  /** 아래 도움말 (Figma: Helper · Show helper) */
  helper?: ReactNode;
  /** 오류 메시지 — 있으면 Error 상태가 되고 helper 대신 보인다 */
  error?: ReactNode;
  /** 입력 요소 하나 (Input · Textarea · Select) */
  children: ReactElement<{ id?: string; invalid?: boolean; 'aria-describedby'?: string }>;
  className?: string;
}

/** 라벨 + 입력 + 도움말 묶음. 안의 입력에 id · aria-describedby · invalid를 자동으로 연결한다 */
export function Field({ label, helper, error, children, className }: FieldProps) {
  const uid = useId();
  const id = children.props.id ?? uid;
  const msgId = `${id}-msg`;
  const message = error ?? helper;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        invalid: Boolean(error) || children.props.invalid,
        'aria-describedby': message ? msgId : undefined,
      })
    : children;
  return (
    <div className={cx('ult-field', className)} data-invalid={error ? true : undefined}>
      {label && <label className="ult-field__label" htmlFor={id}>{label}</label>}
      {control}
      {message && <div id={msgId} className="ult-field__message" role={error ? 'alert' : undefined}>{message}</div>}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** md 32 · lg 40 */
  size?: 'md' | 'lg';
  /** 앞 아이콘 (검색 바 등) */
  leadingIcon?: ReactNode;
  /** 뒤 요소 (단위, 버튼 등) */
  trailing?: ReactNode;
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', leadingIcon, trailing, invalid, className, disabled, ...rest },
  ref,
) {
  return (
    <div className={cx('ult-input', className)} data-size={size} data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
      {leadingIcon && <span className="ult-input__icon" aria-hidden>{leadingIcon}</span>}
      <input ref={ref} className="ult-input__control" disabled={disabled} aria-invalid={invalid || undefined} {...rest} />
      {trailing && <span className="ult-input__trailing">{trailing}</span>}
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, className, rows = 4, ...rest },
  ref,
) {
  return (
    <textarea ref={ref} rows={rows} className={cx('ult-textarea', className)} data-invalid={invalid || undefined} aria-invalid={invalid || undefined} {...rest} />
  );
});

export interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: 'md' | 'lg';
  invalid?: boolean;
}

/** 브라우저 기본 select에 Ultima 스타일을 입힌 것 (Figma: Select). 검색 · 다중 선택은 3단계 Combobox에서 */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { size = 'md', invalid, className, children, disabled, ...rest },
  ref,
) {
  return (
    <div className={cx('ult-select', className)} data-size={size} data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
      <select ref={ref} className="ult-select__control" disabled={disabled} aria-invalid={invalid || undefined} {...rest}>
        {children}
      </select>
      <ChevronDown className="ult-select__chevron" aria-hidden />
    </div>
  );
});
