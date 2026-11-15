import type { HTMLAttributes, LiHTMLAttributes, ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  children: ReactNode;
}

/** 세로 활동 기록 (Figma: Timeline). 레일 24 + 사이 12 + 내용, 항목 사이 16, 연결선 1px border/subtle */
export function Timeline({ className, ...rest }: TimelineProps) {
  return <ol className={cx('ult-timeline', className)} {...rest} />;
}

export interface TimelineItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** 제목 (행동자는 <b>로 — B4) */
  title: ReactNode;
  /** 시간 (C1 text/tertiary) */
  time?: ReactNode;
  /** 기계가 읽는 시간 (ISO) */
  dateTime?: string;
  /** 점 대신 아이콘 원 (24, surface-3 + 아이콘 14) */
  icon?: ReactNode;
  tone?: 'neutral' | 'brand' | 'success' | 'danger';
  /** 본문 = 댓글 상자 */
  children?: ReactNode;
}

/** Timeline 항목 하나. 시간은 같은 줄 오른쪽 */
export function TimelineItem({ title, time, dateTime, icon, tone = 'neutral', children, className, ...rest }: TimelineItemProps) {
  return (
    <li className={cx('ult-timeline__item', className)} data-tone={tone} {...rest}>
      <span className="ult-timeline__rail" aria-hidden>
        {icon ? <span className="ult-timeline__icon">{icon}</span> : <span className="ult-timeline__dot" />}
      </span>
      <div className="ult-timeline__content" data-icon={icon ? true : undefined}>
        <div className="ult-timeline__head">
          <span className="ult-timeline__title">{title}</span>
          {time && <time className="ult-timeline__time" dateTime={dateTime}>{time}</time>}
        </div>
        {children && <div className="ult-timeline__body">{children}</div>}
      </div>
    </li>
  );
}
