import { forwardRef, useEffect, useImperativeHandle, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import { cx } from '../utils/cx';

interface ChoiceBase extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** 오른쪽 라벨 (Figma: Label · Show label) */
  label?: ReactNode;
}

export interface CheckboxProps extends ChoiceBase {
  /** 일부만 선택됨 (Figma: Checked=Indeterminate) */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, indeterminate = false, className, disabled, ...rest },
  ref,
) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  useEffect(() => { if (inner.current) inner.current.indeterminate = indeterminate; }, [indeterminate]);
  return (
    <label className={cx('ult-choice', className)} data-disabled={disabled || undefined}>
      <input ref={inner} type="checkbox" className="ult-choice__input" disabled={disabled} {...rest} />
      <span className="ult-checkbox" aria-hidden>
        <Check className="ult-checkbox__check" />
        <Minus className="ult-checkbox__dash" />
      </span>
      {label && <span className="ult-choice__label">{label}</span>}
    </label>
  );
});

export type RadioProps = ChoiceBase;

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({ label, className, disabled, ...rest }, ref) {
  return (
    <label className={cx('ult-choice', className)} data-disabled={disabled || undefined}>
      <input ref={ref} type="radio" className="ult-choice__input" disabled={disabled} {...rest} />
      <span className="ult-radio" aria-hidden />
      {label && <span className="ult-choice__label">{label}</span>}
    </label>
  );
});

export type SwitchProps = ChoiceBase;

/** 즉시 적용되는 켜기/끄기. role="switch" */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, className, disabled, ...rest }, ref) {
  return (
    <label className={cx('ult-choice', className)} data-disabled={disabled || undefined}>
      <input ref={ref} type="checkbox" role="switch" className="ult-choice__input" disabled={disabled} {...rest} />
      <span className="ult-switch" aria-hidden><span className="ult-switch__knob" /></span>
      {label && <span className="ult-choice__label">{label}</span>}
    </label>
  );
});
