import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight, ChartColumn, Copy, Database, Download, MessageSquare, X, FolderInput, FolderOpen, FolderPlus, House, Layers, Link, PanelLeft, Pencil, Plus, Settings, Share2, Trash2, Upload,
} from 'lucide-react';
import {
  Alert, AppShell, Banner, Breadcrumb, Button, FolderCard, CommandMenu, ContextMenu, Dropzone, FileChip, FileIcon, IconButton, Inline, Kbd,
  MenuItem, MenuSeparator, Progress, Rail, RailItem, SearchInput, SegmentedControl, Sidebar, Skeleton, Spinner, Stack,
  Text, TreeView, UploadItem, Avatar, useToast, DataTable, ResizablePanels, ResizablePanel, ResizeHandle,
  InlineEdit, Timeline, TimelineItem, type DataTableColumn, formatHotkey, type CommandItem, type FileKind, type TreeNode,
} from 'ultima-ds';
import type { DocPage } from './registry';

const imp = (names: string) => `import { ${names} } from 'ultima-ds'`;

// ───────────────────────────────────────── 데모
function UploadDemo() {
  const [items, setItems] = useState<{ name: string; size: number; progress: number; status: 'uploading' | 'done' | 'error' }[]>([
    { name: 'Product-Roadmap.docx', size: 3_400_000, progress: 64, status: 'uploading' },
    { name: 'Onboarding-Guide.pdf', size: 2_400_000, progress: 100, status: 'done' },
    { name: 'Team-Interviews.mp4', size: 48_000_000, progress: 12, status: 'error' },
  ]);
  const [chips, setChips] = useState<{ name: string; size: number }[]>([]);
  useEffect(() => {
    const t = setInterval(() => setItems((s) => s.map((it) => (it.status === 'uploading' ? { ...it, progress: Math.min(100, it.progress + 4), status: it.progress + 4 >= 100 ? 'done' : 'uploading' } : it))), 400);
    return () => clearInterval(t);
  }, []);
  return (
    <Stack gap={12} style={{ width: 440 }}>
      <Dropzone accept=".pdf,.docx,.png,.jpg" maxSize={50 * 1024 * 1024} hint="PDF · DOCX · PNG · 최대 50 MB"
        onFiles={(fs) => { setChips((c) => [...c, ...fs.map((f) => ({ name: f.name, size: f.size }))]); setItems((s) => [...fs.map((f) => ({ name: f.name, size: f.size, progress: 0, status: 'uploading' as const })), ...s]); }} />
      {chips.length > 0 && <Inline gap={8} wrap>{chips.map((c, i) => <FileChip key={i} name={c.name} size={c.size} onRemove={() => setChips((s) => s.filter((_, j) => j !== i))} />)}</Inline>}
      {items.map((it, i) => (
        <UploadItem key={it.name + i} {...it}
          onCancel={() => setItems((s) => s.filter((_, j) => j !== i))}
          onRetry={() => setItems((s) => s.map((x, j) => (j === i ? { ...x, status: 'uploading', progress: 0 } : x)))}
          onMore={() => {}} />
      ))}
    </Stack>
  );
}

function CommandDemo() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const run = (label: string) => () => toast({ title: `“${label}” 실행` });
  const items: CommandItem[] = [
    { id: 'new', group: '제안', label: '새 폴더', icon: <FolderPlus />, shortcut: 'mod+n', onSelect: run('새 폴더') },
    { id: 'upload', group: '제안', label: '파일 올리기', icon: <Upload />, shortcut: 'mod+u', onSelect: run('파일 올리기') },
    { id: 'link', group: '제안', label: '링크 복사', icon: <Link />, shortcut: 'mod+l', onSelect: run('링크 복사') },
    { id: 'go-gk', group: '이동', label: 'General Knowledge로 이동', icon: <FolderOpen />, keywords: ['폴더', 'folder'], onSelect: run('이동') },
    { id: 'settings', group: '이동', label: '설정', icon: <Settings />, shortcut: 'mod+,', onSelect: run('설정') },
  ];
  return (
    <Inline gap={12}>
      <div style={{ width: 240 }}><SearchInput hotkey="mod+k" onHotkey={() => setOpen(true)} onFocus={(e) => { e.currentTarget.blur(); setOpen(true); }} aria-label="검색" /></div>
      <Text tone="tertiary">또는 {formatHotkey('mod+k')}</Text>
      <CommandMenu open={open} onOpenChange={setOpen} items={items} hotkey={null} />
    </Inline>
  );
}

function ContextDemo() {
  const { toast } = useToast();
  const act = (t: string) => () => toast({ title: t });
  return (
    <ContextMenu content={<>
      <MenuItem icon={<FolderOpen />} onClick={act('열기')}>열기</MenuItem>
      <MenuItem icon={<Pencil />} hint="F2" onClick={act('이름 바꾸기')}>이름 바꾸기</MenuItem>
      <MenuItem icon={<Copy />} hint={formatHotkey('mod+d')} onClick={act('복제')}>복제</MenuItem>
      <MenuItem icon={<FolderInput />} onClick={act('이동')}>다른 폴더로 이동</MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Trash2 />} danger onClick={act('삭제')}>삭제</MenuItem>
    </>}>
      <div tabIndex={0} className="docs-context-target">
        <FileIcon name="Onboarding-Guide.pdf" size="lg" />
        <Stack gap={0}><Text variant="b4">Onboarding-Guide.pdf</Text><Text variant="c1" tone="tertiary">우클릭 · Shift+F10</Text></Stack>
      </div>
    </ContextMenu>
  );
}

// ───────────────────────────────────────── 템플릿: 레퍼런스 화면
const KB_TREE: TreeNode[] = [
  { id: 'general', label: 'General Knowledge', count: 10, children: [
    { id: 'onboarding', label: 'Onboarding', count: 3, children: [{ id: 'sub1', label: 'Subfolder 1', count: 5 }, { id: 'sub2', label: 'Subfolder 2', count: 10 }] },
    { id: 'integrations', label: 'Integrations' }, { id: 'documents', label: 'Documents' },
  ] },
  { id: 'design', label: 'Onboarding Design' }, { id: 'interviews', label: 'Team Interviews' },
];
const KB_FILES = [
  { name: 'Onboarding-Guide.pdf', by: 'kevin@mail.com', when: '2 days ago', order: 3, size: '2.4 MB' },
  { name: 'Product-Roadmap.docx', by: 'antonwe@gmail.com', when: 'Yesterday', order: 4, size: '840 KB' },
  { name: 'Team-Interviews.mp4', by: 'mia@mail.com', when: 'Mar 4', order: 2, size: '128 MB' },
  { name: 'Q3-Metrics.xlsx', by: 'kevin@mail.com', when: 'Feb 28', order: 1, size: '96 KB' },
];
type KbFile = (typeof KB_FILES)[number];
const KB_COLUMNS: DataTableColumn<KbFile>[] = [
  { id: 'name', header: 'Name', hideable: false, sortValue: (f) => f.name, cell: (f) => <span className="docs-dt-name"><FileIcon name={f.name} size="sm" /><span className="docs-ellipsis">{f.name}</span></span> },
  { id: 'by', header: 'Added By', width: 180, sortValue: (f) => f.by, cell: (f) => <span className="docs-dt-name"><Avatar size="sm" name={f.by} /><span className="docs-ellipsis">{f.by}</span></span> },
  { id: 'when', header: 'Modified', width: 112, muted: true, sortValue: (f) => f.order, cell: (f) => f.when },
];
const findPath = (nodes: TreeNode[], id: string, trail: TreeNode[] = []): TreeNode[] | null => {
  for (const n of nodes) {
    const t = [...trail, n];
    if (n.id === id) return t;
    if (n.children) { const r = findPath(n.children, id, t); if (r) return r; }
  }
  return null;
};

export function KnowledgeBase({ height = 720 }: { height?: number }) {
  const [rail, setRail] = useState('kb');
  const [view, setView] = useState('folders');
  const [sel, setSel] = useState<string | null>('general');
  const [card, setCard] = useState('onboarding');
  const [preview, setPreview] = useState<string | null>('Onboarding-Guide.pdf');
  const [cmd, setCmd] = useState(false);
  const { toast } = useToast();
  const path = useMemo(() => findPath(KB_TREE, sel ?? 'general') ?? [], [sel]);
  const current = path[path.length - 1];
  const folders = current?.children ?? KB_TREE[0].children!;
  const files = KB_FILES;
  const previewFile = KB_FILES.find((f) => f.name === preview) ?? null;
  return (
    <AppShell
      className="docs-kb-shell"
      style={{ height }}
      rail={
        <Rail logo={<span className="docs-kb-logo"><Layers size={16} /></span>}>
          {[['home', '홈', <House key="h" />], ['kb', '지식 베이스', <Database key="d" />], ['sync', '연동', <ArrowLeftRight key="s" />], ['stats', '통계', <ChartColumn key="c" />]].map(([id, label, icon]) => (
            <RailItem key={id as string} icon={icon} label={label as string} selected={rail === id} onClick={() => setRail(id as string)} />
          ))}
        </Rail>
      }
      sidebar={
        <Sidebar title="Knowledge Base" actions={<><IconButton size="sm" icon={<Plus />} aria-label="새 폴더" /><IconButton size="sm" icon={<PanelLeft />} aria-label="사이드바 접기" /></>}
          top={<SearchInput hotkey="mod+k" onHotkey={() => setCmd(true)} onFocus={(e) => { e.currentTarget.blur(); setCmd(true); }} aria-label="검색" />}>
          <SegmentedControl aria-label="보기" fullWidth value={view} onValueChange={setView} options={[{ value: 'folders', label: 'Folders' }, { value: 'tags', label: 'Tags' }]} />
          <TreeView aria-label="폴더" items={KB_TREE} selected={sel} onSelect={setSel} defaultExpanded={['general', 'onboarding']} />
        </Sidebar>
      }
      header={<>
        <Breadcrumb items={path.map((n) => ({ label: n.label, onClick: () => setSel(n.id) }))} />
        <span style={{ flex: 1 }} />
        <Button size="sm" variant="secondary" leadingIcon={<Share2 />}>공유</Button>
        <Button size="sm" leadingIcon={<Plus />} onClick={() => toast({ tone: 'success', title: '새 폴더를 만들었어요' })}>새로 만들기</Button>
      </>}
    >
      <ResizablePanels className="docs-kb-split">
        <ResizablePanel defaultSize={70} minSize={50}>
          <div className="docs-kb-main">
            <Stack gap={32}>
              <Stack gap={12}>
                <Inline gap={6}><Text variant="s2">Folders</Text><Text tone="tertiary">{folders.length}</Text></Inline>
                <div className="docs-kb-folders">
                  {folders.length ? folders.map((f) => (
                    <FolderCard key={f.id} title={f.label} meta={`${f.count ?? 0} Files`} selected={card === f.id} onClick={() => setCard(f.id)} onDoubleClick={() => setSel(f.id)} />
                  )) : <Text tone="tertiary">하위 폴더가 없어요</Text>}
                </div>
              </Stack>
              <Stack gap={12}>
                <Inline gap={6}><Text variant="s2">Files</Text><Text tone="tertiary">{files.length}</Text></Inline>
                <DataTable caption="파일" data={files} columns={KB_COLUMNS} getRowId={(f) => f.name} rowLabel={(f) => f.name}
                  searchText={(f) => f.name} searchPlaceholder="파일 검색…" defaultSort={{ id: 'name', direction: 'asc' }} pageSize={0}
                  onRowClick={(f) => setPreview(f.name)} activeRowId={preview}
                  batchActions={(ids, clear) => (<>
                    <Button size="sm" variant="secondary" leadingIcon={<FolderInput />} onClick={() => { toast({ title: `${ids.length}개를 옮겼어요` }); clear(); }}>이동</Button>
                    <Button size="sm" variant="secondary" leadingIcon={<Download />}>다운로드</Button>
                    <Button size="sm" variant="danger" leadingIcon={<Trash2 />} onClick={() => { toast({ tone: 'danger', title: `${ids.length}개를 지웠어요`, action: { label: '실행 취소', onClick: () => {} } }); clear(); }}>삭제</Button>
                  </>)}
                  rowActions={(f) => (<>
                    <MenuItem icon={<FolderOpen />} onClick={() => setPreview(f.name)}>열기</MenuItem>
                    <MenuItem icon={<Pencil />} hint="F2">이름 바꾸기</MenuItem>
                    <MenuSeparator />
                    <MenuItem icon={<Trash2 />} danger onClick={() => toast({ tone: 'danger', title: `${f.name} 삭제`, action: { label: '실행 취소', onClick: () => {} } })}>삭제</MenuItem>
                  </>)} />
              </Stack>
            </Stack>
          </div>
        </ResizablePanel>
        <ResizeHandle aria-label="미리보기 폭" />
        <ResizablePanel defaultSize={30} minSize={22} maxSize={45}>
          {previewFile ? (
            <aside className="docs-kb-preview" aria-label="파일 미리보기">
              <Inline gap={8} justify="space-between">
                <FileIcon name={previewFile.name} size="lg" />
                <IconButton size="sm" icon={<X />} aria-label="미리보기 닫기" onClick={() => setPreview(null)} />
              </Inline>
              <Text variant="s2"><InlineEdit label="파일 이름" defaultValue={previewFile.name} key={previewFile.name} onChange={(v) => toast({ tone: 'success', title: `이름을 ${v}(으)로 바꿨어요` })} /></Text>
              <dl className="docs-kb-meta">
                <dt>올린 사람</dt><dd>{previewFile.by}</dd>
                <dt>크기</dt><dd>{previewFile.size}</dd>
                <dt>수정</dt><dd>{previewFile.when}</dd>
              </dl>
              <Text variant="b4">활동</Text>
              <Timeline>
                <TimelineItem tone="brand" title={<><b>{previewFile.by.split('@')[0]}</b> 업로드</>} time={previewFile.when} />
                <TimelineItem icon={<MessageSquare />} title={<><b>mia</b> 댓글</>} time="1시간 전">최신 버전 맞죠?</TimelineItem>
              </Timeline>
            </aside>
          ) : (
            <div className="docs-kb-preview" data-empty><Text tone="tertiary">파일을 누르면 여기에 보여요</Text></div>
          )}
        </ResizablePanel>
      </ResizablePanels>
      <CommandMenu open={cmd} onOpenChange={setCmd} hotkey={null} items={[
        ...['general', 'onboarding', 'integrations', 'documents', 'design', 'interviews'].map((id) => ({ id, group: '폴더로 이동', label: findPath(KB_TREE, id)!.slice(-1)[0].label as string, icon: <FolderOpen />, onSelect: () => setSel(id) })),
        { id: 'new', group: '명령', label: '새 폴더', icon: <FolderPlus />, shortcut: 'mod+n', onSelect: () => toast({ title: '새 폴더' }) },
      ]} />
    </AppShell>
  );
}

const KINDS: FileKind[] = ['pdf', 'doc', 'sheet', 'slide', 'image', 'video', 'archive', 'code', 'other'];

// ───────────────────────────────────────── 페이지
export const PAGES4: DocPage[] = [
  {
    id: 'template-kb', title: 'Knowledge Base', group: '템플릿', order: 1, figma: 'Template · Knowledge Base',
    description: '레퍼런스 화면을 Ultima 부품만으로 조립했어요. 트리 · 브레드크럼 · 카드 · 표가 서로 연결돼 있고, 검색창이나 ⌘K로 명령 메뉴를 열고, 표의 행을 우클릭해 보세요.',
    importCode: imp('AppShell, Rail, RailItem, Sidebar, Breadcrumb, SearchInput, TreeView, FolderCard, DataTable, ResizablePanels, InlineEdit, Timeline, CommandMenu'),
    preview: () => <div className="docs-kb-thumb"><span /><span /><span><i /><i /><i /></span></div>,
    examples: [{ title: '전체 화면 (1280 × 720 기준)', description: '좁은 화면(768px 미만)에서는 사이드바가 숨겨져요.', code: `<AppShell\n  rail={<Rail logo={…}>{<RailItem … />}</Rail>}\n  sidebar={<Sidebar title="Knowledge Base" top={<SearchInput hotkey="mod+k" />}>\n    <SegmentedControl … />\n    <TreeView items={tree} selected={sel} onSelect={setSel} />\n  </Sidebar>}\n  header={<Breadcrumb items={path} />}\n>\n  …Folders(Card) · Files(Table)…\n</AppShell>`, render: () => <div className="docs-kb-frame"><KnowledgeBase /></div> }],
  },
  {
    id: 'app-shell', title: 'AppShell · Sidebar', group: '내비게이션', order: 3, figma: 'Rail · Sidebar',
    description: '앱 화면 틀. 레일 56 + 사이드바 264 + 헤더 48 + 스크롤되는 본문. 기본 높이는 100dvh라 앱 루트에 바로 쓰면 돼요.',
    importCode: imp('AppShell, Rail, RailItem, Sidebar'),
    preview: () => <div className="docs-kb-thumb"><span /><span /><span><i /><i /><i /></span></div>,
    examples: [{ title: '구성', code: `<AppShell rail={<Rail>…</Rail>} sidebar={<Sidebar title="…" actions={…} top={…}>…</Sidebar>} header={…}>\n  {content}\n</AppShell>`, render: () => <div className="docs-kb-frame" style={{ height: 360 }}><AppShell style={{ height: 360 }} rail={<Rail logo={<span className="docs-kb-logo"><Layers size={18} /></span>}><RailItem icon={<House />} label="홈" /><RailItem icon={<Database />} label="지식 베이스" selected /></Rail>} sidebar={<Sidebar title="Knowledge Base" actions={<IconButton size="sm" icon={<Plus />} aria-label="새 폴더" />}><Skeleton lines={4} /></Sidebar>} header={<Text variant="b4">헤더</Text>}><Skeleton shape="rect" height={160} /></AppShell></div> }],
    props: [
      { name: 'AppShell.rail · sidebar · header', type: 'ReactNode', description: '각 영역' },
      { name: 'AppShell.sidebarCollapsed', type: 'boolean', description: '사이드바 숨김' },
      { name: 'RailItem.icon · label · selected', type: '…', description: 'IconButton lg + 오른쪽 툴팁, aria-current' },
      { name: 'Sidebar.title · actions · top · footer', type: 'ReactNode', description: '헤더 48 · 고정 영역 · 아래' },
    ],
  },
  {
    id: 'breadcrumb', title: 'Breadcrumb', group: '내비게이션', order: 4, figma: 'Breadcrumb',
    description: '현재 위치. 마지막은 aria-current="page"이고, 항목이 많으면 가운데를 … 로 접어요 (누르면 펼침).',
    importCode: imp('Breadcrumb'),
    preview: () => <Breadcrumb items={[{ label: 'General' }, { label: 'Onboarding' }]} />,
    examples: [
      { title: '기본', code: `<Breadcrumb items={[\n  { label: 'General Knowledge', href: '#' },\n  { label: 'Onboarding', href: '#' },\n  { label: 'Subfolder 1' },\n]} />`, render: () => <Breadcrumb items={[{ label: 'General Knowledge', href: '#/c/breadcrumb' }, { label: 'Onboarding', href: '#/c/breadcrumb' }, { label: 'Subfolder 1' }]} /> },
      { title: '길면 접기', code: `<Breadcrumb maxItems={3} items={[…6개]} />`, render: () => <Breadcrumb maxItems={3} items={['Workspace', 'General Knowledge', 'Onboarding', '2026', 'Q3', 'Notes'].map((l) => ({ label: l, href: '#/c/breadcrumb' }))} /> },
    ],
    props: [
      { name: 'items', type: '{ label, href?, onClick?, icon? }[]', description: '마지막이 현재 위치' },
      { name: 'maxItems', type: 'number', default: '4', description: '넘으면 가운데를 … 로' },
    ],
  },
  {
    id: 'search-input', title: 'SearchInput', group: '텍스트 입력', order: 3, figma: 'Search Input',
    description: '검색 입력 + 단축키 표시. hotkey를 주면 그 키로 포커스하고, onHotkey가 있으면 대신 그걸 불러요 (명령 메뉴 열기 등).',
    importCode: imp('SearchInput'),
    preview: () => <div style={{ width: 200 }}><SearchInput hotkey="mod+k" aria-label="검색" /></div>,
    examples: [
      { title: '단축키로 포커스', code: `<SearchInput hotkey="mod+k" aria-label="검색" />`, render: () => <div style={{ width: 280 }}><SearchInput hotkey="mod+shift+f" aria-label="검색" placeholder={`Search… (${formatHotkey('mod+shift+f')})`} /></div> },
      {
        title: '크기', description: 'Input과 같아요 — sm 28 · md 32 · lg 40. 돋보기 · Kbd 둘레 여백도 높이에 맞춰 같이 바뀌어요.',
        code: `<SearchInput size="sm" hotkey="mod+k" />\n<SearchInput hotkey="mod+k" />\n<SearchInput size="lg" hotkey="mod+k" />`,
        render: () => (
          <div style={{ width: 280, display: 'grid', gap: 12 }}>
            <SearchInput size="sm" hotkey="mod+shift+1" aria-label="검색 sm" />
            <SearchInput hotkey="mod+shift+2" aria-label="검색 md" />
            <SearchInput size="lg" hotkey="mod+shift+3" aria-label="검색 lg" />
          </div>
        ),
      },
      { title: '단축키 박스 숨기기', description: '키는 그대로 동작하고 오른쪽 Kbd만 안 보여요.', code: `<SearchInput hotkey="mod+k" showHotkey={false} aria-label="검색" />`, render: () => <div style={{ width: 280 }}><SearchInput hotkey="mod+shift+g" showHotkey={false} aria-label="검색" /></div> },
      {
        title: '단축키 박스 배경', description: "'none'이면 테두리 · 글자만, 색 문자열이면 그 색이에요.",
        code: `<SearchInput hotkey="mod+k" hotkeyBackground="none" />
<SearchInput hotkey="mod+k" hotkeyBackground="var(--color-bg-surface-3)" />`,
        render: () => (
          <div style={{ width: 280, display: 'grid', gap: 12 }}>
            <SearchInput hotkey="mod+shift+j" hotkeyBackground="none" aria-label="검색" />
            <SearchInput hotkey="mod+shift+l" hotkeyBackground="var(--color-bg-surface-3)" aria-label="검색" />
          </div>
        ),
      },
    ],
    props: [
      { name: 'hotkey', type: 'string', description: '"mod+k" — 맥 ⌘, 그 외 Ctrl' },
      { name: 'onHotkey', type: '() => void', description: '포커스 대신 실행' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '높이 28 · 32 · 40 (Input과 같음)' },
      { name: 'showHotkey', type: 'boolean', default: 'true', description: '오른쪽 단축키 박스 보이기 (꺼도 단축키는 동작)' },
      { name: 'hotkeyBackground', type: "'none' | string", default: 'bg/surface-2', description: "단축키 박스 배경 — 'none' 또는 CSS 색" },
      { name: '…Input', type: 'InputProps', description: 'value, onChange, filled …' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'command-menu', title: 'CommandMenu', group: '메뉴 & 오버레이', order: 5, figma: 'Command Menu',
    description: '⌘K로 여는 빠른 실행. 입력하면 이름 · keywords로 걸러지고 ↑ ↓ · Enter로 실행, Esc로 닫혀요 (role="combobox" + listbox).',
    importCode: imp('CommandMenu, type CommandItem'),
    preview: () => <Inline gap={6}><Kbd>{formatHotkey('mod+k')}</Kbd><Text variant="c1" tone="secondary">명령 메뉴</Text></Inline>,
    examples: [{ title: '검색창 · 단축키로 열기', code: `const items: CommandItem[] = [\n  { id: 'new', group: '제안', label: '새 폴더', icon: <FolderPlus />, shortcut: 'mod+n', onSelect: … },\n]\n<CommandMenu open={open} onOpenChange={setOpen} items={items} />`, render: () => <CommandDemo /> }],
    props: [
      { name: 'open · onOpenChange', type: 'boolean', description: '제어형' },
      { name: 'items', type: '{ id, label, group?, icon?, shortcut?, keywords?, disabled?, onSelect }[]', description: '항목' },
      { name: 'hotkey', type: 'string | null', default: "'mod+k'", description: '여닫는 전역 단축키' },
      { name: 'placeholder · emptyText', type: 'ReactNode', description: '문구' },
    ],
  },
  {
    id: 'context-menu', title: 'ContextMenu', group: '메뉴 & 오버레이', order: 6, figma: 'Context Menu',
    description: '우클릭 메뉴. 마우스 위치에 열리고 키보드로는 Shift+F10 · 메뉴 키. 지우기 같은 항목은 MenuItem danger.',
    importCode: imp('ContextMenu, MenuItem, MenuSeparator'),
    preview: () => <Inline gap={8}><FileIcon kind="pdf" /><Text variant="c1" tone="secondary">우클릭</Text></Inline>,
    examples: [{ title: '파일 우클릭', code: `<ContextMenu content={<>\n  <MenuItem icon={<FolderOpen />}>열기</MenuItem>\n  <MenuSeparator />\n  <MenuItem icon={<Trash2 />} danger>삭제</MenuItem>\n</>}>\n  <div tabIndex={0}>…</div>\n</ContextMenu>`, render: () => <ContextDemo /> }],
    props: [
      { name: 'children', type: 'ReactElement', description: '우클릭할 요소 (ref 필요)' },
      { name: 'content', type: 'ReactNode', description: 'MenuItem · MenuSeparator' },
      { name: 'width', type: 'number', default: '220', description: '메뉴 폭' },
    ],
  },
  {
    id: 'files', title: 'FileIcon · FileChip', group: '파일', order: 1, figma: 'File Icon · File Chip',
    description: '파일 종류 타일과 첨부 칩. 종류는 이름의 확장자로 정해져요 (fileKind). 색은 feedback · brand 토큰을 빌려 써요.',
    importCode: imp('FileIcon, FileChip, fileKind, formatBytes'),
    preview: () => <Inline gap={6}>{(['pdf', 'doc', 'sheet', 'slide', 'image'] as FileKind[]).map((k) => <FileIcon key={k} kind={k} />)}</Inline>,
    examples: [
      { title: '종류 · 크기', code: `<FileIcon name="report.pdf" />\n<FileIcon kind="sheet" size="lg" />`, render: () => <Stack gap={12}>{(['sm', 'md', 'lg'] as const).map((s) => <Inline key={s} gap={8}>{KINDS.map((k) => <FileIcon key={k} kind={k} size={s} />)}</Inline>)}</Stack> },
      { title: 'FileChip', code: `<FileChip name="Onboarding-Guide.pdf" size={2_400_000} onRemove={…} />`, render: () => <Inline gap={8} wrap><FileChip name="Onboarding-Guide.pdf" size={2_400_000} onRemove={() => {}} /><FileChip name="Q3-Metrics.xlsx" size="84 KB" onClick={() => {}} /></Inline> },
    ],
    props: [
      { name: 'FileIcon.name · kind', type: 'string · FileKind', description: '확장자로 자동 · 직접 지정' },
      { name: 'FileIcon.size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '24 · 32 · 40' },
      { name: 'FileChip.size', type: 'number | string', description: '바이트면 formatBytes로' },
      { name: 'FileChip.onRemove · onClick', type: '() => void', description: '지우기 · 열기' },
    ],
  },
  {
    id: 'dropzone', title: 'Dropzone · UploadItem', group: '파일', order: 2, figma: 'Dropzone · Upload Item',
    description: '끌어다 놓기 업로드. 클릭 · Enter · Space로도 열리고, accept · maxSize에 맞지 않으면 onReject로 알려줘요. 진행은 UploadItem.',
    importCode: imp('Dropzone, UploadItem'),
    preview: () => <div style={{ width: 200 }}><Progress value={64} /></div>,
    examples: [{ title: '올리기 흐름', description: '파일을 끌어다 놓거나 눌러서 골라 보세요 (실제로 올리지는 않아요).', code: `<Dropzone accept=".pdf,.docx,.png" maxSize={50 * 1024 * 1024}\n  hint="PDF · DOCX · PNG · 최대 50 MB" onFiles={(files) => …} />\n<UploadItem name="Roadmap.docx" size={3_400_000} progress={64} status="uploading" onCancel={…} />`, render: () => <UploadDemo /> }],
    props: [
      { name: 'Dropzone.onFiles · onReject', type: '(files) => void', description: '통과 · 거절(type | size)' },
      { name: 'Dropzone.accept · multiple · maxSize · disabled', type: '…', description: '조건' },
      { name: 'UploadItem.status', type: "'uploading' | 'done' | 'error'", description: '상태' },
      { name: 'UploadItem.progress · size', type: 'number', description: '0~100 · 바이트' },
      { name: 'UploadItem.onCancel · onRetry · onMore', type: '() => void', description: '상태별 버튼' },
    ],
  },
  {
    id: 'loading', title: 'Spinner · Skeleton · Progress', group: '진행 표시', order: 1, figma: 'Spinner · Skeleton · Progress',
    description: '기다리는 동안. 짧으면 Spinner, 모양을 아는 내용이면 Skeleton, 진행률을 알면 Progress (모르면 value 없이 — 왔다 갔다).',
    importCode: imp('Spinner, Skeleton, Progress'),
    preview: () => <Inline gap={12}><Spinner /><div style={{ width: 120 }}><Progress value={60} /></div></Inline>,
    examples: [
      { title: 'Spinner', code: `<Spinner size="sm" />\n<Button loading>저장 중</Button>`, render: () => <Inline gap={16}><Spinner size="sm" /><Spinner /><Spinner size="lg" /><Button loading>저장 중</Button></Inline> },
      { title: 'Skeleton', code: `<Skeleton shape="circle" />\n<Skeleton lines={3} />`, render: () => <Inline gap={12} align="start" style={{ width: 360 }} aria-busy="true"><Skeleton shape="circle" /><Stack gap={8} style={{ flex: 1 }}><Skeleton width="40%" height={14} /><Skeleton lines={3} /></Stack></Inline> },
      { title: 'Progress', code: `<Progress value={64} label="업로드" showValue />\n<Progress label="동기화" />  // 끝을 모를 때`, render: () => <Stack gap={16} style={{ width: 320 }}><Progress value={64} label="업로드" showValue /><Progress value={100} tone="success" label="완료" /><Progress value={30} tone="danger" label="실패" /><Progress label="동기화 중" /></Stack> },
    ],
    props: [
      { name: 'Spinner.size · label', type: "'sm' | 'md' | 'lg' · string", description: 'role="status"' },
      { name: 'Skeleton.shape · width · height · lines', type: '…', description: 'text · circle · rect' },
      { name: 'Progress.value · max', type: 'number', description: '없으면 indeterminate' },
      { name: 'Progress.tone · label · showValue', type: '…', description: 'neutral · success · danger' },
    ],
  },
  {
    id: 'alert', title: 'Alert · Banner', group: '알림', order: 3, figma: 'Alert · Banner',
    description: '페이지 안 안내(Alert)와 화면 맨 위 한 줄 공지(Banner). warning · danger Alert는 바로 읽혀요.',
    importCode: imp('Alert, Banner'),
    preview: () => <div style={{ width: 200 }}><Alert tone="info" title="새 버전" /></div>,
    examples: [
      { title: 'Alert', code: `<Alert tone="warning" title="저장 공간이 거의 찼어요" onClose={…}>\n  50 GB 중 46 GB를 쓰고 있어요.\n</Alert>`, render: () => <Stack gap={8} style={{ width: 560 }}><Alert tone="info" title="새 버전을 쓸 수 있어요" onClose={() => {}}>새로고침하면 Ultima 2.4가 적용돼요.</Alert><Alert tone="success" title="동기화가 끝났어요" onClose={() => {}} /><Alert tone="warning" title="저장 공간이 거의 찼어요" actions={<Button size="sm" variant="secondary">공간 관리</Button>}>50 GB 중 46 GB를 쓰고 있어요.</Alert><Alert tone="danger" title="연결이 끊겼어요">변경 사항이 저장되지 않을 수 있어요.</Alert></Stack> },
      { title: 'Banner', code: `<Banner tone="brand" action={<Button size="sm" variant="ghost">자세히</Button>}>…</Banner>`, render: () => <Stack gap={8} style={{ width: '100%' }}>{(['neutral', 'brand', 'warning'] as const).map((t) => <Banner key={t} tone={t} action={<Button size="sm" variant="ghost">자세히</Button>} onClose={() => {}}>정기 점검: 11월 20일 02:00 – 03:00 동안 업로드가 멈춰요.</Banner>)}</Stack> },
    ],
    props: [
      { name: 'Alert.tone', type: "'info' | 'success' | 'warning' | 'danger'", default: "'info'", description: '색 · 아이콘 · 읽히는 방식' },
      { name: 'Alert.title · children · actions · onClose', type: '…', description: '제목 · 설명 · 버튼 · 닫기' },
      { name: 'Banner.tone · action · onClose', type: "'neutral' | 'brand' | 'warning' · …", description: '' },
    ],
  },
  {
    id: 'kbd', title: 'Kbd', group: '라벨 & 배지', order: 3, figma: 'Kbd',
    description: '키보드 단축키 표시. formatHotkey("mod+k")로 맥은 ⌘K, 그 외 Ctrl+K로 바꿔 보여줘요.',
    importCode: imp('Kbd, formatHotkey'),
    preview: () => <Inline gap={4}><Kbd>{formatHotkey('mod+k')}</Kbd><Kbd>esc</Kbd></Inline>,
    examples: [
      { title: '기본', code: `<Kbd>{formatHotkey('mod+k')}</Kbd>\n<Kbd>↑</Kbd><Kbd>↓</Kbd>`, render: () => <Inline gap={12}><Kbd>{formatHotkey('mod+k')}</Kbd><Kbd>{formatHotkey('mod+shift+p')}</Kbd><span><Kbd>↑</Kbd><Kbd>↓</Kbd></span><Kbd>esc</Kbd></Inline> },
      {
        title: '배경', description: "background='none'이면 테두리 · 글자만. 앱 전체 기본값은 CSS 변수 --ult-kbd-bg로 바꿔요.",
        code: `<Kbd background="none">esc</Kbd>\n<Kbd background="var(--color-bg-surface-3)">esc</Kbd>\n\n/* 앱 전체 */\n:root { --ult-kbd-bg: var(--color-bg-surface-3); }`,
        render: () => <Inline gap={12}><Kbd>esc</Kbd><Kbd background="none">esc</Kbd><Kbd background="var(--color-bg-surface-3)">esc</Kbd></Inline>,
      },
    ],
    props: [
      { name: 'background', type: "'none' | string", default: 'bg/surface-2', description: "'none' = 배경 없음, 그 밖의 값 = CSS 색" },
    ],
  },
];
