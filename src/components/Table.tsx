import { forwardRef, type HTMLAttributes, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { cx } from '../utils/cx';

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** 표 위에 읽히는 이름 (화면에는 안 보임) */
  caption?: ReactNode;
}

/** 표 (Figma: Table · Table Header Cell · Table Row). 바깥 radius/lg + border/subtle, 행 48 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table({ caption, className, children, ...rest }, ref) {
  return (
    <div className={cx('ult-table', className)}>
      <table ref={ref} {...rest}>
        {caption && <caption className="ult-visually-hidden">{caption}</caption>}
        {children}
      </table>
    </div>
  );
});

export const TableHead = (p: HTMLAttributes<HTMLTableSectionElement>) => <thead {...p} />;
export const TableBody = (p: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
}
export function TableRow({ selected, className, ...rest }: TableRowProps) {
  return <tr className={cx('ult-table__row', className)} data-selected={selected || undefined} aria-selected={selected || undefined} {...rest} />;
}

export type SortDirection = 'asc' | 'desc' | 'none';

export interface TableHeaderCellProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** 정렬 상태. onSort와 함께 주면 헤더가 버튼이 된다 */
  sort?: SortDirection;
  onSort?: () => void;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
}

export function TableHeaderCell({ sort, onSort, align = 'left', width, className, children, style, ...rest }: TableHeaderCellProps) {
  const ariaSort = sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : sort === 'none' ? 'none' : undefined;
  const icon = sort === 'asc' ? <ArrowUp aria-hidden /> : sort === 'desc' ? <ArrowDown aria-hidden /> : null;
  return (
    <th scope="col" aria-sort={ariaSort} className={cx('ult-table__th', className)} data-align={align} data-sorted={sort && sort !== 'none' ? true : undefined} style={{ width, ...style }} {...rest}>
      {onSort ? (
        <button type="button" className="ult-table__sort" onClick={onSort}>{children}{icon}</button>
      ) : (
        <span className="ult-table__sort" data-static>{children}{icon}</span>
      )}
    </th>
  );
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'right' | 'center';
  /** 보조 색 (text/secondary) */
  muted?: boolean;
}
export function TableCell({ align = 'left', muted, className, ...rest }: TableCellProps) {
  return <td className={cx('ult-table__td', className)} data-align={align} data-muted={muted || undefined} {...rest} />;
}
