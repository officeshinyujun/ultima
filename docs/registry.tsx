import { useState, type ReactNode } from 'react';
import {
  Archive, ChevronDown, Copy, Folder, FolderOpen, Pencil, Plus, Search, Settings, SlidersHorizontal, Trash2, Upload,
} from 'lucide-react';
import {
  Badge, Button, Card, CardMedia, CardText, Checkbox, Chip, Field, Heading, IconButton, Inline, Input, Menu, MenuItem,
  MenuSeparator, NativeSelect, Radio, SearchInput, Stack, Switch, Tag, Text, Textarea, VStack, HStack,
} from 'ultima-ds';
import { ColorsPage, ElevationPage, MotionPage, RadiusPage, SpacingPage, TypographyPage } from './foundations';
import { PAGES3 } from './registry3';
import { PAGES4 } from './registry4';
import { PAGES5 } from './registry5';
import { PAGES6 } from './registry6';
import { PAGES7 } from './registry7';
import { FocusInputDemo, PAGES8, SubMenuDemo } from './registry8';

// ───────────────────────────────────────── 타입
export type Group =
  | '시작하기' | '템플릿' | '파운데이션' | '레이아웃 & 텍스트' | '버튼 & 링크' | '텍스트 입력' | '선택 컨트롤' | '내비게이션' | '데이터 표시'
  | '메뉴 & 오버레이' | '알림' | '진행 표시' | '파일' | '아이콘 & 아바타' | '라벨 & 배지' | '컨테이너' | '차트';

export const GROUP_ORDER: Group[] = ['시작하기', '템플릿', '파운데이션', '레이아웃 & 텍스트', '버튼 & 링크', '텍스트 입력', '선택 컨트롤', '내비게이션', '데이터 표시', '메뉴 & 오버레이', '알림', '진행 표시', '파일', '아이콘 & 아바타', '라벨 & 배지', '컨테이너', '차트'];

export interface Example { title: string; description?: string; code: string; render: () => ReactNode }
export interface PropRow { name: string; type: string; default?: string; description: string }
export interface DocPage {
  id: string;
  title: string;
  group: Group;
  order: number;
  description: string;
  importCode?: string;
  /** Figma 컴포넌트 이름 (Ultima 섹션) */
  figma?: string;
  examples?: Example[];
  props?: PropRow[];
  /** 예제 대신 통째로 그리는 페이지 (파운데이션 등) */
  body?: () => ReactNode;
  /** 라이브러리 그리드 썸네일 */
  preview?: () => ReactNode;
}

const imp = (names: string) => `import { ${names} } from 'ultima-ds'`;

// ───────────────────────────────────────── 예제에 쓰는 작은 상태 컴포넌트
function ChipsDemo() {
  const [on, setOn] = useState<string[]>(['문서']);
  const toggle = (k: string) => setOn((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  return (
    <Inline gap={8} wrap>
      {['문서', 'PDF', '이미지', '공유됨'].map((k) => (
        <Chip key={k} selected={on.includes(k)} onClick={() => toggle(k)}>{k}</Chip>
      ))}
    </Inline>
  );
}
function TagsDemo() {
  const [tags, setTags] = useState(['디자인', '온보딩', '리서치']);
  return (
    <Inline gap={8} wrap>
      {tags.map((t) => <Tag key={t} color="brand" onRemove={() => setTags((s) => s.filter((x) => x !== t))}>{t}</Tag>)}
      {tags.length === 0 && <Text tone="tertiary">모두 지웠어요</Text>}
    </Inline>
  );
}
function MenuDemo() {
  const [view, setView] = useState('grid');
  return (
    <Menu aria-label="폴더 메뉴">
      <MenuItem icon={<FolderOpen />}>열기</MenuItem>
      <MenuItem icon={<Pencil />} hint="F2">이름 바꾸기</MenuItem>
      <MenuItem icon={<Copy />} hint="⌘D">복제</MenuItem>
      <MenuSeparator />
      <MenuItem icon={<SlidersHorizontal />} selected={view === 'grid'} onClick={() => setView('grid')}>그리드로 보기</MenuItem>
      <MenuItem icon={<SlidersHorizontal />} selected={view === 'list'} onClick={() => setView('list')}>목록으로 보기</MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Archive />} disabled>보관 (권한 없음)</MenuItem>
    </Menu>
  );
}
function CardsDemo() {
  const [sel, setSel] = useState('Onboarding');
  const items = [['Onboarding', '15 Files'], ['Integrations', '5 Files'], ['Documents', '10 Files']];
  return (
    <Inline gap={16} align="stretch" wrap>
      {items.map(([t, m]) => (
        <Card key={t} interactive selected={sel === t} onClick={() => setSel(t)} style={{ width: 200 }}>
          <CardMedia><Folder size={32} strokeWidth={1.25} /></CardMedia>
          <CardText title={t} meta={m} />
        </Card>
      ))}
    </Inline>
  );
}

// ───────────────────────────────────────── 페이지
const PAGES12: DocPage[] = [
  // 시작하기 (App.tsx에서 본문을 그린다)
  { id: 'intro', title: '소개', group: '시작하기', order: 1, description: 'Ultima가 무엇이고 어떻게 설치 · 사용하는지.' },
  { id: 'roadmap', title: '로드맵', group: '시작하기', order: 2, description: '다음에 만들 컴포넌트와 우선순위.' },

  // 파운데이션
  { id: 'colors', title: 'Colors', group: '파운데이션', order: 1, description: 'lefa-colors 원시값 위에 semantic 토큰을 얹어요. 컴포넌트는 semantic만 씁니다. data-theme="light" | "dark"로 테마가 바뀌어요.', body: () => <ColorsPage />, preview: () => <SwatchPreview /> },
  { id: 'typography', title: 'Typography', group: '파운데이션', order: 2, description: 'Figma 텍스트 스타일(Text Font · Button Font)과 같은 크기 · 행간 · 굵기. 글꼴은 Wanted Sans.', body: () => <TypographyPage />, preview: () => <Text variant="h3">Aa 가나</Text> },
  { id: 'radius', title: 'Radius & Border', group: '파운데이션', order: 3, description: '컨트롤 8, 컨테이너 12. 겹치는 모서리는 “바깥 − 패딩”으로 맞춰요.', body: () => <RadiusPage />, preview: () => <Inline gap={8}>{[4, 8, 12, 24].map((r) => <span key={r} className="docs-radius-dot" style={{ borderRadius: r }} />)}</Inline> },
  { id: 'elevation', title: 'Elevation', group: '파운데이션', order: 4, description: '다크 UI에서는 그림자보다 표면 톤과 1px 선으로 위계를 만들어요. 그림자는 떠 있는 레이어에만.', body: () => <ElevationPage />, preview: () => <div className="docs-elev-preview" /> },
  { id: 'spacing', title: 'Spacing & Size', group: '파운데이션', order: 5, description: 'spacing(s-4 ~ s-32)과 컨트롤 높이(24 ~ 48), 아이콘 크기, 앱 셸 치수.', body: () => <SpacingPage />, preview: () => <Inline gap={4} align="end">{[24, 28, 32, 40, 48].map((h) => <span key={h} className="docs-size-bar" style={{ height: h }} />)}</Inline> },
  { id: 'motion', title: 'Motion', group: '파운데이션', order: 6, description: 'fast 120 · base 200 · slow 320ms. 들어올 때 standard, 나갈 때 exit 곡선.', body: () => <MotionPage />, preview: () => <span className="docs-motion-dot" /> },

  // 레이아웃 & 텍스트
  {
    id: 'stack', title: 'VStack · HStack', group: '레이아웃 & 텍스트', order: 1,
    description: '간격 토큰으로 세로(VStack) · 가로(HStack) 배치. margin 대신 gap으로 간격을 주면 컴포넌트가 바깥 여백을 갖지 않아 어디에나 끼워 넣기 쉬워요. Stack · Inline은 같은 컴포넌트의 다른 이름이에요.',
    importCode: imp('VStack, HStack'),
    preview: () => <HStack gap={4}><VStack gap={4}><span className="docs-block" /><span className="docs-block" /></VStack><span className="docs-block" /></HStack>,
    examples: [
      { title: 'VStack · 세로로 쌓기', description: 'gap은 spacing 토큰 값(4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 24 · 32)만 받아요.', code: `<VStack gap={12}>\n  <Text variant="s2">섹션 제목</Text>\n  <Text tone="secondary">본문…</Text>\n</VStack>`, render: () => <VStack gap={12}><Text variant="s2">섹션 제목</Text><Text tone="secondary">제목과 본문 사이는 s-12. 섹션 사이는 s-32를 권장해요.</Text></VStack> },
      { title: 'HStack · 가로로 나열 · 줄바꿈', code: `<HStack gap={8} wrap>\n  <Tag>디자인</Tag> …\n</HStack>`, render: () => <HStack gap={8} wrap>{['디자인', '리서치', '온보딩', '문서', '공유됨'].map((t) => <Tag key={t}>{t}</Tag>)}</HStack> },
      { title: '조합 · 양 끝 정렬', description: 'HStack justify="space-between" 안에 VStack을 넣으면 목록 행 · 툴바를 바로 만들 수 있어요.', code: `<HStack justify="space-between">\n  <VStack gap={2}>…</VStack>\n  <HStack gap={8}>\n    <Button variant="secondary">취소</Button>\n    <Button>저장</Button>\n  </HStack>\n</HStack>`, render: () => <HStack justify="space-between" style={{ width: 480 }}><VStack gap={4}><Text variant="b4">알림 설정</Text><Text variant="c1" tone="tertiary">변경 사항은 바로 적용돼요</Text></VStack><HStack gap={8}><Button size="sm" variant="secondary">취소</Button><Button size="sm">저장</Button></HStack></HStack> },
    ],
    props: [
      { name: 'gap', type: '0 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32', default: '8', description: '아이템 사이 간격 (var(--s-*))' },
      { name: 'align · justify', type: 'CSS align-items · justify-content', description: 'HStack의 align 기본값은 center' },
      { name: 'wrap', type: 'boolean', default: 'false', description: 'HStack 전용 — 넘치면 줄바꿈' },
      { name: 'as', type: 'ElementType', default: "'div'", description: '렌더할 태그 (ul, section …)' },
    ],
  },
  {
    id: 'text', title: 'Text · Heading', group: '레이아웃 & 텍스트', order: 2,
    description: 'Figma 텍스트 스타일을 그대로 쓰는 글자. variant는 스타일, tone은 색이에요.',
    importCode: imp('Text, Heading'),
    preview: () => <Stack gap={0}><Text variant="s1">Knowledge Base</Text><Text variant="c1" tone="secondary">15 Files</Text></Stack>,
    examples: [
      { title: '스타일', code: `<Heading level={3}>H3. Headline</Heading>\n<Text variant="s2">S2. Subtitle</Text>\n<Text variant="b3">B3. Body</Text>\n<Text variant="label">Label</Text>`, render: () => <Stack gap={8}><Heading level={3}>H3. Headline</Heading><Text variant="s2">S2. Subtitle</Text><Text variant="b3">B3. Body — 기본 본문</Text><Text variant="c1" tone="secondary">C1. Caption</Text><Text variant="label" tone="secondary">Label</Text></Stack> },
      { title: '톤', code: `<Text tone="secondary">…</Text>\n<Text tone="danger">…</Text>`, render: () => <Stack gap={4}>{(['primary', 'secondary', 'tertiary', 'brand', 'success', 'warning', 'danger', 'info'] as const).map((t) => <Text key={t} tone={t}>tone="{t}"</Text>)}</Stack> },
    ],
    props: [
      { name: 'variant', type: "'h1'…'h5' | 's1' | 's2' | 'b1'…'b4' | 'c1'…'c3' | 'label'", default: "'b3'", description: 'Figma Text Font 스타일' },
      { name: 'tone', type: "'primary' | 'secondary' | 'tertiary' | 'brand' | 'danger' | 'success' | 'warning' | 'info' | 'inherit'", default: "'primary'", description: '글자 색 (semantic 토큰)' },
      { name: 'truncate', type: 'boolean', description: '한 줄로 자르고 … 표시' },
      { name: 'level', type: '1 | 2 | 3 | 4 | 5', default: '3', description: 'Heading 전용 — H1~H5' },
    ],
  },

  // 버튼 & 링크
  {
    id: 'button', title: 'Button', group: '버튼 & 링크', order: 1, figma: 'Button',
    description: '행동을 실행하는 버튼. 한 화면에 Primary는 하나만 두고, 나머지는 Secondary · Ghost로 위계를 나눠요. 앞뒤 아이콘을 넣을 수 있어요.',
    importCode: imp('Button'),
    preview: () => <Button leadingIcon={<Plus />} trailingIcon={<ChevronDown />}>새로 만들기</Button>,
    examples: [
      { title: '종류', description: 'Primary는 주 행동, Secondary는 보조, Soft는 테두리 없는 보조(색을 정할 수 있음), Ghost는 툴바처럼 많이 늘어선 곳, Danger는 지우기 같은 되돌리기 어려운 행동.', code: `<Button variant="primary">저장</Button>\n<Button variant="secondary">취소</Button>\n<Button variant="soft">보관</Button>\n<Button variant="ghost">더 보기</Button>\n<Button variant="danger">삭제</Button>`, render: () => <Inline gap={8} wrap><Button>저장</Button><Button variant="secondary">취소</Button><Button variant="soft">보관</Button><Button variant="ghost">더 보기</Button><Button variant="danger">삭제</Button></Inline> },
      { title: '앞뒤 아이콘', description: 'Figma의 Leading · Trailing icon과 같아요. 아이콘은 lucide-react를 그대로 넘기면 16px로 맞춰져요.', code: `<Button leadingIcon={<Plus />} trailingIcon={<ChevronDown />}>\n  새로 만들기\n</Button>`, render: () => <Inline gap={8} wrap><Button leadingIcon={<Plus />} trailingIcon={<ChevronDown />}>새로 만들기</Button><Button variant="secondary" leadingIcon={<Upload />}>업로드</Button><Button variant="ghost" trailingIcon={<ChevronDown />}>정렬</Button><Button variant="danger" leadingIcon={<Trash2 />}>삭제</Button></Inline> },
      { title: '크기', code: `<Button size="sm">sm 28</Button>\n<Button size="md">md 32</Button>\n<Button size="lg">lg 40</Button>`, render: () => <Inline gap={8} align="center"><Button size="sm">sm 28</Button><Button size="md">md 32</Button><Button size="lg">lg 40</Button></Inline> },
      { title: '처리 중 · 비활성', code: `<Button loading>저장 중</Button>\n<Button disabled>비활성</Button>`, render: () => <Inline gap={8}><Button loading>저장 중</Button><Button variant="secondary" disabled>비활성</Button></Inline> },
      {
        title: 'Secondary 배경', description: 'Secondary는 기본으로 배경 없이 테두리만 있어요. background로 쉬는 상태의 색을 정하면 hover · pressed는 그대로 state 색이에요 (Figma: Background). 앱 전체는 CSS 변수 --ult-button-bg (Soft에도 적용).',
        code: `<Button variant="secondary">기본</Button>\n<Button variant="secondary" background="var(--color-bg-surface-2)">surface-2</Button>\n<Button variant="secondary" background="var(--color-brand-tint)">brand-tint</Button>`,
        render: () => <Inline gap={8} wrap><Button variant="secondary">기본</Button><Button variant="secondary" background="var(--color-bg-surface-2)">surface-2</Button><Button variant="secondary" background="var(--color-brand-tint)">brand-tint</Button></Inline>,
      },
      {
        title: 'Soft (채우기만)', description: '테두리 없이 채우기만 있는 버튼이에요. 기본은 bg/surface-3, background로 색을 바꾸면 hover · pressed는 그 색에 글자색을 6% · 12% 섞어요 (Figma: Variant=Soft, Background 레이어 채우기).',
        code: `<Button variant="soft">기본</Button>\n<Button variant="soft" background="var(--color-brand-bg)">brand-bg</Button>\n<Button variant="soft" background="var(--color-feedback-success-bg)">success-bg</Button>`,
        render: () => <Inline gap={8} wrap><Button variant="soft" leadingIcon={<Plus />}>기본</Button><Button variant="soft" background="var(--color-brand-bg)">brand-bg</Button><Button variant="soft" background="var(--color-feedback-success-bg)">success-bg</Button></Inline>,
      },
    ],
    props: [
      { name: 'variant', type: "'primary' | 'secondary' | 'soft' | 'ghost' | 'danger'", default: "'primary'", description: 'Figma Variant' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '높이 28 · 32 · 40' },
      { name: 'leadingIcon', type: 'ReactNode', description: '라벨 앞 아이콘' },
      { name: 'trailingIcon', type: 'ReactNode', description: '라벨 뒤 아이콘' },
      { name: 'loading', type: 'boolean', description: '스피너 표시 + 클릭 막음 (aria-busy)' },
      { name: 'fullWidth', type: 'boolean', description: '부모 폭 채우기' },
      { name: 'background', type: 'string', default: '—', description: 'CSS 색 — Secondary: 쉬는 상태 배경 (기본 없음), Soft: 채우기 색 (기본 bg/surface-3)' },
      { name: '…button', type: 'ButtonHTMLAttributes', description: 'onClick, disabled, type 등' },
    ],
  },
  {
    id: 'icon-button', title: 'IconButton', group: '버튼 & 링크', order: 2, figma: 'Icon Button',
    description: '아이콘만 있는 버튼 (레일, 툴바, 패널 헤더). 글자가 없으니 aria-label이 꼭 필요해요.',
    importCode: imp('IconButton'),
    preview: () => <Inline gap={4}><IconButton icon={<Plus />} aria-label="추가" /><IconButton icon={<Settings />} aria-label="설정" selected /><IconButton icon={<Search />} aria-label="검색" variant="secondary" /></Inline>,
    examples: [
      { title: '종류 · 선택', code: `<IconButton icon={<Plus />} aria-label="추가" />\n<IconButton icon={<Settings />} aria-label="설정" selected />\n<IconButton variant="secondary" icon={<Search />} aria-label="검색" />\n<IconButton variant="secondary" background="var(--color-bg-surface-2)" … />`, render: () => <Inline gap={8}><IconButton icon={<Plus />} aria-label="추가" /><IconButton icon={<Settings />} aria-label="설정" selected /><IconButton variant="secondary" icon={<Search />} aria-label="검색" /><IconButton variant="secondary" background="var(--color-bg-surface-2)" icon={<Search />} aria-label="검색" /></Inline> },
      { title: '크기', description: 'lg는 아이콘 레일용 — radius/lg + 20px 아이콘.', code: `<IconButton size="sm" … />\n<IconButton size="md" … />\n<IconButton size="lg" … />`, render: () => <Inline gap={8}><IconButton size="sm" icon={<Folder />} aria-label="폴더" /><IconButton size="md" icon={<Folder />} aria-label="폴더" /><IconButton size="lg" icon={<Folder />} aria-label="폴더" selected /></Inline> },
    ],
    props: [
      { name: 'icon', type: 'ReactNode', description: '아이콘 (필수)' },
      { name: 'aria-label', type: 'string', description: '접근성 이름 (필수)' },
      { name: 'variant', type: "'ghost' | 'secondary'", default: "'ghost'", description: 'Figma Variant' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '28 · 32 · 40' },
      { name: 'selected', type: 'boolean', description: '선택 상태 — 넘기면 aria-pressed로 노출' },
      { name: 'background', type: 'string', default: '없음', description: 'Secondary 배경 (CSS 색) — 기본은 테두리만' },
    ],
  },

  // 텍스트 입력
  {
    id: 'input', title: 'Input · Field', group: '텍스트 입력', order: 1, figma: 'Input',
    description: 'Field가 라벨 · 도움말 · 오류를 입력에 자동으로 연결해요 (id, aria-describedby, invalid). 검색 바는 leadingIcon을 넣어서.',
    importCode: imp('Field, Input'),
    preview: () => <div style={{ width: 200 }}><Input leadingIcon={<Search />} placeholder="Search…" /></div>,
    examples: [
      { title: '라벨 · 도움말', code: `<Field label="폴더 이름" helper="나중에 바꿀 수 있어요">\n  <Input placeholder="예: Onboarding" />\n</Field>`, render: () => <div style={{ width: 280 }}><Field label="폴더 이름" helper="나중에 바꿀 수 있어요"><Input placeholder="예: Onboarding" /></Field></div> },
      { title: '오류', description: 'error를 주면 테두리 · 메시지가 danger 색이 되고 메시지는 role="alert"로 읽혀요.', code: `<Field label="이메일" error="올바른 이메일 형식이 아니에요">\n  <Input defaultValue="kevin@mail" />\n</Field>`, render: () => <div style={{ width: 280 }}><Field label="이메일" error="올바른 이메일 형식이 아니에요"><Input defaultValue="kevin@mail" /></Field></div> },
      { title: '검색 · 크기', code: `<Input leadingIcon={<Search />} placeholder="Search…" />\n<Input size="lg" placeholder="lg 40" />`, render: () => <Stack gap={8} style={{ width: 280 }}><Input leadingIcon={<Search />} placeholder="Search…" /><Input size="lg" placeholder="lg 40" /><Input disabled placeholder="비활성" /></Stack> },
      {
        title: '배경 없음 (filled={false})', description: '배경을 빼고 테두리만 남겨요 (hover · focus에도 배경 없음). 패널 · 인스펙터처럼 바탕색이 있는 곳에서 덜 무겁게 쓸 때. 모든 입력 컴포넌트(Textarea · Select · SearchInput · NumberStepper · DragValue …)가 같은 prop을 받아요.',
        code: `<Input filled={false} placeholder="이름" />\n<SearchInput filled={false} hotkey="mod+k" hotkeyBackground="none" />\n<NativeSelect filled={false}>…</NativeSelect>`,
        render: () => (
          <Stack gap={8} style={{ width: 280, padding: 16, borderRadius: 'var(--radius-lg)', background: 'var(--color-bg-sidebar)' }}>
            <Input filled={false} placeholder="이름" />
            <SearchInput filled={false} hotkey="mod+shift+u" hotkeyBackground="none" aria-label="검색" />
            <NativeSelect filled={false} aria-label="정렬" defaultValue="name"><option value="name">이름순</option><option value="date">최근 수정순</option></NativeSelect>
          </Stack>
        ),
      },
      { title: '바깥에서 포커스 주기 (ref · id)', description: 'Input · Textarea · SearchInput · NumberStepper · Combobox · DragValue는 ref와 id를 실제 <input>에 넘겨요. 단축키 · "찾기" 버튼에서 바로 포커스를 줄 수 있어요.', code: `const find = useRef<HTMLInputElement>(null);\n\n<Input id="replace-find" ref={find} />\n<Button onClick={() => find.current?.focus()}>입력칸으로</Button>\n// 또는 document.getElementById('replace-find')?.focus()`, render: () => <FocusInputDemo /> },
    ],
    props: [
      { name: 'Field.label · helper · error', type: 'ReactNode', description: 'error가 있으면 helper 대신 보이고 Error 상태' },
      { name: 'size', type: "'md' | 'lg'", default: "'md'", description: '높이 32 · 40' },
      { name: 'leadingIcon', type: 'ReactNode', description: '앞 아이콘' },
      { name: 'trailing', type: 'ReactNode', description: '뒤 요소 (단위 · 버튼)' },
      { name: 'invalid', type: 'boolean', description: 'Field 밖에서 직접 오류 표시할 때' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'textarea', title: 'Textarea', group: '텍스트 입력', order: 2, figma: 'Textarea',
    description: '여러 줄 입력. 최소 높이 96, 세로로만 늘릴 수 있어요.',
    importCode: imp('Field, Textarea'),
    preview: () => <div style={{ width: 200 }}><Textarea rows={2} placeholder="메모…" /></div>,
    examples: [
      { title: '기본', code: `<Field label="설명" helper="팀원에게 보여요">\n  <Textarea placeholder="이 폴더에 대해…" />\n</Field>`, render: () => <div style={{ width: 320 }}><Field label="설명" helper="팀원에게 보여요"><Textarea placeholder="이 폴더에 대해…" /></Field></div> },
    ],
    props: [
      { name: 'rows', type: 'number', default: '4', description: '처음 줄 수' },
      { name: 'invalid', type: 'boolean', description: '오류 테두리' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },

  // 선택 컨트롤
  {
    id: 'choice', title: 'Checkbox · Radio · Switch', group: '선택 컨트롤', order: 1, figma: 'Checkbox · Radio · Switch',
    description: '여러 개 고르기는 Checkbox, 하나만 고르기는 Radio, 바로 적용되는 켜기/끄기는 Switch. 네이티브 input 위에 그려서 폼 · 키보드가 그대로 동작해요.',
    importCode: imp('Checkbox, Radio, Switch'),
    preview: () => <Inline gap={12}><Checkbox defaultChecked aria-label="체크" /><Radio defaultChecked aria-label="라디오" /><Switch defaultChecked aria-label="스위치" /></Inline>,
    examples: [
      { title: 'Checkbox', code: `<Checkbox label="모두 선택" indeterminate />\n<Checkbox label="PDF" defaultChecked />\n<Checkbox label="이미지" />`, render: () => <Stack gap={8}><Checkbox label="모두 선택" indeterminate /><Checkbox label="PDF" defaultChecked /><Checkbox label="이미지" /><Checkbox label="비활성" disabled /></Stack> },
      { title: 'Radio', code: `<Radio name="sort" label="이름순" defaultChecked />\n<Radio name="sort" label="최근 수정순" />`, render: () => <Stack gap={8}><Radio name="sort" label="이름순" defaultChecked /><Radio name="sort" label="최근 수정순" /><Radio name="sort" label="크기순" /></Stack> },
      { title: 'Switch', code: `<Switch label="알림 받기" defaultChecked />`, render: () => <Stack gap={8}><Switch label="알림 받기" defaultChecked /><Switch label="공개 링크" /></Stack> },
    ],
    props: [
      { name: 'label', type: 'ReactNode', description: '오른쪽 라벨 (없으면 aria-label을 주세요)' },
      { name: 'indeterminate', type: 'boolean', description: 'Checkbox 전용 — 일부 선택' },
      { name: '…input', type: 'InputHTMLAttributes', description: 'checked, defaultChecked, onChange, name, disabled' },
    ],
  },
  {
    id: 'select', title: 'Select', group: '선택 컨트롤', order: 2, figma: 'Select',
    description: '브라우저 기본 select에 Ultima 스타일을 입힌 것 (NativeSelect). 펼친 목록도 Chrome · Edge(135+)에선 Menu와 같은 모양(체크 · hover)이고, Safari · Firefox에선 OS 기본 목록이에요. 모든 브라우저에서 같은 모양 · 검색 · 다중 선택이 필요하면 SelectMenu · Combobox · MultiSelect.',
    importCode: imp('Field, NativeSelect'),
    preview: () => <div style={{ width: 200 }}><NativeSelect defaultValue="general"><option value="general">General Knowledge</option></NativeSelect></div>,
    examples: [
      { title: '기본', code: `<Field label="폴더">\n  <NativeSelect defaultValue="general">\n    <option value="general">General Knowledge</option>\n    <option value="onboarding">Onboarding</option>\n  </NativeSelect>\n</Field>`, render: () => <div style={{ width: 240 }}><Field label="폴더"><NativeSelect defaultValue="general"><option value="general">General Knowledge</option><option value="onboarding">Onboarding</option><option value="docs">Documents</option></NativeSelect></Field></div> },
    ],
    props: [
      { name: 'size', type: "'md' | 'lg'", default: "'md'", description: '높이 32 · 40' },
      { name: 'invalid', type: 'boolean', description: '오류 테두리' },
      { name: '…select', type: 'SelectHTMLAttributes', description: 'value, defaultValue, onChange, disabled' },
      { name: 'filled', type: 'boolean', default: 'true', description: 'false = 배경 없이 테두리만 (hover · focus · 열림에도)' },
    ],
  },
  {
    id: 'chip', title: 'Chip', group: '선택 컨트롤', order: 3, figma: 'Chip',
    description: '필터처럼 켜고 끄는 칩. 선택되면 중립 채움(state/selected)과 체크가 붙고 aria-pressed로 상태를 알려요.',
    importCode: imp('Chip'),
    preview: () => <Inline gap={6}><Chip selected>문서</Chip><Chip>PDF</Chip></Inline>,
    examples: [{ title: '필터', code: `const [on, setOn] = useState(['문서'])\n<Chip selected={on.includes('문서')} onClick={…}>문서</Chip>`, render: () => <ChipsDemo /> }],
    props: [
      { name: 'selected', type: 'boolean', default: 'false', description: '선택 상태' },
      { name: 'icon', type: 'ReactNode', description: '선택 전 앞 아이콘' },
    ],
  },

  // 메뉴 & 오버레이
  {
    id: 'menu', title: 'Menu', group: '메뉴 & 오버레이', order: 1, figma: 'Menu · Menu Item',
    description: '팝오버 안의 항목 목록. ↑ ↓ Home End로 이동해요. 지금은 목록 자체이고, 버튼에 붙여 여닫는 DropdownMenu는 로드맵 3단계예요.',
    importCode: imp('Menu, MenuItem, MenuSeparator'),
    preview: () => <Menu width={170}><MenuItem icon={<FolderOpen />}>열기</MenuItem><MenuItem icon={<Copy />} selected>복제</MenuItem></Menu>,
    examples: [
      { title: '아이콘 · 단축키 · 선택 · 비활성', code: `<Menu aria-label="폴더 메뉴">\n  <MenuItem icon={<FolderOpen />}>열기</MenuItem>\n  <MenuItem icon={<Pencil />} hint="F2">이름 바꾸기</MenuItem>\n  <MenuSeparator />\n  <MenuItem selected={view === 'grid'}>그리드로 보기</MenuItem>\n  <MenuItem disabled>보관</MenuItem>\n</Menu>`, render: () => <MenuDemo /> },
      { title: '하위 메뉴 (SubMenu)', description: '→ · Enter · 마우스 150ms로 열고 ← · Esc로 닫아요. 자세한 건 SubMenu 페이지.', code: `<Menu>\n  <MenuItem>새 문서</MenuItem>\n  <SubMenu label="가져오기" icon={<FolderInput />}>\n    <MenuItem>Markdown 파일</MenuItem>\n  </SubMenu>\n</Menu>`, render: () => <div style={{ height: 240 }}><SubMenuDemo /></div> },
    ],
    props: [
      { name: 'Menu.width', type: 'number | string', default: '220', description: '메뉴 폭' },
      { name: 'MenuItem.icon', type: 'ReactNode', description: '앞 아이콘' },
      { name: 'MenuItem.hint', type: 'ReactNode', description: '오른쪽 보조 텍스트 (단축키)' },
      { name: 'MenuItem.selected', type: 'boolean', description: '넘기면 menuitemcheckbox + 체크 표시' },
    ],
  },

  // 라벨 & 배지
  {
    id: 'badge', title: 'Badge', group: '라벨 & 배지', order: 1, figma: 'Badge',
    description: '개수를 보여주는 작은 배지 (트리 아이템 카운트, 알림 수). max를 넘으면 99+처럼 줄여요.',
    importCode: imp('Badge'),
    preview: () => <Inline gap={6}><Badge count={10} /><Badge count={3} variant="brand" /><Badge count={120} variant="danger" /></Inline>,
    examples: [{ title: '종류', code: `<Badge count={10} />\n<Badge count={3} variant="brand" />\n<Badge count={120} variant="danger" />`, render: () => <Inline gap={8}><Badge count={10} /><Badge count={3} variant="brand" /><Badge count={120} variant="danger" /></Inline> }],
    props: [
      { name: 'count', type: 'number', description: '숫자' },
      { name: 'max', type: 'number', default: '99', description: '넘으면 `max+`' },
      { name: 'variant', type: "'neutral' | 'brand' | 'danger'", default: "'neutral'", description: 'Figma Variant' },
    ],
  },
  {
    id: 'tag', title: 'Tag', group: '라벨 & 배지', order: 2, figma: 'Tag',
    description: '상태나 분류를 붙이는 라벨. 6가지 색은 feedback 토큰을 써서 라이트/다크 모두 대비가 맞아요.',
    importCode: imp('Tag'),
    preview: () => <Inline gap={6}><Tag color="success">완료</Tag><Tag color="warning">검토</Tag></Inline>,
    examples: [
      { title: '색', code: `<Tag color="success">완료</Tag>\n<Tag color="warning">검토 중</Tag>\n<Tag color="danger">실패</Tag>`, render: () => <Inline gap={8} wrap>{([['neutral', '초안'], ['brand', '추천'], ['success', '완료'], ['warning', '검토 중'], ['danger', '실패'], ['info', '새 버전']] as const).map(([c, l]) => <Tag key={c} color={c}>{l}</Tag>)}</Inline> },
      { title: '지울 수 있는 태그', code: `<Tag color="brand" onRemove={() => remove(t)}>{t}</Tag>`, render: () => <TagsDemo /> },
    ],
    props: [
      { name: 'color', type: "'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'", default: "'neutral'", description: 'Figma Color' },
      { name: 'dot', type: 'boolean', default: 'true', description: '앞 점' },
      { name: 'onRemove', type: '() => void', description: '있으면 지우기 버튼' },
    ],
  },

  // 컨테이너
  {
    id: 'card', title: 'Card', group: '컨테이너', order: 1, figma: 'Card',
    description: 'Elevation Level 0 표면 — surface-1 + 1px 선. interactive를 주면 버튼으로 렌더되고 hover · 선택 상태가 생겨요.',
    importCode: imp('Card, CardMedia, CardText'),
    preview: () => <Card style={{ width: 130 }} padding={12}><CardMedia height={48}><Folder size={20} /></CardMedia><CardText title="Onboarding" meta="15 Files" /></Card>,
    examples: [
      { title: '폴더 카드 (선택)', description: '레퍼런스의 Folders 영역 — 카드 사이 s-16.', code: `<Card interactive selected={sel === t} onClick={() => setSel(t)}>\n  <CardMedia><Folder /></CardMedia>\n  <CardText title="Onboarding" meta="15 Files" />\n</Card>`, render: () => <CardsDemo /> },
      { title: '정보 카드', code: `<Card>\n  <Text variant="s2">저장 공간</Text>\n  …\n</Card>`, render: () => <Card style={{ width: 320 }}><Stack gap={4}><Text variant="s2">저장 공간</Text><Text tone="secondary">12.4 GB / 50 GB 사용 중</Text></Stack><Inline gap={8}><Button size="sm" variant="secondary">관리</Button><Button size="sm">업그레이드</Button></Inline></Card> },
    ],
    props: [
      { name: 'interactive', type: 'boolean', description: 'button으로 렌더 + hover 상태' },
      { name: 'selected', type: 'boolean', description: '선택 상태 (border/strong)' },
      { name: 'padding', type: '0 | 12 | 16 | 20 | 24', default: '16', description: '안쪽 여백 (spacing 토큰)' },
      { name: 'CardMedia.height', type: 'number', default: '120', description: '썸네일 높이' },
      { name: 'CardText.title · meta', type: 'ReactNode', description: '제목 · 보조 줄' },
    ],
  },
];

function SwatchPreview() {
  return (
    <Inline gap={4}>
      {['--color-bg-surface-3', '--color-action-primary', '--color-feedback-success', '--color-feedback-warning', '--color-feedback-info'].map((v) => (
        <span key={v} className="docs-swatch-dot" style={{ background: `var(${v})` }} />
      ))}
    </Inline>
  );
}

export const PAGES: DocPage[] = [...PAGES12, ...PAGES3, ...PAGES4, ...PAGES5, ...PAGES6, ...PAGES7, ...PAGES8];

export const byId = (id: string) => PAGES.find((p) => p.id === id);
export const ordered = () => GROUP_ORDER.flatMap((g) => PAGES.filter((p) => p.group === g).sort((a, b) => a.order - b.order));
