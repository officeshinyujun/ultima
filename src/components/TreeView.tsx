import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Folder, FolderOpen } from 'lucide-react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';

export interface TreeNode {
  id: string;
  label: ReactNode;
  /** 기본: 폴더 (펼치면 열린 폴더) */
  icon?: ReactNode;
  /** 오른쪽 개수 (옅은 숫자) */
  count?: number;
  children?: TreeNode[];
  disabled?: boolean;
}

export interface TreeViewProps {
  items: TreeNode[];
  /** 선택된 id */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  /** 펼친 id 목록 */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  'aria-label': string;
  className?: string;
}

interface Row { node: TreeNode; level: number; parent: string | null; hasChildren: boolean; open: boolean }

/**
 * 폴더 트리 (Figma: Tree Item · Tree View). 들여쓰기 20, 연결선, 오른쪽 개수(text/tertiary).
 * ↑ ↓ 이동 · → 펼치기/첫 자식 · ← 접기/부모 · Home End · Enter/Space 선택. role="tree".
 */
export function TreeView({
  items, selected, defaultSelected = null, onSelect, expanded, defaultExpanded = [], onExpandedChange, className, ...aria
}: TreeViewProps) {
  const [sel, setSel] = useControllable<string | null>(selected, defaultSelected, undefined);
  const [open, setOpen] = useControllable<string[]>(expanded, defaultExpanded, onExpandedChange);
  const openSet = useMemo(() => new Set(open), [open]);
  const [focusId, setFocusId] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLDivElement>());

  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeNode[], level: number, parent: string | null) => {
      for (const n of list) {
        const hasChildren = Boolean(n.children?.length);
        const isOpen = hasChildren && openSet.has(n.id);
        out.push({ node: n, level, parent, hasChildren, open: isOpen });
        if (isOpen) walk(n.children!, level + 1, n.id);
      }
    };
    walk(items, 0, null);
    return out;
  }, [items, openSet]);

  const tabStop = rows.find((r) => r.node.id === (focusId ?? sel))?.node.id ?? rows[0]?.node.id;
  const toggle = (id: string, to?: boolean) => {
    const isOpen = openSet.has(id);
    const want = to ?? !isOpen;
    if (want === isOpen) return;
    setOpen(want ? [...open, id] : open.filter((x) => x !== id));
  };
  const choose = (r: Row) => {
    if (r.node.disabled) return;
    setSel(r.node.id);
    onSelect?.(r.node.id, r.node);
  };
  const focus = (id: string) => { setFocusId(id); refs.current.get(id)?.focus(); };

  const onKey = (e: KeyboardEvent, i: number) => {
    const r = rows[i];
    let handled = true;
    switch (e.key) {
      case 'ArrowDown': if (rows[i + 1]) focus(rows[i + 1].node.id); break;
      case 'ArrowUp': if (rows[i - 1]) focus(rows[i - 1].node.id); break;
      case 'Home': focus(rows[0].node.id); break;
      case 'End': focus(rows[rows.length - 1].node.id); break;
      case 'ArrowRight':
        if (r.hasChildren && !r.open) toggle(r.node.id, true);
        else if (r.open && rows[i + 1]) focus(rows[i + 1].node.id);
        break;
      case 'ArrowLeft':
        if (r.open) toggle(r.node.id, false);
        else if (r.parent) focus(r.parent);
        break;
      case 'Enter': case ' ': choose(r); if (r.hasChildren) toggle(r.node.id); break;
      default: handled = false;
    }
    if (handled) e.preventDefault();
  };

  return (
    <div role="tree" className={cx('ult-tree', className)} {...aria}>
      {rows.map((r, i) => {
        const on = r.node.id === sel;
        const icon = r.node.icon ?? (r.open || (on && r.hasChildren) ? <FolderOpen /> : <Folder />);
        return (
          <div
            key={r.node.id}
            ref={(n) => { if (n) refs.current.set(r.node.id, n); else refs.current.delete(r.node.id); }}
            role="treeitem"
            aria-level={r.level + 1}
            aria-selected={on}
            aria-expanded={r.hasChildren ? r.open : undefined}
            aria-disabled={r.node.disabled || undefined}
            tabIndex={r.node.id === tabStop ? 0 : -1}
            className="ult-tree-item"
            data-selected={on || undefined}
            onClick={() => { choose(r); if (r.hasChildren) toggle(r.node.id); setFocusId(r.node.id); }}
            onKeyDown={(e) => onKey(e, i)}
            onFocus={() => setFocusId(r.node.id)}
          >
            {r.level > 0 && (
              <span className="ult-tree-item__indent" aria-hidden style={{ width: r.level * 20 - 8 }}>
                {Array.from({ length: r.level }, (_, d) => <span key={d} className="ult-tree-item__guide" style={{ left: d * 20 + 7 }} />)}
              </span>
            )}
            <span className="ult-tree-item__icon" aria-hidden>{icon}</span>
            <span className="ult-tree-item__label">{r.node.label}</span>
            {r.node.count !== undefined && <span className="ult-tree-item__count">{r.node.count}</span>}
          </div>
        );
      })}
    </div>
  );
}
