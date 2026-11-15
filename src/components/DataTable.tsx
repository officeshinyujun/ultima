import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Columns3, Ellipsis, SearchX } from 'lucide-react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';
import { Button, IconButton } from '../primitives/Button';
import { Checkbox } from '../primitives/Choice';
import { SearchInput } from './Command';
import { DropdownMenu } from './Popover';
import { MenuItem } from './Menu';
import { Pagination } from './Pagination';
import { EmptyState } from './EmptyState';
import { useStrings } from '../i18n';

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  /** 칸 내용 */
  cell: (row: T) => ReactNode;
  /** 정렬 값. 주면 헤더를 눌러 정렬할 수 있다 */
  sortValue?: (row: T) => string | number;
  /** 열 폭 (px 숫자면 패딩 포함 그 폭). 없으면 남는 폭을 나눠 갖는다 */
  width?: number | string;
  /** width가 없는 열의 최소 폭 (기본 160) — 좁은 곳에서는 표가 가로로 스크롤 */
  minWidth?: number;
  align?: 'left' | 'right' | 'center';
  /** 보조 색 (text/secondary) */
  muted?: boolean;
  /** "열" 메뉴에서 숨길 수 있는지 (기본 true) */
  hideable?: boolean;
  /** 처음에 숨김 */
  defaultHidden?: boolean;
}

export interface DataTableSort { id: string; direction: 'asc' | 'desc' }

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  /** 행 고유 id */
  getRowId: (row: T) => string;
  /** 표 이름 (화면에는 안 보이고 읽힘) */
  caption: string;
  /** 행 선택 열 (기본 true) */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** 선택 행 이름 (체크박스 접근성 이름) — 기본: 첫 열 sortValue 또는 id */
  rowLabel?: (row: T) => string;
  /** 일괄 작업 바의 버튼들 (선택 1개 이상일 때) */
  batchActions?: (ids: string[], clear: () => void) => ReactNode;
  /** 행 메뉴 (MenuItem들). 주면 맨 뒤 ⋯ 열이 생긴다 */
  rowActions?: (row: T) => ReactNode;
  /** 행 클릭 */
  onRowClick?: (row: T) => void;
  /** 활성 행 (state/selected 대신 미리보기 등) */
  activeRowId?: string | null;
  /** 검색 — 주면 툴바 왼쪽에 SearchInput */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  /** "열" 버튼 (기본 true) */
  columnToggle?: boolean;
  /** 툴바 오른쪽에 더 넣을 것 */
  toolbarEnd?: ReactNode;
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** 한 페이지 행 수 (0이면 페이지 나누지 않음) */
  pageSize?: number;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  className?: string;
}

/**
 * 데이터 표 (Figma: Data Table). Table 위에 선택 열(40) · 행 메뉴 열(48) · 툴바(검색 · 열) · 일괄 작업 바 · 푸터(개수 · Pagination).
 * 헤더 체크 = 전체 선택(일부면 indeterminate) — 지금 걸러진 행 전체 기준.
 */
export function DataTable<T>({
  data, columns, getRowId, caption, selectable = true, selected, defaultSelected = [], onSelectedChange, rowLabel,
  batchActions, rowActions, onRowClick, activeRowId, searchText, searchPlaceholder, columnToggle = true, toolbarEnd,
  sort, defaultSort = null, onSortChange, pageSize = 10, emptyTitle, emptyDescription, className,
}: DataTableProps<T>) {
  const [sel, setSel] = useControllable<string[]>(selected, defaultSelected, onSelectedChange);
  const t = useStrings();
  const [srt, setSrt] = useControllable<DataTableSort | null>(sort, defaultSort, onSortChange);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hidden, setHidden] = useState<string[]>(() => columns.filter((c) => c.defaultHidden).map((c) => c.id));
  const visible = columns.filter((c) => !hidden.includes(c.id));

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q && searchText ? data.filter((r) => searchText(r).toLowerCase().includes(q)) : data.slice();
    const col = srt && columns.find((c) => c.id === srt.id);
    if (col?.sortValue) {
      const dir = srt!.direction === 'desc' ? -1 : 1;
      out = out.slice().sort((a, b) => {
        const va = col.sortValue!(a), vb = col.sortValue!(b);
        return (typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'ko')) * dir;
      });
    }
    return out;
  }, [data, query, searchText, srt, columns]);

  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);
  useEffect(() => { setPage(1); }, [query]);
  const start = pageSize > 0 ? (page - 1) * pageSize : 0;
  const shown = pageSize > 0 ? rows.slice(start, start + pageSize) : rows;

  const ids = rows.map(getRowId);
  const selectedInRows = ids.filter((id) => sel.includes(id));
  const all = ids.length > 0 && selectedInRows.length === ids.length;
  const some = selectedInRows.length > 0 && !all;
  const toggleAll = () => setSel(all ? sel.filter((id) => !ids.includes(id)) : Array.from(new Set([...sel, ...ids])));
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const clear = () => setSel([]);
  const label = (r: T) => (rowLabel ? rowLabel(r) : String(columns[0]?.sortValue?.(r) ?? getRowId(r)));

  const sortBy = (c: DataTableColumn<T>) => {
    if (!c.sortValue) return;
    setSrt(srt?.id === c.id ? { id: c.id, direction: srt.direction === 'asc' ? 'desc' : 'asc' } : { id: c.id, direction: 'asc' });
  };
  const colCount = visible.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  // 고정 배치(table-layout: fixed)에서 이름 열이 찌그러지지 않게: 고정 폭 합 + 나머지 열 최소 폭
  const minTable = (selectable ? 40 : 0) + (rowActions ? 48 : 0)
    + visible.reduce((sum, c) => sum + (typeof c.width === 'number' ? c.width : c.minWidth ?? 160), 0);
  const hasToolbar = Boolean(searchText || columnToggle || toolbarEnd);

  return (
    <div className={cx('ult-datatable', className)}>
      {selectable && sel.length > 0 ? (
        <div className="ult-datatable__batch" role="region" aria-label={t.batchActions}>
          <span className="ult-datatable__count" aria-live="polite">{t.selectedCount(sel.length)}</span>
          {batchActions?.(sel, clear)}
          <span className="ult-datatable__spacer" />
          <Button size="sm" variant="ghost" onClick={clear}>{t.clearSelection}</Button>
        </div>
      ) : hasToolbar && (
        <div className="ult-datatable__toolbar">
          {searchText && <SearchInput className="ult-datatable__search" placeholder={searchPlaceholder ?? t.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`${caption} 검색`} />}
          <span className="ult-datatable__spacer" />
          {toolbarEnd}
          {columnToggle && (
            <DropdownMenu aria-label={t.columnsMenu} placement="bottom-end" width={200}
              trigger={<Button size="sm" variant="secondary" leadingIcon={<Columns3 />}>{t.columns}</Button>}>
              {columns.filter((c) => c.hideable !== false).map((c) => (
                <MenuItem key={c.id} selected={!hidden.includes(c.id)}
                  disabled={!hidden.includes(c.id) && visible.length <= 1}
                  onClick={() => setHidden(hidden.includes(c.id) ? hidden.filter((h) => h !== c.id) : [...hidden, c.id])}>{c.header}</MenuItem>
              ))}
            </DropdownMenu>
          )}
        </div>
      )}
      <div className="ult-table ult-datatable__table">
        <table style={{ minWidth: minTable }}>
          <caption className="ult-visually-hidden">{caption}</caption>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="ult-table__th ult-datatable__select">
                  <Checkbox aria-label={t.selectAll} checked={all} indeterminate={some} onChange={toggleAll} disabled={ids.length === 0} />
                </th>
              )}
              {visible.map((c) => {
                const dir = srt?.id === c.id ? srt.direction : c.sortValue ? 'none' : undefined;
                const icon = dir === 'asc' ? <ArrowUp aria-hidden /> : dir === 'desc' ? <ArrowDown aria-hidden /> : null;
                return (
                  <th key={c.id} scope="col" className="ult-table__th" data-align={c.align ?? 'left'} style={{ width: c.width }}
                    aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : dir === 'none' ? 'none' : undefined}
                    data-sorted={dir === 'asc' || dir === 'desc' ? true : undefined}>
                    {c.sortValue
                      ? <button type="button" className="ult-table__sort" onClick={() => sortBy(c)}>{c.header}{icon}</button>
                      : <span className="ult-table__sort" data-static>{c.header}</span>}
                  </th>
                );
              })}
              {rowActions && <th scope="col" className="ult-table__th ult-datatable__actions"><span className="ult-visually-hidden">{t.rowActions}</span></th>}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="ult-datatable__empty">
                  <EmptyState size="sm" icon={<SearchX />} title={emptyTitle ?? t.emptyTitle} description={emptyDescription ?? t.emptyDescription} />
                </td>
              </tr>
            ) : shown.map((r) => {
              const id = getRowId(r);
              const on = sel.includes(id);
              return (
                <tr key={id} className="ult-table__row" data-selected={on || activeRowId === id || undefined} aria-selected={selectable ? on : undefined}
                  data-clickable={onRowClick ? true : undefined}
                  onClick={onRowClick ? (e) => { if (!(e.target as HTMLElement).closest('button, input, a, label')) onRowClick(r); } : undefined}>
                  {selectable && (
                    <td className="ult-table__td ult-datatable__select">
                      <Checkbox aria-label={t.selectRow(label(r))} checked={on} onChange={() => toggle(id)} />
                    </td>
                  )}
                  {visible.map((c) => (
                    <td key={c.id} className="ult-table__td" data-align={c.align ?? 'left'} data-muted={c.muted || undefined}>{c.cell(r)}</td>
                  ))}
                  {rowActions && (
                    <td className="ult-table__td ult-datatable__actions">
                      <DropdownMenu aria-label={t.rowMenu(label(r))} placement="bottom-end"
                        trigger={<IconButton size="sm" icon={<Ellipsis />} aria-label={t.rowMore(label(r))} />}>
                        {rowActions(r)}
                      </DropdownMenu>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length > 0 && (
          <div className="ult-datatable__footer">
            <span className="ult-datatable__range">{pageSize > 0 ? t.rangeOf(start + 1, Math.min(start + pageSize, rows.length), rows.length) : t.itemCount(rows.length)}</span>
            {pageCount > 1 && <Pagination count={pageCount} page={page} onPageChange={setPage} aria-label={t.tablePages(caption)} />}
          </div>
        )}
      </div>
    </div>
  );
}
