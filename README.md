# ultima-ds — Ultima 디자인 시스템

Figma `mypj_v2` › product › **Ultima** 섹션과 토큰 · 이름 · 상태가 1:1로 맞는 React 컴포넌트 라이브러리.
구성은 [Lumen](https://design-system-gold-two.vercel.app/#/library)을 참고했다: **tokens → primitives → components**, 그룹별 문서.

## 폴더

```
tokens/figma-export.json     Figma에서 받은 원본 (변수 · 텍스트 스타일 · 그림자)
scripts/build-tokens.mjs     원본 → src/styles/tokens.css, src/tokens/tokens.generated.ts
scripts/pull-tokens.mjs      Claude Bridge로 Figma에서 원본 다시 받기
scripts/figma/export-tokens.js  Figma 안에서 실행되는 export 스크립트
src/primitives/              Stack · Inline · Text · Heading · Button · IconButton · Field · Input · Textarea · NativeSelect ·
                             Checkbox · Radio · Switch · Badge · Tag · Chip · Avatar(Group) · SegmentedControl ·
                             Kbd · Spinner · Skeleton · Progress · FileIcon (fileKind, formatBytes)
src/components/              Card · Menu · Tabs · TreeView · List · Table · Tooltip · Popover · DropdownMenu · Dialog ·
                             Toast(Provider, useToast) · EmptyState · AppShell · Rail · Sidebar · Breadcrumb ·
                             FileChip · Dropzone · UploadItem · SearchInput · CommandMenu · ContextMenu · Alert · Banner ·
                             (5~7단계) Pickers · Calendar · … · DataTable · Timeline
                             (8단계) DragValue · Window · SubMenu · ColorPicker
src/i18n.tsx                 부품 기본 문구 — ko(기본) · en · LocaleProvider · useStrings
src/hooks/                   useHotkey · formatHotkey ("mod+k" → ⌘K / Ctrl+K)
src/utils/overlay.tsx        위치 계산 · Portal · 제어/비제어 · ref 합치기 (떠 있는 레이어 공용)
src/styles/                  tokens.css(생성) · base · primitives · components
docs/                        문서 사이트 (#/library, #/c/<id>) — Vite
figma-plugin/                Figma 쪽 빌더 (2단계 컴포넌트 생성 · 재배치)
```

## 명령

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 문서 사이트 개발 서버 |
| `npm run build` | 라이브러리 빌드 → `dist/` (ESM + `ultima.css` + `tokens.css` + 타입) |
| `npm run build:docs` | 문서 사이트 정적 빌드 → `docs-dist/` |
| `npm run tokens` | `tokens/figma-export.json` → CSS 변수 다시 생성 |
| `npm run tokens:pull` | Figma에서 토큰을 다시 받아 생성 (Claude Bridge 서버 + Figma의 Claude Bridge 플러그인 필요) |
| `npm run typecheck` | 타입 검사 |

## 설치

```sh
npm i ultima-ds lucide-react wanted-sans
```

React 18 이상이 필요하다 (peer). 폰트(Wanted Sans)는 포함하지 않으니 `wanted-sans`를 같이 설치해 불러온다.

## 사용

```tsx
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css';
import 'ultima-ds/styles.css';          // 토큰 + 컴포넌트 스타일 (전역 리셋 없음)
import { Button, Field, Input } from 'ultima-ds';
import { Plus } from 'lucide-react';

// <html data-theme="dark"> (기본) 또는 "light"
<Button leadingIcon={<Plus />}>새 폴더</Button>
```

## 토큰 규칙

- CSS 변수 이름 = Figma 변수의 WEB code syntax (`--color-bg-surface-1`, `--radius-md`, `--size-control-md`, `--s-12` …).
- 컴포넌트는 semantic(`--color-*`)만 쓴다. 원시값(`--lefa-*`)은 semantic이 참조한다.
- Dark = `ultima-semantic`, Light = `ultima-semantic-light` 컬렉션. Figma 플랜이 모드 1개만 허용해 컬렉션을 나눴고, 코드에서는 `[data-theme]`로 합쳐진다.
- `tokens.css`는 생성 파일 — 고치지 말고 Figma를 고친 뒤 `npm run tokens:pull`.

## 참고

- 영어 UI: 앱을 `<LocaleProvider strings={en}>`로 감싼다. 일부만 바꾸려면 `strings={{ close: 'Dismiss' }}`. 부품 prop(closeLabel · aria-label …)이 있으면 그게 이긴다.
- Toast를 쓰려면 앱 루트를 `<ToastProvider>`로 감싼다.
- AppShell은 기본 높이 100dvh — 앱 루트에 바로 둔다.
- 색을 바꾸면 `npm run audit:contrast`로 대비를 확인한다.

## 라이선스

MIT
