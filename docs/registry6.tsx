import { useState } from 'react';
import {
  ArrowLeftRight, Bell, Building2, ChartColumn, CreditCard, Database, Folder, House, Layers, Settings, Shield, Upload, User,
} from 'lucide-react';
import {
  AppShell, Avatar, Breadcrumb, Button, Checkbox, ErrorSummary, Field, Form, FormSection, HStack, Input, List, ListItem,
  NativeSelect, Rail, RailItem, RangeSlider, SelectMenu, SettingRow, Sidebar, Slider, Switch, Text, Textarea,
  useForm, useToast, type PickerOption,
} from '@ultima/ds';
import type { DocPage } from './registry';

const imp = (names: string) => `import { ${names} } from '@ultima/ds'`;
const won = (v: number) => `₩${v.toLocaleString('ko-KR')}`;
const mb = (v: number) => `${v} MB`;

const FOLDERS: PickerOption[] = [
  { value: 'gk', label: 'General Knowledge', icon: <Folder /> },
  { value: 'onb', label: 'Onboarding', icon: <Folder /> },
  { value: 'res', label: 'Research', icon: <Folder /> },
];
const ROLES: PickerOption[] = [
  { value: 'viewer', label: '보기만' },
  { value: 'editor', label: '편집' },
  { value: 'admin', label: '관리자' },
];

// ───────────────────────────────────────── Slider 데모
function SliderBasic() {
  const [v, setV] = useState(40);
  return <div style={{ width: 320 }}><Field label="볼륨" helper="← → 로 1씩, PageUp/Down으로 10씩"><Slider value={v} onChange={setV} showValue /></Field></div>;
}
function SliderMarks() {
  const [v, setV] = useState(50);
  return <div style={{ width: 320 }}><Field label="최대 업로드 크기"><Slider value={v} onChange={setV} step={5} format={mb} showValue marks={[0, 25, 50, 75, 100]} /></Field></div>;
}
function RangeDemo() {
  const [v, setV] = useState<[number, number]>([20000, 60000]);
  return (
    <div style={{ width: 360 }}>
      <Field label="가격" helper="두 손잡이는 서로 넘지 못해요 (최소 간격 5,000원)">
        <RangeSlider value={v} onChange={setV} min={0} max={100000} step={1000} minDistance={5000} format={won} showValue thumbLabels={['최소 가격', '최대 가격']} />
      </Field>
    </div>
  );
}

// ───────────────────────────────────────── Form 검증 데모
function InviteForm() {
  const { toast } = useToast();
  const form = useForm({
    initial: { name: '', email: '', role: null as string | null, bio: '', agree: false },
    rules: {
      name: { required: '이름을 입력해 주세요', minLength: { value: 2, message: '이름은 2자 이상이에요' } },
      email: { required: '이메일을 입력해 주세요', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '이메일 형식이 아니에요 (예: name@team.com)' } },
      role: { required: '역할을 골라 주세요' },
      bio: { maxLength: { value: 80, message: '80자 이하로 써 주세요' } },
      agree: { required: '초대 정책에 동의해 주세요' },
    },
    onSubmit: (v) => { toast({ tone: 'success', title: `${v.name}님을 초대했어요`, description: v.email }); form.reset(); },
  });
  return (
    <div style={{ width: 420 }}>
      <Form onSubmit={form.handleSubmit}>
        <ErrorSummary {...form.summaryProps()} />
        <Field label="이름" {...form.fieldProps('name')}><Input placeholder="김하늘" autoComplete="off" {...form.field('name')} /></Field>
        <Field label="이메일" {...form.fieldProps('email')}><Input type="email" placeholder="name@team.com" autoComplete="off" {...form.field('email')} /></Field>
        <Field label="역할" {...form.fieldProps('role')}><SelectMenu options={ROLES} placeholder="역할 선택" {...form.field('role')} /></Field>
        <Field label="메시지" optional helper={`${form.values.bio.length} / 80`} {...form.fieldProps('bio')}><Textarea rows={3} placeholder="함께 일하게 돼서 반가워요" {...form.field('bio')} /></Field>
        <Field error={form.errors.agree}><Checkbox label="초대 정책에 동의해요" {...form.check('agree')} /></Field>
        <HStack gap={8} justify="flex-end">
          <Button variant="secondary" onClick={() => form.reset()}>초기화</Button>
          <Button type="submit">초대 보내기</Button>
        </HStack>
      </Form>
    </div>
  );
}

// ───────────────────────────────────────── FormSection · SettingRow 데모
function SectionDemo() {
  return (
    <div style={{ width: 480 }}>
      <Form onSubmit={(e) => e.preventDefault()}>
        <FormSection title="워크스페이스" description="팀원 모두에게 보이는 이름과 주소예요.">
          <Field label="이름" required><Input defaultValue="Ultima Design" /></Field>
          <Field label="주소" helper="ultima.app/ 뒤에 붙어요"><Input defaultValue="ultima-design" /></Field>
        </FormSection>
        <FormSection title="지역">
          <Field label="시간대"><NativeSelect defaultValue="seoul"><option value="seoul">서울 (GMT+9)</option><option value="tokyo">도쿄 (GMT+9)</option></NativeSelect></Field>
        </FormSection>
      </Form>
    </div>
  );
}
function RowsDemo() {
  const [folder, setFolder] = useState<string | null>('gk');
  const [size, setSize] = useState(50);
  return (
    <div style={{ width: 560 }}>
      <SettingRow title="새 파일 알림" description="내 폴더에 파일이 올라오면 알려 줘요"><Switch defaultChecked /></SettingRow>
      <SettingRow title="기본 폴더" description="업로드할 때 먼저 고르는 곳"><SelectMenu className="docs-w-200" options={FOLDERS} value={folder} onChange={setFolder} /></SettingRow>
      <SettingRow title="최대 업로드 크기"><Slider value={size} onChange={setSize} step={5} format={mb} showValue /></SettingRow>
      <SettingRow title="워크스페이스 삭제" description="모든 폴더와 파일이 영구적으로 지워져요" bindLabel={false}><Button size="sm" variant="danger">삭제</Button></SettingRow>
    </div>
  );
}

// ───────────────────────────────────────── Settings 템플릿
const NAV = [
  { id: 'profile', label: '프로필', icon: <User /> },
  { id: 'notify', label: '알림', icon: <Bell /> },
  { id: 'workspace', label: '워크스페이스', icon: <Building2 /> },
  { id: 'upload', label: '업로드', icon: <Upload /> },
  { id: 'security', label: '보안', icon: <Shield /> },
  { id: 'billing', label: '결제', icon: <CreditCard /> },
];

export function SettingsTemplate({ height = 720 }: { height?: number }) {
  const { toast } = useToast();
  const [nav, setNav] = useState('profile');
  const form = useForm({
    initial: { name: '김하늘', email: 'haneul@ultima.app', newFile: true, mention: true, weekly: false, maxUpload: 50, folder: 'gk' as string | null },
    rules: {
      name: { required: '이름을 입력해 주세요' },
      email: { required: '이메일을 입력해 주세요', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '이메일 형식이 아니에요' } },
    },
    onSubmit: (v) => { toast({ tone: 'success', title: '설정을 저장했어요' }); form.reset(v); },
  });
  const go = (id: string) => {
    setNav(id);
    document.getElementById(`settings-${id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const current = NAV.find((n) => n.id === nav)!;
  return (
    <AppShell
      style={{ height }}
      rail={
        <Rail logo={<span className="docs-kb-logo"><Layers size={16} /></span>}>
          <RailItem icon={<House />} label="홈" />
          <RailItem icon={<Database />} label="지식 베이스" />
          <RailItem icon={<ArrowLeftRight />} label="연동" />
          <RailItem icon={<ChartColumn />} label="통계" />
          <RailItem icon={<Settings />} label="설정" selected />
        </Rail>
      }
      sidebar={
        <Sidebar title="Settings">
          <List aria-label="설정 메뉴">
            {NAV.map((n) => <ListItem key={n.id} leading={n.icon} title={n.label} selected={nav === n.id} onClick={() => go(n.id)} />)}
          </List>
        </Sidebar>
      }
      header={<Breadcrumb items={[{ label: 'Settings', onClick: () => go('profile') }, { label: current.label }]} />}
    >
      <Form className="docs-settings" onSubmit={form.handleSubmit}>
        <FormSection id="settings-profile" title="프로필" description="팀원에게 보이는 이름과 사진이에요.">
          <HStack gap={16}>
            <Avatar size="xl" name={form.values.name || '?'} />
            <Button size="sm" variant="secondary" type="button">사진 바꾸기</Button>
          </HStack>
          <Field label="이름" {...form.fieldProps('name')}><Input {...form.field('name')} /></Field>
          <Field label="이메일" {...form.fieldProps('email')}><Input type="email" {...form.field('email')} /></Field>
        </FormSection>
        <FormSection id="settings-notify" title="알림" description="받고 싶은 알림만 켜 두세요.">
          <SettingRow title="새 파일 알림" description="내 폴더에 파일이 올라오면 알려 줘요"><Switch {...form.check('newFile')} /></SettingRow>
          <SettingRow title="멘션" description="누군가 나를 @로 부르면"><Switch {...form.check('mention')} /></SettingRow>
          <SettingRow title="주간 요약 메일" description="월요일 아침 9시에 한 번"><Switch {...form.check('weekly')} /></SettingRow>
        </FormSection>
        <FormSection id="settings-upload" title="업로드">
          <SettingRow title="최대 업로드 크기" description="이보다 큰 파일은 막아요"><Slider min={0} max={100} step={5} format={mb} showValue {...form.field('maxUpload')} /></SettingRow>
          <SettingRow title="기본 폴더" description="업로드할 때 먼저 고르는 곳"><SelectMenu className="docs-w-200" options={FOLDERS} {...form.field('folder')} /></SettingRow>
        </FormSection>
        <FormSection id="settings-danger" title="위험 구역">
          <SettingRow title="워크스페이스 삭제" description="모든 폴더와 파일이 영구적으로 지워져요. 되돌릴 수 없어요." bindLabel={false}>
            <Button size="sm" variant="danger" type="button" onClick={() => toast({ tone: 'info', title: '데모라서 지우지 않았어요' })}>워크스페이스 삭제</Button>
          </SettingRow>
        </FormSection>
        {form.isDirty && (
          <div className="docs-savebar" role="region" aria-label="저장하지 않은 변경 사항">
            <Text variant="b3">저장하지 않은 변경 사항이 있어요</Text>
            <span style={{ flex: 1 }} />
            <Button size="sm" variant="secondary" type="button" onClick={() => form.reset()}>되돌리기</Button>
            <Button size="sm" type="submit">저장</Button>
          </div>
        )}
      </Form>
    </AppShell>
  );
}

// ───────────────────────────────────────── 페이지
export const PAGES6: DocPage[] = [
  {
    id: 'template-settings', title: 'Settings', group: '템플릿', order: 2, figma: 'Template · Settings',
    description: '설정 화면을 Form Section · Setting Row · Slider · Switch로 조립했어요. 값을 바꾸면 아래에 저장 바가 나타나고, 되돌리기로 처음 값으로 돌아가요. 이름 · 이메일을 비우고 저장해 보세요.',
    importCode: imp('AppShell, Sidebar, List, Breadcrumb, Form, FormSection, SettingRow, Field, Input, Switch, Slider, SelectMenu, useForm'),
    preview: () => <div className="docs-kb-thumb"><span /><span /><span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><i /><i /><i /></span></div>,
    examples: [{
      title: '전체 화면 (1280 × 720 기준)',
      code: `const form = useForm({ initial: { name, email, newFile: true, maxUpload: 50, … }, rules, onSubmit })\n<Form onSubmit={form.handleSubmit}>\n  <FormSection title="프로필">\n    <Field label="이름" {...form.fieldProps('name')}><Input {...form.field('name')} /></Field>\n  </FormSection>\n  <FormSection title="알림">\n    <SettingRow title="새 파일 알림"><Switch {...form.check('newFile')} /></SettingRow>\n  </FormSection>\n  {form.isDirty && <SaveBar … />}\n</Form>`,
      render: () => <div className="docs-kb-frame"><SettingsTemplate /></div>,
    }],
  },
  {
    id: 'slider', title: 'Slider · RangeSlider', group: '선택 컨트롤', order: 30, figma: 'Slider · Range Slider',
    description: '값 하나 또는 범위를 끌어서 고르기. track 4 · thumb 16, 아무 곳이나 누르면 그 자리로 옮겨 가요. ← → · PageUp/Down · Home/End.',
    importCode: imp('Slider, RangeSlider'),
    preview: () => <div style={{ width: 180 }}><Slider defaultValue={60} aria-label="미리보기" /></div>,
    examples: [
      { title: '기본 · 값 표시', code: `<Field label="볼륨">\n  <Slider value={v} onChange={setV} showValue />\n</Field>`, render: () => <SliderBasic /> },
      { title: '단위 · 눈금', description: 'format이 aria-valuetext · 값 · 눈금 글자에 함께 쓰여요.', code: `<Slider value={v} onChange={setV} step={5}\n  format={(v) => \`\${v} MB\`} showValue marks={[0, 25, 50, 75, 100]} />`, render: () => <SliderMarks /> },
      { title: '범위', code: `<RangeSlider value={range} onChange={setRange}\n  min={0} max={100000} step={1000} minDistance={5000}\n  format={won} showValue thumbLabels={['최소 가격', '최대 가격']} />`, render: () => <RangeDemo /> },
      { title: '비활성', code: `<Slider defaultValue={30} disabled />`, render: () => <div style={{ width: 320 }}><Slider defaultValue={30} disabled aria-label="비활성 예시" /></div> },
    ],
    props: [
      { name: 'value · defaultValue · onChange', type: 'number | [number, number]', description: '제어 / 비제어' },
      { name: 'min · max · step', type: 'number', default: '0 · 100 · 1', description: 'PageUp/Down은 step × 10' },
      { name: 'format', type: '(v) => string', description: 'aria-valuetext · showValue · 눈금 글자' },
      { name: 'showValue', type: 'boolean', description: '오른쪽에 값 (폭 40, gap 12)' },
      { name: 'marks', type: '(number | { value, label })[]', description: '아래 눈금 라벨' },
      { name: 'minDistance', type: 'number', default: '0', description: 'RangeSlider — 두 값 사이 최소 간격' },
      { name: 'thumbLabels', type: '[string, string]', default: "['최솟값', '최댓값']", description: 'RangeSlider — 각 손잡이 이름' },
    ],
  },
  {
    id: 'form', title: 'Form 검증', group: '텍스트 입력', order: 30, figma: 'Field (Required) · Error Summary',
    description: 'useForm으로 값 · 규칙 · 오류를 한곳에서. 오류는 칸을 벗어난 뒤(blur)부터 보이고, 그다음엔 입력할 때마다 다시 검사해요. 제출하면 전부 검사하고 위 요약 상자로 포커스가 가요 — 요약의 항목을 누르면 그 칸으로 이동해요.',
    importCode: imp('Form, Field, ErrorSummary, useForm'),
    preview: () => <div style={{ width: 200 }}><Field label="이메일" required error="이메일을 입력해 주세요"><Input aria-label="미리보기" /></Field></div>,
    examples: [{
      title: '팀원 초대',
      description: '아무것도 입력하지 않고 "초대 보내기"를 눌러 보세요.',
      code: `const form = useForm({\n  initial: { name: '', email: '', role: null, agree: false },\n  rules: {\n    name: { required: '이름을 입력해 주세요', minLength: { value: 2, message: '…' } },\n    email: { required: '…', pattern: { value: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/, message: '…' } },\n    agree: { required: '초대 정책에 동의해 주세요' },\n  },\n  onSubmit: invite,\n})\n\n<Form onSubmit={form.handleSubmit}>\n  <ErrorSummary {...form.summaryProps()} />\n  <Field label="이메일" {...form.fieldProps('email')}>\n    <Input {...form.field('email')} />\n  </Field>\n  <Checkbox label="…" {...form.check('agree')} />\n  <Button type="submit">초대 보내기</Button>\n</Form>`,
      render: () => <InviteForm />,
    }],
    props: [
      { name: 'Field.required · optional', type: 'boolean', description: '라벨 뒤 " *"(aria-required) · "(선택)"' },
      { name: 'Field.error', type: 'ReactNode', description: '앞에 circle-alert 14, role="alert"' },
      { name: 'useForm({ initial, rules, onSubmit })', type: 'hook', description: 'values · errors · isDirty · field() · check() · fieldProps() · summaryProps() · handleSubmit · reset' },
      { name: 'rules[name]', type: '{ required, minLength, maxLength, pattern, validate }', description: '메시지가 곧 오류 글자. 비어 있으면 required만 봐요' },
      { name: 'field(name)', type: 'props', description: 'Input · Textarea · NativeSelect · SelectMenu · Slider · TagInput에 펼쳐 넣기' },
      { name: 'check(name)', type: 'props', description: 'Switch · Checkbox에 펼쳐 넣기' },
      { name: 'ErrorSummary.errors', type: '{ id, message }[]', description: '비면 안 그려요. 항목 = 그 칸으로 가는 링크' },
    ],
  },
  {
    id: 'form-section', title: 'FormSection · SettingRow', group: '컨테이너', order: 30, figma: 'Form Section · Setting Row',
    description: '폼을 묶는 제목 단위(FormSection)와 설정 화면의 한 줄(SettingRow). SettingRow는 제목 · 설명을 오른쪽 컨트롤의 이름 · 설명으로 이어 줘요.',
    importCode: imp('FormSection, SettingRow'),
    preview: () => <div style={{ width: 200 }}><SettingRow title="알림"><Switch defaultChecked aria-label="미리보기" /></SettingRow></div>,
    examples: [
      { title: 'FormSection', description: '제목 S2 + 설명 + 필드 사이 16, 섹션 사이 32.', code: `<Form>\n  <FormSection title="워크스페이스" description="…">\n    <Field label="이름" required><Input /></Field>\n  </FormSection>\n  <FormSection title="지역">…</FormSection>\n</Form>`, render: () => <SectionDemo /> },
      { title: 'SettingRow', description: '버튼처럼 자기 글자가 이름인 컨트롤은 bindLabel={false}.', code: `<SettingRow title="새 파일 알림" description="…">\n  <Switch defaultChecked />\n</SettingRow>\n<SettingRow title="워크스페이스 삭제" bindLabel={false}>\n  <Button variant="danger">삭제</Button>\n</SettingRow>`, render: () => <RowsDemo /> },
    ],
    props: [
      { name: 'FormSection.title · description · actions', type: 'ReactNode', description: '제목 · 설명 · 오른쪽 버튼' },
      { name: 'SettingRow.title · description', type: 'ReactNode', description: '왼쪽 글자 (B4 · C1)' },
      { name: 'SettingRow.bindLabel', type: 'boolean', default: 'true', description: '컨트롤에 aria-labelledby · describedby 연결' },
    ],
  },
];

