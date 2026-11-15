import {
  cloneElement, createContext, useContext, useId, useRef,
  type HTMLAttributes, type KeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../utils/cx';
import { useControllable } from '../utils/overlay';

// ───────────────────────── Collapsible (원시 부품)
export interface CollapsibleProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 여닫는 요소 하나 — aria-expanded · aria-controls · onClick이 붙는다 */
  trigger: ReactElement;
  children: ReactNode;
  className?: string;
}

/** 버튼 하나로 내용을 접고 펼친다. 높이 애니메이션 200ms (reduced-motion이면 없음), 닫히면 inert */
export function Collapsible({ open, defaultOpen = false, onOpenChange, trigger, children, className }: CollapsibleProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const id = useId();
  const tp = trigger.props as { onClick?: (e: ReactMouseEvent) => void };
  return (
    <div className={cx('ult-collapsible', className)} data-open={isOpen || undefined}>
      {cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        'aria-expanded': isOpen,
        'aria-controls': id,
        onClick: (e: ReactMouseEvent) => { tp.onClick?.(e); setOpen(!isOpen); },
      })}
      <div id={id} className="ult-collapse" data-open={isOpen || undefined} inert={!isOpen}>
        <div className="ult-collapse__inner">{children}</div>
      </div>
    </div>
  );
}

// ───────────────────────── Accordion
interface Ctx { isOpen: (v: string) => boolean; toggle: (v: string) => void }
const AccordionCtx = createContext<Ctx | null>(null);

interface AccordionBase extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  children: ReactNode;
}
export interface AccordionSingleProps extends AccordionBase {
  type?: 'single';
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** 열린 항목을 다시 눌러 모두 닫을 수 있는지 (기본 true) */
  collapsible?: boolean;
}
export interface AccordionMultipleProps extends AccordionBase {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

/**
 * 접히는 목록 (Figma: Accordion Item). 항목 사이 border/subtle, 좌우 여백은 감싸는 쪽이 정한다.
 * single(하나만 열림) · multiple. 제목 버튼 사이 ↑ ↓ Home End 로 이동.
 */
export function Accordion(props: AccordionProps) {
  const multiple = props.type === 'multiple';
  const { className, children, onKeyDown } = props;
  const [one, setOne] = useControllable<string | null>(
    multiple ? undefined : (props as AccordionSingleProps).value,
    multiple ? null : ((props as AccordionSingleProps).defaultValue ?? null),
    multiple ? undefined : (props as AccordionSingleProps).onValueChange,
  );
  const [many, setMany] = useControllable<string[]>(
    multiple ? (props as AccordionMultipleProps).value : undefined,
    multiple ? ((props as AccordionMultipleProps).defaultValue ?? []) : [],
    multiple ? (props as AccordionMultipleProps).onValueChange : undefined,
  );
  const collapsible = multiple || (props as AccordionSingleProps).collapsible !== false;
  const ctx: Ctx = {
    isOpen: (v) => (multiple ? many.includes(v) : one === v),
    toggle: (v) => {
      if (multiple) setMany(many.includes(v) ? many.filter((x) => x !== v) : [...many, v]);
      else if (one === v) { if (collapsible) setOne(null); }
      else setOne(v);
    },
  };
  const root = useRef<HTMLDivElement | null>(null);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const list = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(':scope > .ult-accordion__item > .ult-accordion__heading > .ult-accordion__trigger:not(:disabled)') ?? []);
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next = { ArrowDown: (i + 1) % list.length, ArrowUp: (i - 1 + list.length) % list.length, Home: 0, End: list.length - 1 }[e.key];
    if (next !== undefined) { e.preventDefault(); list[next].focus(); }
  };
  const rest: Record<string, unknown> = { ...props };
  for (const k of ['type', 'value', 'defaultValue', 'onValueChange', 'collapsible', 'children', 'className', 'onKeyDown']) delete rest[k];
  return (
    <AccordionCtx.Provider value={ctx}>
      <div ref={root} {...rest} className={cx('ult-accordion', className)} onKeyDown={onKey}>{children}</div>
    </AccordionCtx.Provider>
  );
}

export interface AccordionItemProps {
  value: string;
  title: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  /** 제목 요소 수준 (기본 h3) */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/** 제목 버튼(높이 44, B4 medium + chevron 16) + 내용(B3 text/secondary, 아래 16) */
export function AccordionItem({ value, title, children, disabled, headingLevel = 3, className }: AccordionItemProps) {
  const ctx = useContext(AccordionCtx);
  if (!ctx) throw new Error('AccordionItem은 Accordion 안에서 써야 해요.');
  const open = ctx.isOpen(value);
  const id = useId();
  const H = `h${headingLevel}` as 'h3';
  return (
    <div className={cx('ult-accordion__item', className)} data-open={open || undefined}>
      <H className="ult-accordion__heading">
        <button type="button" id={`${id}-t`} className="ult-accordion__trigger" aria-expanded={open} aria-controls={`${id}-p`} disabled={disabled}
          onClick={() => ctx.toggle(value)}>
          <span className="ult-accordion__title">{title}</span>
          <ChevronDown className="ult-accordion__chevron" aria-hidden />
        </button>
      </H>
      <div id={`${id}-p`} role="region" aria-labelledby={`${id}-t`} className="ult-collapse" data-open={open || undefined} inert={!open}>
        <div className="ult-collapse__inner"><div className="ult-accordion__content">{children}</div></div>
      </div>
    </div>
  );
}
