import {
  Children, cloneElement, forwardRef, isValidElement, useId,
  type FormHTMLAttributes, type HTMLAttributes, type ReactElement, type ReactNode,
} from 'react';
import { CircleX } from 'lucide-react';
import { cx } from '../utils/cx';
import { useStrings } from '../i18n';

// ───────────────────────── Form
export type FormProps = FormHTMLAttributes<HTMLFormElement>;

/** <form noValidate> + 세로 gap 24. 검사는 useForm이 하고 브라우저 기본 말풍선은 끈다 */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form({ className, ...rest }, ref) {
  return <form ref={ref} noValidate className={cx('ult-form', className)} {...rest} />;
});

// ───────────────────────── ErrorSummary
export interface ErrorSummaryItem { id: string; message: ReactNode }

export interface ErrorSummaryProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** 비어 있으면 아무것도 그리지 않는다 */
  errors: ErrorSummaryItem[];
  title?: ReactNode;
}

/**
 * 폼 위 오류 요약 (Figma: Error Summary). Alert(Danger) 모양, 각 항목은 그 필드로 가는 링크 — 누르면 그 필드에 포커스.
 * 제출에 실패하면 useForm이 이 상자에 포커스를 준다 (tabIndex -1, role="alert").
 */
export const ErrorSummary = forwardRef<HTMLDivElement, ErrorSummaryProps>(function ErrorSummary(
  { errors, title, className, ...rest },
  ref,
) {
  const t = useStrings();
  const titleId = useId();
  if (!errors.length) return null;
  return (
    <div ref={ref} role="alert" tabIndex={-1} aria-labelledby={titleId} className={cx('ult-error-summary', className)} {...rest}>
      <CircleX className="ult-error-summary__icon" aria-hidden />
      <div className="ult-error-summary__body">
        <div id={titleId} className="ult-error-summary__title">{title ?? t.formErrorTitle}</div>
        <ul className="ult-error-summary__list">
          {errors.map((e) => (
            <li key={e.id}>
              <a
                href={`#${e.id}`}
                onClick={(ev) => {
                  ev.preventDefault();
                  const el = document.getElementById(e.id);
                  el?.focus();
                  el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                }}
              >
                {e.message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

// ───────────────────────── FormSection
export interface FormSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** 제목 오른쪽 (버튼 등) */
  actions?: ReactNode;
}

/** 폼 묶음 (Figma: Form Section). 제목 S2 + 설명 B3 text/secondary + 필드들 gap 16. 섹션 사이 32 */
export function FormSection({ title, description, actions, className, children, ...rest }: FormSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cx('ult-form-section', className)} {...rest}>
      <div className="ult-form-section__header">
        <div className="ult-form-section__heading">
          <h3 id={titleId} className="ult-form-section__title">{title}</h3>
          {description && <p className="ult-form-section__desc">{description}</p>}
        </div>
        {actions && <div className="ult-form-section__actions">{actions}</div>}
      </div>
      <div className="ult-form-section__body">{children}</div>
    </section>
  );
}

// ───────────────────────── SettingRow
export interface SettingRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /**
   * 오른쪽 컨트롤에 제목 · 설명을 aria-labelledby · aria-describedby로 잇는다 (기본 true).
   * 버튼처럼 자기 글자가 이름인 컨트롤이면 false.
   */
  bindLabel?: boolean;
  /** 오른쪽 컨트롤 하나 (Switch · SelectMenu · Slider · Button …) */
  children: ReactNode;
}

/**
 * 설정 한 줄 (Figma: Setting Row). 왼쪽 제목 B4 + 설명 C1, 오른쪽 컨트롤. 위아래 16, 행 사이 border/subtle, gap 24.
 */
export function SettingRow({ title, description, bindLabel = true, className, children, ...rest }: SettingRowProps) {
  const titleId = useId();
  const descId = useId();
  const only = Children.count(children) === 1 && isValidElement(children) ? (children as ReactElement<Record<string, unknown>>) : null;
  const control = only && bindLabel
    ? cloneElement(only, {
        'aria-labelledby': (only.props['aria-labelledby'] as string | undefined) ?? titleId,
        'aria-describedby': [only.props['aria-describedby'], description ? descId : undefined].filter(Boolean).join(' ') || undefined,
      })
    : children;
  return (
    <div className={cx('ult-setting-row', className)} {...rest}>
      <div className="ult-setting-row__text">
        <div id={titleId} className="ult-setting-row__title">{title}</div>
        {description && <div id={descId} className="ult-setting-row__desc">{description}</div>}
      </div>
      <div className="ult-setting-row__control">{control}</div>
    </div>
  );
}
