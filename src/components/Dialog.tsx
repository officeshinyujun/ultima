import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cx } from '../utils/cx';
import { focusables, Portal } from '../utils/overlay';
import { IconButton } from '../primitives/Button';
import { useStrings } from '../i18n';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** 제목 아래 설명 — aria-describedby로 읽힌다 */
  description?: ReactNode;
  children?: ReactNode;
  /** 오른쪽 정렬 버튼 줄 */
  footer?: ReactNode;
  /** sm 400 · md 520 */
  size?: 'sm' | 'md';
  /** 바깥(배경) 클릭으로 닫기 — 지우기 확인처럼 실수하면 안 되는 곳은 false */
  dismissible?: boolean;
  closeLabel?: string;
  /** 열릴 때 포커스할 요소 (기본: 첫 입력 · 버튼) */
  initialFocus?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * 모달 (Figma: Dialog). Elevation 3 — surface-2 + Shadow/700, radius/xl, 패딩 s-24, 뒤에 bg/overlay 60%.
 * 포커스를 안에 가두고, Esc로 닫고, 닫으면 연 요소로 포커스를 돌려준다. 열려 있는 동안 페이지 스크롤을 막는다.
 */
export function Dialog({
  open, onOpenChange, title, description, children, footer, size = 'sm', dismissible = true, closeLabel, initialFocus, className,
}: DialogProps) {
  const t = useStrings();
  const panel = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      const target = initialFocus?.current ?? focusables(panel.current).find((e) => !e.closest('.ult-dialog__close')) ?? panel.current;
      target?.focus();
    });
    return () => { document.body.style.overflow = overflow; prev?.focus?.(); };
  }, [open, initialFocus]);

  // 포커스가 어디 있든 Esc로 닫는다 (패널 밖을 클릭해 포커스가 빠진 경우 포함)
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  useEffect(() => {
    if (!open) return;
    const onDocKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onOpenChangeRef.current(false); };
    document.addEventListener('keydown', onDocKey);
    return () => document.removeEventListener('keydown', onDocKey);
  }, [open]);

  if (!open) return null;

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const list = focusables(panel.current);
    if (!list.length) { e.preventDefault(); return; }
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <Portal>
      <div className="ult-dialog-overlay" onMouseDown={(e) => { if (dismissible && e.target === e.currentTarget) onOpenChange(false); }}>
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          className={cx('ult-dialog', className)}
          data-size={size}
          onKeyDown={onKey}
        >
          <div className="ult-dialog__header">
            <h2 id={titleId} className="ult-dialog__title">{title}</h2>
            <IconButton className="ult-dialog__close" size="sm" icon={<X />} aria-label={closeLabel ?? t.close} onClick={() => onOpenChange(false)} />
          </div>
          {description && <p id={descId} className="ult-dialog__desc">{description}</p>}
          {children && <div className="ult-dialog__body">{children}</div>}
          {footer && <div className="ult-dialog__footer">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}
