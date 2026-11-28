import { useState } from 'react';
import {
  AlignCenter, AlignLeft, AlignRight, Bold, ChevronDown, Copy, Download, FilePlus, FolderInput, Italic, LayoutGrid, List as ListIcon,
  MessageSquare, Pencil, Share2, Trash2, Underline, Upload, UserPlus,
} from 'lucide-react';
import {
  Avatar, Button, ButtonGroup, Code, CodeBlock, DataTable, DropdownMenu, Field, FileIcon, HoverCard, IconButton, InlineEdit, InputGroup,
  InputGroupButton, MenuItem, MenuSeparator, OtpInput, PasswordInput, ResizablePanel, ResizablePanels, ResizeHandle, ScrollArea, Separator,
  Stack, Text, Timeline, TimelineItem, Toggle, ToggleGroup, ToggleGroupItem, useToast, VStack, type DataTableColumn,
} from 'ultima-ds';
import type { DocPage } from './registry';

const imp = (names: string) => `import { ${names} } from 'ultima-ds'`;

// ───────────────────────────────────────── 데이터
interface FileRow { id: string; name: string; by: string; size: number; modified: number; when: string }
const NAMES = ['Onboarding-Guide.pdf', 'Product-Roadmap.docx', 'Team-Interviews.mp4', 'Q3-Metrics.xlsx', 'Brand-Kit.zip', 'Hiring-Plan.pdf', 'Release-Notes.md', 'Wireframes.fig', 'Budget-2027.xlsx', 'Launch-Video.mov', 'Research-Notes.docx', 'API-Spec.json', 'Logo.svg', 'Retro-Board.png'];
const PEOPLE = ['kevin@mail.com', 'antonwe@gmail.com', 'mia@mail.com', 'yujun@ultima.app'];
const WHEN = ['방금', '1시간 전', '어제', '2일 전', '3일 전', '지난주', 'Mar 4', 'Feb 28'];
export const FILE_ROWS: FileRow[] = NAMES.map((name, i) => ({
  id: `f${i}`, name, by: PEOPLE[i % PEOPLE.length], size: ((i * 7919) % 9000) + 120, modified: 100 - i * 3 - (i % 4), when: WHEN[i % WHEN.length],
}));
const kb = (n: number) => (n >= 1024 ? `${(n / 1024).toFixed(1)} MB` : `${n} KB`);

export const FILE_COLUMNS: DataTableColumn<FileRow>[] = [
  { id: 'name', header: '이름', sortValue: (r) => r.name, hideable: false, cell: (r) => <span className="docs-dt-name"><FileIcon name={r.name} size="sm" /><span className="docs-ellipsis">{r.name}</span></span> },
  { id: 'by', header: '올린 사람', width: 200, sortValue: (r) => r.by, cell: (r) => <span className="docs-dt-name"><Avatar size="sm" name={r.by} /><span className="docs-ellipsis">{r.by}</span></span> },
  { id: 'size', header: '크기', width: 96, align: 'right', muted: true, sortValue: (r) => r.size, cell: (r) => kb(r.size) },
  { id: 'modified', header: '수정', width: 112, muted: true, sortValue: (r) => r.modified, cell: (r) => r.when },
];

// ───────────────────────────────────────── 데모
function DataTableDemo({ empty }: { empty?: boolean }) {
  const { toast } = useToast();
  const [rows, setRows] = useState(FILE_ROWS);
  const [sel, setSel] = useState<string[]>([]);
  return (
    <div style={{ width: '100%' }}>
      <DataTable
        caption="파일"
        data={empty ? [] : rows}
        columns={FILE_COLUMNS}
        getRowId={(r) => r.id}
        rowLabel={(r) => r.name}
        selected={sel}
        onSelectedChange={setSel}
        searchText={(r) => `${r.name} ${r.by}`}
        searchPlaceholder="파일 검색…"
        defaultSort={{ id: 'modified', direction: 'desc' }}
        pageSize={5}
        batchActions={(ids, clear) => (<>
          <Button size="sm" variant="secondary" leadingIcon={<FolderInput />} onClick={() => toast({ title: `${ids.length}개를 옮겼어요` })}>이동</Button>
          <Button size="sm" variant="secondary" leadingIcon={<Download />} onClick={() => toast({ title: `${ids.length}개 다운로드` })}>다운로드</Button>
          <Button size="sm" variant="danger" leadingIcon={<Trash2 />} onClick={() => { setRows((r) => r.filter((x) => !ids.includes(x.id))); clear(); toast({ tone: 'danger', title: `${ids.length}개를 지웠어요` }); }}>삭제</Button>
        </>)}
        rowActions={(r) => (<>
          <MenuItem icon={<Pencil />} hint="F2">이름 바꾸기</MenuItem>
          <MenuItem icon={<Share2 />}>공유</MenuItem>
          <MenuSeparator />
          <MenuItem icon={<Trash2 />} danger onClick={() => setRows((s) => s.filter((x) => x.id !== r.id))}>삭제</MenuItem>
        </>)}
        emptyTitle={empty ? '아직 파일이 없어요' : undefined}
        emptyDescription={empty ? '파일을 올리면 여기에 보여요.' : undefined}
      />
    </div>
  );
}

function ToggleDemo() {
  const [align, setAlign] = useState<string | null>('left');
  const [marks, setMarks] = useState<string[]>(['bold']);
  return (
    <VStack gap={16}>
      <div className="docs-row">
        <Toggle icon={<Bold />} aria-label="굵게" />
        <Toggle icon={<Italic />} aria-label="기울임" defaultPressed />
        <Toggle icon={<LayoutGrid />} size="sm" defaultPressed>그리드</Toggle>
        <Toggle icon={<ListIcon />} disabled>목록</Toggle>
      </div>
      <div className="docs-row">
        <ToggleGroup type="single" aria-label="정렬" value={align} onValueChange={setAlign}>
          <ToggleGroupItem value="left" icon={<AlignLeft />} aria-label="왼쪽 정렬" />
          <ToggleGroupItem value="center" icon={<AlignCenter />} aria-label="가운데 정렬" />
          <ToggleGroupItem value="right" icon={<AlignRight />} aria-label="오른쪽 정렬" />
        </ToggleGroup>
        <ToggleGroup type="multiple" aria-label="서식" value={marks} onValueChange={setMarks}>
          <ToggleGroupItem value="bold" icon={<Bold />} aria-label="굵게" />
          <ToggleGroupItem value="italic" icon={<Italic />} aria-label="기울임" />
          <ToggleGroupItem value="underline" icon={<Underline />} aria-label="밑줄" />
        </ToggleGroup>
        <ToggleGroup type="single" size="sm" aria-label="보기" defaultValue="grid">
          <ToggleGroupItem value="grid" icon={<LayoutGrid />}>그리드</ToggleGroupItem>
          <ToggleGroupItem value="list" icon={<ListIcon />}>목록</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Text variant="c1" tone="tertiary">정렬: {align ?? '없음'} · 서식: {marks.join(', ') || '없음'}</Text>
    </VStack>
  );
}

function ButtonGroupDemo() {
  const { toast } = useToast();
  return (
    <VStack gap={16}>
      <ButtonGroup aria-label="보기">
        <Button variant="secondary">일</Button>
        <Button variant="secondary">주</Button>
        <Button variant="secondary">월</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="보기 (Soft)">
        <Button variant="soft">일</Button>
        <Button variant="soft">주</Button>
        <Button variant="soft">월</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="보기 (Ghost)">
        <Button variant="ghost">일</Button>
        <Button variant="ghost">주</Button>
        <Button variant="ghost">월</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="업로드">
        <Button variant="secondary" leadingIcon={<Upload />} onClick={() => toast({ title: '파일 올리기' })}>업로드</Button>
        <DropdownMenu aria-label="업로드 방법" placement="bottom-end"
          trigger={<IconButton variant="secondary" icon={<ChevronDown />} aria-label="업로드 방법 더 보기" />}>
          <MenuItem icon={<Upload />}>파일 올리기</MenuItem>
          <MenuItem icon={<FolderInput />}>폴더 올리기</MenuItem>
          <MenuItem icon={<FilePlus />}>새 문서</MenuItem>
        </DropdownMenu>
      </ButtonGroup>
      <ButtonGroup aria-label="공유">
        <Button leadingIcon={<Share2 />}>공유</Button>
        <DropdownMenu aria-label="공유 방법" placement="bottom-end" trigger={<Button aria-label="공유 방법 더 보기" leadingIcon={<ChevronDown />} />}>
          <MenuItem icon={<Copy />}>링크 복사</MenuItem>
          <MenuItem icon={<UserPlus />}>팀원 초대</MenuItem>
        </DropdownMenu>
      </ButtonGroup>
    </VStack>
  );
}

function InputGroupDemo() {
  const { toast } = useToast();
  return (
    <div style={{ width: 360 }}>
      <VStack gap={16}>
        <Field label="워크스페이스 주소" helper="영문 · 숫자 · 하이픈"><InputGroup start="https://" end=".ultima.app" defaultValue="design-team" /></Field>
        <Field label="최대 업로드 크기"><InputGroup end="MB" defaultValue="50" inputMode="numeric" /></Field>
        <Field label="API 키">
          <InputGroup readOnly defaultValue="ult_live_8f2c…9a1d"
            action={<InputGroupButton icon={<Copy />} aria-label="API 키 복사" onClick={() => toast({ tone: 'success', title: '복사했어요' })} />} />
        </Field>
        <Field label="비밀번호" required helper="8자 이상"><PasswordInput lockIcon defaultValue="ultima-1234" /></Field>
      </VStack>
    </div>
  );
}

function OtpDemo() {
  const [code, setCode] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const bad = done !== null && done !== '123456';
  return (
    <VStack gap={12}>
      <OtpInput value={code} onChange={(v) => { setCode(v); setDone(null); }} onComplete={setDone} invalid={bad} aria-label="인증 코드" />
      <Text variant="c1" tone={bad ? 'danger' : 'tertiary'}>{done === null ? '메일로 받은 6자리 코드를 입력하세요 (정답 123456)' : bad ? '코드가 맞지 않아요' : '확인됐어요'}</Text>
    </VStack>
  );
}

function ResizableDemo() {
  const [sizes, setSizes] = useState([22, 48, 30]);
  return (
    <VStack gap={8} style={{ width: '100%' }}>
      <div className="docs-resizable">
        <ResizablePanels onLayout={setSizes}>
          <ResizablePanel defaultSize={22} minSize={15} maxSize={35}><div className="docs-pane"><Text variant="b4">사이드바</Text><Text variant="c1" tone="tertiary">15–35%</Text></div></ResizablePanel>
          <ResizeHandle aria-label="사이드바 폭" />
          <ResizablePanel defaultSize={48} minSize={30}><div className="docs-pane"><Text variant="b4">목록</Text><Text variant="c1" tone="tertiary">30% 이상</Text></div></ResizablePanel>
          <ResizeHandle aria-label="미리보기 폭" />
          <ResizablePanel defaultSize={30} minSize={20} maxSize={45}><div className="docs-pane"><Text variant="b4">미리보기</Text><Text variant="c1" tone="tertiary">20–45%</Text></div></ResizablePanel>
        </ResizablePanels>
      </div>
      <Text variant="c1" tone="tertiary">{sizes.map((s) => `${Math.round(s)}%`).join(' · ')} — 손잡이를 끌거나, Tab으로 가서 ← → · Home · End, 더블클릭이면 처음 크기</Text>
    </VStack>
  );
}

function HoverCardDemo() {
  return (
    <Text>
      이 폴더는{' '}
      <HoverCard content={(
        <>
          <div className="docs-hc-head">
            <Avatar size="lg" name="Kevin Park" tone="brand" />
            <div><Text variant="s2">Kevin Park</Text><Text variant="c1" tone="tertiary">kevin@mail.com</Text></div>
          </div>
          <Text tone="secondary">Onboarding 외 3개 폴더 편집</Text>
          <Text variant="c1" tone="tertiary">2일 전 활동</Text>
        </>
      )}>
        <a href="#/c/hover-card" className="docs-link" onClick={(e) => e.preventDefault()}>@kevin</a>
      </HoverCard>
      님이 만들었어요.
    </Text>
  );
}

const RUST_SNIPPET = `use ultima_egui::prelude::*;

/// 업로드 버튼 — 눌리면 true
fn upload(ui: &mut egui::Ui, count: usize) -> bool {
    let label = format!("파일 {count}개 올리기");
    ui.add(Button::new(label).secondary().leading_icon(icons::UPLOAD)).clicked()
}`;
const CSS_SNIPPET = `/* 버튼 높이는 토큰으로 */
.toolbar .ult-button {
  height: var(--size-control-md);
  border-radius: 8px;
  color: #CA5F28;
}`;
const SNIPPET = `import { ToastProvider, useToast } from 'ultima-ds'

export function UploadButton() {
  const { toast } = useToast()
  return (
    <Button onClick={() => toast({ tone: 'success', title: '올렸어요' })}>
      업로드
    </Button>
  )
}`;

function InlineEditDemo() {
  const [name, setName] = useState('Onboarding');
  return (
    <VStack gap={16}>
      <div className="docs-row"><Text variant="s2"><InlineEdit label="폴더 이름" value={name} onChange={setName} /></Text></div>
      <Text><InlineEdit label="설명" defaultValue="" placeholder="설명 추가…" /></Text>
      <Text variant="c1" tone="tertiary">저장된 이름: {name} — 누르거나 Enter로 편집, Enter 저장 · Esc 취소 · 바깥 클릭 저장</Text>
    </VStack>
  );
}

// ───────────────────────────────────────── 페이지
export const PAGES7: DocPage[] = [
  {
    id: 'data-table', title: 'DataTable', group: '데이터 표시', order: 20, figma: 'Data Table',
    description: 'Table 위에 행 선택 · 일괄 작업 · 검색 · 열 보이기 · 정렬 · 페이지를 올린 표. 선택이 생기면 툴바가 일괄 작업 바로 바뀌고, 헤더 체크는 지금 걸러진 행 전체를 골라요(일부면 −).',
    importCode: imp('DataTable, type DataTableColumn'),
    preview: () => <div style={{ width: 220 }}><Stack gap={4}>{[0, 1, 2].map((i) => <div key={i} className="docs-dt-prev" data-on={i === 1 || undefined} />)}</Stack></div>,
    examples: [
      {
        title: '파일 목록', description: '체크하면 위가 "N개 선택됨" 바로 바뀌어요. 이름 · 크기 · 수정 헤더를 눌러 정렬, ⋯ 은 행 메뉴.',
        code: `<DataTable caption="파일" data={rows} columns={columns} getRowId={(r) => r.id}\n  rowLabel={(r) => r.name} selected={sel} onSelectedChange={setSel}\n  searchText={(r) => r.name} defaultSort={{ id: 'modified', direction: 'desc' }} pageSize={5}\n  batchActions={(ids, clear) => <>\n    <Button size="sm" variant="secondary" leadingIcon={<FolderInput />}>이동</Button>\n    <Button size="sm" variant="danger" leadingIcon={<Trash2 />}>삭제</Button>\n  </>}\n  rowActions={(r) => <MenuItem icon={<Pencil />}>이름 바꾸기</MenuItem>} />`,
        render: () => <DataTableDemo />,
      },
      { title: '비었을 때', code: `<DataTable … data={[]} emptyTitle="아직 파일이 없어요" emptyDescription="…" />`, render: () => <DataTableDemo empty /> },
    ],
    props: [
      { name: 'data · columns · getRowId · caption', type: 'T[] · DataTableColumn<T>[] · (r) => string · string', description: '행 · 열 정의 · 고유 id · 표 이름(읽힘)' },
      { name: 'columns[].cell · sortValue', type: '(r) => ReactNode · (r) => string | number', description: 'sortValue가 있으면 헤더로 정렬' },
      { name: 'columns[].width · align · muted · hideable · defaultHidden', type: '…', description: '"열" 메뉴로 숨김 (hideable=false면 항상 보임)' },
      { name: 'selected · defaultSelected · onSelectedChange', type: 'string[]', description: '선택 행 id (제어 / 비제어)' },
      { name: 'batchActions', type: '(ids, clear) => ReactNode', description: '일괄 작업 바 버튼 (선택 1개 이상)' },
      { name: 'rowActions', type: '(r) => ReactNode', description: 'MenuItem들 — 맨 뒤 ⋯ 열' },
      { name: 'searchText · searchPlaceholder', type: '(r) => string', description: '주면 툴바 왼쪽에 검색 (폭 240)' },
      { name: 'sort · defaultSort · onSortChange', type: "{ id, direction: 'asc' | 'desc' } | null", description: '정렬' },
      { name: 'pageSize', type: 'number', default: '10', description: '0이면 페이지를 나누지 않음' },
      { name: 'onRowClick · activeRowId', type: '…', description: '행 클릭 (미리보기 등) · 활성 행 강조' },
    ],
  },
  {
    id: 'toggle', title: 'Toggle · ToggleGroup', group: '버튼 & 링크', order: 3, figma: 'Toggle · Toggle Group',
    description: '눌린 상태가 있는 버튼(aria-pressed)과 그 묶음. 그룹은 1px 테두리 · 패딩 2 · 항목 사이 2, 항목 높이 = 그룹 − 6. ← → Home End로 이동하고 Space · Enter로 토글해요. single은 라디오 그룹으로 읽혀요.',
    importCode: imp('Toggle, ToggleGroup, ToggleGroupItem'),
    preview: () => <ToggleGroup type="single" aria-label="미리보기" defaultValue="l"><ToggleGroupItem value="l" icon={<AlignLeft />} aria-label="왼쪽" /><ToggleGroupItem value="c" icon={<AlignCenter />} aria-label="가운데" /><ToggleGroupItem value="r" icon={<AlignRight />} aria-label="오른쪽" /></ToggleGroup>,
    examples: [{
      title: 'Toggle · 정렬(single) · 서식(multiple)',
      code: `<Toggle icon={<Bold />} aria-label="굵게" />\n\n<ToggleGroup type="single" aria-label="정렬" value={align} onValueChange={setAlign}>\n  <ToggleGroupItem value="left" icon={<AlignLeft />} aria-label="왼쪽 정렬" />\n  …\n</ToggleGroup>\n\n<ToggleGroup type="multiple" aria-label="서식" value={marks} onValueChange={setMarks}>…</ToggleGroup>`,
      render: () => <ToggleDemo />,
    }],
    props: [
      { name: 'Toggle.pressed · defaultPressed · onPressedChange', type: 'boolean', description: '제어 / 비제어' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '28 · 32 · 40 (그룹 안 항목은 −6)' },
      { name: 'icon', type: 'ReactNode', description: '아이콘만이면 aria-label 필수' },
      { name: "ToggleGroup.type", type: "'single' | 'multiple'", description: 'single: value string | null · multiple: string[]' },
      { name: 'ToggleGroup.value · defaultValue · onValueChange', type: '…', description: 'single은 켜진 항목을 다시 눌러도 꺼지지 않아요' },
    ],
  },
  {
    id: 'button-group', title: 'ButtonGroup · Split Button', group: '버튼 & 링크', order: 4, figma: 'Button Group · Split Button',
    description: '버튼을 붙여 한 덩어리로. 바깥 모서리만 radius md, Secondary끼리는 맞닿은 테두리를 1px 겹치고, Soft · Ghost나 종류가 섞이면 1px 띄워 바탕이 구분선이에요. 분할 버튼은 [행동] + chevron 버튼(DropdownMenu).',
    importCode: imp('ButtonGroup, DropdownMenu'),
    preview: () => <ButtonGroup aria-label="미리보기"><Button variant="secondary">일</Button><Button variant="secondary">주</Button><Button variant="secondary">월</Button></ButtonGroup>,
    examples: [{
      title: '묶음 · 분할 버튼',
      code: `<ButtonGroup aria-label="업로드">\n  <Button variant="secondary" leadingIcon={<Upload />}>업로드</Button>\n  <DropdownMenu aria-label="업로드 방법" placement="bottom-end"\n    trigger={<IconButton variant="secondary" icon={<ChevronDown />} aria-label="업로드 방법 더 보기" />}>\n    <MenuItem>폴더 올리기</MenuItem>\n  </DropdownMenu>\n</ButtonGroup>`,
      render: () => <ButtonGroupDemo />,
    }],
    props: [
      { name: 'children', type: 'Button · IconButton · DropdownMenu', description: '버튼은 같은 variant · size로' },
      { name: 'aria-label', type: 'string', description: '묶음 이름 (role="group")' },
    ],
  },
  {
    id: 'input-group', title: 'InputGroup · PasswordInput', group: '텍스트 입력', order: 4, figma: 'Input Group · Password Input',
    description: '필드 앞 · 뒤에 글자 addon(bg/surface-1 · text/tertiary, 1px 세로선)이나 안쪽 24 버튼(사방 4)을 붙인 입력. PasswordInput은 보기 / 숨기기 버튼이 붙어요.',
    importCode: imp('InputGroup, InputGroupButton, PasswordInput'),
    preview: () => <div style={{ width: 220 }}><InputGroup start="https://" defaultValue="ultima" aria-label="미리보기" /></div>,
    examples: [{
      title: '글자 addon · 버튼 addon · 비밀번호',
      code: `<InputGroup start="https://" end=".ultima.app" />\n<InputGroup end="MB" />\n<InputGroup readOnly value={key}\n  action={<InputGroupButton icon={<Copy />} aria-label="API 키 복사" onClick={copy} />} />\n<PasswordInput lockIcon />`,
      render: () => <InputGroupDemo />,
    }],
    props: [
      { name: 'start · end', type: 'ReactNode', description: '앞 · 뒤 글자 addon' },
      { name: 'action', type: '<InputGroupButton>', description: '필드 안 오른쪽 24 버튼' },
      { name: 'leadingIcon', type: 'ReactNode', description: '앞 아이콘 (start 대신)' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '28 · 32 · 40' },
      { name: 'PasswordInput.lockIcon', type: 'boolean', description: '앞 자물쇠' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'otp-input', title: 'OtpInput', group: '텍스트 입력', order: 5, figma: 'OTP Input',
    description: '인증 코드 입력. 칸 40×40 · 사이 8 · 3칸마다 "–". 입력하면 다음 칸, Backspace는 비우고 앞 칸, ← → 이동, 붙여넣기로 전체 채움. 다 채우면 onComplete.',
    importCode: imp('OtpInput'),
    preview: () => <OtpInput length={4} groupSize={0} defaultValue="12" aria-label="미리보기" />,
    examples: [{ title: '6자리', code: `<OtpInput value={code} onChange={setCode}\n  onComplete={verify} invalid={wrong} aria-label="인증 코드" />`, render: () => <OtpDemo /> }],
    props: [
      { name: 'length', type: 'number', default: '6', description: '자리 수' },
      { name: 'value · defaultValue · onChange', type: 'string', description: '제어 / 비제어' },
      { name: 'onComplete', type: '(code) => void', description: '다 채웠을 때' },
      { name: 'groupSize', type: 'number', default: '3', description: 'n칸마다 "–" (0이면 없음)' },
      { name: 'numeric', type: 'boolean', default: 'true', description: '숫자만 (inputMode numeric)' },
      { name: 'invalid · disabled', type: 'boolean', description: '오류 테두리 · 비활성' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'inline-edit', title: 'InlineEdit', group: '텍스트 입력', order: 6, figma: 'Inline Edit',
    description: '그 자리에서 이름 바꾸기. 보기에서는 글자 크기를 그대로 따르고, 올리면 배경 · 연필이 보여요. 편집은 Input sm + ✓ · ✕. Enter 저장, Esc 취소, 바깥 클릭 = 저장, 빈 값이면 원래대로.',
    importCode: imp('InlineEdit'),
    preview: () => <InlineEdit label="폴더 이름" defaultValue="Onboarding" />,
    examples: [{ title: '폴더 이름 · 빈 설명', code: `<Text variant="s2">\n  <InlineEdit label="폴더 이름" value={name} onChange={setName} />\n</Text>\n<InlineEdit label="설명" placeholder="설명 추가…" />`, render: () => <InlineEditDemo /> }],
    props: [
      { name: 'value · defaultValue · onChange', type: 'string', description: 'onChange는 저장할 때만' },
      { name: 'label', type: 'string', description: '무엇의 이름인지 (접근성)' },
      { name: 'placeholder', type: 'ReactNode', default: "'이름 없음'", description: '비었을 때 보기 글자' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 편집 칸 배경 없이 테두리만' },
    ],
  },
  {
    id: 'resizable', title: 'Resizable', group: '레이아웃 & 텍스트', order: 3, figma: 'Resizable',
    description: '끌어서 크기를 바꾸는 패널. 손잡이는 1px 선 · 잡는 영역 8, hover · 드래그 · 포커스면 2px border/focus. 크기는 %, min · max 안에서. 손잡이에서 ← → (세로 ↑ ↓) 2%씩, Home/End = 최소/최대, 더블클릭 · Enter = 처음 크기.',
    importCode: imp('ResizablePanels, ResizablePanel, ResizeHandle'),
    preview: () => <div style={{ width: 200, height: 72 }} className="docs-resizable"><ResizablePanels><ResizablePanel defaultSize={35}><div className="docs-pane" /></ResizablePanel><ResizeHandle /><ResizablePanel defaultSize={65}><div className="docs-pane" /></ResizablePanel></ResizablePanels></div>,
    examples: [{
      title: '사이드바 · 목록 · 미리보기',
      code: `<ResizablePanels onLayout={setSizes}>\n  <ResizablePanel defaultSize={22} minSize={15} maxSize={35}>…</ResizablePanel>\n  <ResizeHandle aria-label="사이드바 폭" />\n  <ResizablePanel defaultSize={48} minSize={30}>…</ResizablePanel>\n  <ResizeHandle aria-label="미리보기 폭" />\n  <ResizablePanel defaultSize={30} minSize={20} maxSize={45}>…</ResizablePanel>\n</ResizablePanels>`,
      render: () => <ResizableDemo />,
    }],
    props: [
      { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '좌우 · 위아래' },
      { name: 'onLayout', type: '(sizes: number[]) => void', description: '크기가 바뀔 때 (%)' },
      { name: 'ResizablePanel.defaultSize · minSize · maxSize', type: 'number (%)', default: '균등 · 10 · 90', description: '' },
      { name: 'ResizeHandle.aria-label', type: 'string', default: "'크기 조절'", description: 'role="separator" + aria-valuenow' },
    ],
  },
  {
    id: 'separator', title: 'Separator', group: '레이아웃 & 텍스트', order: 4, figma: 'Separator',
    description: '1px border/subtle 구분선. 가로 · 세로, label이 있으면 가운데 글자(C1 text/tertiary)와 양쪽 선 (사이 12).',
    importCode: imp('Separator'),
    preview: () => <div style={{ width: 200 }}><Separator label="또는" /></div>,
    examples: [{
      title: '가로 · 글자 · 세로',
      code: `<Separator />\n<Separator label="또는" />\n<HStack gap={12}>보기<Separator orientation="vertical" />정렬</HStack>`,
      render: () => (
        <div style={{ width: 360 }}>
          <VStack gap={16}>
            <Text>위 내용</Text><Separator /><Separator label="또는" />
            <div className="docs-row" style={{ height: 20 }}><Text>보기</Text><Separator orientation="vertical" /><Text>정렬</Text><Separator orientation="vertical" /><Text>필터</Text></div>
          </VStack>
        </div>
      ),
    }],
    props: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '' },
      { name: 'label', type: 'ReactNode', description: '가운데 글자' },
      { name: 'decorative', type: 'boolean', default: 'true', description: 'false면 role="separator"로 읽힘' },
    ],
  },
  {
    id: 'scroll-area', title: 'ScrollArea', group: '레이아웃 & 텍스트', order: 5, figma: 'Scroll Area',
    description: '얇은 스크롤바 영역 — thumb 6(hover 8) · radius full, 스크롤 · hover 중에만 보여요. 목록 · 메뉴 · 사이드바 · 코드 상자 같은 라이브러리 스크롤 영역은 이미 같은 스크롤바예요 (class "ult-scroll").',
    importCode: imp('ScrollArea'),
    preview: () => <ScrollArea maxHeight={72} aria-label="미리보기" style={{ width: 200 }}>{Array.from({ length: 8 }, (_, i) => <Text key={i} variant="c1">항목 {i + 1}</Text>)}</ScrollArea>,
    examples: [{
      title: '긴 목록', code: `<ScrollArea maxHeight={200} aria-label="활동">…</ScrollArea>`,
      render: () => (
        <div className="docs-scroll-demo">
          <ScrollArea maxHeight={200} aria-label="파일 목록">
            {FILE_ROWS.map((f) => <div key={f.id} className="docs-scroll-row"><FileIcon name={f.name} size="sm" /><Text>{f.name}</Text></div>)}
          </ScrollArea>
        </div>
      ),
    }],
    props: [
      { name: 'maxHeight', type: 'number | string', description: '넘치면 세로 스크롤' },
      { name: 'horizontal', type: 'boolean', description: '가로 스크롤도' },
      { name: 'aria-label', type: 'string', description: '키보드로 스크롤되게 tabIndex 0 — 이름을 붙여 주세요' },
    ],
  },
  {
    id: 'hover-card', title: 'HoverCard', group: '메뉴 & 오버레이', order: 4, figma: 'Hover Card',
    description: '올려 두면 뜨는 미리보기 카드. 400ms 뒤 열리고 떠나면 200ms 뒤 닫혀요 (카드 위에 있으면 유지). Tab 포커스로도 열리고 Esc로 닫혀요. 꼭 필요한 정보는 카드에만 두지 마세요.',
    importCode: imp('HoverCard'),
    preview: () => <Text tone="secondary">@kevin 님</Text>,
    examples: [{ title: '사용자 카드', code: `<HoverCard content={<UserCard />}>\n  <a href="/u/kevin">@kevin</a>\n</HoverCard>`, render: () => <HoverCardDemo /> }],
    props: [
      { name: 'children', type: 'ReactElement', description: 'ref를 받는 트리거 하나' },
      { name: 'content', type: 'ReactNode', description: '카드 내용 (패딩 16, 사이 8)' },
      { name: 'width · placement', type: "number · Placement", default: "280 · 'bottom-start'", description: '트리거 아래 8' },
      { name: 'openDelay · closeDelay', type: 'number (ms)', default: '400 · 200', description: '' },
    ],
  },
  {
    id: 'code-block', title: 'CodeBlock · Code', group: '데이터 표시', order: 21, figma: 'Code Block',
    description: '코드 상자. 헤더 36(파일 이름 + 복사 → 2초간 ✓), 본문 고정폭 13/20 · 가로 스크롤, 줄 번호 옵션. language를 주면 문법 강조(semantic 색만, 의존성 없음). 글 안의 짧은 코드는 Code.',
    importCode: imp('CodeBlock, Code'),
    preview: () => <Text>설치: <Code>npm i ultima-ds</Code></Text>,
    examples: [
      { title: '파일 이름 · 줄 번호 · 문법 강조', code: `<CodeBlock title="UploadButton.tsx" language="tsx" code={source} lineNumbers />`, render: () => <div style={{ width: '100%' }}><CodeBlock title="UploadButton.tsx" language="tsx" code={SNIPPET} lineNumbers /></div> },
      { title: '다른 언어', code: `<CodeBlock title="main.rs" language="rust" code={…} />\n<CodeBlock title="tokens.css" language="css" code={…} />\n<CodeBlock title="터미널" language="bash" code={…} />`, render: () => <Stack gap={12} style={{ width: '100%' }}>
        <CodeBlock title="main.rs" language="rust" code={RUST_SNIPPET} />
        <CodeBlock title="tokens.css" language="css" code={CSS_SNIPPET} />
        <CodeBlock title="터미널" language="bash" code={'# 설치하고 문서 띄우기\nnpm i ultima-ds lucide-react wanted-sans\nnpm run dev -- --port 5180  # http://localhost:5180'} />
      </Stack> },
      { title: '인라인', code: `<Text>설치: <Code>npm i ultima-ds</Code></Text>`, render: () => <Text>설치하려면 <Code>npm i ultima-ds</Code>를 실행하고 <Code>ultima-ds/styles.css</Code>를 불러오세요.</Text> },
    ],
    props: [
      { name: 'code', type: 'string', description: '보여 줄 코드' },
      { name: 'title', type: 'ReactNode', description: '헤더 왼쪽 (파일 이름 · 언어)' },
      { name: 'lineNumbers', type: 'boolean', description: '줄 번호 (C1, 폭 24)' },
      { name: 'language', type: "'ts' | 'tsx' | 'js' | 'json' | 'rust' | 'css' | 'html' | 'bash' | 'python' …", description: '문법 강조. 키워드 brand/fg · 문자열 feedback/success · 숫자 · 타입 feedback/warning · 함수 · 속성 feedback/info · 주석 text/tertiary' },
      { name: 'copyable · onCopy', type: 'boolean · (code) => void', default: 'true', description: '복사 버튼' },
    ],
  },
  {
    id: 'timeline', title: 'Timeline', group: '데이터 표시', order: 22, figma: 'Timeline',
    description: '세로 활동 기록. 레일 24(점 8 또는 아이콘 원 24) + 연결선, 제목 B3(행동자는 <b>) + 시간, 본문이 있으면 댓글 상자. tone으로 점 색.',
    importCode: imp('Timeline, TimelineItem'),
    preview: () => <div style={{ width: 200 }}><Timeline><TimelineItem title="파일을 올렸어요" tone="brand" /><TimelineItem title="이름을 바꿨어요" /></Timeline></div>,
    examples: [{
      title: '파일 활동',
      code: `<Timeline>\n  <TimelineItem tone="brand" title={<><b>신유준</b>님이 파일을 올렸어요</>} time="방금" />\n  <TimelineItem icon={<MessageSquare />} title={<><b>Mia</b>님이 댓글을 남겼어요</>} time="1시간 전">\n    3페이지 표가 잘렸어요\n  </TimelineItem>\n</Timeline>`,
      render: () => (
        <div style={{ width: 480 }}>
          <Timeline>
            <TimelineItem tone="brand" title={<><b>신유준</b>님이 <b>Q4 로드맵.pdf</b>를 올렸어요</>} time="방금" />
            <TimelineItem icon={<MessageSquare />} title={<><b>Mia Han</b>님이 댓글을 남겼어요</>} time="1시간 전">3페이지 표가 잘려서 보여요. 원본 엑셀도 같이 올려 줄 수 있을까요?</TimelineItem>
            <TimelineItem icon={<Pencil />} title={<><b>Kevin</b>님이 이름을 <b>Roadmap-v2</b>로 바꿨어요</>} time="어제" />
            <TimelineItem tone="success" title="공유 링크를 만들었어요" time="2일 전" />
            <TimelineItem tone="danger" title="업로드에 실패했어요 — 다시 시도했어요" time="3일 전" />
          </Timeline>
        </div>
      ),
    }],
    props: [
      { name: 'TimelineItem.title', type: 'ReactNode', description: 'B3, 행동자는 <b>' },
      { name: 'time · dateTime', type: 'ReactNode · string', description: '같은 줄 오른쪽 (C1 text/tertiary), <time dateTime>' },
      { name: 'icon', type: 'ReactNode', description: '점 대신 아이콘 원 24' },
      { name: 'tone', type: "'neutral' | 'brand' | 'success' | 'danger'", default: "'neutral'", description: '점 · 아이콘 색' },
      { name: 'children', type: 'ReactNode', description: '댓글 상자 (surface-1 · border/subtle · radius lg · 패딩 12)' },
    ],
  },
];
