import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cx } from '../utils/cx';
import { focusables, Portal } from '../utils/overlay';
import { IconButton } from '../primitives/Button';
import { useStrings } from '../i18n';

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** 제목 아래 설명 — aria-describedby */
  description?: ReactNode;
  children?: ReactNode;
  /** 아래 버튼 줄 (오른쪽 정렬) */
  footer?: ReactNode;
  /** 나오는 쪽 (기본 오른쪽) */
  side?: 'right' | 'left';
  /** sm 320 · md 400 · lg 560 */
  size?: 'sm' | 'md' | 'lg';
  /** 바깥(배경) 클릭으로 닫기 */
  dismissible?: boolean;
  closeLabel?: string;
  initialFocus?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * 화면 옆에서 나오는 패널 (Figma: Drawer). surface-2 + 붙은 반대쪽 border/subtle + Shadow/700, 높이 100%.
 * 헤더 56 (제목 S1 + 닫기), 본문 패딩 24 스크롤, 푸터 border-top + 16/24. Dialog처럼 포커스를 가두고 Esc · 바깥 클릭으로 닫고,
 * 닫으면 연 요소로 포커스를 돌려준다. 열 때 200ms 슬라이드 (reduced-motion이면 없음).
 */
export function Drawer({
  open, onOpenChange, title, description, children, footer, side = 'right', size = 'md', dismissible = true, closeLabel, initialFocus, className,
}: DrawerProps) {
  const t = useStrings();
  const panel = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      const target = initialFocus?.current ?? focusables(panel.current).find((e) => !e.closest('.ult-drawer__close')) ?? panel.current;
      target?.focus();
    });
    const onDocKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onOpenChangeRef.current(false); };
    document.addEventListener('keydown', onDocKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', onDocKey); prev?.focus?.(); };
  }, [open, initialFocus]);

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
      <div className="ult-drawer-overlay" onMouseDown={(e) => { if (dismissible && e.target === e.currentTarget) onOpenChange(false); }}>
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          className={cx('ult-drawer', className)}
          data-side={side}
          data-size={size}
          onKeyDown={onKey}
        >
          <div className="ult-drawer__header">
            <h2 id={titleId} className="ult-drawer__title">{title}</h2>
            <IconButton className="ult-drawer__close" size="sm" icon={<X />} aria-label={closeLabel ?? t.close} onClick={() => onOpenChange(false)} />
          </div>
          <div className="ult-drawer__body">
            {description && <p id={descId} className="ult-drawer__desc">{description}</p>}
            {children}
          </div>
          {footer && <div className="ult-drawer__footer">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}
