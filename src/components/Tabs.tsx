import { createContext, useContext, useId, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';
import { Badge } from '../primitives/Badge';

interface TabsCtx { value: string; setValue: (v: string) => void; baseId: string }
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Tab · TabList · TabPanel은 <Tabs> 안에서 써야 해요.');
  return c;
};
const safe = (v: string) => v.replace(/[^a-zA-Z0-9_-]/g, '_');

export interface TabsProps {
  value?: string;
  defaultValue: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}

/** 페이지 안 섹션 전환 (Figma: Tab · Tab List). ← → Home End로 이동하며 바로 선택 */
export function Tabs({ value, defaultValue, onValueChange, children, className }: TabsProps) {
  const [current, setValue] = useControllable(value, defaultValue, onValueChange);
  const baseId = useId();
  return (
    <Ctx.Provider value={{ value: current, setValue, baseId }}>
      <div className={cx('ult-tabs', className)}>{children}</div>
    </Ctx.Provider>
  );
}

export function TabList({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { 'aria-label'?: string }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    tabs[n].focus();
    tabs[n].click();
  };
  return <div role="tablist" className={cx('ult-tab-list', className)} onKeyDown={onKey} {...rest}>{children}</div>;
}

export interface TabProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'children'> {
  value: string;
  /** 오른쪽 숫자 배지 (Figma: Count) */
  count?: number;
  disabled?: boolean;
  children: ReactNode;
}

export function Tab({ value, count, disabled, className, children, ...rest }: TabProps) {
  const t = useTabs();
  const on = t.value === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${t.baseId}-tab-${safe(value)}`}
      aria-selected={on}
      aria-controls={`${t.baseId}-panel-${safe(value)}`}
      tabIndex={on ? 0 : -1}
      disabled={disabled}
      className={cx('ult-tab', className)}
      data-selected={on || undefined}
      onClick={() => t.setValue(value)}
      {...rest}
    >
      {children}
      {count !== undefined && <Badge count={count} />}
    </button>
  );
}

export function TabPanel({ value, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { value: string }) {
  const t = useTabs();
  if (t.value !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${t.baseId}-panel-${safe(value)}`}
      aria-labelledby={`${t.baseId}-tab-${safe(value)}`}
      tabIndex={0}
      className={cx('ult-tab-panel', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
