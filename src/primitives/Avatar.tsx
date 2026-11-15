import { Children, forwardRef, isValidElement, useState, type HTMLAttributes, type ReactElement } from 'react';
import { cx } from '../utils/cx';
import { useStrings } from '../i18n';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarTone = 'neutral' | 'brand' | 'success' | 'info';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** 이름 또는 이메일 — 이니셜과 자동 톤의 기준 */
  name: string;
  /** 이미지 주소. 없거나 못 불러오면 이니셜로 */
  src?: string;
  /** xs 20 · sm 24 · md 32 · lg 40 · xl 48 */
  size?: AvatarSize;
  /** 지정하지 않으면 name으로 정해진다 (같은 사람은 늘 같은 색) */
  tone?: AvatarTone;
}

const TONES: AvatarTone[] = ['brand', 'success', 'info', 'neutral'];
function toneOf(name: string): AvatarTone {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}
function initialsOf(name: string): string {
  const base = name.split('@')[0].trim();
  const parts = base.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = [...parts[0]][0] ?? '';
  // 한글 이름은 한 글자, 영문 두 단어 이상은 두 글자
  if (/[가-힣]/.test(first) || parts.length === 1) return first.toUpperCase();
  return (first + ([...parts[1]][0] ?? '')).toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size = 'md', tone, className, ...rest },
  ref,
) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;
  return (
    <span
      ref={ref}
      role="img"
      aria-label={name}
      className={cx('ult-avatar', className)}
      data-size={size}
      data-tone={tone ?? toneOf(name)}
      {...rest}
    >
      {showImg ? <img src={src} alt="" onError={() => setFailed(true)} /> : <span aria-hidden>{initialsOf(name)}</span>}
    </span>
  );
});

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** 보여줄 최대 수. 넘는 만큼 +N */
  max?: number;
  size?: AvatarSize;
  children: ReactElement<AvatarProps> | ReactElement<AvatarProps>[];
}

/** 겹친 아바타. 사이 -8, 바깥 링 2px (Figma: Avatar Group) */
export function AvatarGroup({ max = 3, size = 'md', className, children, ...rest }: AvatarGroupProps) {
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<AvatarProps>[];
  const shown = items.slice(0, max);
  const rest_ = items.length - shown.length;
  const t = useStrings();
  return (
    <div className={cx('ult-avatar-group', className)} data-size={size} {...rest}>
      {shown.map((a, i) => <Avatar key={a.key ?? i} {...a.props} size={size} />)}
      {rest_ > 0 && (
        <span className="ult-avatar" data-size={size} data-tone="neutral" role="img" aria-label={t.avatarMore(rest_)}>
          <span aria-hidden>+{rest_}</span>
        </span>
      )}
    </div>
  );
}
