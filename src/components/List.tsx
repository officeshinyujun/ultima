import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface ListProps extends HTMLAttributes<HTMLUListElement> {
  /** 행 사이 간격 대신 구분선 */
  divided?: boolean;
}

/** 같은 모양 행의 목록 (Figma: List Item). 행 사이는 선 대신 여백 */
export const List = forwardRef<HTMLUListElement, ListProps>(function List({ divided, className, ...rest }, ref) {
  return <ul ref={ref} className={cx('ult-list', className)} data-divided={divided || undefined} {...rest} />;
});

export interface ListItemProps {
  /** 앞 요소 (Avatar · 아이콘) */
  leading?: ReactNode;
  title: ReactNode;
  /** 두 번째 줄 (있으면 높이 56) */
  description?: ReactNode;
  /** 오른쪽 보조 텍스트 (시간 · 크기) */
  meta?: ReactNode;
  /** 맨 오른쪽 (chevron · IconButton) */
  trailing?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  /** 있으면 행 전체가 버튼 */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
}

export function ListItem({ leading, title, description, meta, trailing, selected, disabled, onClick, className }: ListItemProps) {
  const body = (
    <>
      {leading && <span className="ult-list-item__leading">{leading}</span>}
      <span className="ult-list-item__text">
        <span className="ult-list-item__title">{title}</span>
        {description && <span className="ult-list-item__desc">{description}</span>}
      </span>
      {meta && <span className="ult-list-item__meta">{meta}</span>}
      {trailing && <span className="ult-list-item__trailing">{trailing}</span>}
    </>
  );
  const attrs = { className: 'ult-list-item__row', 'data-selected': selected || undefined, 'data-lines': description ? 2 : 1 };
  return (
    <li className={cx('ult-list-item', className)}>
      {onClick ? (
        <button type="button" {...attrs} onClick={onClick} disabled={disabled} aria-current={selected || undefined}>{body}</button>
      ) : (
        <div {...attrs}>{body}</div>
      )}
    </li>
  );
}
