import {
  createContext, forwardRef, useContext, useLayoutEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode,
} from 'react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';

type ToggleSize = 'sm' | 'md' | 'lg';

// ───────────────────────── Toggle
export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** sm 28 · md 32 · lg 40 */
  size?: ToggleSize;
  /** 앞 아이콘. 글자 없이 아이콘만이면 aria-label 필수 */
  icon?: ReactNode;
}

/**
 * 눌린 상태가 있는 버튼 (Figma: Toggle). Ghost 모양, 켜지면 state/selected + primary 글자 · 아이콘. aria-pressed.
 */
export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { pressed, defaultPressed = false, onPressedChange, size = 'md', icon, className, children, onClick, type = 'button', ...rest },
  ref,
) {
  const [on, setOn] = useControllable(pressed, defaultPressed, onPressedChange);
  return (
    <button
      ref={ref}
      type={type}
      className={cx('ult-toggle', className)}
      data-size={size}
      data-pressed={on || undefined}
      data-icon-only={children === undefined || undefined}
      aria-pressed={on}
      onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) setOn(!on); }}
      {...rest}
    >
      {icon && <span className="ult-toggle__icon" aria-hidden>{icon}</span>}
      {children !== undefined && <span className="ult-toggle__label">{children}</span>}
    </button>
  );
});

// ───────────────────────── ToggleGroup
interface GroupCtx {
  type: 'single' | 'multiple';
  isOn: (v: string) => boolean;
  toggle: (v: string) => void;
  size: ToggleSize;
  tabStop: string | null;
  disabled?: boolean;
}
const Ctx = createContext<GroupCtx | null>(null);

interface ToggleGroupBase extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  size?: ToggleSize;
  disabled?: boolean;
  /** 그룹 이름 (접근성) */
  'aria-label': string;
  children: ReactNode;
}
export interface ToggleGroupSingleProps extends ToggleGroupBase {
  type: 'single';
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface ToggleGroupMultipleProps extends ToggleGroupBase {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

/**
 * 토글 묶음 (Figma: Toggle Group). 1px border/default · radius md · 패딩 2 · 항목 사이 2, 항목 높이 = 그룹 − 6.
 * ← → Home End로 이동(roving tabindex), Space · Enter로 토글. single은 radiogroup.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const { type, size = 'md', disabled, className, children, onKeyDown, ...rest } = props;
  const domRest = { ...rest } as Record<string, unknown>;
  delete domRest.value; delete domRest.defaultValue; delete domRest.onValueChange;
  const root = useRef<HTMLDivElement | null>(null);
  const [single, setSingle] = useControllable<string | null>(
    type === 'single' ? (props.value as string | null | undefined) : undefined,
    type === 'single' ? ((props.defaultValue as string | null | undefined) ?? null) : null,
    type === 'single' ? (props.onValueChange as ((v: string | null) => void) | undefined) : undefined,
  );
  const [multi, setMulti] = useControllable<string[]>(
    type === 'multiple' ? (props.value as string[] | undefined) : undefined,
    type === 'multiple' ? ((props.defaultValue as string[] | undefined) ?? []) : [],
    type === 'multiple' ? (props.onValueChange as ((v: string[]) => void) | undefined) : undefined,
  );
  const isOn = (v: string) => (type === 'single' ? single === v : multi.includes(v));
  const toggle = (v: string) => {
    if (type === 'single') { if (single !== v) setSingle(v); }
    else setMulti(multi.includes(v) ? multi.filter((x) => x !== v) : [...multi, v]);
  };
  const tabStop = type === 'single' ? single : multi[0] ?? null;
  // roving tabindex: 켜진 항목(없으면 첫 항목)만 Tab으로 들어온다
  useLayoutEffect(() => {
    const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('.ult-toggle') ?? []);
    if (items.some((b) => b === document.activeElement)) return;
    const enabled = items.filter((b) => !b.disabled);
    const target = enabled.find((b) => b.dataset.value === tabStop) ?? enabled[0];
    items.forEach((b) => { b.tabIndex = b === target ? 0 : -1; });
  });

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('.ult-toggle:not(:disabled)') ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % items.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = items.length - 1;
    if (n >= 0) {
      e.preventDefault();
      items.forEach((b, k) => { b.tabIndex = k === n ? 0 : -1; });
      items[n].focus();
    }
  };

  return (
    <Ctx.Provider value={{ type, isOn, toggle, size, tabStop, disabled }}>
      <div ref={root} role={type === 'single' ? 'radiogroup' : 'group'} className={cx('ult-toggle-group', className)} data-size={size}
        data-disabled={disabled || undefined} onKeyDown={onKey} {...domRest}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export interface ToggleGroupItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  icon?: ReactNode;
}

/** Toggle Group 항목. 아이콘만이면 aria-label 필수 */
export function ToggleGroupItem({ value, icon, children, className, disabled, ...rest }: ToggleGroupItemProps) {
  const g = useContext(Ctx);
  if (!g) throw new Error('ToggleGroupItem은 <ToggleGroup> 안에서 써야 해요.');
  const on = g.isOn(value);
  return (
    <button
      type="button"
      className={cx('ult-toggle', 'ult-toggle-group__item', className)}
      data-size={g.size}
      data-pressed={on || undefined}
      data-icon-only={children === undefined || undefined}
      role={g.type === 'single' ? 'radio' : undefined}
      aria-checked={g.type === 'single' ? on : undefined}
      aria-pressed={g.type === 'multiple' ? on : undefined}
      data-value={value}
      disabled={disabled || g.disabled}
      onClick={() => g.toggle(value)}
      {...rest}
    >
      {icon && <span className="ult-toggle__icon" aria-hidden>{icon}</span>}
      {children !== undefined && <span className="ult-toggle__label">{children}</span>}
    </button>
  );
}

// ───────────────────────── ButtonGroup
export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  'aria-label'?: string;
  children: ReactNode;
}

/**
 * 붙은 버튼 묶음 (Figma: Button Group · Split Button). Secondary 버튼을 붙여 바깥 모서리만 radius md,
 * 맞닿은 테두리는 1px로 겹친다. 분할 버튼: [업로드] + DropdownMenu(trigger = chevron IconButton secondary).
 */
export function ButtonGroup({ className, children, ...rest }: ButtonGroupProps) {
  return <div role="group" className={cx('ult-button-group', className)} {...rest}>{children}</div>;
}
