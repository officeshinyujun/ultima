import { useState } from 'react';
import { FileText, Folder, Image, Users } from 'lucide-react';
import {
  Accordion, AccordionItem, BarChart, Button, Calendar, ChartLegend, Collapsible, Combobox, DatePicker, Drawer, Field, Inline, Input, LineChart,
  MultiSelect, NumberStepper, Pagination, SelectMenu, Stack, Stepper, TagInput, Text, type DateRange, type PickerOption,
} from 'ultima-ds';
import type { DocPage } from './registry';

const imp = (names: string) => `import { ${names} } from 'ultima-ds'`;

// ───────────────────────────────────────── 데모 데이터
const FOLDERS: PickerOption[] = [
  { value: 'gk', label: 'General Knowledge', icon: <Folder /> },
  { value: 'onb', label: 'Onboarding', icon: <Folder /> },
  { value: 'res', label: 'Research', icon: <Folder /> },
  { value: 'design', label: 'Design System', icon: <Folder /> },
  { value: 'arch', label: 'Archive', icon: <Folder />, disabled: true },
];
const PEOPLE: PickerOption[] = [
  { value: 'kim', label: '김하늘', keywords: ['kim', 'design'] },
  { value: 'lee', label: '이도윤', keywords: ['lee', 'eng'] },
  { value: 'park', label: '박서연', keywords: ['park', 'pm'] },
  { value: 'choi', label: '최지우', keywords: ['choi', 'research'] },
  { value: 'jung', label: '정민준', keywords: ['jung', 'eng'] },
  { value: 'kang', label: '강예린', keywords: ['kang', 'design'] },
];
const TYPES: PickerOption[] = [
  { value: 'doc', label: '문서', icon: <FileText /> },
  { value: 'pdf', label: 'PDF', icon: <FileText /> },
  { value: 'img', label: '이미지', icon: <Image /> },
  { value: 'shared', label: '공유됨', icon: <Users /> },
];
const USAGE = [
  { month: '6월', uploads: 120, views: 340 }, { month: '7월', uploads: 180, views: 410 }, { month: '8월', uploads: 150, views: 520 },
  { month: '9월', uploads: 240, views: 610 }, { month: '10월', uploads: 210, views: 700 }, { month: '11월', uploads: 290, views: 760 },
];
const TODAY = new Date(2026, 10, 15);

// ───────────────────────────────────────── 데모
function SelectMenuDemo() {
  const [v, setV] = useState<string | null>('gk');
  return (
    <Stack gap={12} style={{ width: 240 }}>
      <Field label="폴더"><SelectMenu options={FOLDERS} value={v} onChange={setV} /></Field>
      <Text variant="c1" tone="tertiary">선택: {v ?? '없음'}</Text>
    </Stack>
  );
}
function MultiDemo() {
  const [v, setV] = useState<string[]>(['doc', 'pdf']);
  return <div style={{ width: 280 }}><Field label="파일 종류" helper="여러 개 고를 수 있어요"><MultiSelect options={TYPES} value={v} onChange={setV} placeholder="종류 선택" /></Field></div>;
}
function TagDemo() {
  const [v, setV] = useState<string[]>(['디자인', '온보딩']);
  return <div style={{ width: 320 }}><Field label="태그" helper="Enter · 쉼표로 추가, Backspace로 지우기"><TagInput value={v} onChange={setV} /></Field></div>;
}
function StepperNumDemo() {
  const [v, setV] = useState(3);
  return (
    <Inline gap={24} align="end">
      <Field label="좌석 수"><NumberStepper value={v} onChange={setV} min={1} max={10} /></Field>
      <Field label="보관 기간(일)"><NumberStepper defaultValue={30} min={0} max={365} step={5} size="lg" /></Field>
      <Field label="비활성"><NumberStepper defaultValue={2} disabled /></Field>
    </Inline>
  );
}
function CalendarDemo() {
  const [d, setD] = useState<Date | null>(new Date(2026, 10, 20));
  const [r, setR] = useState<DateRange>([new Date(2026, 10, 10), new Date(2026, 10, 13)]);
  return (
    <Inline gap={24} align="start" wrap>
      <div className="docs-surface"><Calendar value={d} onChange={setD} today={TODAY} aria-label="날짜" /></div>
      <div className="docs-surface"><Calendar mode="range" value={r} onChange={setR} today={TODAY} isDateDisabled={(x) => x.getDay() === 0} aria-label="기간" /></div>
    </Inline>
  );
}
function DatePickerDemo() {
  const [d, setD] = useState<Date | null>(null);
  const [r, setR] = useState<DateRange>([new Date(2026, 10, 10), new Date(2026, 10, 15)]);
  return (
    <Inline gap={16} align="start" wrap>
      <div style={{ width: 200 }}><Field label="마감일"><DatePicker value={d} onChange={setD} today={TODAY} min={TODAY} /></Field></div>
      <div style={{ width: 240 }}><Field label="기간"><DatePicker mode="range" value={r} onChange={setR} today={TODAY} /></Field></div>
    </Inline>
  );
}
function PaginationDemo() {
  const [p, setP] = useState(5);
  return (
    <Stack gap={16}>
      <Pagination count={20} page={p} onPageChange={setP} />
      <Pagination count={5} defaultPage={1} />
      <Text variant="c1" tone="tertiary">{p} / 20 페이지</Text>
    </Stack>
  );
}
function StepperDemo() {
  const [c, setC] = useState(1);
  const steps = [{ label: '워크스페이스' }, { label: '팀원 초대', description: '나중에 해도 돼요' }, { label: '첫 폴더' }, { label: '완료' }];
  return (
    <Stack gap={20} style={{ width: '100%', maxWidth: 640 }}>
      <Stepper steps={steps} current={c} />
      <Inline gap={8}>
        <Button variant="secondary" size="sm" disabled={c === 0} onClick={() => setC(c - 1)}>이전</Button>
        <Button size="sm" disabled={c === steps.length} onClick={() => setC(c + 1)}>다음</Button>
      </Inline>
    </Stack>
  );
}
function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<'right' | 'left'>('right');
  return (
    <Inline gap={8}>
      <Button variant="secondary" onClick={() => { setSide('right'); setOpen(true); }}>파일 정보 (오른쪽)</Button>
      <Button variant="secondary" onClick={() => { setSide('left'); setOpen(true); }}>메뉴 (왼쪽)</Button>
      <Drawer open={open} onOpenChange={setOpen} side={side} size={side === 'left' ? 'sm' : 'md'} title={side === 'left' ? '메뉴' : 'Onboarding-Guide.pdf'}
        description={side === 'left' ? undefined : '2.4 MB · 11월 12일에 수정'}
        footer={side === 'left' ? undefined : <><Button variant="secondary" onClick={() => setOpen(false)}>닫기</Button><Button>공유</Button></>}>
        <Stack gap={16}>
          <Field label="이름"><Input defaultValue="Onboarding-Guide.pdf" /></Field>
          <Field label="폴더"><SelectMenu options={FOLDERS} defaultValue="onb" /></Field>
          <Field label="태그"><TagInput defaultValue={['온보딩']} /></Field>
        </Stack>
      </Drawer>
    </Inline>
  );
}

// ───────────────────────────────────────── 페이지
export const PAGES5: DocPage[] = [
  {
    id: 'select-menu', title: 'SelectMenu', group: '선택 컨트롤', order: 20, figma: 'Select Menu',
    description: 'Menu 모양으로 여는 단일 선택. 브라우저 기본 목록 대신 Figma Menu와 같은 패널이 열려요. 포커스는 트리거에 남고 ↑ ↓ · Enter · Esc · 글자 입력으로 다뤄요.',
    importCode: imp('SelectMenu, Field'),
    preview: () => <div style={{ width: 180 }}><SelectMenu options={FOLDERS} defaultValue="gk" aria-label="폴더" /></div>,
    examples: [
      { title: '기본', code: `<Field label="폴더">\n  <SelectMenu options={folders} value={v} onChange={setV} />\n</Field>`, render: () => <SelectMenuDemo /> },
      { title: '크기 · 상태', code: `<SelectMenu size="lg" … />\n<SelectMenu invalid … />\n<SelectMenu disabled … />`, render: () => <Inline gap={12} align="start" wrap><div style={{ width: 200 }}><SelectMenu options={FOLDERS} placeholder="폴더 선택" aria-label="폴더" /></div><div style={{ width: 200 }}><SelectMenu size="lg" options={FOLDERS} defaultValue="res" aria-label="폴더 (lg)" /></div><div style={{ width: 200 }}><SelectMenu invalid options={FOLDERS} aria-label="폴더 (오류)" /></div><div style={{ width: 200 }}><SelectMenu disabled options={FOLDERS} defaultValue="gk" aria-label="폴더 (비활성)" /></div></Inline> },
    ],
    props: [
      { name: 'options', type: '{ value, label, icon?, disabled? }[]', description: '항목' },
      { name: 'value · defaultValue · onChange', type: 'string | null · (value, option) => void', description: '선택' },
      { name: 'placeholder', type: 'string', default: "'선택'", description: '비었을 때 (text/tertiary)' },
      { name: 'size · invalid · disabled', type: "'md' | 'lg' · boolean", description: '필드와 같음' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'combobox', title: 'Combobox', group: '선택 컨트롤', order: 21, figma: 'Combobox',
    description: '입력하면 목록이 걸러지는 선택. 이름과 keywords로 찾고, 없으면 "결과 없음". 고르지 않고 나가면 고른 이름으로 돌아가요.',
    importCode: imp('Combobox, Field'),
    preview: () => <div style={{ width: 180 }}><Combobox options={PEOPLE} aria-label="담당자" /></div>,
    examples: [{ title: '담당자 고르기', description: '"eng"처럼 keywords로도 찾아져요.', code: `<Field label="담당자">\n  <Combobox options={people} placeholder="이름 검색" />\n</Field>`, render: () => <div style={{ width: 260 }}><Field label="담당자"><Combobox options={PEOPLE} placeholder="이름 검색" /></Field></div> }],
    props: [
      { name: 'options', type: '{ value, label, keywords?, icon?, disabled? }[]', description: '항목' },
      { name: 'value · defaultValue · onChange', type: '…', description: '선택' },
      { name: 'filter', type: '(option, query) => boolean', description: '거르는 방법 (기본: 포함)' },
      { name: 'emptyText', type: 'ReactNode', default: "'결과 없음'", description: '' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'multi-select', title: 'MultiSelect', group: '선택 컨트롤', order: 22, figma: 'Multi Select',
    description: '여러 개 고르기. 고른 항목은 필드 안 Tag(24)로 보이고 목록은 체크박스. 목록은 열린 채로 여러 번 고를 수 있어요.',
    importCode: imp('MultiSelect, Field'),
    preview: () => <div style={{ width: 200 }}><MultiSelect options={TYPES} defaultValue={['doc', 'img']} aria-label="종류" /></div>,
    examples: [{ title: '파일 종류', code: `<MultiSelect options={types} value={v} onChange={setV} />`, render: () => <MultiDemo /> }],
    props: [
      { name: 'value · defaultValue · onChange', type: 'string[]', description: '고른 값' },
      { name: 'options · placeholder · size · invalid · disabled', type: '…', description: 'SelectMenu와 같음' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'calendar', title: 'Calendar', group: '선택 컨트롤', order: 23, figma: 'Calendar · Calendar Day',
    description: '달력. 날짜 칸 32×32, 오늘은 옅은 링, 고른 날은 action/primary, 기간 사이는 state/selected. 방향키 · PageUp/Down · Home/End로 움직여요.',
    importCode: imp('Calendar'),
    preview: () => <div style={{ transform: 'scale(0.62)', transformOrigin: 'center' }}><Calendar defaultValue={new Date(2026, 10, 20)} today={TODAY} aria-label="날짜" /></div>,
    examples: [{ title: '하루 · 기간', description: '오른쪽은 일요일을 고를 수 없게 했어요.', code: `<Calendar value={d} onChange={setD} />\n<Calendar mode="range" value={range} onChange={setRange}\n  isDateDisabled={(d) => d.getDay() === 0} />`, render: () => <CalendarDemo /> }],
    props: [
      { name: 'mode', type: "'single' | 'range'", default: "'single'", description: '' },
      { name: 'value · defaultValue · onChange', type: 'Date | null · [Date | null, Date | null]', description: '' },
      { name: 'min · max · isDateDisabled', type: 'Date · (d) => boolean', description: '고를 수 없는 날' },
      { name: 'defaultMonth · today', type: 'Date', description: '처음 보이는 달 · 오늘' },
    ],
  },
  {
    id: 'date-picker', title: 'DatePicker', group: '선택 컨트롤', order: 24, figma: 'Date Picker',
    description: '날짜 필드 + Calendar 팝오버. 하루를 고르면(기간은 끝까지 고르면) 닫히고 값은 "2026. 11. 15"처럼 보여요.',
    importCode: imp('DatePicker, Field'),
    preview: () => <div style={{ width: 180 }}><DatePicker defaultValue={TODAY} aria-label="날짜" /></div>,
    examples: [{ title: '마감일 · 기간', code: `<DatePicker value={d} onChange={setD} min={today} />\n<DatePicker mode="range" value={range} onChange={setRange} />`, render: () => <DatePickerDemo /> }],
    props: [
      { name: 'mode · value · defaultValue · onChange', type: 'Calendar와 같음', description: '' },
      { name: 'placeholder', type: 'string', default: "'날짜 선택'", description: '' },
      { name: 'min · max · isDateDisabled · size · invalid · disabled', type: '…', description: '' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'tag-input', title: 'TagInput', group: '텍스트 입력', order: 20, figma: 'Tag Input',
    description: '글자를 태그로. Enter · 쉼표로 추가하고, 빈 입력에서 Backspace는 마지막 태그를 지워요. 같은 태그는 한 번만.',
    importCode: imp('TagInput, Field'),
    preview: () => <div style={{ width: 200 }}><TagInput defaultValue={['디자인', '리서치']} aria-label="태그" /></div>,
    examples: [{ title: '태그', code: `<TagInput value={tags} onChange={setTags} />`, render: () => <TagDemo /> }],
    props: [
      { name: 'value · defaultValue · onChange', type: 'string[]', description: '' },
      { name: 'transform', type: '(raw) => string | null', description: '다듬기 · 거르기 (null이면 안 넣음)' },
      { name: 'placeholder · size · invalid · disabled', type: '…', description: '' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'number-stepper', title: 'NumberStepper', group: '텍스트 입력', order: 21, figma: 'Number Stepper',
    description: '수량 입력. 양쪽 버튼 24(사방 4), 끝에 닿으면 버튼이 꺼져요. ↑ ↓ = step, PageUp/Down = ×10, Home/End = 최소/최대.',
    importCode: imp('NumberStepper'),
    preview: () => <NumberStepper defaultValue={3} min={0} aria-label="수량" />,
    examples: [{ title: '기본 · lg · 비활성', code: `<NumberStepper value={v} onChange={setV} min={1} max={10} />`, render: () => <StepperNumDemo /> }],
    props: [
      { name: 'value · defaultValue · onChange', type: 'number', description: '' },
      { name: 'min · max · step', type: 'number', default: '-∞ · ∞ · 1', description: '' },
      { name: 'width', type: 'number | string', default: '120', description: '필드 폭' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'pagination', title: 'Pagination', group: '내비게이션', order: 20, figma: 'Pagination · Pagination Item',
    description: '긴 목록의 페이지 이동. 1 … 4 5 6 … 20처럼 접히고, 현재 페이지는 state/selected.',
    importCode: imp('Pagination'),
    preview: () => <div style={{ transform: 'scale(0.8)' }}><Pagination count={10} defaultPage={4} /></div>,
    examples: [{ title: '기본', code: `<Pagination count={20} page={p} onPageChange={setP} />`, render: () => <PaginationDemo /> }],
    props: [
      { name: 'count', type: 'number', description: '전체 페이지 수' },
      { name: 'page · defaultPage · onPageChange', type: 'number', description: '1부터' },
      { name: 'siblingCount · boundaryCount', type: 'number', default: '1 · 1', description: '현재 양옆 · 양 끝에 보일 수' },
    ],
  },
  {
    id: 'stepper', title: 'Stepper', group: '내비게이션', order: 21, figma: 'Stepper · Step',
    description: '온보딩 같은 단계 진행. 끝난 단계는 체크, 지금 단계는 테두리, 남은 단계는 옅게. 사이 선이 남은 폭을 채워요.',
    importCode: imp('Stepper'),
    preview: () => <div style={{ width: 220 }}><Stepper steps={[{ label: '1' }, { label: '2' }, { label: '3' }]} current={1} /></div>,
    examples: [{ title: '온보딩', code: `<Stepper steps={[{ label: '워크스페이스' }, { label: '팀원 초대', description: '…' }, …]} current={1} />`, render: () => <StepperDemo /> }],
    props: [
      { name: 'steps', type: '{ label, description? }[]', description: '' },
      { name: 'current', type: 'number', description: '지금 단계 (0부터, steps.length면 모두 끝)' },
    ],
  },
  {
    id: 'drawer', title: 'Drawer', group: '메뉴 & 오버레이', order: 20, figma: 'Drawer',
    description: '화면 옆에서 나오는 패널 — 미리보기 · 상세 · 모바일 메뉴. Dialog처럼 포커스를 가두고 Esc · 바깥 클릭으로 닫혀요.',
    importCode: imp('Drawer'),
    preview: () => <div className="docs-drawer-thumb"><span /></div>,
    examples: [{ title: '오른쪽 · 왼쪽', code: `<Drawer open={open} onOpenChange={setOpen} title="Onboarding-Guide.pdf"\n  footer={<Button>공유</Button>}>\n  …\n</Drawer>`, render: () => <DrawerDemo /> }],
    props: [
      { name: 'open · onOpenChange', type: 'boolean · (open) => void', description: '' },
      { name: 'title · description · footer', type: 'ReactNode', description: '' },
      { name: 'side · size', type: "'right' | 'left' · 'sm' | 'md' | 'lg'", default: "'right' · 'md'", description: '320 · 400 · 560' },
      { name: 'dismissible · initialFocus', type: 'boolean · RefObject', description: 'Dialog와 같음' },
    ],
  },
  {
    id: 'accordion', title: 'Accordion · Collapsible', group: '컨테이너', order: 20, figma: 'Accordion Item',
    description: '설정 · FAQ처럼 접히는 목록. single(하나만) · multiple. 제목 사이 ↑ ↓로 이동. 혼자 쓰는 접기는 Collapsible.',
    importCode: imp('Accordion, AccordionItem, Collapsible'),
    preview: () => <div style={{ width: 200 }}><Accordion defaultValue="a"><AccordionItem value="a" title="저장 공간">50 GB</AccordionItem></Accordion></div>,
    examples: [
      { title: 'FAQ (single)', code: `<Accordion defaultValue="share">\n  <AccordionItem value="share" title="폴더를 어떻게 공유하나요?">…</AccordionItem>\n</Accordion>`, render: () => (
        <div style={{ width: '100%', maxWidth: 560 }}>
          <Accordion defaultValue="share">
            <AccordionItem value="share" title="폴더를 어떻게 공유하나요?">폴더 오른쪽 위 공유 버튼을 누르고 링크를 복사하세요. 링크가 있는 팀원은 누구나 볼 수 있어요.</AccordionItem>
            <AccordionItem value="limit" title="파일 크기 제한이 있나요?">파일 하나는 최대 50 MB까지 올릴 수 있어요.</AccordionItem>
            <AccordionItem value="restore" title="지운 파일을 되살릴 수 있나요?">휴지통에서 30일 동안 보관돼요.</AccordionItem>
            <AccordionItem value="sso" title="SSO (준비 중)" disabled>곧 열려요.</AccordionItem>
          </Accordion>
        </div>
      ) },
      { title: 'Collapsible', code: `<Collapsible trigger={<Button variant="ghost">고급 설정</Button>}>…</Collapsible>`, render: () => (
        <Collapsible trigger={<Button variant="ghost" size="sm">고급 설정 보기</Button>}>
          <Text tone="secondary" style={{ paddingTop: 8 }}>버전 기록 30일 · 외부 공유 허용 · 다운로드 막기</Text>
        </Collapsible>
      ) },
    ],
    props: [
      { name: 'type', type: "'single' | 'multiple'", default: "'single'", description: '' },
      { name: 'value · defaultValue · onValueChange', type: 'string | null · string[]', description: '열린 항목' },
      { name: 'collapsible', type: 'boolean', default: 'true', description: 'single에서 모두 닫기 허용' },
      { name: 'AccordionItem.value · title · disabled', type: '…', description: '' },
    ],
  },
  {
    id: 'charts', title: 'BarChart · LineChart', group: '차트', order: 1, figma: 'Bar Chart · Line Chart · Chart Legend',
    description: '사용량 대시보드용 가벼운 SVG 차트. 색은 새 토큰 없이 brand → info → success → warning 순서. hover나 ← →로 툴팁, 화면 읽기는 숨은 표로.',
    importCode: imp('BarChart, LineChart, ChartLegend'),
    preview: () => <div style={{ width: 200 }}><BarChart data={USAGE} index="month" series={[{ key: 'uploads', label: '업로드' }]} height={110} aria-label="월별 업로드" /></div>,
    examples: [
      { title: 'BarChart', code: `<BarChart data={usage} index="month"\n  series={[{ key: 'uploads', label: '업로드' }, { key: 'views', label: '조회', color: 'info' }]}\n  aria-label="월별 업로드 · 조회" />`, render: () => <div style={{ width: '100%', maxWidth: 560 }}><BarChart data={USAGE} index="month" series={[{ key: 'uploads', label: '업로드' }, { key: 'views', label: '조회', color: 'info' }]} aria-label="월별 업로드 · 조회" /></div> },
      { title: 'LineChart (area)', code: `<LineChart area data={usage} index="month" series={[{ key: 'views', label: '조회' }]} aria-label="월별 조회" />`, render: () => <div style={{ width: '100%', maxWidth: 560 }}><LineChart area data={USAGE} index="month" series={[{ key: 'views', label: '조회' }]} valueFormatter={(v) => `${v}`} aria-label="월별 조회" /></div> },
      { title: 'ChartLegend', code: `<ChartLegend items={[{ label: '업로드' }, { label: '조회', color: 'info' }]} />`, render: () => <ChartLegend items={[{ label: '업로드' }, { label: '조회', color: 'info' }, { label: '공유', color: 'success' }, { label: '삭제', color: 'warning' }]} /> },
    ],
    props: [
      { name: 'data · index', type: 'Record<string, string | number>[] · string', description: '행 · x축 키' },
      { name: 'series', type: "{ key, label, color?: 'brand' | 'info' | 'success' | 'warning' }[]", description: '' },
      { name: 'height', type: 'number', default: '200', description: '폭은 부모에 맞춤' },
      { name: 'valueFormatter · legend', type: '(v) => string · boolean', description: '' },
      { name: 'LineChart.area', type: 'boolean', description: '아래 채움 10% → 0%' },
      { name: 'aria-label', type: 'string', description: '필수 — svg 이름 · 숨은 표 제목' },
    ],
  },
];
