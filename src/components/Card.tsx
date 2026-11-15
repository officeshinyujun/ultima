import { forwardRef, type ElementType, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { Folder, FolderOpen } from 'lucide-react';
import { cx } from '../utils/cx';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** hover 시 surface-2 + border/default (Figma: State=Hover). 클릭 가능한 카드에 */
  interactive?: boolean;
  /** 선택됨 (Figma: State=Selected) */
  selected?: boolean;
  /** 안쪽 여백. 기본 s-16 */
  padding?: 0 | 12 | 16 | 20 | 24;
}

/** Elevation Level 0 표면 — surface-1 + border/subtle, radius/lg */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as, interactive, selected, padding = 16, className, style, ...rest },
  ref,
) {
  const Tag = as ?? (interactive ? 'button' : 'div');
  return (
    <Tag
      ref={ref}
      type={Tag === 'button' ? 'button' : undefined}
      className={cx('ult-card', className)}
      data-interactive={interactive || undefined}
      data-selected={selected || undefined}
      aria-pressed={interactive && selected !== undefined ? selected : undefined}
      style={{ padding: padding ? `var(--s-${padding})` : 0, ...style }}
      {...rest}
    />
  );
});

export interface CardMediaProps extends HTMLAttributes<HTMLSpanElement> {
  /** 높이 (기본 120) */
  height?: number;
}

/** 카드 위쪽 썸네일 영역 (Figma: Thumbnail). interactive 카드(button) 안에도 들어가도록 span으로 그린다 */
export function CardMedia({ height = 120, className, style, ...rest }: CardMediaProps) {
  return <span className={cx('ult-card__media', className)} style={{ height, ...style }} {...rest} />;
}

export interface CardTextProps {
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
}

/** 제목 + 메타 줄 (Figma: Title · Meta) */
export function CardText({ title, meta, className }: CardTextProps) {
  return (
    <span className={cx('ult-card__text', className)}>
      <span className="ult-card__title">{title}</span>
      {meta && <span className="ult-card__meta">{meta}</span>}
    </span>
  );
}

export interface FolderCardProps {
  title: ReactNode;
  /** 보조 줄 (예: "15 Files") */
  meta?: ReactNode;
  selected?: boolean;
  /** 기본: 폴더 (선택되면 열린 폴더) */
  icon?: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onDoubleClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
}

/** 가로형 폴더 카드 (Figma: Folder Card). 타일 36 + 이름 + 보조 줄, 패딩 12, radius/lg */
export function FolderCard({ title, meta, selected, icon, onClick, onDoubleClick, className }: FolderCardProps) {
  return (
    <button type="button" className={cx('ult-card', 'ult-folder-card', className)} data-interactive data-selected={selected || undefined} aria-pressed={selected}
      onClick={onClick} onDoubleClick={onDoubleClick}>
      <span className="ult-folder-card__tile" aria-hidden>{icon ?? (selected ? <FolderOpen /> : <Folder />)}</span>
      <span className="ult-card__text">
        <span className="ult-card__title">{title}</span>
        {meta && <span className="ult-card__meta">{meta}</span>}
      </span>
    </button>
  );
}
