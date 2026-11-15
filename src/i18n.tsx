import { createContext, useContext, useMemo, type ReactNode } from 'react';

/**
 * 부품 안에 들어가는 기본 문구 (보이는 글자 + 화면 낭독기용 이름). 기본은 한국어(ko), 영어(en)를 같이 준다.
 * 이름 · 숫자가 끼는 문구는 함수. 각 부품의 prop(closeLabel, aria-label …)을 주면 그게 이긴다.
 * Rust(ultima-egui `locale::Strings`)와 같은 키 — 웹 camelCase ↔ Rust snake_case.
 */
export interface UltimaStrings {
  // 닫기 · 알림
  close: string;
  dismissAlert: string;
  dismissBanner: string;
  dismissNotification: string;
  notifications: string;
  banner: string;
  // 내비게이션
  mainNav: string;
  breadcrumb: string;
  expandBreadcrumb: string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  pageN: (n: number) => string;
  stepper: string;
  stepComplete: string;
  // 레이아웃
  resize: string;
  // 지우기 · 선택
  remove: string;
  removeItem: (name: string) => string;
  select: string;
  searchToSelect: string;
  typeAndEnter: string;
  noResults: string;
  selectedCount: (n: number) => string;
  // 숫자
  quantity: string;
  decrement: string;
  increment: string;
  minValue: string;
  maxValue: string;
  // 비밀번호 · 인증
  password: string;
  showPassword: string;
  hidePassword: string;
  otpCode: string;
  otpDigit: (label: string, i: number) => string;
  // 날짜
  pickDate: string;
  pickRange: string;
  previousMonth: string;
  nextMonth: string;
  monthTitle: (year: number, month: number) => string;
  weekdaysShort: [string, string, string, string, string, string, string];
  weekdaysLong: [string, string, string, string, string, string, string];
  dateLabel: (year: number, month: number, day: number, weekday: number, isToday: boolean) => string;
  // 명령 · 메뉴
  commandMenu: string;
  commandPlaceholder: string;
  commandEmpty: string;
  commandHintMove: string;
  commandHintRun: string;
  commandHintClose: string;
  contextMenu: string;
  // 상태
  loading: string;
  copyCode: string;
  copied: string;
  // 파일
  more: (name: string) => string;
  uploadName: (name: string) => string;
  cancelUpload: (name: string) => string;
  retryUpload: (name: string) => string;
  uploadFailed: string;
  uploaded: string;
  dropzoneTitle: string;
  dropzoneHint: string;
  dropzoneActive: string;
  // 편집
  edit: (label: string) => string;
  editValue: (label: string, value: string) => string;
  rename: (value: string) => string;
  save: string;
  cancel: string;
  none: string;
  untitled: string;
  // 아바타 · 폼
  avatarMore: (n: number) => string;
  formErrorTitle: string;
  optional: string;
  // 표
  searchPlaceholder: string;
  batchActions: string;
  clearSelection: string;
  columns: string;
  columnsMenu: string;
  selectAll: string;
  selectRow: (label: string) => string;
  rowMenu: (label: string) => string;
  rowMore: (label: string) => string;
  rowActions: string;
  rangeOf: (start: number, end: number, total: number) => string;
  itemCount: (n: number) => string;
  tablePages: (caption: string) => string;
  emptyTitle: string;
  emptyDescription: string;
  activity: string;
  // 색 선택
  pickColor: string;
  hue: string;
  saturationBrightness: string;
  saturationBrightnessValue: (s: number, v: number) => string;
  alpha: string;
  hex: string;
  swatches: string;
  /** Rust(ultima-egui)와 같은 키 — 웹에서는 아직 쓰지 않거나 앱이 직접 쓸 때 */
  moreOptions: string;
  input: string;
  tagInput: string;
  tags: string;
  slider: string;
  newName: string;
  rowN: (n: number) => string;
}

const KO_WEEK_FULL = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const EN_WEEK_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const ko: UltimaStrings = {
  close: '닫기',
  dismissAlert: '안내 닫기',
  dismissBanner: '공지 닫기',
  dismissNotification: '알림 닫기',
  notifications: '알림',
  banner: '공지',
  mainNav: '주 메뉴',
  breadcrumb: '현재 위치',
  expandBreadcrumb: '숨긴 경로 펼치기',
  pagination: '페이지',
  previousPage: '이전 페이지',
  nextPage: '다음 페이지',
  pageN: (n) => `${n}페이지`,
  stepper: '진행 단계',
  stepComplete: '완료',
  resize: '크기 조절',
  remove: '지우기',
  removeItem: (name) => `${name} 지우기`,
  select: '선택',
  searchToSelect: '검색해서 선택',
  typeAndEnter: '입력 후 Enter',
  noResults: '결과 없음',
  selectedCount: (n) => `${n}개 선택됨`,
  quantity: '수량',
  decrement: '줄이기',
  increment: '늘리기',
  minValue: '최솟값',
  maxValue: '최댓값',
  password: '비밀번호',
  showPassword: '비밀번호 보기',
  hidePassword: '비밀번호 숨기기',
  otpCode: '인증 코드',
  otpDigit: (label, i) => `${label} ${i}번째 자리`,
  pickDate: '날짜 선택',
  pickRange: '기간 선택',
  previousMonth: '이전 달',
  nextMonth: '다음 달',
  monthTitle: (y, m) => `${y}년 ${m}월`,
  weekdaysShort: ['일', '월', '화', '수', '목', '금', '토'],
  weekdaysLong: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
  dateLabel: (y, m, d, w, today) => `${y}년 ${m}월 ${d}일 ${KO_WEEK_FULL[w]}${today ? ', 오늘' : ''}`,
  commandMenu: '명령 메뉴',
  commandPlaceholder: '명령이나 파일 이름을 입력하세요…',
  commandEmpty: '맞는 항목이 없어요',
  commandHintMove: '이동',
  commandHintRun: '실행',
  commandHintClose: '닫기',
  contextMenu: '컨텍스트 메뉴',
  loading: '불러오는 중',
  copyCode: '코드 복사',
  copied: '복사했어요',
  more: (name) => `${name} 더 보기`,
  uploadName: (name) => `${name} 업로드`,
  cancelUpload: (name) => `${name} 올리기 취소`,
  retryUpload: (name) => `${name} 다시 올리기`,
  uploadFailed: '올리지 못했어요 — 다시 시도하세요',
  uploaded: '올림',
  dropzoneTitle: '파일을 끌어다 놓거나 찾아보기',
  dropzoneHint: 'PDF · 문서 · 이미지, 파일 하나당 50 MB까지',
  dropzoneActive: '놓으면 바로 올라가요',
  edit: (label) => `${label} 편집`,
  editValue: (label, value) => `${label}: ${value} — 편집`,
  rename: (value) => `${value} 이름 바꾸기`,
  save: '저장',
  cancel: '취소',
  none: '없음',
  untitled: '이름 없음',
  avatarMore: (n) => `외 ${n}명`,
  formErrorTitle: '입력한 내용을 확인해 주세요',
  optional: '(선택)',
  searchPlaceholder: '검색…',
  batchActions: '일괄 작업',
  clearSelection: '선택 해제',
  columns: '열',
  columnsMenu: '열 보이기',
  selectAll: '전체 선택',
  selectRow: (label) => `${label} 선택`,
  rowMenu: (label) => `${label} 메뉴`,
  rowMore: (label) => `${label} 더 보기`,
  rowActions: '행 메뉴',
  rangeOf: (s, e, t) => `${s}–${e} / ${t}`,
  itemCount: (n) => `${n}개`,
  tablePages: (caption) => `${caption} 페이지`,
  emptyTitle: '결과 없음',
  emptyDescription: '검색어나 필터를 바꿔 보세요.',
  activity: '활동 기록',
  pickColor: '색 선택',
  hue: '색상',
  saturationBrightness: '채도 · 명도',
  saturationBrightnessValue: (s, v) => `채도 ${s}%, 명도 ${v}%`,
  alpha: '투명도',
  hex: 'HEX',
  swatches: '견본',
  moreOptions: '더 보기',
  input: '입력',
  tagInput: '태그 입력',
  tags: '태그',
  slider: '슬라이더',
  newName: '새 이름',
  rowN: (n) => `${n}번째 행`,
};

export const en: UltimaStrings = {
  close: 'Close',
  dismissAlert: 'Dismiss',
  dismissBanner: 'Dismiss announcement',
  dismissNotification: 'Dismiss notification',
  notifications: 'Notifications',
  banner: 'Announcement',
  mainNav: 'Main navigation',
  breadcrumb: 'Breadcrumb',
  expandBreadcrumb: 'Show hidden path',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageN: (n) => `Page ${n}`,
  stepper: 'Progress',
  stepComplete: 'completed',
  resize: 'Resize',
  remove: 'Remove',
  removeItem: (name) => `Remove ${name}`,
  select: 'Select',
  searchToSelect: 'Search…',
  typeAndEnter: 'Type and press Enter',
  noResults: 'No results',
  selectedCount: (n) => `${n} selected`,
  quantity: 'Quantity',
  decrement: 'Decrease',
  increment: 'Increase',
  minValue: 'Minimum',
  maxValue: 'Maximum',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  otpCode: 'Verification code',
  otpDigit: (label, i) => `${label}, digit ${i}`,
  pickDate: 'Pick a date',
  pickRange: 'Pick a date range',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  monthTitle: (y, m) => `${EN_MONTHS[m - 1]} ${y}`,
  weekdaysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  weekdaysLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dateLabel: (y, m, d, w, today) => `${EN_WEEK_FULL[w]}, ${EN_MONTHS[m - 1]} ${d}, ${y}${today ? ', today' : ''}`,
  commandMenu: 'Command menu',
  commandPlaceholder: 'Type a command or file name…',
  commandEmpty: 'No matching items',
  commandHintMove: 'Move',
  commandHintRun: 'Run',
  commandHintClose: 'Close',
  contextMenu: 'Context menu',
  loading: 'Loading',
  copyCode: 'Copy code',
  copied: 'Copied',
  more: (name) => `More options for ${name}`,
  uploadName: (name) => `Uploading ${name}`,
  cancelUpload: (name) => `Cancel upload of ${name}`,
  retryUpload: (name) => `Retry upload of ${name}`,
  uploadFailed: 'Upload failed — try again',
  uploaded: 'Uploaded',
  dropzoneTitle: 'Drag files here or browse',
  dropzoneHint: 'PDF · documents · images, up to 50 MB each',
  dropzoneActive: 'Drop to upload',
  edit: (label) => `Edit ${label}`,
  editValue: (label, value) => `${label}: ${value} — edit`,
  rename: (value) => `Rename ${value}`,
  save: 'Save',
  cancel: 'Cancel',
  none: 'None',
  untitled: 'Untitled',
  avatarMore: (n) => `${n} more`,
  formErrorTitle: 'Please check your entries',
  optional: '(optional)',
  searchPlaceholder: 'Search…',
  batchActions: 'Bulk actions',
  clearSelection: 'Clear selection',
  columns: 'Columns',
  columnsMenu: 'Show columns',
  selectAll: 'Select all',
  selectRow: (label) => `Select ${label}`,
  rowMenu: (label) => `${label} menu`,
  rowMore: (label) => `More options for ${label}`,
  rowActions: 'Row actions',
  rangeOf: (s, e, t) => `${s}–${e} of ${t}`,
  itemCount: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
  tablePages: (caption) => `${caption} pages`,
  emptyTitle: 'No results',
  emptyDescription: 'Try a different search or filter.',
  activity: 'Activity',
  pickColor: 'Pick a color',
  hue: 'Hue',
  saturationBrightness: 'Saturation and brightness',
  saturationBrightnessValue: (s, v) => `Saturation ${s}%, brightness ${v}%`,
  alpha: 'Opacity',
  hex: 'HEX',
  swatches: 'Swatches',
  moreOptions: 'More options',
  input: 'Input',
  tagInput: 'Add tag',
  tags: 'Tags',
  slider: 'Slider',
  newName: 'New name',
  rowN: (n) => `Row ${n}`,
};

const LocaleContext = createContext<UltimaStrings>(ko);

export interface LocaleProviderProps {
  /** 통째(en) 또는 일부만 — 바깥 Provider(없으면 ko) 위에 덮어쓴다 */
  strings: Partial<UltimaStrings>;
  children: ReactNode;
}

/** 부품 기본 문구 바꾸기. `<LocaleProvider strings={en}>` · `<LocaleProvider strings={{ close: 'Dismiss' }}>` */
export function LocaleProvider({ strings, children }: LocaleProviderProps) {
  const parent = useContext(LocaleContext);
  const value = useMemo(() => ({ ...parent, ...strings }), [parent, strings]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** 지금 쓰는 문구 묶음 */
export function useStrings(): UltimaStrings {
  return useContext(LocaleContext);
}
