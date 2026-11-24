import { useState } from 'react';
import { ArrowUpDown, ChevronDown, ChevronRight, Copy, FileText, Folder, FolderOpen, Info, LayoutGrid, List as ListIcon, MoreHorizontal, Pencil, Plus, Search, Settings, Share2, Trash2, Upload } from 'lucide-react';
import {
  Avatar, AvatarGroup, Button, Dialog, DropdownMenu, EmptyState, Field, IconButton, Inline, Input, List, ListItem, MenuItem, MenuSeparator,
  Popover, SegmentedControl, Stack, Tab, TabList, TabPanel, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Tabs, Text,
  Tooltip, TreeView, useToast, type SortDirection, type TreeNode,
} from 'ultima-ds';
import type { DocPage } from './registry';

const imp = (names: string) => `import { ${names} } from 'ultima-ds'`;

// ───────────────────────────────────────── 데모
const TREE: TreeNode[] = [
  { id: 'general', label: 'General Knowledge', count: 10, children: [
    { id: 'onboarding', label: 'Onboarding', count: 3, children: [
      { id: 'sub1', label: 'Subfolder 1', count: 5 },
      { id: 'sub2', label: 'Subfolder 2', count: 10 },
    ] },
    { id: 'integrations', label: 'Integrations' },
    { id: 'documents', label: 'Documents' },
  ] },
  { id: 'design', label: 'Onboarding Design' },
  { id: 'interviews', label: 'Team Interviews' },
];

function TreeDemo() {
  const [sel, setSel] = useState<string | null>('general');
  return (
    <Stack gap={12} style={{ width: 280 }}>
      <TreeView aria-label="폴더" items={TREE} selected={sel} onSelect={(id) => setSel(id)} defaultExpanded={['general', 'onboarding']} />
      <Text variant="c1" tone="tertiary">선택: {sel} · 키보드: ↑ ↓ ← → Enter</Text>
    </Stack>
  );
}

function SegmentDemo() {
  const [v, setV] = useState('folders');
  return (
    <Stack gap={12} style={{ width: 320 }}>
      <SegmentedControl aria-label="보기" fullWidth value={v} onValueChange={setV} options={[{ value: 'folders', label: 'Folders' }, { value: 'tags', label: 'Tags' }]} />
      <Text variant="c1" tone="tertiary">value = "{v}"</Text>
    </Stack>
  );
}

const FILES = [
  { name: 'Onboarding-Guide.pdf', by: 'kevin@mail.com', when: '2 days ago', t: 3 },
  { name: 'Product-Roadmap.docx', by: 'antonwe@gmail.com', when: 'Yesterday', t: 1 },
  { name: 'Team-Interviews.mp4', by: 'mia@mail.com', when: 'Mar 4', t: 9 },
];
function TableDemo() {
  const [sort, setSort] = useState<SortDirection>('asc');
  const [sel, setSel] = useState<string | null>(null);
  const rows = [...FILES].sort((a, b) => (sort === 'desc' ? -1 : 1) * a.name.localeCompare(b.name));
  return (
    <div style={{ width: '100%' }}>
      <Table caption="파일">
        <TableHead>
          <tr>
            <TableHeaderCell sort={sort} onSort={() => setSort(sort === 'asc' ? 'desc' : 'asc')}>Name</TableHeaderCell>
            <TableHeaderCell width={240}>Added By</TableHeaderCell>
            <TableHeaderCell width={140}>Modified</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {rows.map((f) => (
            <TableRow key={f.name} selected={sel === f.name} onClick={() => setSel(f.name)} style={{ cursor: 'pointer' }}>
              <TableCell><Inline gap={8}><FileText size={16} color="var(--color-icon-secondary)" />{f.name}</Inline></TableCell>
              <TableCell><Inline gap={8}><Avatar size="sm" name={f.by} />{f.by}</Inline></TableCell>
              <TableCell muted>{f.when}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function DialogDemo({ danger = false }: { danger?: boolean }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  return (
    <>
      <Button variant={danger ? 'danger' : 'primary'} leadingIcon={danger ? <Trash2 /> : <Plus />} onClick={() => setOpen(true)}>{danger ? '폴더 삭제' : '새 폴더'}</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={danger ? '폴더를 삭제할까요?' : '새 폴더'}
        description={danger ? '“Onboarding” 폴더와 안의 파일 15개가 영구적으로 삭제돼요. 되돌릴 수 없어요.' : undefined}
        dismissible={!danger}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>취소</Button><Button variant={danger ? 'danger' : 'primary'} onClick={() => setOpen(false)}>{danger ? '삭제' : '만들기'}</Button></>}
      >
        {!danger && <Field label="폴더 이름" helper="사이드바 트리에 바로 추가돼요"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="예: Onboarding" /></Field>}
      </Dialog>
    </>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <Inline gap={8} wrap>
      <Button variant="secondary" onClick={() => toast({ title: '변경 사항을 저장했어요' })}>Neutral</Button>
      <Button variant="secondary" onClick={() => toast({ tone: 'success', title: '파일 3개를 올렸어요', description: 'General Knowledge › Onboarding', action: { label: '실행 취소', onClick: () => toast({ title: '올리기를 취소했어요' }) } })}>Success + 실행 취소</Button>
      <Button variant="secondary" onClick={() => toast({ tone: 'danger', title: '업로드에 실패했어요', description: '네트워크를 확인하고 다시 시도하세요.', duration: 0 })}>Danger (직접 닫기)</Button>
      <Button variant="secondary" onClick={() => toast({ tone: 'info', title: '새 버전을 쓸 수 있어요' })}>Info</Button>
    </Inline>
  );
}

function DropdownDemo() {
  const [view, setView] = useState('grid');
  return (
    <Inline gap={12}>
      <DropdownMenu aria-label="정렬" trigger={<Button variant="secondary" leadingIcon={<ArrowUpDown />} trailingIcon={<ChevronDown />}>정렬</Button>}>
        <MenuItem>이름순</MenuItem>
        <MenuItem>최근 수정순</MenuItem>
        <MenuItem>크기순</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<LayoutGrid />} selected={view === 'grid'} onClick={() => setView('grid')}>그리드로 보기</MenuItem>
        <MenuItem icon={<ListIcon />} selected={view === 'list'} onClick={() => setView('list')}>목록으로 보기</MenuItem>
      </DropdownMenu>
      <DropdownMenu aria-label="폴더 메뉴" trigger={<IconButton icon={<MoreHorizontal />} aria-label="더 보기" />}>
        <MenuItem icon={<FolderOpen />}>열기</MenuItem>
        <MenuItem icon={<Pencil />} hint="F2">이름 바꾸기</MenuItem>
        <MenuItem icon={<Copy />} hint="⌘D">복제</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Trash2 />}>삭제</MenuItem>
      </DropdownMenu>
    </Inline>
  );
}

// ───────────────────────────────────────── 페이지
export const PAGES3: DocPage[] = [
  {
    id: 'segmented', title: 'SegmentedControl', group: '선택 컨트롤', order: 4, figma: 'Segment · Segmented Control',
    description: '몇 가지 보기 중 하나를 고르는 컨트롤. 바깥 radius/lg 12 − 패딩 4 = 안쪽 radius/md 8. ← → 로 이동하며 바로 선택돼요 (role="radiogroup").',
    importCode: imp('SegmentedControl'),
    preview: () => <div style={{ width: 200 }}><SegmentedControl aria-label="보기" fullWidth options={[{ value: 'a', label: 'Folders' }, { value: 'b', label: 'Tags' }]} /></div>,
    examples: [
      { title: '기본 · 부모 폭 채우기', code: `<SegmentedControl\n  aria-label="보기" fullWidth\n  value={v} onValueChange={setV}\n  options={[{ value: 'folders', label: 'Folders' }, { value: 'tags', label: 'Tags' }]}\n/>`, render: () => <SegmentDemo /> },
      { title: '아이콘 · 작은 크기', code: `<SegmentedControl size="sm" aria-label="배치" options={[\n  { value: 'grid', label: '그리드', icon: <LayoutGrid /> },\n  { value: 'list', label: '목록', icon: <List /> },\n]} />`, render: () => <SegmentedControl size="sm" aria-label="배치" options={[{ value: 'grid', label: '그리드', icon: <LayoutGrid /> }, { value: 'list', label: '목록', icon: <ListIcon /> }, { value: 'x', label: '보드', disabled: true }]} /> },
    ],
    props: [
      { name: 'options', type: '{ value, label, icon?, disabled? }[]', description: '항목' },
      { name: 'value · defaultValue · onValueChange', type: 'string', description: '제어 / 비제어' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '28 · 32' },
      { name: 'fullWidth', type: 'boolean', description: '부모 폭 + 같은 폭 항목' },
      { name: 'aria-label', type: 'string', description: '필수' },
    ],
  },
  {
    id: 'tabs', title: 'Tabs', group: '내비게이션', order: 1, figma: 'Tab · Tab List',
    description: '페이지 안 섹션 전환. 선택 표시는 text/primary 2px 밑줄. ← → Home End로 이동하며 바로 선택돼요.',
    importCode: imp('Tabs, TabList, Tab, TabPanel'),
    preview: () => <Tabs defaultValue="a"><TabList aria-label="파일"><Tab value="a">All files</Tab><Tab value="b" count={10}>Shared</Tab></TabList></Tabs>,
    examples: [{
      title: '기본 · 카운트', code: `<Tabs defaultValue="all">\n  <TabList aria-label="파일">\n    <Tab value="all">All files</Tab>\n    <Tab value="shared" count={10}>Shared</Tab>\n    <Tab value="archived" disabled>Archived</Tab>\n  </TabList>\n  <TabPanel value="all">…</TabPanel>\n</Tabs>`,
      render: () => (
        <div style={{ width: '100%' }}>
          <Tabs defaultValue="all">
            <TabList aria-label="파일"><Tab value="all">All files</Tab><Tab value="shared" count={10}>Shared</Tab><Tab value="recent">Recent</Tab><Tab value="archived" disabled>Archived</Tab></TabList>
            <TabPanel value="all"><Text tone="secondary">모든 파일 42개</Text></TabPanel>
            <TabPanel value="shared"><Text tone="secondary">나와 공유된 파일 10개</Text></TabPanel>
            <TabPanel value="recent"><Text tone="secondary">최근 7일 동안 연 파일</Text></TabPanel>
          </Tabs>
        </div>
      ),
    }],
    props: [
      { name: 'Tabs.value · defaultValue · onValueChange', type: 'string', description: '선택된 탭' },
      { name: 'Tab.value', type: 'string', description: 'TabPanel.value와 짝' },
      { name: 'Tab.count', type: 'number', description: '오른쪽 배지 (Figma: Count)' },
      { name: 'Tab.disabled', type: 'boolean', description: '비활성' },
    ],
  },
  {
    id: 'tree', title: 'TreeView', group: '내비게이션', order: 2, figma: 'Tree Item · Tree View',
    description: '폴더 트리. 들여쓰기 20, 연결선 border/default, 카운트 배지. 폴더를 누르면 선택하면서 펼치고 접어요. role="tree" + 키보드 탐색.',
    importCode: imp('TreeView, type TreeNode'),
    preview: () => <div style={{ width: 200 }}><TreeView aria-label="폴더" items={TREE.slice(0, 1)} defaultExpanded={['general']} defaultSelected="general" /></div>,
    examples: [{ title: '레퍼런스 사이드바 트리', description: '데이터는 { id, label, count?, children? } 배열이에요.', code: `const items: TreeNode[] = [\n  { id: 'general', label: 'General Knowledge', count: 10, children: [\n    { id: 'onboarding', label: 'Onboarding', count: 3, children: […] },\n  ] },\n]\n\n<TreeView aria-label="폴더" items={items}\n  selected={sel} onSelect={setSel}\n  defaultExpanded={['general', 'onboarding']} />`, render: () => <TreeDemo /> }],
    props: [
      { name: 'items', type: 'TreeNode[]', description: '{ id, label, icon?, count?, children?, disabled? }' },
      { name: 'selected · defaultSelected · onSelect', type: 'string | null', description: '선택된 id' },
      { name: 'expanded · defaultExpanded · onExpandedChange', type: 'string[]', description: '펼친 id' },
      { name: 'aria-label', type: 'string', description: '필수' },
    ],
  },
  {
    id: 'list', title: 'List', group: '데이터 표시', order: 1, figma: 'List Item',
    description: '사람 · 파일 · 설정처럼 같은 모양의 행. 한 줄 40, 두 줄 56. onClick을 주면 행 전체가 버튼이 돼요.',
    importCode: imp('List, ListItem'),
    preview: () => <div style={{ width: 200 }}><List><ListItem leading={<Avatar size="sm" name="Kevin" />} title="Kevin" meta="2d" /></List></div>,
    examples: [
      { title: '멤버', code: `<List aria-label="멤버">\n  <ListItem\n    leading={<Avatar name="Anton Weber" />}\n    title="Anton Weber" description="antonwe@gmail.com"\n    meta="편집자" trailing={<ChevronRight />} onClick={…} />\n</List>`, render: () => <div style={{ width: 360 }}><List aria-label="멤버">{[['Anton Weber', 'antonwe@gmail.com', '편집자'], ['Kevin Park', 'kevin@mail.com', '소유자'], ['Mia Choi', 'mia@mail.com', '보기']].map(([n, e, r], i) => <ListItem key={n} leading={<Avatar name={n} />} title={n} description={e} meta={r} trailing={<ChevronRight />} selected={i === 0} onClick={() => {}} />)}</List></div> },
      { title: '설정 (구분선)', code: `<List divided>\n  <ListItem leading={<Settings />} title="일반" trailing={<ChevronRight />} />\n</List>`, render: () => <div style={{ width: 360 }}><List divided aria-label="설정">{[['일반', <Settings key="s" />], ['공유', <Share2 key="h" />], ['저장 공간', <Folder key="f" />]].map(([t, ic]) => <ListItem key={String(t)} leading={ic} title={t} trailing={<ChevronRight />} onClick={() => {}} />)}</List></div> },
    ],
    props: [
      { name: 'leading', type: 'ReactNode', description: 'Avatar · 아이콘' },
      { name: 'title · description', type: 'ReactNode', description: 'description이 있으면 두 줄 (56)' },
      { name: 'meta · trailing', type: 'ReactNode', description: '오른쪽 보조 텍스트 · 끝 요소' },
      { name: 'selected · disabled · onClick', type: '…', description: 'onClick이 있으면 button' },
      { name: 'List.divided', type: 'boolean', description: '여백 대신 구분선' },
    ],
  },
  {
    id: 'table', title: 'Table', group: '데이터 표시', order: 2, figma: 'Table · Header Cell · Row',
    description: '레퍼런스의 Files 표. 헤더 40 · 행 48, 바깥 radius/lg + border/subtle. 정렬 헤더는 버튼이 되고 aria-sort로 상태를 알려요.',
    importCode: imp('Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell'),
    preview: () => <div style={{ width: 210 }}><Table><TableBody><TableRow><TableCell>Guide.pdf</TableCell><TableCell muted>2d</TableCell></TableRow><TableRow><TableCell>Roadmap.docx</TableCell><TableCell muted>1d</TableCell></TableRow></TableBody></Table></div>,
    examples: [{ title: '정렬 · 선택', code: `<Table caption="파일">\n  <TableHead><tr>\n    <TableHeaderCell sort={sort} onSort={toggle}>Name</TableHeaderCell>\n    <TableHeaderCell width={240}>Added By</TableHeaderCell>\n  </tr></TableHead>\n  <TableBody>\n    <TableRow selected={…}>\n      <TableCell>…</TableCell>\n      <TableCell muted>2 days ago</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>`, render: () => <TableDemo /> }],
    props: [
      { name: 'Table.caption', type: 'ReactNode', description: '스크린리더용 이름' },
      { name: 'TableHeaderCell.sort · onSort', type: "'asc' | 'desc' | 'none'", description: 'onSort가 있으면 버튼' },
      { name: 'TableHeaderCell.width · align', type: 'number · left|right|center', description: '열 폭 · 정렬' },
      { name: 'TableRow.selected', type: 'boolean', description: 'state/selected' },
      { name: 'TableCell.muted', type: 'boolean', description: 'text/secondary' },
    ],
  },
  {
    id: 'avatar', title: 'Avatar', group: '아이콘 & 아바타', order: 1, figma: 'Avatar · Avatar Group',
    description: '사람을 나타내는 원. 이미지가 없으면 이니셜, 톤은 이름으로 정해져 같은 사람은 늘 같은 색이에요.',
    importCode: imp('Avatar, AvatarGroup'),
    preview: () => <AvatarGroup><Avatar name="Kevin" /><Avatar name="Anton Weber" /><Avatar name="Mia" /><Avatar name="정민" /><Avatar name="Leo" /></AvatarGroup>,
    examples: [
      { title: '크기 · 톤', code: `<Avatar size="xs" name="Kevin" />\n<Avatar size="lg" name="Anton Weber" />\n<Avatar name="정민" tone="brand" />`, render: () => <Inline gap={12}>{(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Avatar key={s} size={s} name="Anton Weber" />)}<Avatar name="정민" tone="brand" /><Avatar name="Kevin" tone="neutral" /></Inline> },
      { title: '그룹', description: 'max를 넘으면 +N.', code: `<AvatarGroup max={3}>\n  <Avatar name="Kevin" /> …\n</AvatarGroup>`, render: () => <AvatarGroup max={3}>{['Kevin', 'Anton Weber', 'Mia', '정민', 'Leo'].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup> },
    ],
    props: [
      { name: 'name', type: 'string', description: '필수 — 이니셜 · 톤 · aria-label' },
      { name: 'src', type: 'string', description: '이미지. 실패하면 이니셜' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: '20 · 24 · 32 · 40 · 48' },
      { name: 'tone', type: "'neutral' | 'brand' | 'success' | 'info'", description: '없으면 이름으로 자동' },
      { name: 'AvatarGroup.max', type: 'number', default: '3', description: '넘으면 +N' },
    ],
  },
  {
    id: 'tooltip', title: 'Tooltip', group: '메뉴 & 오버레이', order: 2, figma: 'Tooltip',
    description: '아이콘 버튼의 이름. 반전 색, 400ms 뒤에 뜨고 키보드 포커스에는 바로 떠요. 화면 밖이면 반대쪽으로 뒤집혀요.',
    importCode: imp('Tooltip'),
    preview: () => <Stack gap={6} align="center"><span className="ult-tooltip-static">새 폴더</span><IconButton icon={<Plus />} aria-label="새 폴더" variant="secondary" /></Stack>,
    examples: [{ title: '방향', description: '버튼에 마우스를 올리거나 Tab으로 이동해 보세요.', code: `<Tooltip content="새 폴더">\n  <IconButton icon={<Plus />} aria-label="새 폴더" />\n</Tooltip>`, render: () => <Inline gap={12}>{([['top', <Plus key="p" />, '새 폴더'], ['bottom', <Upload key="u" />, '업로드'], ['left', <Search key="s" />, '검색'], ['right', <Settings key="t" />, '설정']] as const).map(([p, ic, l]) => <Tooltip key={p} content={`${l} (${p})`} placement={p}><IconButton variant="secondary" icon={ic} aria-label={l} /></Tooltip>)}</Inline> }],
    props: [
      { name: 'content', type: 'ReactNode', description: '내용 (짧게)' },
      { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: '기본 방향' },
      { name: 'delay', type: 'number', default: '400', description: 'hover 후 지연 (ms)' },
      { name: 'children', type: 'ReactElement', description: 'ref를 받는 요소 하나' },
    ],
  },
  {
    id: 'dropdown', title: 'DropdownMenu · Popover', group: '메뉴 & 오버레이', order: 3, figma: 'Dropdown Menu · Popover',
    description: '버튼에 붙어 여닫는 레이어. 바깥 클릭 · Esc로 닫히고 포커스가 트리거로 돌아가요. DropdownMenu는 항목을 고르면 닫혀요.',
    importCode: imp('DropdownMenu, Popover, MenuItem'),
    preview: () => <Button variant="secondary" trailingIcon={<ChevronDown />}>정렬</Button>,
    examples: [
      { title: 'DropdownMenu', code: `<DropdownMenu aria-label="정렬"\n  trigger={<Button variant="secondary" trailingIcon={<ChevronDown />}>정렬</Button>}>\n  <MenuItem>이름순</MenuItem>\n  <MenuItem selected={view === 'grid'}>그리드로 보기</MenuItem>\n</DropdownMenu>`, render: () => <DropdownDemo /> },
      { title: 'Popover', code: `<Popover aria-label="폴더 공유"\n  trigger={<Button leadingIcon={<Share2 />}>공유</Button>}>\n  <Text variant="s2">폴더 공유</Text>\n  …\n</Popover>`, render: () => <Popover aria-label="폴더 공유" trigger={<Button leadingIcon={<Share2 />}>공유</Button>}><Text variant="s2">폴더 공유</Text><Text tone="secondary">링크가 있는 팀원은 누구나 이 폴더를 볼 수 있어요.</Text><Input defaultValue="ultima.app/f/onboarding" readOnly aria-label="공유 링크" /><Inline gap={8} justify="flex-end"><Button size="sm" variant="secondary">취소</Button><Button size="sm" leadingIcon={<Copy />}>링크 복사</Button></Inline></Popover> },
    ],
    props: [
      { name: 'trigger', type: 'ReactElement', description: '여닫는 요소 (ref 필요)' },
      { name: 'open · defaultOpen · onOpenChange', type: 'boolean', description: '제어 / 비제어' },
      { name: 'placement', type: "'bottom-start' | 'bottom-end' | 'top' …", default: "'bottom-start'", description: '공간이 없으면 뒤집힘' },
      { name: 'width', type: 'number | string', default: 'Dropdown 220 · Popover 280', description: '폭' },
    ],
  },
  {
    id: 'dialog', title: 'Dialog', group: '메뉴 & 오버레이', order: 4, figma: 'Dialog',
    description: '모달. Elevation 3, radius/xl, 패딩 s-24. 포커스를 안에 가두고 Esc로 닫혀요. 되돌릴 수 없는 확인은 dismissible={false}로 바깥 클릭 닫기를 막아요.',
    importCode: imp('Dialog'),
    preview: () => <Button leadingIcon={<Plus />}>새 폴더</Button>,
    examples: [
      { title: '입력 받기', code: `<Dialog open={open} onOpenChange={setOpen} title="새 폴더"\n  footer={<>\n    <Button variant="secondary" onClick={…}>취소</Button>\n    <Button onClick={…}>만들기</Button>\n  </>}>\n  <Field label="폴더 이름"><Input … /></Field>\n</Dialog>`, render: () => <DialogDemo /> },
      { title: '삭제 확인', code: `<Dialog open={open} onOpenChange={setOpen}\n  title="폴더를 삭제할까요?" description="…되돌릴 수 없어요."\n  dismissible={false}\n  footer={<><Button variant="secondary">취소</Button><Button variant="danger">삭제</Button></>} />`, render: () => <DialogDemo danger /> },
    ],
    props: [
      { name: 'open · onOpenChange', type: 'boolean', description: '필수 (제어형)' },
      { name: 'title · description', type: 'ReactNode', description: 'aria-labelledby · describedby' },
      { name: 'footer', type: 'ReactNode', description: '오른쪽 정렬 버튼 줄' },
      { name: 'size', type: "'sm' | 'md'", default: "'sm'", description: '400 · 520' },
      { name: 'dismissible', type: 'boolean', default: 'true', description: '바깥 클릭으로 닫기' },
      { name: 'initialFocus', type: 'RefObject', description: '처음 포커스할 요소' },
    ],
  },
  {
    id: 'toast', title: 'Toast', group: '알림', order: 1, figma: 'Toast',
    description: '화면 오른쪽 아래 알림. 앱을 <ToastProvider>로 한 번 감싸고 useToast()로 띄워요. 5초 뒤 사라지고, 올려 두면 멈춰요. danger는 바로 읽혀요(role="alert").',
    importCode: imp('ToastProvider, useToast'),
    preview: () => <div className="docs-toast-preview"><Info size={16} /><span>새 버전을 쓸 수 있어요</span></div>,
    examples: [{ title: '종류 · 행동', code: `// 앱 루트\n<ToastProvider>{app}</ToastProvider>\n\n// 어디서든\nconst { toast } = useToast()\ntoast({ tone: 'success', title: '파일 3개를 올렸어요',\n  action: { label: '실행 취소', onClick: undo } })`, render: () => <ToastDemo /> }],
    props: [
      { name: 'title · description', type: 'ReactNode', description: '내용' },
      { name: 'tone', type: "'neutral' | 'success' | 'danger' | 'info'", default: "'neutral'", description: '아이콘 · 읽히는 방식' },
      { name: 'action', type: '{ label, onClick }', description: '오른쪽 버튼 (누르면 닫힘)' },
      { name: 'duration', type: 'number', default: '5000', description: '0이면 직접 닫을 때까지' },
      { name: 'ToastProvider.max', type: 'number', default: '4', description: '동시에 보일 수' },
    ],
  },
  {
    id: 'empty', title: 'EmptyState', group: '알림', order: 2, figma: 'Empty State',
    description: '빈 폴더 · 검색 결과 없음. 무엇이 비었는지 + 다음에 할 일을 알려줘요.',
    importCode: imp('EmptyState'),
    preview: () => <EmptyState title="비어 있어요" style={{ padding: 0 }} />,
    examples: [
      { title: '빈 폴더', code: `<EmptyState\n  title="폴더가 비어 있어요"\n  description="파일을 끌어다 놓거나 새로 만들어 시작하세요."\n  actions={<>\n    <Button variant="secondary" leadingIcon={<Upload />}>업로드</Button>\n    <Button leadingIcon={<Plus />}>새 폴더</Button>\n  </>} />`, render: () => <EmptyState title="폴더가 비어 있어요" description="파일을 끌어다 놓거나 새로 만들어 시작하세요." actions={<><Button variant="secondary" leadingIcon={<Upload />}>업로드</Button><Button leadingIcon={<Plus />}>새 폴더</Button></>} /> },
      { title: '검색 결과 없음', code: `<EmptyState icon={<Search />} title="“roadmap”에 맞는 파일이 없어요" />`, render: () => <EmptyState icon={<Search />} title="“roadmap”에 맞는 파일이 없어요" description="철자를 확인하거나 다른 폴더에서 찾아보세요." actions={<Button variant="ghost">검색어 지우기</Button>} /> },
    ],
    props: [
      { name: 'icon', type: 'ReactNode', default: '<FolderOpen />', description: '48 타일 안 아이콘' },
      { name: 'title · description', type: 'ReactNode', description: '무엇이 비었는지' },
      { name: 'actions', type: 'ReactNode', description: '버튼들' },
    ],
  },
];
