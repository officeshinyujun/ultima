// tokens/figma-export.json (Figma에서 뽑은 원본) → src/styles/tokens.css + src/tokens/tokens.generated.ts + rust/ultima-tokens/src/generated.rs
// 이름은 Figma 변수의 WEB code syntax를 그대로 쓴다 (디자인 ↔ 코드 1:1).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens/figma-export.json'), 'utf8'));
const C = src.collections;

// 다른 Figma 라이브러리를 참조하는 값 (export 시 풀리지 않은 것)
const LIBRARY_FALLBACK = { 'Surface Color/surface-white': '#ffffff' };

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cssName = (v, prefix = '') => {
  if (v.web) { const m = /var\((--[^)]+)\)/.exec(v.web); if (m) return m[1]; }
  return '--' + prefix + slug(v.name);
};
const primName = new Map(C['lefa-colors'].map((v) => [v.name, cssName(v)]));
const ultimaName = new Map((C['ultima-colors'] ?? []).map((v) => [v.name, cssName(v)]));

function colorValue(v) {
  if (v.alias) {
    if (v.aliasCollection === 'lefa-colors' && primName.has(v.alias)) return `var(${primName.get(v.alias)})`;
    if (v.aliasCollection === 'ultima-colors' && ultimaName.has(v.alias)) return `var(${ultimaName.get(v.alias)})`;
    if (LIBRARY_FALLBACK[v.alias]) return LIBRARY_FALLBACK[v.alias];
    if (typeof v.value === 'string') return v.value;
    throw new Error('풀 수 없는 alias: ' + v.name + ' → ' + v.alias);
  }
  return v.value;
}
function floatValue(v) {
  const n = v.name;
  if (n.startsWith('state/opacity/')) return String(v.value / 100);
  if (n.startsWith('motion/duration/')) return v.value + 'ms';
  return v.value + 'px';
}

const lines = [];
const push = (k, val, note) => lines.push(`  ${k}: ${val};${note ? ' /* ' + note + ' */' : ''}`);

// ---- :root (테마와 무관한 값)
lines.push('/* 자동 생성 파일 — 직접 고치지 말고 `npm run tokens` (Figma에서 다시 받으려면 `npm run tokens:pull`) */');
lines.push(`/* source: Figma mypj_v2 · Ultima, exported ${src.exportedAt} */`);
lines.push(':root {');
lines.push('  /* primitives · lefa-colors */');
for (const v of C['lefa-colors']) if (v.type === 'COLOR' && !v.alias) push(cssName(v), v.value);
if (C['ultima-colors']?.length) {
  lines.push('  /* primitives · ultima-colors */');
  for (const v of C['ultima-colors']) if (v.type === 'COLOR' && !v.alias) push(cssName(v), v.value);
}
lines.push('  /* spacing */');
for (const v of [...C['spacing']].sort((a, b) => a.value - b.value)) push(cssName(v, ''), v.value + 'px');
lines.push('  /* foundation · ultima-foundation */');
for (const v of C['ultima-foundation']) push(cssName(v), floatValue(v));
push('--motion-easing-standard', 'cubic-bezier(0.2, 0, 0, 1)', 'Figma 변수 미지원 → 문서 값');
push('--motion-easing-exit', 'cubic-bezier(0.4, 0, 1, 1)');

lines.push('  /* typography · Text Font / Button Font */');
push('--font-sans', '"Wanted Sans Variable", "Wanted Sans", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif');
const WEIGHT = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
const typeKeys = [];
for (const t of src.textStyles) {
  let key;
  const m1 = /^Text Font\/([A-Z]+\d?)/.exec(t.name);
  const m2 = /^Button Font\/(\w+)\/(\w+)/.exec(t.name);
  if (m1) key = m1[1].toLowerCase();
  else if (m2) key = `button-${m2[1].toLowerCase()}-${m2[2].toLowerCase()}`;
  else continue;
  typeKeys.push({ key, name: t.name, size: t.size, line: t.lineHeight, weight: WEIGHT[t.style] || 400, upper: t.textCase === 'UPPER' });
  push(`--type-${key}-size`, t.size + 'px');
  push(`--type-${key}-line`, t.lineHeight ? t.lineHeight + 'px' : 'normal');
  push(`--type-${key}-weight`, String(WEIGHT[t.style] || 400));
}

lines.push('  /* shadows · Shadow/100~800 */');
const shadowKeys = [];
for (const s of src.effectStyles) {
  const key = s.name.split('/').pop();
  shadowKeys.push(key);
  push(`--shadow-${key}`, s.effects.map((e) => `${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${e.color}`).join(', ') || 'none');
}
lines.push('}');

// ---- 테마 (semantic)
const theme = (sel, list, scheme) => {
  lines.push('');
  lines.push(`${sel} {`);
  push('color-scheme', scheme);
  for (const v of list) push(cssName(v), colorValue(v), v.alias || undefined);
  lines.push('}');
};
theme(':root,\n[data-theme="dark"]', C['ultima-semantic'], 'dark');
theme('[data-theme="light"]', C['ultima-semantic-light'], 'light');

fs.mkdirSync(path.join(ROOT, 'src/styles'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src/styles/tokens.css'), lines.join('\n') + '\n');

// ---- 문서용 TS 메타데이터
const meta = {
  primitives: [
    ...(C['ultima-colors'] ?? []).map((v) => ({ name: 'ultima ' + v.name, css: cssName(v), value: v.value })),
    ...C['lefa-colors'].filter((v) => !v.alias).map((v) => ({ name: v.name, css: cssName(v), value: v.value })),
  ],
  semantic: C['ultima-semantic'].map((v) => {
    const light = C['ultima-semantic-light'].find((l) => l.name === v.name);
    const tag = (x) => (x && x.aliasCollection === 'ultima-colors' ? 'ultima ' + x.alias : x ? x.alias : null);
    return { name: v.name, css: cssName(v), dark: tag(v), light: tag(light) };
  }),
  spacing: [...C['spacing']].sort((a, b) => a.value - b.value).map((v) => ({ name: v.name, css: cssName(v), value: v.value })),
  foundation: C['ultima-foundation'].map((v) => ({ name: v.name, css: cssName(v), value: floatValue(v) })),
  type: typeKeys,
  shadows: shadowKeys,
};
fs.mkdirSync(path.join(ROOT, 'src/tokens'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src/tokens/tokens.generated.ts'),
  '// 자동 생성 — npm run tokens\nexport const tokens = ' + JSON.stringify(meta, null, 2) + ' as const;\n');


// ---- Rust (rust/ultima-tokens/src/generated.rs) — ultima-rust 저장소를 ./rust에 받아 둔 경우에만
if (fs.existsSync(path.join(ROOT, 'rust/ultima-tokens/Cargo.toml'))) {
  const primVal = new Map(C['lefa-colors'].filter((v) => !v.alias).map((v) => [v.name, v.value]));
  const resolve = (v) => {
    if (v.alias) {
      if (v.aliasCollection === 'lefa-colors' && primVal.has(v.alias)) return primVal.get(v.alias);
      if (LIBRARY_FALLBACK[v.alias]) return LIBRARY_FALLBACK[v.alias];
      if (typeof v.value === 'string') return v.value;
      throw new Error('Rust: 풀 수 없는 alias ' + v.name);
    }
    return v.value;
  };
  const rgba = (hex) => {
    const h = hex.replace('#', '');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return `Rgba::new(${n(0)}, ${n(2)}, ${n(4)}, ${h.length === 8 ? n(6) : 255})`;
  };
  const up = (s) => s.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const field = (v) => cssName(v).replace(/^--color-/, '').replace(/-/g, '_');
  const R = [];
  R.push('// 자동 생성 — `npm run tokens` (scripts/build-tokens.mjs). 직접 고치지 마세요.');
  R.push(`// source: Figma mypj_v2 · Ultima, exported ${src.exportedAt}`);
  R.push('#![allow(clippy::excessive_precision)]');
  R.push('use crate::Rgba;');
  R.push('');
  R.push('/// lefa-colors 팔레트 (black · white · brand · red · green · amber · blue · alpha · shadow)');
  R.push('pub mod palette {\n    use crate::Rgba;');
  for (const v of C['lefa-colors']) if (v.type === 'COLOR' && !v.alias) R.push(`    pub const ${up(v.name)}: Rgba = ${rgba(v.value)};`);
  R.push('}');
  R.push('');
  R.push('/// spacing 토큰 (px)');
  R.push('pub mod spacing {');
  for (const v of [...C['spacing']].sort((a, b) => a.value - b.value)) R.push(`    pub const ${up(v.name)}: f32 = ${Number(v.value).toFixed(1)};`);
  R.push('}');
  R.push('');
  R.push('/// ultima-foundation: radius · border · size · layout (px), state/opacity (0–1), motion (ms)');
  R.push('pub mod foundation {');
  for (const v of C['ultima-foundation']) {
    const n = v.name;
    if (n.startsWith('state/opacity/')) R.push(`    pub const ${up(n)}: f32 = ${v.value / 100};`);
    else if (n.startsWith('motion/duration/')) R.push(`    pub const ${up(n)}_MS: u32 = ${Math.round(v.value)};`);
    else R.push(`    pub const ${up(n)}: f32 = ${Number(v.value).toFixed(1)};`);
  }
  R.push('}');
  R.push('');
  R.push('/// 텍스트 스타일 (Text Font · Button Font)');
  R.push('pub mod typography {\n    use crate::TypeStyle;');
  R.push(`    pub const FONT_FAMILY: &str = "Wanted Sans Variable, Wanted Sans, Pretendard, system-ui, sans-serif";`);
  for (const t of typeKeys) R.push(`    /// ${t.name}\n    pub const ${up(t.key)}: TypeStyle = TypeStyle { size: ${Number(t.size).toFixed(1)}, line_height: ${t.line ? Number(t.line).toFixed(1) : '0.0'}, weight: ${t.weight}, uppercase: ${t.upper} };`);
  R.push('}');
  R.push('');
  R.push('/// 그림자 Shadow/100~800 (여러 겹)');
  R.push('pub mod shadow {\n    use crate::{Rgba, ShadowLayer};');
  for (const s of src.effectStyles) {
    const key = s.name.split('/').pop();
    const layers = s.effects.map((e) => `ShadowLayer { x: ${Number(e.x).toFixed(1)}, y: ${Number(e.y).toFixed(1)}, blur: ${Number(e.blur).toFixed(1)}, spread: ${Number(e.spread).toFixed(1)}, color: ${rgba(e.color)} }`);
    R.push(`    pub const S${key}: &[ShadowLayer] = &[${layers.join(', ')}];`);
  }
  R.push('}');
  R.push('');
  const sem = C['ultima-semantic'];
  R.push('/// semantic 색 (Dark = ultima-semantic, Light = ultima-semantic-light). 컴포넌트는 이 이름만 쓴다.');
  R.push('#[derive(Clone, Copy, Debug, PartialEq, Eq)]');
  R.push('pub struct Semantic {');
  for (const v of sem) R.push(`    /// ${v.name}\n    pub ${field(v)}: Rgba,`);
  R.push('}');
  for (const [nm, list] of [['DARK', sem], ['LIGHT', C['ultima-semantic-light']]]) {
    R.push(`pub const ${nm}: Semantic = Semantic {`);
    for (const v of sem) { const lv = list.find((x) => x.name === v.name); R.push(`    ${field(v)}: ${rgba(resolve(lv))},`); }
    R.push('};');
  }
  R.push('');
  R.push('/// 웹(Dioxus 등)에서 그대로 쓰는 CSS 변수 시트');
  R.push('pub const TOKENS_CSS: &str = include_str!("tokens.css");');
  const dir = path.join(ROOT, 'rust/ultima-tokens/src');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'generated.rs'), R.join('\n') + '\n');
  fs.copyFileSync(path.join(ROOT, 'src/styles/tokens.css'), path.join(dir, 'tokens.css'));
  console.log(`rust: generated.rs · semantic ${sem.length} × 2`);
}
console.log(`tokens.css: ${lines.length} lines · semantic ${C['ultima-semantic'].length} × 2 themes · type ${typeKeys.length} · shadow ${shadowKeys.length}`);
