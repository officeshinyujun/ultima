import { useRef, useState } from 'react';
import {
  Box, ChevronDown, Copy, Download, FileText, FolderInput, Image as ImageIcon, Keyboard, Link2, Pencil, Pin, Settings, Share2, Trash2, Upload,
} from 'lucide-react';
import {
  Alert, Button, ColorPicker, CommandMenu, Dialog, DragValue, DropdownMenu, Field, HStack, IconButton, Input, Kbd, LocaleProvider, Menu,
  MenuItem, MenuSeparator, NumberStepper, Pagination, Rail, RailItem, SearchInput, Stack, SubMenu, Switch, Tag, Text, VStack, Window, en,
} from 'ultima-ds';
import type { DocPage } from './registry';

const imp = (names: string) => `import { ${names} } from 'ultima-ds'`;

// ───────────────────────────────────────── DragValue
function TransformDemo({ size }: { size?: 'sm' | 'md' }) {
  const [p, setP] = useState({ x: 12, y: -4.5, z: 0 });
  const [rot, setRot] = useState(45);
  return (
    <VStack gap={8}>
      <HStack gap={8}>
        <DragValue size={size} aria-label="X 위치" prefix="X" value={p.x} step={0.5} onChange={(x) => setP({ ...p, x })} />
        <DragValue size={size} aria-label="Y 위치" prefix="Y" value={p.y} step={0.5} onChange={(y) => setP({ ...p, y })} />
        <DragValue size={size} aria-label="Z 위치" prefix="Z" value={p.z} step={0.5} onChange={(z) => setP({ ...p, z })} />
      </HStack>
      <HStack gap={8}>
        <DragValue size={size} aria-label="회전" value={rot} min={-180} max={180} suffix="°" onChange={setRot} />
        <DragValue size={size} aria-label="불투명도" value={80} min={0} max={100} suffix="%" />
        <DragValue size={size} aria-label="잠김" value={3} disabled />
      </HStack>
    </VStack>
  );
}

// ───────────────────────────────────────── 바깥에서 포커스 주기
export function FocusInputDemo() {
  const name = useRef<HTMLInputElement>(null);
  return (
    <HStack gap={8} style={{ width: 420, alignItems: 'flex-end' }}>
      <div style={{ flex: 1 }}>
        <Field label="찾을 말"><Input id="replace-find" ref={name} placeholder="예: Onboarding" /></Field>
      </div>
      <Button variant="secondary" onClick={() => name.current?.focus()}>입력칸으로</Button>
      <Button variant="ghost" onClick={() => document.getElementById('replace-find')?.focus()}>id로</Button>
    </HStack>
  );
}

// ───────────────────────────────────────── Window
function WindowDemo() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [wrap, setWrap] = useState(true);
  return (
    <>
      <HStack gap={8}>
        <Button variant="secondary" leadingIcon={<Settings />} onClick={() => setA(true)}>설정 창</Button>
        <Button variant="secondary" leadingIcon={<Keyboard />} onClick={() => setB(true)}>단축키 안내</Button>
      </HStack>
      <Window
        open={a}
        onOpenChange={setA}
        title="찾아 바꾸기"
        defaultPosition={{ x: 120, y: 140 }}
        resizable
        footer={<><Button variant="secondary" onClick={() => setA(false)}>닫기</Button><Button>모두 바꾸기</Button></>}
      >
        <VStack gap={12}>
          <Field label="찾을 말"><Input autoFocus placeholder="Onboarding" /></Field>
          <Field label="바꿀 말"><Input placeholder="Getting started" /></Field>
          <HStack gap={8} style={{ alignItems: 'center' }}><Switch checked={wrap} onChange={() => setWrap(!wrap)} aria-label="끝에서 처음으로" /><Text variant="b3">끝에서 처음으로</Text></HStack>
        </VStack>
      </Window>
      <Window
        open={b}
        onOpenChange={setB}
        title="단축키"
        width={300}
        defaultPosition={{ x: 520, y: 200 }}
        actions={<IconButton size="sm" icon={<Pin />} aria-label="고정" />}
      >
        <VStack gap={8}>
          {[['검색', 'mod+k'], ['새 폴더', 'mod+shift+n'], ['이름 바꾸기', 'F2'], ['지우기', 'Del']].map(([l, k]) => (
            <HStack key={l} gap={8} style={{ justifyContent: 'space-between' }}><Text variant="b3">{l}</Text><Kbd>{k.replace('mod', '⌘').replace('shift', '⇧').replace(/\+/g, '')}</Kbd></HStack>
          ))}
        </VStack>
      </Window>
    </>
  );
}

// ───────────────────────────────────────── SubMenu
export function SubMenuDemo() {
  return (
    <Menu aria-label="파일 메뉴" width={200}>
      <MenuItem icon={<FileText />} hint="⌘N">새 문서</MenuItem>
      <SubMenu label="가져오기" icon={<FolderInput />}>
        <MenuItem>Markdown 파일</MenuItem>
        <MenuItem>Notion 내보내기</MenuItem>
        <SubMenu label="이미지">
          <MenuItem icon={<ImageIcon />}>PNG · JPG</MenuItem>
          <MenuItem icon={<ImageIcon />}>SVG</MenuItem>
        </SubMenu>
      </SubMenu>
      <SubMenu label="내보내기" icon={<Download />}>
        <MenuItem>PDF</MenuItem>
        <MenuItem>HTML</MenuItem>
      </SubMenu>
      <MenuSeparator />
      <MenuItem icon={<Trash2 />} danger>지우기</MenuItem>
    </Menu>
  );
}
function SubMenuDropdownDemo() {
  return (
    <DropdownMenu aria-label="공유 메뉴" trigger={<Button variant="secondary" trailingIcon={<ChevronDown />}>공유</Button>}>
      <MenuItem icon={<Link2 />}>링크 복사</MenuItem>
      <SubMenu label="다른 앱으로" icon={<Share2 />}>
        <MenuItem>Slack</MenuItem>
        <MenuItem>메일</MenuItem>
        <MenuItem disabled>Teams (연결 안 됨)</MenuItem>
      </SubMenu>
      <MenuItem icon={<Copy />}>복제</MenuItem>
    </DropdownMenu>
  );
}

// ───────────────────────────────────────── ColorPicker
const SWATCHES = ['#CA5F28', '#E5484D', '#F5A524', '#30A46C', '#12A594', '#3E63DD', '#8E4EC6', '#EDEDED', '#B4B4B4', '#6E6E6E', '#3A3A3A', '#151515', '#FFFFFF', '#FFE7B3', '#CDEFE0', '#D6E4FF'];
function ColorDemo() {
  const [c, setC] = useState('#3E63DD');
  const [bg, setBg] = useState('#30A46C80');
  return (
    <VStack gap={12} style={{ width: 280 }}>
      <Field label="강조 색"><ColorPicker value={c} onChange={setC} swatches={SWATCHES} /></Field>
      <Field label="배경 (투명도)" helper={`값: ${bg}`}><ColorPicker value={bg} onChange={setBg} alpha /></Field>
      <HStack gap={8} style={{ alignItems: 'center' }}>
        <ColorPicker variant="swatch" aria-label="글자 색" value={c} onChange={setC} swatches={SWATCHES} />
        <ColorPicker variant="swatch" size="sm" aria-label="선 색" defaultValue="#E5484D" />
        <ColorPicker size="sm" defaultValue="#F5A524" aria-label="sm" />
      </HStack>
    </VStack>
  );
}

// ───────────────────────────────────────── Locale
function LocaleDemo() {
  const [cmd, setCmd] = useState(false);
  const [dlg, setDlg] = useState(false);
  return (
    <LocaleProvider strings={en}>
      <VStack gap={12} style={{ width: 460 }}>
        <Alert tone="info" title="New version available" onClose={() => {}}>Reload to apply Ultima 2.4.</Alert>
        <HStack gap={8} style={{ alignItems: 'center' }}>
          <SearchInput style={{ width: 200 }} />
          <NumberStepper aria-label="Copies" defaultValue={2} min={0} />
          <Tag onRemove={() => {}}>Design</Tag>
        </HStack>
        <Pagination count={8} defaultPage={3} />
        <HStack gap={8}>
          <Button variant="secondary" onClick={() => setCmd(true)}>Command menu</Button>
          <Button variant="secondary" onClick={() => setDlg(true)}>Dialog</Button>
        </HStack>
        <CommandMenu open={cmd} onOpenChange={setCmd} hotkey={null} items={[
          { id: 'new', label: 'New document', icon: <FileText />, shortcut: 'mod+n', onSelect: () => {} },
          { id: 'up', label: 'Upload files', icon: <Upload />, onSelect: () => {} },
          { id: 'rn', label: 'Rename', icon: <Pencil />, shortcut: 'F2', onSelect: () => {} },
        ]} />
        <Dialog open={dlg} onOpenChange={setDlg} title="Delete 3 files?" description="This can't be undone." footer={<><Button variant="secondary" onClick={() => setDlg(false)}>Cancel</Button><Button variant="danger" onClick={() => setDlg(false)}>Delete</Button></>} />
      </VStack>
    </LocaleProvider>
  );
}
function RailLocaleDemo() {
  return (
    <LocaleProvider strings={{ ...en, mainNav: 'Workspace' }}>
      <div style={{ height: 160, display: 'flex' }}>
        <Rail logo={<Box />}>
          <RailItem icon={<FileText />} label="Docs" selected />
          <RailItem icon={<Settings />} label="Settings" />
        </Rail>
      </div>
    </LocaleProvider>
  );
}

export const PAGES8: DocPage[] = [
  {
    id: 'drag-value', title: 'DragValue', group: '텍스트 입력', order: 22, figma: 'Drag Value',
    description: '끌어서 값을 바꾸는 숫자 칸 (카메라 각도 · X/Y/Z · 크기). 생김새는 Input과 같고 칸을 가로로 끌면 4px마다 한 칸, Shift ×10 · Alt ×0.1. 움직이지 않고 누르면 그 자리에서 입력해요.',
    importCode: imp('DragValue'),
    preview: () => <HStack gap={6}><DragValue aria-label="X" prefix="X" defaultValue={12} width={80} /><DragValue aria-label="회전" defaultValue={45} suffix="°" width={72} /></HStack>,
    examples: [
      {
        title: '위치 · 회전',
        description: '끌기 · 클릭해서 입력(Enter 확정 · Esc 되돌림) · ↑ ↓(Shift ×10) · 숫자를 바로 치면 입력 시작.',
        code: `<DragValue aria-label="X 위치" prefix="X" value={x} step={0.5} onChange={setX} />\n<DragValue aria-label="회전" value={rot} min={-180} max={180} suffix="°" onChange={setRot} />`,
        render: () => <TransformDemo />,
      },
      { title: 'sm 28', code: `<DragValue size="sm" prefix="X" … />`, render: () => <TransformDemo size="sm" /> },
    ],
    props: [
      { name: 'value · defaultValue · onChange', type: 'number · (v) => void', description: '끄는 동안에도 계속 불려요' },
      { name: 'min · max · step', type: 'number', default: '-∞ · ∞ · 1', description: '범위 · 한 칸' },
      { name: 'precision', type: 'number', description: '소수 자리 (기본: step의 소수 자리)' },
      { name: 'speed', type: 'number', default: '4', description: '몇 px 끌면 한 칸' },
      { name: 'prefix · suffix', type: 'ReactNode', description: '앞 글자(C1 text/tertiary) · 값 바로 뒤 단위' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '28 · 32' },
      { name: 'width', type: 'number | string', default: '96', description: '칸 폭' },
      { name: 'id · ref · aria-*', type: '', description: '실제 <input role="spinbutton">으로 가요' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'window', title: 'Window', group: '메뉴 & 오버레이', order: 9, figma: 'Window',
    description: '모달이 아닌 도구 창 (설정 · 진단 · 찾아 바꾸기 · 단축키 안내). 배경 막이 없고 포커스를 가두지 않아 뒤 화면을 계속 쓸 수 있어요. 제목 줄을 끌어 옮기고, 여러 개를 띄우면 누른 창이 맨 앞으로 와요.',
    importCode: imp('Window'),
    preview: () => (
      <div className="ult-window" data-front style={{ position: 'static', width: 200, animation: 'none' }}>
        <div className="ult-window__bar"><h2 className="ult-window__title">찾아 바꾸기</h2></div>
        <div className="ult-window__body" style={{ padding: 12 }}><Input size="sm" placeholder="찾을 말" /></div>
      </div>
    ),
    examples: [{
      title: '두 창 띄우기',
      description: '창 안에서 Esc → 닫기. 맨 앞이 아닌 창은 제목이 text/secondary. "찾아 바꾸기"는 resizable(오른쪽 아래 손잡이).',
      code: `<Window open={open} onOpenChange={setOpen} title="찾아 바꾸기" defaultPosition={{ x: 120, y: 140 }} resizable\n  footer={<><Button variant="secondary">닫기</Button><Button>모두 바꾸기</Button></>}>\n  …\n</Window>`,
      render: () => <WindowDemo />,
    }],
    props: [
      { name: 'open · onOpenChange', type: 'boolean · (open) => void', description: '닫기 버튼 · Esc가 onOpenChange(false)' },
      { name: 'title · actions · footer', type: 'ReactNode', description: '제목(B4) · 닫기 앞 버튼 · 아래 버튼 줄' },
      { name: 'defaultPosition · position · onPositionChange', type: '{ x, y }', description: '없으면 화면 가운데 약간 위' },
      { name: 'width · height', type: 'number', default: '360 · 내용', description: '크기' },
      { name: 'resizable · minWidth · minHeight', type: 'boolean · number', default: 'false · 240 · 160', description: '오른쪽 아래 12px 손잡이' },
      { name: 'closeLabel', type: 'string', default: 'locale close', description: '닫기 버튼 이름' },
      { name: 'closeOnEscape', type: 'boolean', default: 'true', description: '창 안에 포커스가 있을 때 Esc' },
      { name: 'initialFocus', type: 'RefObject', description: '열릴 때 포커스 (기본: 창)' },
    ],
  },
  {
    id: 'submenu', title: 'SubMenu', group: '메뉴 & 오버레이', order: 2, figma: 'Submenu Trigger',
    description: '메뉴 안의 하위 메뉴 (가져오기 ▸). Menu · DropdownMenu · ContextMenu 안에 넣고 중첩할 수 있어요. 마우스를 150ms 올리거나 → · Enter로 열고, ← · Esc는 하위 메뉴만 닫아요.',
    importCode: imp('Menu, MenuItem, SubMenu'),
    preview: () => <Menu width={170}><MenuItem icon={<FileText />}>새 문서</MenuItem><MenuItem className="ult-submenu__trigger" icon={<FolderInput />} hint={<span style={{ display: 'inline-flex' }}>▸</span>}>가져오기</MenuItem></Menu>,
    examples: [
      {
        title: '메뉴 안에서 · 중첩',
        code: `<Menu aria-label="파일 메뉴">\n  <MenuItem icon={<FileText />}>새 문서</MenuItem>\n  <SubMenu label="가져오기" icon={<FolderInput />}>\n    <MenuItem>Markdown 파일</MenuItem>\n    <SubMenu label="이미지">\n      <MenuItem>PNG · JPG</MenuItem>\n    </SubMenu>\n  </SubMenu>\n</Menu>`,
        render: () => <div style={{ height: 240 }}><SubMenuDemo /></div>,
      },
      {
        title: 'DropdownMenu 안에서',
        description: '하위 항목을 고르면 메뉴 전체가 닫혀요. 트리거는 메뉴를 닫지 않아요.',
        code: `<DropdownMenu trigger={<Button variant="secondary">공유</Button>}>\n  <MenuItem>링크 복사</MenuItem>\n  <SubMenu label="다른 앱으로">\n    <MenuItem>Slack</MenuItem>\n  </SubMenu>\n</DropdownMenu>`,
        render: () => <SubMenuDropdownDemo />,
      },
    ],
    props: [
      { name: 'label · icon', type: 'ReactNode', description: '트리거 글자 · 앞 아이콘 (오른쪽 chevron은 자동)' },
      { name: 'width', type: 'number | string', default: '220', description: '하위 메뉴 폭' },
      { name: 'disabled', type: 'boolean', description: '' },
      { name: 'children', type: 'MenuItem · MenuSeparator · SubMenu', description: '하위 항목' },
    ],
  },
  {
    id: 'color-picker', title: 'ColorPicker', group: '선택 컨트롤', order: 20, figma: 'Color Picker',
    description: '색 고르기. 트리거는 Select처럼 생긴 칸(견본 + HEX) 또는 견본만 있는 정사각 버튼. 패널에서 채도/명도 · 색상 · 투명도를 끌거나 방향키로, HEX를 직접 입력하거나 견본을 눌러요.',
    importCode: imp('ColorPicker'),
    preview: () => <div style={{ width: 160 }}><ColorPicker defaultValue="#3E63DD" aria-label="색" /></div>,
    examples: [{
      title: '칸 · 견본 버튼 · 투명도',
      code: `<Field label="강조 색">\n  <ColorPicker value={color} onChange={setColor} swatches={['#CA5F28', '#E5484D', …]} />\n</Field>\n<ColorPicker value={bg} onChange={setBg} alpha />\n<ColorPicker variant="swatch" aria-label="글자 색" value={color} onChange={setColor} />`,
      render: () => <ColorDemo />,
    }],
    props: [
      { name: 'value · defaultValue · onChange', type: "string ('#RRGGBB' · alpha면 '#RRGGBBAA')", description: '끄는 동안에도 계속 불려요, 항상 대문자' },
      { name: 'alpha', type: 'boolean', description: '투명도 막대 + % 입력' },
      { name: 'swatches', type: 'string[]', description: '견본 (8칸 격자, 20×20)' },
      { name: 'variant', type: "'field' | 'swatch'", default: "'field'", description: 'swatch는 aria-label 필수' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '28 · 32' },
      { name: 'id · ref · aria-*', type: '', description: '트리거 <button>으로 가요 (Field 라벨이 붙음)' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'locale', title: 'Locale · 영어 UI', group: '시작하기', order: 3,
    description: '부품 안에 들어 있는 기본 문구(닫기 버튼 이름, 페이지 번호, ⌘K 안내 …)는 locale에서 와요. 기본은 한국어, en을 같이 주고, 일부만 바꿀 수도 있어요. 각 부품의 prop(closeLabel, aria-label …)을 주면 그게 이겨요.',
    importCode: imp('LocaleProvider, en'),
    examples: [
      {
        title: '영어 UI',
        description: '이 상자 안은 모두 <LocaleProvider strings={en}> — 닫기 · 검색 · 줄이기/늘리기 · 태그 지우기 · 페이지 · ⌘K 안내 · Dialog 닫기가 영어.',
        code: `import { LocaleProvider, en } from 'ultima-ds';\n\n<LocaleProvider strings={en}>\n  <App />\n</LocaleProvider>`,
        render: () => <LocaleDemo />,
      },
      {
        title: '일부만 바꾸기',
        description: '바깥 Provider(없으면 한국어) 위에 덮어써요. 이 예는 Rail의 화면 낭독기 이름만 "Workspace".',
        code: `<LocaleProvider strings={{ ...en, mainNav: 'Workspace' }}>…</LocaleProvider>\n// 부품마다: <Rail aria-label="Workspace">, <Dialog closeLabel="Dismiss">, <CommandMenu footer={false}>`,
        render: () => <RailLocaleDemo />,
      },
    ],
    props: [
      { name: 'LocaleProvider.strings', type: 'Partial<UltimaStrings>', description: '통째(en) 또는 일부만' },
      { name: 'useStrings()', type: '() => UltimaStrings', description: '지금 쓰는 문구 (직접 만든 부품에서)' },
      { name: 'ko · en', type: 'UltimaStrings', description: '한국어(기본) · 영어 묶음. 이름이 끼는 문구는 함수 — removeItem(name), pageN(n) …' },
    ],
  },
];
