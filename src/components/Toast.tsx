import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Bell, CircleCheck, CircleX, Info, X } from 'lucide-react';
import { Portal } from '../utils/overlay';
import { Button, IconButton } from '../primitives/Button';
import { useStrings } from '../i18n';

export type ToastTone = 'neutral' | 'success' | 'danger' | 'info';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** 오른쪽 행동 (예: 실행 취소). 누르면 토스트도 닫힌다 */
  action?: { label: string; onClick: () => void };
  /** 자동으로 닫히기까지 ms. 0이면 직접 닫을 때까지 */
  duration?: number;
}

interface ToastItem extends ToastOptions { id: number }
interface ToastApi {
  toast: (opts: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

/** 토스트를 띄우는 함수. <ToastProvider> 안에서만 쓸 수 있다 */
export function useToast(): ToastApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useToast는 <ToastProvider> 안에서 써야 해요.');
  return c;
}

const ICON: Record<ToastTone, ReactNode> = { neutral: <Bell />, success: <CircleCheck />, danger: <CircleX />, info: <Info /> };

export interface ToastProviderProps {
  children: ReactNode;
  /** 기본 자동 닫힘 시간 (ms) */
  duration?: number;
  /** 한 번에 보일 최대 개수 */
  max?: number;
}

/**
 * 화면 오른쪽 아래 알림 (Figma: Toast). surface-2 + border/default + Shadow/600, 폭 380.
 * aria-live로 읽히고(danger는 즉시), 마우스를 올리거나 포커스가 있는 동안에는 사라지지 않는다.
 */
export function ToastProvider({ children, duration = 5000, max = 4 }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setItems((s) => s.filter((t) => t.id !== id)), []);
  const toast = useCallback((opts: ToastOptions) => {
    const id = ++seq.current;
    const item: ToastItem = { duration, tone: 'neutral', ...opts, id };
    setItems((s) => [...s, item].slice(-max));
    return id;
  }, [duration, max]);
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
  const strings = useStrings();
  return (
    <Ctx.Provider value={api}>
      {children}
      <Portal>
        <section className="ult-toast-region" aria-label={strings.notifications}>
          {items.map((t) => <ToastView key={t.id} item={t} onClose={() => dismiss(t.id)} />)}
        </section>
      </Portal>
    </Ctx.Provider>
  );
}

function ToastView({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const tone = item.tone ?? 'neutral';
  const strings = useStrings();
  // onClose는 렌더마다 새로 만들어지므로 ref로 잡아, 다른 토스트가 추가돼도 타이머가 다시 시작되지 않게 한다
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!item.duration || paused) return;
    const t = window.setTimeout(() => closeRef.current(), item.duration);
    return () => window.clearTimeout(t);
  }, [item.duration, paused]);
  return (
    <div
      className="ult-toast"
      data-tone={tone}
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-live={tone === 'danger' ? 'assertive' : 'polite'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="ult-toast__icon" aria-hidden>{ICON[tone]}</span>
      <div className="ult-toast__text">
        <div className="ult-toast__title">{item.title}</div>
        {item.description && <div className="ult-toast__desc">{item.description}</div>}
      </div>
      <div className="ult-toast__actions">
        {item.action && (
          <Button size="sm" variant="secondary" onClick={() => { item.action!.onClick(); onClose(); }}>{item.action.label}</Button>
        )}
        <IconButton size="sm" icon={<X />} aria-label={strings.dismissNotification} onClick={onClose} />
      </div>
    </div>
  );
}
