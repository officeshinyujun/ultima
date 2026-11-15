import { Fragment, useState, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cx } from '../utils/cx';
import { IconButton } from '../primitives/Button';
import { Tooltip } from './Tooltip';
import { useStrings } from '../i18n';

// ───────────────────────── AppShell
export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** 왼쪽 아이콘 레일 (<Rail>) */
  rail?: ReactNode;
  /** 보조 사이드바 (<Sidebar>) */
  sidebar?: ReactNode;
  /** 메인 위 헤더 줄 (높이 48) */
  header?: ReactNode;
  /** 사이드바 접기 (데스크톱) */
  sidebarCollapsed?: boolean;
  children: ReactNode;
}

/**
 * 앱 화면 틀 (Figma: Template · Knowledge Base). 레일 56 + 사이드바 264 + 헤더 48 + 스크롤되는 본문.
 * 기본 높이는 100dvh — 다른 크기가 필요하면 style로 덮어쓴다. 768px 아래에서는 사이드바를 숨긴다.
 */
export function AppShell({ rail, sidebar, header, sidebarCollapsed, className, children, ...rest }: AppShellProps) {
  return (
    <div className={cx('ult-app-shell', className)} data-has-rail={rail ? true : undefined} data-has-sidebar={sidebar && !sidebarCollapsed ? true : undefined} {...rest}>
      {rail}
      {sidebar && !sidebarCollapsed && sidebar}
      <div className="ult-app-shell__main">
        {header && <header className="ult-app-shell__header">{header}</header>}
        <main className="ult-app-shell__content">{children}</main>
      </div>
    </div>
  );
}

// ───────────────────────── Rail
export interface RailProps extends HTMLAttributes<HTMLElement> {
  /** 맨 위 로고 */
  logo?: ReactNode;
  /** 맨 아래 (설정 · 프로필) */
  footer?: ReactNode;
  'aria-label'?: string;
}

/** 왼쪽 아이콘 레일 (Figma: Rail). 폭 56 */
export function Rail({ logo, footer, className, children, 'aria-label': label, ...rest }: RailProps) {
  const t = useStrings();
  return (
    <nav className={cx('ult-rail', className)} aria-label={label ?? t.mainNav} {...rest}>
      {logo && <div className="ult-rail__logo">{logo}</div>}
      <div className="ult-rail__items">{children}</div>
      {footer && <div className="ult-rail__footer">{footer}</div>}
    </nav>
  );
}

export interface RailItemProps {
  icon: ReactNode;
  /** 툴팁 · 접근성 이름 */
  label: string;
  selected?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

/** 레일 버튼 — IconButton lg + 오른쪽 툴팁. 선택되면 aria-current="page" */
export function RailItem({ icon, label, selected, onClick }: RailItemProps) {
  return (
    <Tooltip content={label} placement="right">
      <IconButton size="lg" icon={icon} aria-label={label} selected={selected} aria-pressed={undefined} aria-current={selected ? 'page' : undefined} onClick={onClick} />
    </Tooltip>
  );
}

// ───────────────────────── Sidebar
export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  /** 제목 오른쪽 아이콘 버튼들 */
  actions?: ReactNode;
  /** 제목 아래 고정 영역 (검색 등) */
  top?: ReactNode;
  footer?: ReactNode;
}

/** 보조 사이드바 (Figma: Sidebar). 폭 264, 헤더 48 + 검색 + 스크롤 본문 */
export function Sidebar({ title, actions, top, footer, className, children, ...rest }: SidebarProps) {
  return (
    <aside className={cx('ult-sidebar', className)} {...rest}>
      {(title || actions) && (
        <div className="ult-sidebar__header">
          <div className="ult-sidebar__title">{title}</div>
          {actions && <div className="ult-sidebar__actions">{actions}</div>}
        </div>
      )}
      {top && <div className="ult-sidebar__top">{top}</div>}
      <div className="ult-sidebar__body">{children}</div>
      {footer && <div className="ult-sidebar__footer">{footer}</div>}
    </aside>
  );
}

// ───────────────────────── Breadcrumb
export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  icon?: ReactNode;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** 넘으면 가운데를 … 로 접는다 (누르면 펼침) */
  maxItems?: number;
  'aria-label'?: string;
  className?: string;
}

/** 현재 위치 (Figma: Breadcrumb). 마지막 항목은 aria-current="page" */
export function Breadcrumb({ items, maxItems = 4, className, 'aria-label': label }: BreadcrumbProps) {
  const t = useStrings();
  const [expanded, setExpanded] = useState(false);
  const collapse = !expanded && items.length > maxItems;
  const shown: (BreadcrumbItem | 'ellipsis')[] = collapse ? [items[0], 'ellipsis', ...items.slice(-(maxItems - 2))] : items;
  return (
    <nav aria-label={label ?? t.breadcrumb} className={cx('ult-breadcrumb', className)}>
      <ol>
        {shown.map((it, i) => {
          const last = i === shown.length - 1;
          return (
            <Fragment key={i}>
              <li>
                {it === 'ellipsis' ? (
                  <button type="button" className="ult-breadcrumb__item" onClick={() => setExpanded(true)} aria-label={t.expandBreadcrumb}>…</button>
                ) : last ? (
                  <span className="ult-breadcrumb__item" aria-current="page" data-current>{it.icon}{it.label}</span>
                ) : it.href ? (
                  <a className="ult-breadcrumb__item" href={it.href} onClick={it.onClick}>{it.icon}{it.label}</a>
                ) : (
                  <button type="button" className="ult-breadcrumb__item" onClick={it.onClick}>{it.icon}{it.label}</button>
                )}
              </li>
              {!last && <li aria-hidden className="ult-breadcrumb__sep"><ChevronRight /></li>}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
