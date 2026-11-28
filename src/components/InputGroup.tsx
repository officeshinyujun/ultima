import {
  forwardRef, useRef, useState, type ButtonHTMLAttributes, type ClipboardEvent, type InputHTMLAttributes, type KeyboardEvent, type ReactNode,
} from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { cx } from '../utils/cx';
import { fillAttr } from '../primitives/Field';
import { useControllable } from '../utils/overlay';
import { useStrings } from '../i18n';

// ───────────────────────── InputGroup
export interface InputGroupProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** sm 28 · md 32 · lg 40 */
  size?: 'sm' | 'md' | 'lg';
  /** 앞 글자 addon (예: https://) */
  start?: ReactNode;
  /** 뒤 글자 addon (예: .ultima.app · MB) */
  end?: ReactNode;
  /** 앞 아이콘 (addon 대신) */
  leadingIcon?: ReactNode;
  /** 필드 안 오른쪽 버튼 — <InputGroupButton> */
  action?: ReactNode;
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
}

/**
 * 앞 · 뒤 addon이 붙은 입력 (Figma: Input Group). 글자 addon = 좌우 10 · bg/surface-1 · B3 text/tertiary,
 * 필드와 1px border/default 세로선으로 구분. 버튼 addon = 안쪽 24 버튼, 사방 4.
 */
export const InputGroup = forwardRef<HTMLInputElement, InputGroupProps>(function InputGroup(
  { size = 'md', start, end, leadingIcon, action, invalid, filled, disabled, className, ...rest },
  ref,
) {
  return (
    <div
      className={cx('ult-input', 'ult-input-group', className)}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-fill={fillAttr(filled)}
      data-start={start ? true : undefined}
      data-end={end ? true : undefined}
      data-action={action ? true : undefined}
    >
      {start && <span className="ult-input-group__addon" data-side="start">{start}</span>}
      {leadingIcon && !start && <span className="ult-input__icon" aria-hidden>{leadingIcon}</span>}
      <input ref={ref} className="ult-input__control" disabled={disabled} aria-invalid={invalid || undefined} {...rest} />
      {end && <span className="ult-input-group__addon" data-side="end">{end}</span>}
      {action && <span className="ult-input-group__action">{action}</span>}
    </div>
  );
});

export interface InputGroupButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  'aria-label': string;
}

/** 필드 안 24 버튼 (복사 · 비밀번호 보기 등). Ghost, 아이콘 14 */
export function InputGroupButton({ icon, className, type = 'button', ...rest }: InputGroupButtonProps) {
  return (
    <button type={type} className={cx('ult-input-group__btn', className)} {...rest}>
      <span aria-hidden>{icon}</span>
    </button>
  );
}

// ───────────────────────── PasswordInput
export interface PasswordInputProps extends Omit<InputGroupProps, 'type' | 'action' | 'start' | 'end'> {
  /** 앞 자물쇠 아이콘 */
  lockIcon?: boolean;
}

/** 비밀번호 입력 (Figma: Password Input). 오른쪽 24 버튼으로 보기 / 숨기기 (aria-pressed) */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { lockIcon, autoComplete = 'current-password', ...rest },
  ref,
) {
  const [show, setShow] = useState(false);
  const t = useStrings();
  return (
    <InputGroup
      ref={ref}
      type={show ? 'text' : 'password'}
      autoComplete={autoComplete}
      leadingIcon={lockIcon ? <Lock /> : undefined}
      action={
        <InputGroupButton icon={show ? <EyeOff /> : <Eye />} aria-label={show ? t.hidePassword : t.showPassword}
          aria-pressed={show} disabled={rest.disabled} onClick={() => setShow(!show)} />
      }
      {...rest}
    />
  );
});

// ───────────────────────── OtpInput
export interface OtpInputProps {
  /** 자리 수 (기본 6) */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** 다 채우면 */
  onComplete?: (value: string) => void;
  /** n칸마다 "–" (0이면 없음, 기본 3) */
  groupSize?: number;
  /** 숫자만 (기본 true) */
  numeric?: boolean;
  invalid?: boolean;
  /** false = 배경 없이 테두리만 (모든 상태). 기본 true */
  filled?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}

/**
 * 인증 코드 입력 (Figma: OTP Input). 칸 40×40 · 사이 8 · 3칸마다 "–"(사이 12), 글자 S1 가운데.
 * 입력하면 다음 칸, Backspace는 비우고 앞 칸, ← → 이동, 붙여넣기로 전체 채움. 다 채우면 onComplete.
 */
export function OtpInput({
  length = 6, value, defaultValue = '', onChange, onComplete, groupSize = 3, numeric = true, invalid, filled, disabled, autoFocus,
  'aria-label': labelProp, 'aria-describedby': describedBy, className,
}: OtpInputProps) {
  const t = useStrings();
  const label = labelProp ?? t.otpCode;
  const [code, setCode] = useControllable(value, defaultValue, onChange);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length }, (_, i) => code[i] ?? '');
  const ok = (ch: string) => (numeric ? /^[0-9]$/.test(ch) : /^\S$/.test(ch));
  const focusAt = (i: number) => { const el = refs.current[Math.max(0, Math.min(length - 1, i))]; el?.focus(); el?.select(); };
  const commit = (next: string[]) => {
    const v = next.join('').slice(0, length);
    setCode(v);
    if (next.every((c) => c) && next.length === length) onComplete?.(v);
  };
  const put = (i: number, text: string) => {
    const valid = Array.from(text).filter(ok);
    if (!valid.length) return;
    const next = chars.slice();
    let k = i;
    for (const ch of valid) { if (k >= length) break; next[k++] = ch; }
    commit(next);
    focusAt(Math.min(k, length - 1));
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = chars.slice();
      if (next[i]) { next[i] = ''; commit(next); }
      else if (i > 0) { next[i - 1] = ''; commit(next); focusAt(i - 1); }
    } else if (e.key === 'Delete') { e.preventDefault(); const next = chars.slice(); next[i] = ''; commit(next); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusAt(i - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); focusAt(i + 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
    else if (e.key === 'End') { e.preventDefault(); focusAt(length - 1); }
  };
  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => { e.preventDefault(); put(i, e.clipboardData.getData('text')); };

  const cells: ReactNode[] = [];
  chars.forEach((ch, i) => {
    if (groupSize > 0 && i > 0 && i % groupSize === 0) cells.push(<span key={`sep${i}`} className="ult-otp__sep" aria-hidden>–</span>);
    cells.push(
      <input
        key={i}
        ref={(n) => { refs.current[i] = n; }}
        className="ult-otp__cell"
        value={ch}
        inputMode={numeric ? 'numeric' : 'text'}
        autoComplete={i === 0 ? 'one-time-code' : 'off'}
        autoFocus={autoFocus && i === 0}
        maxLength={length}
        disabled={disabled}
        aria-label={t.otpDigit(label, i + 1)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const v = e.target.value;
          if (v === '') { const next = chars.slice(); next[i] = ''; commit(next); return; }
          // 이미 글자가 있으면 새로 친 글자만 (선택 덮어쓰기 · 끝에 덧붙임 둘 다)
          put(i, v.length > 1 && ch && v.startsWith(ch) ? v.slice(ch.length) : v);
        }}
        onKeyDown={(e) => onKey(i, e)}
        onPaste={(e) => onPaste(i, e)}
      />,
    );
  });
  return (
    <div role="group" aria-label={label} className={cx('ult-otp', className)} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-fill={fillAttr(filled)}>
      {cells}
    </div>
  );
}
