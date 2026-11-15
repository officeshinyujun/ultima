import type { HTMLAttributes, ReactNode } from 'react';
import { CircleCheck, CircleX, Info, Megaphone, Sparkles, TriangleAlert, X } from 'lucide-react';
import { cx } from '../utils/cx';
import { IconButton } from '../primitives/Button';
import { useStrings } from '../i18n';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';
const ALERT_ICON: Record<AlertTone, ReactNode> = { info: <Info />, success: <CircleCheck />, warning: <TriangleAlert />, danger: <CircleX /> };

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title: ReactNode;
  /** 설명 */
  children?: ReactNode;
  /** 제목 아래 버튼들 */
  actions?: ReactNode;
  /** 있으면 닫기 버튼 */
  onClose?: () => void;
  icon?: ReactNode;
}

/**
 * 페이지 안 안내 상자 (Figma: Alert). feedback/*-bg 배경 + 색 아이콘.
 * warning · danger는 role="alert"로 바로 읽히고, info · success는 role="status".
 */
export function Alert({ tone = 'info', title, children, actions, onClose, icon, className, ...rest }: AlertProps) {
  const t = useStrings();
  return (
    <div role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'} className={cx('ult-alert', className)} data-tone={tone} {...rest}>
      <span className="ult-alert__icon" aria-hidden>{icon ?? ALERT_ICON[tone]}</span>
      <div className="ult-alert__text">
        <div className="ult-alert__title">{title}</div>
        {children && <div className="ult-alert__desc">{children}</div>}
        {actions && <div className="ult-alert__actions">{actions}</div>}
      </div>
      {onClose && <IconButton size="sm" icon={<X />} aria-label={t.dismissAlert} onClick={onClose} />}
    </div>
  );
}

export type BannerTone = 'neutral' | 'brand' | 'warning';
const BANNER_ICON: Record<BannerTone, ReactNode> = { neutral: <Megaphone />, brand: <Sparkles />, warning: <TriangleAlert /> };

export interface BannerProps extends HTMLAttributes<HTMLDivElement> {
  tone?: BannerTone;
  /** 오른쪽 링크 · 버튼 */
  action?: ReactNode;
  onClose?: () => void;
  icon?: ReactNode;
}

/** 화면 맨 위 한 줄 공지 (Figma: Banner). 높이 40, 가운데 정렬 */
export function Banner({ tone = 'neutral', action, onClose, icon, className, children, ...rest }: BannerProps) {
  const t = useStrings();
  return (
    <div role="region" aria-label={t.banner} className={cx('ult-banner', className)} data-tone={tone} {...rest}>
      <span className="ult-banner__icon" aria-hidden>{icon ?? BANNER_ICON[tone]}</span>
      <span className="ult-banner__text">{children}</span>
      {action}
      {onClose && <IconButton className="ult-banner__close" size="sm" icon={<X />} aria-label={t.dismissBanner} onClick={onClose} />}
    </div>
  );
}
