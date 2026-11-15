import { useEffect, useRef } from 'react';

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** "mod+k" → 맥에서는 "⌘K", 그 외 "Ctrl+K" */
export function formatHotkey(combo: string): string {
  const mac = isMac();
  return combo.split('+').map((p) => {
    const k = p.toLowerCase();
    if (k === 'mod') return mac ? '⌘' : 'Ctrl+';
    if (k === 'shift') return mac ? '⇧' : 'Shift+';
    if (k === 'alt') return mac ? '⌥' : 'Alt+';
    if (k === 'ctrl') return mac ? '⌃' : 'Ctrl+';
    return p.length === 1 ? p.toUpperCase() : p;
  }).join('');
}

function matches(e: KeyboardEvent, combo: string): boolean {
  const parts = combo.toLowerCase().split('+');
  const key = parts.pop();
  const mod = parts.includes('mod');
  const wantMeta = parts.includes('meta') || (mod && isMac());
  const wantCtrl = parts.includes('ctrl') || (mod && !isMac());
  return e.key.toLowerCase() === key && e.metaKey === wantMeta && e.ctrlKey === wantCtrl && e.shiftKey === parts.includes('shift') && e.altKey === parts.includes('alt');
}

/** 전역 단축키. combo 예: "mod+k", "shift+/", "escape". 입력창 안에서도 mod 조합은 동작한다 */
export function useHotkey(combo: string | undefined, handler: (e: KeyboardEvent) => void, enabled = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!combo || !enabled) return;
    const on = (e: KeyboardEvent) => {
      if (!matches(e, combo)) return;
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (typing && !/mod|ctrl|meta/.test(combo)) return;
      e.preventDefault();
      ref.current(e);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [combo, enabled]);
}
