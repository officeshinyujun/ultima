import { useId, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { CircleCheck, CloudUpload, MoreHorizontal, RotateCw, Upload, X } from 'lucide-react';
import { cx } from '../utils/cx';
import { IconButton } from '../primitives/Button';
import { FileIcon, formatBytes } from '../primitives/FileIcon';
import { Progress } from '../primitives/Status';
import { useStrings } from '../i18n';

const sizeText = (size?: number | string) => (typeof size === 'number' ? formatBytes(size) : size);

// ───────────────────────── FileChip
export interface FileChipProps {
  name: string;
  /** 바이트 수 또는 표시할 글자 */
  size?: number | string;
  /** 있으면 지우기 버튼 */
  onRemove?: () => void;
  /** 있으면 칩 전체가 버튼 (미리보기 열기 등) */
  onClick?: () => void;
  className?: string;
}

/** 첨부된 파일 하나 (Figma: File Chip) */
export function FileChip({ name, size, onRemove, onClick, className }: FileChipProps) {
  const t = useStrings();
  const body = (
    <>
      <FileIcon name={name} size="sm" />
      <span className="ult-file-chip__text">
        <span className="ult-file-chip__name">{name}</span>
        {size !== undefined && <span className="ult-file-chip__size">{sizeText(size)}</span>}
      </span>
    </>
  );
  return (
    <span className={cx('ult-file-chip', className)} data-clickable={onClick ? true : undefined}>
      {onClick ? <button type="button" className="ult-file-chip__main" onClick={onClick}>{body}</button> : <span className="ult-file-chip__main">{body}</span>}
      {onRemove && <IconButton size="sm" icon={<X />} aria-label={t.removeItem(name)} onClick={onRemove} />}
    </span>
  );
}

// ───────────────────────── Dropzone
export interface DropzoneProps {
  /** 고른 파일들 (accept · maxSize에 맞지 않는 건 onReject로) */
  onFiles: (files: File[]) => void;
  onReject?: (files: File[], reason: 'type' | 'size') => void;
  /** input accept 형식 (".pdf,.docx,image/*") */
  accept?: string;
  multiple?: boolean;
  /** 바이트 */
  maxSize?: number;
  disabled?: boolean;
  title?: ReactNode;
  hint?: ReactNode;
  className?: string;
}

function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase(), type = file.type.toLowerCase();
  return accept.split(',').map((s) => s.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a);
}

/**
 * 끌어다 놓기 업로드 영역 (Figma: Dropzone). 클릭 · Enter · Space로 파일 선택창이 열리고,
 * 끌고 들어오면 실선 border/focus + state/hover.
 */
export function Dropzone({ onFiles, onReject, accept, multiple = true, maxSize, disabled, title, hint, className }: DropzoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);
  const t = useStrings();
  const depth = useRef(0);
  const hintId = useId();

  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const files = Array.from(list).slice(0, multiple ? undefined : 1);
    const badType = files.filter((f) => !accepts(f, accept));
    const tooBig = files.filter((f) => accepts(f, accept) && maxSize !== undefined && f.size > maxSize);
    const ok = files.filter((f) => !badType.includes(f) && !tooBig.includes(f));
    if (badType.length) onReject?.(badType, 'type');
    if (tooBig.length) onReject?.(tooBig, 'size');
    if (ok.length) onFiles(ok);
  };
  const drag = (e: DragEvent, kind: 'enter' | 'leave' | 'over' | 'drop') => {
    e.preventDefault();
    if (disabled) return;
    if (kind === 'enter') { depth.current++; setActive(true); }
    if (kind === 'leave') { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setActive(false); }
    if (kind === 'drop') { depth.current = 0; setActive(false); take(e.dataTransfer.files); }
  };
  const open = () => { if (!disabled) input.current?.click(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-describedby={hint ? hintId : undefined}
      className={cx('ult-dropzone', className)}
      data-active={active || undefined}
      onClick={open}
      onKeyDown={onKey}
      onDragEnter={(e) => drag(e, 'enter')}
      onDragLeave={(e) => drag(e, 'leave')}
      onDragOver={(e) => drag(e, 'over')}
      onDrop={(e) => drag(e, 'drop')}
    >
      <span className="ult-dropzone__tile" aria-hidden>{active ? <Upload /> : <CloudUpload />}</span>
      <span className="ult-dropzone__title">{active ? t.dropzoneActive : title ?? t.dropzoneTitle}</span>
      {hint && <span id={hintId} className="ult-dropzone__hint">{hint}</span>}
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} disabled={disabled} onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
    </div>
  );
}

// ───────────────────────── UploadItem
export interface UploadItemProps {
  name: string;
  /** 전체 바이트 */
  size?: number;
  /** 0 ~ 100 */
  progress?: number;
  status: 'uploading' | 'done' | 'error';
  error?: ReactNode;
  onCancel?: () => void;
  onRetry?: () => void;
  /** 완료 뒤 더 보기 메뉴 */
  onMore?: () => void;
  className?: string;
}

/** 올리는 중 · 완료 · 실패 한 줄 (Figma: Upload Item) */
export function UploadItem({ name, size, progress = 0, status, error, onCancel, onRetry, onMore, className }: UploadItemProps) {
  const done = size !== undefined ? formatBytes((size * progress) / 100) : undefined;
  const t = useStrings();
  return (
    <div className={cx('ult-upload-item', className)} data-status={status}>
      <FileIcon name={name} size="md" />
      <div className="ult-upload-item__text">
        <span className="ult-upload-item__name">{name}</span>
        {status === 'uploading' && <Progress value={progress} label={t.uploadName(name)} />}
        <span className="ult-upload-item__meta" role={status === 'error' ? 'alert' : undefined}>
          {status === 'uploading' && `${Math.round(progress)}%${size !== undefined ? ` · ${done} / ${formatBytes(size)}` : ''}`}
          {status === 'done' && <><CircleCheck aria-hidden />{size !== undefined ? `${formatBytes(size)} · ` : ''}{t.uploaded}</>}
          {status === 'error' && (error ?? t.uploadFailed)}
        </span>
      </div>
      {status === 'uploading' && onCancel && <IconButton size="sm" icon={<X />} aria-label={t.cancelUpload(name)} onClick={onCancel} />}
      {status === 'error' && onRetry && <IconButton size="sm" icon={<RotateCw />} aria-label={t.retryUpload(name)} onClick={onRetry} />}
      {status === 'done' && onMore && <IconButton size="sm" icon={<MoreHorizontal />} aria-label={t.more(name)} onClick={onMore} />}
    </div>
  );
}
