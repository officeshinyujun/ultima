import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';

/** 한 필드의 검사 규칙. 메시지가 곧 화면에 보이는 오류 글자 */
export interface FieldRule<T, V> {
  /** 비었으면 이 메시지 (빈 글자 · 공백 · 빈 배열 · false · null) */
  required?: string;
  minLength?: { value: number; message: string };
  maxLength?: { value: number; message: string };
  pattern?: { value: RegExp; message: string };
  /** 그 밖의 검사 — 오류면 메시지, 괜찮으면 undefined */
  validate?: (value: T, values: V) => string | undefined;
}
export type FormRules<V> = { [K in keyof V]?: FieldRule<V[K], V> };
export type FormErrors<V> = Partial<Record<keyof V, string>>;

export interface UseFormOptions<V> {
  initial: V;
  rules?: FormRules<V>;
  /** 검사를 모두 통과했을 때 */
  onSubmit?: (values: V) => void | Promise<void>;
}

/** Input · Textarea · NativeSelect · SelectMenu · Slider · TagInput … 값 부품에 펼쳐 넣는 props */
export interface FieldBinding<T> {
  id: string;
  name: string;
  value: T;
  /** 이벤트(e.target.value) · 값 그대로 · (값, 옵션) 모두 받는다 */
  onChange: (eventOrValue: unknown, ...rest: unknown[]) => void;
  onBlur: () => void;
  invalid: boolean;
  ref: (el: HTMLElement | null) => void;
}
/** Switch · Checkbox에 펼쳐 넣는 props */
export interface CheckBinding {
  id: string;
  name: string;
  checked: boolean;
  onChange: (eventOrValue: unknown) => void;
  onBlur: () => void;
  ref: (el: HTMLElement | null) => void;
}
export interface FormErrorItem { name: string; id: string; message: string }

const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === false || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);
const lengthOf = (v: unknown) => (typeof v === 'string' ? v.trim().length : Array.isArray(v) ? v.length : undefined);

function check<T, V>(rule: FieldRule<T, V> | undefined, value: T, values: V): string | undefined {
  if (!rule) return undefined;
  if (isEmpty(value)) return rule.required; // 비었으면 required만 본다 (선택 입력은 비어도 통과)
  const len = lengthOf(value);
  if (rule.minLength && len !== undefined && len < rule.minLength.value) return rule.minLength.message;
  if (rule.maxLength && len !== undefined && len > rule.maxLength.value) return rule.maxLength.message;
  if (rule.pattern && typeof value === 'string' && !rule.pattern.value.test(value.trim())) return rule.pattern.message;
  return rule.validate?.(value, values);
}

const readValue = (arg: unknown) =>
  arg && typeof arg === 'object' && 'target' in arg && (arg as { target: unknown }).target && typeof (arg as { target: object }).target === 'object'
    ? ((arg as { target: { value?: unknown } }).target.value)
    : arg;
const readChecked = (arg: unknown) =>
  arg && typeof arg === 'object' && 'target' in arg ? Boolean((arg as { target: { checked?: boolean } }).target.checked) : Boolean(arg);
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * 가벼운 폼 상태 · 검사. 오류는 blur한 뒤(또는 제출한 뒤)부터 보이고, 그다음엔 입력할 때마다 다시 검사한다.
 * 제출하면 전부 검사 → 오류가 있으면 ErrorSummary(있으면) 또는 첫 오류 필드에 포커스.
 *
 *   const form = useForm({ initial: { email: '' }, rules: { email: { required: '이메일을 입력해 주세요' } }, onSubmit })
 *   <Form onSubmit={form.handleSubmit}>
 *     <ErrorSummary {...form.summaryProps()} />
 *     <Field label="이메일" {...form.fieldProps('email')}><Input {...form.field('email')} /></Field>
 *   </Form>
 */
export function useForm<V extends Record<string, unknown>>({ initial, rules = {}, onSubmit }: UseFormOptions<V>) {
  const uid = useId();
  const [base, setBase] = useState<V>(initial);
  const [values, setValues] = useState<V>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof V, boolean>>>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const els = useRef(new Map<keyof V, HTMLElement>());
  const summary = useRef<HTMLElement | null>(null);
  const order = Object.keys(initial) as (keyof V)[];

  const allErrors = useMemo(() => {
    const out: FormErrors<V> = {};
    for (const k of order) { const e = check(rules[k], values[k], values); if (e) out[k] = e; }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, rules]);
  // 보이는 오류: 만진(blur) 필드 · 제출 뒤엔 전부
  const errors = useMemo(() => {
    const out: FormErrors<V> = {};
    for (const k of order) if (allErrors[k] && (touched[k] || submitCount > 0)) out[k] = allErrors[k];
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allErrors, touched, submitCount]);

  const idOf = (name: keyof V) => `${uid}-${String(name)}`;
  const setValue = useCallback(<K extends keyof V>(name: K, value: V[K]) => setValues((s) => ({ ...s, [name]: value })), []);
  const touch = (name: keyof V) => setTouched((t) => (t[name] ? t : { ...t, [name]: true }));
  // 버튼을 누르는 중에 일어난 blur는 손을 뗀 뒤에 표시한다 — 오류 줄이 먼저 생겨 버튼이 밀려나면 클릭이 사라진다
  const pressing = useRef(false);
  useEffect(() => {
    const down = () => { pressing.current = true; };
    const up = () => { pressing.current = false; };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('pointerup', up, true);
      document.removeEventListener('pointercancel', up, true);
    };
  }, []);
  const touchLater = (name: keyof V) => {
    if (!pressing.current) { touch(name); return; }
    const after = () => window.setTimeout(() => touch(name), 0); // click이 먼저 처리되도록
    document.addEventListener('pointerup', after, { once: true });
    document.addEventListener('pointercancel', after, { once: true });
  };
  const register = (name: keyof V) => (el: HTMLElement | null) => { if (el) els.current.set(name, el); else els.current.delete(name); };

  const field = <K extends keyof V>(name: K): FieldBinding<V[K]> => ({
    id: idOf(name),
    name: String(name),
    value: values[name],
    onChange: (arg) => setValue(name, readValue(arg) as V[K]),
    onBlur: () => touchLater(name),
    invalid: Boolean(errors[name]),
    ref: register(name),
  });
  const check_ = <K extends keyof V>(name: K): CheckBinding => ({
    id: idOf(name),
    name: String(name),
    checked: Boolean(values[name]),
    onChange: (arg) => { setValue(name, readChecked(arg) as V[K]); touch(name); },
    onBlur: () => touchLater(name),
    ref: register(name),
  });
  /** <Field {...fieldProps('email')}> — 오류 글자 · 필수 표시 */
  const fieldProps = (name: keyof V) => ({ error: errors[name], required: Boolean(rules[name]?.required) });

  const errorList: FormErrorItem[] = order.filter((k) => errors[k]).map((k) => ({ name: String(k), id: idOf(k), message: errors[k]! }));
  /** <ErrorSummary {...summaryProps()}> — 제출한 뒤에만 채워진다 */
  const summaryProps = () => ({ errors: submitCount > 0 ? errorList : [], ref: (el: HTMLElement | null) => { summary.current = el; } });

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    setSubmitCount((n) => n + 1);
    const first = order.find((k) => allErrors[k]);
    if (first !== undefined) {
      // 다음 그림에서 요약이 나타난 뒤 포커스
      requestAnimationFrame(() => (summary.current ?? els.current.get(first))?.focus());
      return false;
    }
    if (onSubmit) {
      setSubmitting(true);
      try { await onSubmit(values); } finally { setSubmitting(false); }
    }
    return true;
  };

  /** 처음 값으로 (또는 next를 새 기준으로) 되돌리고 오류 · 만짐 표시를 지운다 */
  const reset = (next?: V) => {
    const v = next ?? base;
    if (next) setBase(next);
    setValues(v); setTouched({}); setSubmitCount(0);
  };

  const isDirty = order.some((k) => !same(values[k], base[k]));
  return {
    values, errors, touched, isDirty, isValid: Object.keys(allErrors).length === 0, submitCount, submitting,
    field, check: check_, fieldProps, summaryProps, errorList, setValue, handleSubmit, reset,
  };
}
