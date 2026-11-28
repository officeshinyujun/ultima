import {
  cloneElement, forwardRef, isValidElement, useId,
  type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown, CircleAlert } from 'lucide-react';
import { cx } from '../utils/cx';
import { useStrings } from '../i18n';

export interface FieldProps {
  /** 위 라벨 (Figma: Label · Show label) */
  label?: ReactNode;
  /** 아래 도움말 (Figma: Helper · Show helper) */
  helper?: ReactNode;
  /** 오류 메시지 — 있으면 Error 상태가 되고 helper 대신 보인다 (앞에 circle-alert 14) */
  error?: ReactNode;
  /** 필수 — 라벨 뒤 " *"(feedback/danger), 안쪽 입력에 aria-required (Figma: Required) */
  required?: boolean;
  /** 선택 입력 — 라벨 뒤 "(선택)" */
  optional?: boolean;
  /** 입력 요소 하나 (Input · Textarea · Select · SelectMenu · Slider …) */
  children: ReactElement<{ id?: string; invalid?: boolean; 'aria-describedby'?: string; 'aria-required'?: boolean; 'aria-labelledby'?: string }>;
  className?: string;
}

/**
 * 라벨 + 입력 + 도움말 묶음. 안의 입력에 id · aria-describedby · invalid · aria-required를 자동으로 연결한다.
 * <label for>로 이름을 못 붙이는 부품(Slider처럼 role만 있는 것)은 aria-labelledby로 잇는다.
 */
export function Field({ label, helper, error, required, optional, children, className }: FieldProps) {
  const t = useStrings();
  const uid = useId();
  const id = children.props.id ?? uid;
  const msgId = `${id}-msg`;
  const labelId = `${id}-label`;
  const message = error ?? helper;
  const byLabel = Boolean(label) && Boolean((children.type as { labelledBy?: boolean } | undefined)?.labelledBy);
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        invalid: Boolean(error) || children.props.invalid,
        'aria-describedby': [children.props['aria-describedby'], message ? msgId : undefined].filter(Boolean).join(' ') || undefined,
        ...(required ? { 'aria-required': true } : {}),
        ...(byLabel && !children.props['aria-labelledby'] ? { 'aria-labelledby': labelId } : {}),
      })
    : children;
  return (
    <div className={cx('ult-field', className)} data-invalid={error ? true : undefined}>
      {label && (
        <label
          id={labelId}
          className="ult-field__label"
          htmlFor={id}
          onClick={byLabel ? () => document.getElementById(id)?.focus() : undefined}
        >
          {label}
          {required && <span className="ult-field__required" aria-hidden> *</span>}
          {optional && <span className="ult-field__optional">{t.optional}</span>}
        </label>
      )}
      {control}
      {message && (
        <div id={msgId} className="ult-field__message" role={error ? 'alert' : undefined}>
          {error && <CircleAlert className="ult-field__error-icon" aria-hidden />}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}

/** 입력 틀의 `filled` → `data-fill` (끈 때만 붙인다). 다른 입력 컴포넌트도 같이 쓴다 */
export const fillAttr = (filled: boolean | undefined) => (filled === false ? 'none' : undefined);

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** sm 28 · md 32 · lg 40 */
  size?: 'sm' | 'md' | 'lg';
  /** 앞 아이콘 (검색 바 등) */
  leadingIcon?: ReactNode;
  /** 뒤 요소 (단위, 버튼 등) */
  trailing?: ReactNode;
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', leadingIcon, trailing, invalid, filled = true, className, disabled, ...rest },
  ref,
) {
  return (
    <div className={cx('ult-input', className)} data-size={size} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}>
      {leadingIcon && <span className="ult-input__icon" aria-hidden>{leadingIcon}</span>}
      <input ref={ref} className="ult-input__control" disabled={disabled} aria-invalid={invalid || undefined} {...rest} />
      {trailing && <span className="ult-input__trailing">{trailing}</span>}
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, filled = true, className, rows = 4, ...rest },
  ref,
) {
  return (
    <textarea ref={ref} rows={rows} className={cx('ult-textarea', className)} data-invalid={invalid || undefined} data-fill={fillAttr(filled)} aria-invalid={invalid || undefined} {...rest} />
  );
});

export interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: 'md' | 'lg';
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
}

/** 브라우저 기본 select에 Ultima 스타일을 입힌 것 (Figma: Select). 검색 · 다중 선택은 3단계 Combobox에서 */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { size = 'md', invalid, filled = true, className, children, disabled, ...rest },
  ref,
) {
  return (
    <div className={cx('ult-select', className)} data-size={size} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}>
      <select ref={ref} className="ult-select__control" disabled={disabled} aria-invalid={invalid || undefined} {...rest}>
        {children}
      </select>
      <ChevronDown className="ult-select__chevron" aria-hidden />
    </div>
  );
});
