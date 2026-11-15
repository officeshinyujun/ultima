import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { cx } from '../utils/cx';
import { IconButton } from '../primitives/Button';

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'title' | 'onCopy'> {
  code: string;
  /** 헤더 왼쪽 — 파일 이름 · 언어 */
  title?: ReactNode;
  /** 줄 번호 */
  lineNumbers?: boolean;
  /** 복사 버튼 (기본 true) */
  copyable?: boolean;
  /** 복사한 뒤 */
  onCopy?: (code: string) => void;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/**
 * 코드 상자 (Figma: Code Block). surface-1 + border/subtle, radius lg. 헤더 36(파일명 C1 + 복사 → 2초간 체크),
 * 본문 패딩 12 16 · 고정폭 13/20 · 가로 스크롤, 줄 번호 옵션. 문법 강조 없음.
 */
export function CodeBlock({ code, title, lineNumbers, copyable = true, onCopy, className, ...rest }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const lines = code.replace(/\n$/, '').split('\n');
  const copy = async () => {
    await copyText(code);
    setCopied(true);
    onCopy?.(code);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <figure className={cx('ult-codeblock', className)} {...rest}>
      {(title || copyable) && (
        <figcaption className="ult-codeblock__header">
          <span className="ult-codeblock__title">{title}</span>
          {copyable && <IconButton size="sm" icon={copied ? <Check /> : <Copy />} aria-label={copied ? '복사했어요' : '코드 복사'} onClick={copy} />}
          <span className="ult-visually-hidden" aria-live="polite">{copied ? '복사했어요' : ''}</span>
        </figcaption>
      )}
      <pre className="ult-codeblock__body ult-scroll" tabIndex={0} data-line-numbers={lineNumbers || undefined}>
        <code>
          {lineNumbers
            ? lines.map((l, i) => (
              <span key={i} className="ult-codeblock__line"><span className="ult-codeblock__ln" aria-hidden>{i + 1}</span>{l || ' '}{'\n'}</span>
            ))
            : lines.join('\n')}
        </code>
      </pre>
    </figure>
  );
}

/** 글 안의 짧은 코드 (Figma: Code · Inline). bg/surface-3, radius xs, 패딩 1 4, 고정폭 0.9em */
export function Code({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <code className={cx('ult-code', className)} {...rest} />;
}
