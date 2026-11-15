import type { HTMLAttributes } from 'react';
import { File, FileArchive, FileCode, FileImage, FileSpreadsheet, FileText, Presentation, Video } from 'lucide-react';
import { cx } from '../utils/cx';

export type FileKind = 'pdf' | 'doc' | 'sheet' | 'slide' | 'image' | 'video' | 'archive' | 'code' | 'other';

const EXT: Record<string, FileKind> = {
  pdf: 'pdf',
  doc: 'doc', docx: 'doc', txt: 'doc', md: 'doc', rtf: 'doc', hwp: 'doc', pages: 'doc',
  xls: 'sheet', xlsx: 'sheet', csv: 'sheet', numbers: 'sheet', tsv: 'sheet',
  ppt: 'slide', pptx: 'slide', key: 'slide',
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', svg: 'image', heic: 'image', fig: 'image',
  mp4: 'video', mov: 'video', webm: 'video', mkv: 'video', mp3: 'video', wav: 'video', m4a: 'video',
  zip: 'archive', rar: 'archive', '7z': 'archive', tar: 'archive', gz: 'archive',
  js: 'code', ts: 'code', tsx: 'code', jsx: 'code', json: 'code', html: 'code', css: 'code', py: 'code', java: 'code', go: 'code', rs: 'code', sh: 'code',
};

/** 파일 이름(또는 MIME 타입)으로 종류를 고른다 */
export function fileKind(nameOrType: string): FileKind {
  const s = nameOrType.toLowerCase();
  if (s.includes('/')) {
    if (s === 'application/pdf') return 'pdf';
    if (s.startsWith('image/')) return 'image';
    if (s.startsWith('video/') || s.startsWith('audio/')) return 'video';
    if (s.includes('zip') || s.includes('compressed')) return 'archive';
    if (s.includes('sheet') || s.includes('csv')) return 'sheet';
    if (s.includes('presentation')) return 'slide';
    if (s.startsWith('text/') || s.includes('word')) return 'doc';
  }
  const ext = s.split('.').pop() ?? '';
  return EXT[ext] ?? 'other';
}

/** 1536 → "1.5 KB" */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const u = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes / 1024, i = 0;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return `${v >= 10 ? Math.round(v) : v.toFixed(1)} ${u[i]}`;
}

const ICONS = { pdf: FileText, doc: FileText, sheet: FileSpreadsheet, slide: Presentation, image: FileImage, video: Video, archive: FileArchive, code: FileCode, other: File };

export interface FileIconProps extends HTMLAttributes<HTMLSpanElement> {
  /** 파일 이름 — 확장자로 종류를 고른다 */
  name?: string;
  /** 직접 지정 (name보다 우선) */
  kind?: FileKind;
  /** sm 24 · md 32 · lg 40 */
  size?: 'sm' | 'md' | 'lg';
}

/** 파일 종류 타일 (Figma: File Icon). PDF 빨강 · 문서 파랑 · 시트 초록 · 슬라이드 호박 · 미디어 브랜드 */
export function FileIcon({ name = '', kind, size = 'md', className, ...rest }: FileIconProps) {
  const k = kind ?? fileKind(name);
  const Icon = ICONS[k];
  return (
    <span className={cx('ult-file-icon', className)} data-kind={k} data-size={size} aria-hidden {...rest}>
      <Icon />
    </span>
  );
}
