import type { HTMLAttributes, ReactNode } from 'react';
import { FolderOpen } from 'lucide-react';
import { cx } from '../utils/cx';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** 아이콘 (48 타일 안에 들어간다) */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** 버튼들 */
  actions?: ReactNode;
}

/** 빈 폴더 · 검색 결과 없음 (Figma: Empty State). 아이콘 타일 48 + S2 제목 + B3 설명 + 행동 */
export function EmptyState({ icon = <FolderOpen />, title, description, actions, className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx('ult-empty', className)} {...rest}>
      <span className="ult-empty__tile" aria-hidden>{icon}</span>
      <div className="ult-empty__title">{title}</div>
      {description && <p className="ult-empty__desc">{description}</p>}
      {actions && <div className="ult-empty__actions">{actions}</div>}
    </div>
  );
}
