import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Moon, Search, Sun } from 'lucide-react';
import { Badge, IconButton, Inline, Input, Stack, Tag, Text, highlight } from 'ultima-ds';
import { GROUP_ORDER, PAGES, byId, ordered, type DocPage } from './registry';

// ───────────────────────────────────────── 해시 라우팅: #/ · #/library · #/c/<id>
function useRoute() {
  const read = () => window.location.hash.replace(/^#/, '') || '/';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    // ?theme=light 로 링크 공유 가능. 없으면 마지막 선택 → 기본 dark
    const q = new URLSearchParams(window.location.search).get('theme');
    if (q === 'light' || q === 'dark') return q;
    try { return (localStorage.getItem('ultima-theme') as 'dark' | 'light') || 'dark'; } catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('ultima-theme', theme); } catch { /* 저장 불가 환경 */ }
  }, [theme]);
  return [theme, setTheme] as const;
}

export function App() {
  const route = useRoute();
  const [theme, setTheme] = useTheme();
  const [q, setQ] = useState('');
  const current = route.startsWith('/c/') ? byId(route.slice(3)) : undefined;

  return (
    <div className="docs-shell">
      <header className="docs-header">
        <a href="#/" className="docs-logo"><span className="docs-logo__mark" />Ultima</a>
        <nav className="docs-topnav">
          <a href="#/" data-active={route === '/' || undefined}>소개</a>
          <a href="#/library" data-active={route === '/library' || undefined}>라이브러리</a>
          <a href="#/c/template-kb" data-active={route === '/c/template-kb' || undefined}>템플릿</a>
          <a href="#/c/roadmap" data-active={route === '/c/roadmap' || undefined}>로드맵</a>
        </nav>
        <IconButton
          aria-label={theme === 'dark' ? '라이트 테마로' : '다크 테마로'}
          icon={theme === 'dark' ? <Sun /> : <Moon />}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        />
      </header>
      <aside className="docs-sidebar">
        <Input leadingIcon={<Search />} placeholder="컴포넌트 찾기" value={q} onChange={(e) => setQ(e.target.value)} aria-label="컴포넌트 찾기" />
        {GROUP_ORDER.map((g) => {
          const items = PAGES.filter((p) => p.group === g && p.title.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.order - b.order);
          if (!items.length) return null;
          return (
            <div key={g} className="docs-nav-group">
              <div className="docs-nav-group__title"><span>{g}</span><Badge count={items.length} /></div>
              {items.map((p) => (
                <a key={p.id} href={`#/c/${p.id}`} className="docs-nav-item" data-active={current?.id === p.id || undefined}>{p.title}</a>
              ))}
            </div>
          );
        })}
      </aside>
      <main className="docs-main">
        {route === '/library' ? <Library /> : current ? <PageView page={current} /> : <Intro />}
      </main>
    </div>
  );
}

// ───────────────────────────────────────── 라이브러리 그리드
function Library() {
  const groups = GROUP_ORDER.filter((g) => g !== '시작하기');
  return (
    <div className="docs-doc">
      <Text variant="label" tone="tertiary">라이브러리</Text>
      <h1 className="docs-h1">모든 컴포넌트</h1>
      <Text tone="secondary">Figma Ultima 섹션과 같은 토큰으로 만든 React 컴포넌트예요. 카드를 누르면 예제와 props를 볼 수 있어요.</Text>
      {groups.map((g) => (
        <section key={g} className="docs-lib-section">
          <h2 className="docs-h2">{g}</h2>
          <div className="docs-lib-grid">
            {PAGES.filter((p) => p.group === g).sort((a, b) => a.order - b.order).map((p) => (
              <a key={p.id} href={`#/c/${p.id}`} className="docs-lib-card">
                <div className="docs-lib-card__stage">{(p.preview ?? (() => null))()}</div>
                <div className="docs-lib-card__body">
                  <Text variant="b4">{p.title}</Text>
                  <Text variant="c1" tone="secondary" className="docs-clamp">{p.description}</Text>
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// ───────────────────────────────────────── 컴포넌트 페이지
function CodeBlock({ code, language = 'tsx' }: { code: string; language?: string }) {
  const [done, setDone] = useState(false);
  const lines = highlight(code, language);
  return (
    <div className="docs-code">
      <pre><code>{lines.map((l, i) => <span key={i}>{l.map((t, k) => (t.kind === 'plain' ? t.text : <span key={k} className={`ult-tok ult-tok--${t.kind}`}>{t.text}</span>))}{i < lines.length - 1 ? '\n' : ''}</span>)}</code></pre>
      <IconButton
        size="sm" aria-label="코드 복사" icon={done ? <Check /> : <Copy />}
        onClick={() => { navigator.clipboard?.writeText(code).then(() => { setDone(true); setTimeout(() => setDone(false), 1200); }); }}
      />
    </div>
  );
}

function PageView({ page }: { page: DocPage }) {
  const list = ordered();
  const i = list.findIndex((p) => p.id === page.id);
  const prev = list[i - 1];
  const next = list[i + 1];
  const toc = useMemo(() => [
    ...(page.examples ?? []).map((e, k) => ({ id: `ex-${k}`, title: e.title })),
    ...(page.props ? [{ id: 'props', title: 'Props' }] : []),
  ], [page]);

  return (
    <div className="docs-doc-wrap" data-wide={page.group === '템플릿' || undefined}>
      <article className="docs-doc">
        <Inline gap={8}><Text variant="label" tone="tertiary">{page.group}</Text>{page.figma && <Tag color="brand" dot={false}>Figma · {page.figma}</Tag>}</Inline>
        <h1 className="docs-h1">{page.title}</h1>
        <Text variant="b1" tone="secondary">{page.description}</Text>
        {page.importCode && <CodeBlock code={page.importCode} />}
        {page.id === 'intro' && <Intro embedded />}
        {page.id === 'roadmap' && <Roadmap />}
        {page.body?.()}
        {page.examples?.map((e, k) => (
          <section key={e.title} id={`ex-${k}`} className="docs-example">
            <h2 className="docs-h2">{e.title}</h2>
            {e.description && <Text tone="secondary">{e.description}</Text>}
            <div className="docs-stage">{e.render()}</div>
            <CodeBlock code={e.code} />
          </section>
        ))}
        {page.props && (
          <section id="props">
            <h2 className="docs-h2">Props</h2>
            <table className="docs-props">
              <thead><tr><th>이름</th><th>타입</th><th>기본값</th><th>설명</th></tr></thead>
              <tbody>
                {page.props.map((p) => (
                  <tr key={p.name}><td><code>{p.name}</code></td><td><code className="docs-type">{p.type}</code></td><td>{p.default ? <code>{p.default}</code> : '—'}</td><td>{p.description}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        <nav className="docs-pager">
          {prev ? <a href={`#/c/${prev.id}`}><Text variant="c1" tone="tertiary">이전</Text><span>{prev.title}</span></a> : <span />}
          {next ? <a href={`#/c/${next.id}`} data-next><Text variant="c1" tone="tertiary">다음</Text><span>{next.title}</span></a> : <span />}
        </nav>
      </article>
      {toc.length > 1 && (
        <aside className="docs-toc">
          <Text variant="label" tone="tertiary">이 페이지</Text>
          {toc.map((t) => <a key={t.id} href={`#/c/${page.id}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.title}</a>)}
        </aside>
      )}
    </div>
  );
}

// ───────────────────────────────────────── 소개 · 로드맵
function Intro({ embedded = false }: { embedded?: boolean }) {
  const body = (
    <Stack gap={24}>
      <section>
        <h2 className="docs-h2">설치</h2>
        <CodeBlock language="bash" code={`npm i ultima-ds lucide-react wanted-sans`} />
      </section>
      <section>
        <h2 className="docs-h2">시작하기</h2>
        <CodeBlock code={`// 앱 진입점에서 한 번\nimport 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'\nimport 'ultima-ds/styles.css'\n\n// <html data-theme="dark"> 또는 "light"\nimport { Button } from 'ultima-ds'\nimport { Plus } from 'lucide-react'\n\n<Button leadingIcon={<Plus />}>새 폴더</Button>`} />
      </section>
      <section>
        <h2 className="docs-h2">구조</h2>
        <table className="docs-props">
          <tbody>
            <tr><td><code>tokens</code></td><td>Figma 변수에서 자동 생성한 CSS 변수 (<code>npm run tokens:pull</code>)</td></tr>
            <tr><td><code>ultima-ds/primitives</code></td><td>Stack · Text · Button · Input · Checkbox … 단일 요소</td></tr>
            <tr><td><code>ultima-ds/components</code></td><td>Card · Menu … primitives를 조합한 부품</td></tr>
            <tr><td><code>ultima-ds/styles.css</code></td><td>토큰 + 모든 컴포넌트 스타일 (전역 리셋 없음)</td></tr>
          </tbody>
        </table>
      </section>
    </Stack>
  );
  if (embedded) return body;
  return (
    <div className="docs-doc">
      <Text variant="label" tone="tertiary">시작하기</Text>
      <h1 className="docs-h1">Ultima 디자인 시스템</h1>
      <Text variant="b1" tone="secondary">어둡고 평평한 지식 관리 앱을 위한 React 컴포넌트. Figma mypj_v2의 Ultima 섹션과 토큰 · 이름 · 상태가 1:1로 맞아요.</Text>
      <Inline gap={8} wrap style={{ margin: '16px 0 8px' }}>
        <Tag color="brand">컴포넌트 {PAGES.filter((p) => !['시작하기', '파운데이션'].includes(p.group)).length}</Tag>
        <Tag>파운데이션 {PAGES.filter((p) => p.group === '파운데이션').length}</Tag>
        <Tag color="info">Dark · Light</Tag>
      </Inline>
      {body}
    </div>
  );
}

const ROADMAP: { stage: string; tone: 'brand' | 'info' | 'neutral' | 'success'; why: string; items: [string, string, string][] }[] = [
  {
    stage: '8단계 · 완료', tone: 'success',
    why: '실제 앱(egui · 웹)에서 Ultima를 쓰다가 빠져서 따로 만들던 것. Rust(ultima-egui)에도 같은 이름 · 모양으로 들어가요.',
    items: [
      ['DragValue', '텍스트 입력', '끌어서 값 조절, Shift ×10 · Alt ×0.1, 클릭하면 입력'],
      ['Window', '메뉴 & 오버레이', '모달 아닌 도구 창, 끌어 옮기기 · 크기 조절, 누른 창이 맨 앞'],
      ['SubMenu', '메뉴 & 오버레이', 'Menu · DropdownMenu · ContextMenu 안, hover 150ms · → ←'],
      ['ColorPicker', '선택 컨트롤', '채도/명도 · 색상 · 투명도, HEX 입력, 견본'],
      ['LocaleProvider · en', '시작하기', '부품 안 기본 문구를 영어 · 일부만 바꾸기'],
      ['ref · id로 포커스', '텍스트 입력', '모든 입력이 실제 <input>에 ref · id를 넘김'],
    ],
  },
  {
    stage: '7단계 · 완료', tone: 'success',
    why: '다른 디자인 시스템(shadcn/ui · Mantine · Carbon · Atlassian)에는 있고 Ultima에 없던 것. Figma 일곱째 줄과 같은 수치예요 — 템플릿 › Knowledge Base도 DataTable · Resizable로 바꿨어요.',
    items: [
      ['DataTable', '데이터 표시', '행 선택 · 일괄 작업 바 · 검색 · 열 보이기 · 정렬 · 페이지'],
      ['Toggle · ToggleGroup', '버튼 & 링크', 'aria-pressed, single(radiogroup) · multiple, ← → 이동'],
      ['ButtonGroup · Split Button', '버튼 & 링크', '바깥 모서리만 radius, 테두리 1px 겹침'],
      ['InputGroup · PasswordInput', '텍스트 입력', '글자 addon · 안쪽 24 버튼, 보기/숨기기'],
      ['OtpInput', '텍스트 입력', '40×40 칸, 붙여넣기 · Backspace · onComplete'],
      ['InlineEdit', '텍스트 입력', '그 자리에서 이름 바꾸기, Enter · Esc · 바깥 클릭'],
      ['Resizable', '레이아웃 & 텍스트', '%, min · max, 키보드 2%, 더블클릭 초기화'],
      ['Separator · ScrollArea', '레이아웃 & 텍스트', '글자 구분선 · 얇은 스크롤바(라이브러리 전체)'],
      ['HoverCard', '메뉴 & 오버레이', '400ms 열림 · 200ms 닫힘, 카드 위면 유지'],
      ['CodeBlock · Code', '데이터 표시', '복사 → 2초 ✓, 줄 번호'],
      ['Timeline', '데이터 표시', '점 · 아이콘 레일, 댓글 상자'],
    ],
  },
  {
    stage: '6단계 · 완료', tone: 'success',
    why: '설정 화면을 만드는 데 필요한 부품. Figma 여섯째 줄(SLIDER · FORM · TEMPLATE · SETTINGS)과 같은 수치예요 — 템플릿 › Settings.',
    items: [
      ['Slider · RangeSlider', '선택 컨트롤', 'track 4 · thumb 16, 눌러서 이동 · 드래그, 두 손잡이는 넘지 못함'],
      ['Form 검증 (Field required · ErrorSummary · useForm)', '텍스트 입력', 'blur 뒤부터 검사, 제출 시 요약으로 포커스'],
      ['FormSection · SettingRow', '컨테이너', '섹션 사이 32, 행 위아래 16 + border/subtle'],
      ['Settings 템플릿', '템플릿', '값이 바뀌면 저장 바, 되돌리기 · 저장'],
    ],
  },
  {
    stage: '5단계 · 완료', tone: 'success',
    why: '레퍼런스 밖으로 넓힌 부품. Figma 다섯째 줄(PICKERS · CALENDAR · DISCLOSURE · PAGINATION & STEPPER · DRAWER · CHART)과 같은 수치예요.',
    items: [
      ['SelectMenu · Combobox · MultiSelect', '선택 컨트롤', 'Menu 모양 리스트박스, 거르기, 태그 + 체크박스'],
      ['TagInput · NumberStepper', '텍스트 입력', 'Enter · 쉼표 추가 · Backspace 삭제 / ±step, 끝에서 버튼 꺼짐'],
      ['Calendar · DatePicker', '선택 컨트롤', '하루 · 기간, 키보드 격자, 팝오버'],
      ['Accordion · Collapsible', '컨테이너', 'single · multiple, 높이 애니메이션'],
      ['Pagination · Stepper', '내비게이션', '1 … 4 5 6 … 20 / 끝남 · 지금 · 남음'],
      ['Drawer', '메뉴 & 오버레이', '오른쪽 · 왼쪽, sm 320 · md 400 · lg 560'],
      ['BarChart · LineChart · ChartLegend', '차트', 'SVG, 툴팁 · ← →, 숨은 데이터 표'],
    ],
  },
  {
    stage: '4단계 · 완료', tone: 'success',
    why: '화면 전체 틀과 파일 다루기. 이걸로 레퍼런스 화면 전체를 조립했어요 — 템플릿 › Knowledge Base (Figma: TEMPLATE · KNOWLEDGE BASE).',
    items: [
      ['AppShell · Rail · Sidebar', '내비게이션', '레일 56 + 사이드바 264 + 헤더 48'],
      ['Breadcrumb', '내비게이션', '길면 가운데 접기'],
      ['FileIcon · FileChip', '파일', '확장자로 종류 · 색'],
      ['Dropzone · UploadItem', '파일', '끌어다 놓기, accept · maxSize, 진행 · 실패 · 다시 시도'],
      ['Spinner · Skeleton · Progress', '진행 표시', 'indeterminate, reduced-motion'],
      ['SearchInput · CommandMenu · Kbd', '텍스트 입력 · 오버레이', '⌘K, 검색 · ↑↓ · Enter'],
      ['ContextMenu', '메뉴 & 오버레이', '우클릭 · Shift+F10, danger 항목'],
      ['Alert · Banner', '알림', 'feedback 톤, warning · danger는 즉시 읽힘'],
    ],
  },
  {
    stage: '3단계 · 완료', tone: 'success',
    why: '앱 화면의 뼈대 부품.',
    items: [
      ['SegmentedControl · Tabs · TreeView', '선택 · 내비게이션', ''],
      ['List · Table · Avatar', '데이터 표시', ''],
      ['Tooltip · DropdownMenu · Popover · Dialog', '메뉴 & 오버레이', ''],
      ['Toast · EmptyState', '알림', ''],
    ],
  },
  {
    stage: '8단계 · 다음 후보', tone: 'brand',
    why: '7단계 조사에서 남은 것. 실제 화면(온보딩 · 데스크톱 앱 · 대시보드)을 만들면서 필요한 순서로 고르면 돼요.',
    items: [
      ['Tour · Spotlight', '메뉴 & 오버레이', '첫 사용 안내 — 요소를 비추고 단계 이동'],
      ['Menubar', '내비게이션', '파일 · 편집 · 보기 — 데스크톱 앱 (Rust egui와 잘 맞음)'],
      ['Page Header', '레이아웃 & 텍스트', '제목 + 브레드크럼 + 행동 버튼'],
      ['Notification center', '알림', '벨 아이콘 + 목록 Drawer, 읽음 처리'],
      ['Charts 확장 (Area · Donut · Sparkline)', '차트', '사용량 카드 · 비율'],
      ['온보딩 템플릿', '템플릿', 'Stepper · Form · OtpInput · Tour 조합'],
    ],
  },
];

function Roadmap() {
  return (
    <Stack gap={32}>
      {ROADMAP.map((s) => (
        <section key={s.stage}>
          <h2 className="docs-h2"><Inline gap={8}><span>{s.stage}</span><Tag color={s.tone} dot={false}>{s.items.length}</Tag></Inline></h2>
          <Text tone="secondary">{s.why}</Text>
          <table className="docs-props" style={{ marginTop: 12 }}>
            <thead><tr><th>컴포넌트</th><th>그룹</th><th>왜 / 무엇을</th></tr></thead>
            <tbody>{s.items.map(([n, g, w]) => <tr key={n}><td><b>{n}</b></td><td>{g}</td><td>{w}</td></tr>)}</tbody>
          </table>
        </section>
      ))}
    </Stack>
  );
}
