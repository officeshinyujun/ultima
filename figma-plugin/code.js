// Ultima Builder — 2단계(핵심 컴포넌트) + semantic 토큰 보강 + Light 컬렉션
// Figma 데스크톱 앱 > Plugins > Development > Import plugin from manifest… 로 불러와 mypj_v2 파일에서 실행.
// 여러 번 실행해도 안전: 변수는 이름으로 갱신, 문서 프레임은 같은 이름이면 지우고 다시 만든다.

const PAGE_ID = '0:1';        // product 페이지
const SECTION_ID = '115:2';   // Ultima 섹션
const ROW_Y = 3000;           // 2단계 프레임을 놓을 y (1단계 프레임 아래 줄)
const COL_X = (i) => 63 + i * 1173;
const ICON = {
  plus: '140:73', chevDown: '140:29', chevUp: '140:27', check: '140:81',
  x: '140:78', search: '140:17', folder: '140:277',
  folderOpen: '140:279', file: '140:268', fileText: '140:271', user: '140:298', bell: '140:289', upload: '140:105',
  info: '140:321', circleCheck: '140:333', circleX: '140:336', triangleAlert: '140:329', ellipsis: '140:57',
  arrowUp: '140:41', arrowDown: '140:44', chevRight: '140:33',
};
const SURF_ID = 'VariableID:5c30839d8136fd92fac72eca1380fbe95d903d84/417:88'; // Surface Color/surface-white (라이브러리)
const FB = { family: 'Inter', style: 'Regular' };

let SV = {}, FV = {}, SP = {}, PRIM = {}, STY = {}, FX = {};
const STYLE_OK = new Set(); // 폰트까지 불러온 텍스트 스타일만 적용 (폰트 없이 적용하면 이후 텍스트 수정이 막힘)
let section, page, STAGE = null;
const log = [];
const ROW1 = ['COLORS', 'FONTS', 'SHADOWS', 'ICONS', 'RADIUS & BORDER', 'ELEVATION', 'SIZE & SPACING', 'LAYOUT', 'STATES & RULES'];
const ROW2 = ['BUTTON', 'INPUT & SELECT', 'SELECTION CONTROLS', 'BADGE & TAG', 'CARD'];
const ROW3 = ['DATA DISPLAY', 'NAVIGATION', 'OVERLAY', 'FEEDBACK'];
const ROW4 = ['APP SHELL', 'FILES', 'STATUS', 'COMMAND', 'TEMPLATE · KNOWLEDGE BASE'];
const ROW5 = ['PICKERS', 'CALENDAR', 'DISCLOSURE', 'PAGINATION & STEPPER', 'DRAWER', 'CHART'];
const ROW6 = ['SLIDER', 'FORM', 'SETTINGS', 'TEMPLATE · SETTINGS'];
const ROW7 = ['DATA TABLE', 'TOGGLE & GROUPS', 'INPUTS+', 'LAYOUT & DISPLAY', 'CONTENT'];
const ROW8 = ['DRAG VALUE', 'COLOR PICKER', 'WINDOW', 'SUBMENU'];
const ROW9 = ['APP CHROME'];
const OUR_VARIANT = /^(Variant|Size|State|Checked|Selected|Color)=/;

// ---------------------------------------------------------------- tokens
const BG = ['FRAME_FILL', 'SHAPE_FILL'];
const FG = ['TEXT_FILL', 'SHAPE_FILL', 'STROKE_COLOR'];
const SEM = [
  ['color/bg/canvas', 'black/100', 'SURF', BG], ['color/bg/surface-1', 'black/80', 'SURF', BG],
  // 사이드바 · 레일 전용: 라이트에선 메인(흰색)보다 한 단계 어둡게, 다크에선 surface-1과 같다
  // 2026-11-28 다크 면 · 상태를 한 단계씩 올림 (black/75 · 65 · 55 추가): sidebar 15 · hover 21에선 캔버스와 hover가 안 보였다
  ['color/bg/sidebar', 'black/80', 'white/100', BG],
  ['color/bg/surface-2', 'black/75', 'SURF', BG], ['color/bg/surface-3', 'black/70', 'white/90', BG],
  ['color/bg/overlay', 'black/100', 'black/100', BG], ['color/bg/field', 'black/100', 'SURF', BG],
  // border/default는 한 단계 낮게 (2026-11-27: 여러 컨트롤이 모이면 테두리가 튐), 필드 hover는 border/hover (strong까지 뛰지 않게).
  // border/strong은 Checkbox · Radio 테두리(대비 3) · 선택된 카드 · 지난 단계용으로 남긴다
  ['color/border/subtle', 'black/65', 'white/80', ['STROKE_COLOR']], ['color/border/default', 'black/60', 'white/70', ['STROKE_COLOR']],
  ['color/border/hover', 'black/40', 'white/50', ['STROKE_COLOR']],
  ['color/border/strong', 'black/20', 'white/20', ['STROKE_COLOR']], ['color/border/focus', 'black/10', 'black/20', ['STROKE_COLOR']],
  ['color/text/primary', 'white/100', 'black/100', ['TEXT_FILL']], ['color/text/secondary', 'white/40', 'black/30', ['TEXT_FILL']],
  ['color/text/tertiary', 'white/20', 'black/10', ['TEXT_FILL']], ['color/text/on-action', 'black/100', 'SURF', FG],
  ['color/text/on-danger', 'white/100', 'SURF', FG],
  ['color/icon/primary', 'white/100', 'black/100', ['SHAPE_FILL', 'STROKE_COLOR']], ['color/icon/secondary', 'white/40', 'black/30', ['SHAPE_FILL', 'STROKE_COLOR']],
  ['color/state/hover', 'black/70', 'white/80', BG], ['color/state/selected', 'black/65', 'white/70', BG], ['color/state/pressed', 'black/60', 'white/60', BG],
  // 떠 있는 면(surface-2: 메뉴 · 팝오버 · 토스트 · 다이얼로그) 위 hover — 다크에선 state/hover가 바탕과 같은 색이라 한 단계 위
  ['color/state/hover-raised', 'black/65', 'white/80', BG],
  // Primary는 무채색(레퍼런스처럼 다크=흰 버튼, 라이트=검은 버튼). 브랜드 색은 칩 · 배지 · 링크 같은 작은 포인트에만.
  ['color/action/primary', 'white/100', 'black/100', BG], ['color/action/primary-hover', 'white/80', 'black/70', BG], ['color/action/primary-pressed', 'white/70', 'black/60', BG],
  ['color/action/danger', 'red/600', 'red/600', BG], ['color/action/danger-hover', 'red/700', 'red/700', BG], ['color/action/danger-pressed', 'red/800', 'red/800', BG],
  ['color/control/knob', 'white/100', 'SURF', BG], ['color/control/track-off', 'black/20', 'white/20', BG],
  // 브랜드: 글자 · 포인트는 lefa brand 단색, 배경은 alpha 틴트 (규칙은 alpha/* 설명 참고)
  ['color/brand/fg', 'brand/400', 'brand/700', FG], ['color/brand/bg', 'alpha/brand-20', 'alpha/brand-20', BG], ['color/brand/tint', 'alpha/brand-10', 'alpha/brand-10', BG],
  ['color/feedback/danger', 'red/400', 'red/700', FG], ['color/feedback/danger-bg', 'red/900', 'red/100', BG],
  ['color/feedback/success', 'green/400', 'green/700', FG], ['color/feedback/success-bg', 'green/900', 'green/100', BG],
  ['color/feedback/warning', 'amber/400', 'amber/800', FG], ['color/feedback/warning-bg', 'amber/900', 'amber/100', BG],
  ['color/feedback/info', 'blue/400', 'blue/700', FG], ['color/feedback/info-bg', 'blue/900', 'blue/100', BG],
];

// 그림자: 얇은 2겹 (key = 방향 있는 짧은 그림자, ambient = 바로 밑 접지 그림자). 퍼짐은 음수로 줘서 옆으로 번지지 않게.
// 참고: Tailwind v4 shadow-sm~xl(2겹 · 음수 spread), Vercel(옅은 2px 리프트). 투명도는 key 10% · ambient 5%.
const SHADOW_ALPHA = { 'shadow/default': 0.10, 'shadow/ambient': 0.05 };
const SHADOWS = {
  100: [[0, 1, 2, 0, 'shadow/ambient']],
  200: [[0, 1, 3, 0, 'shadow/default'], [0, 1, 2, -1, 'shadow/ambient']],
  300: [[0, 2, 6, -1, 'shadow/default'], [0, 1, 2, -1, 'shadow/ambient']],
  400: [[0, 4, 10, -2, 'shadow/default'], [0, 2, 4, -2, 'shadow/ambient']],
  500: [[0, 6, 14, -3, 'shadow/default'], [0, 2, 4, -2, 'shadow/ambient']],
  600: [[0, 8, 20, -4, 'shadow/default'], [0, 3, 6, -3, 'shadow/ambient']],
  700: [[0, 12, 28, -6, 'shadow/default'], [0, 4, 8, -4, 'shadow/ambient']],
  800: [[0, 16, 36, -8, 'shadow/default'], [0, 6, 12, -6, 'shadow/ambient']],
};
async function buildShadows(prim, pm, PV, all) {
  const vars = {};
  for (const [name, a] of Object.entries(SHADOW_ALPHA)) {
    let v = PV(name);
    if (!v) { v = figma.variables.createVariable(name, prim, 'COLOR'); all.push(v); }
    v.setValueForMode(pm, { r: 10 / 255, g: 10 / 255, b: 10 / 255, a });
    v.scopes = ['EFFECT_COLOR'];
    v.setVariableCodeSyntax('WEB', 'var(--lefa-' + name.replace(/\//g, '-') + ')');
    v.description = `그림자 색: #0a0a0a ${Math.round(a * 100)}%. ` + (name === 'shadow/default' ? 'key 층(방향 있는 그림자).' : 'ambient 층(바로 밑 접지 그림자).');
    vars[name] = v;
  }
  const styles = await figma.getLocalEffectStylesAsync();
  for (const [k, layers] of Object.entries(SHADOWS)) {
    const name = 'Shadow/' + k;
    const s = styles.find((x) => x.name === name) || Object.assign(figma.createEffectStyle(), { name });
    // setBoundVariableForEffect는 spread를 0으로 되돌리므로 묶은 뒤 spread를 다시 넣는다
    s.effects = layers.map(([x, y, blur, spread, vn]) => ({ ...figma.variables.setBoundVariableForEffect({
      type: 'DROP_SHADOW', color: { r: 10 / 255, g: 10 / 255, b: 10 / 255, a: SHADOW_ALPHA[vn] }, offset: { x, y }, radius: blur, spread,
      visible: true, blendMode: 'NORMAL', showShadowBehindNode: false,
    }, 'color', vars[vn]), spread }));
    s.description = layers.map(([x, y, b, sp, vn]) => `${x} ${y} ${b} ${sp} ${vn.split('/')[1]}`).join(' + ') + ' · key 10% · ambient 5%';
  }
  log.push('그림자 8단계 갱신 (2겹, key 10% · ambient 5%)');
}

async function buildTokens() {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const all = await figma.variables.getLocalVariablesAsync();
  const prim = cols.find((c) => c.name === 'lefa-colors');
  const sem = cols.find((c) => c.name === 'ultima-semantic');
  if (!prim || !sem) throw new Error('lefa-colors 또는 ultima-semantic 컬렉션이 없습니다.');
  let surf = null;
  try { surf = await figma.variables.getVariableByIdAsync(SURF_ID); } catch (e) { surf = null; }
  // 팔레트는 lefa-colors 하나만 쓴다 (ultima-colors 없음).
  const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
  const pm = prim.modes[0].modeId;
  const PV = (n) => all.find((x) => x.name === n && x.variableCollectionId === prim.id);
  // black은 무채색 (R=G=B, 명도는 원래 그대로) — 붉은 기 제거
  // 75 · 65 · 55는 2026-11-28 추가 — 다크 끝 단계가 성겨서 면 · 상태 · 테두리가 같은 값을 나눠 쓰던 것을 풀려고
  const BLACK = { 100: '#0a0a0a', 90: '#0f0f0f', 80: '#151515', 75: '#1a1a1a', 70: '#1f1f1f', 65: '#242424', 60: '#2a2a2a', 55: '#303030', 50: '#383838', 40: '#474747', 30: '#595959', 20: '#6e6e6e', 10: '#848484' };
  for (const [k, v] of Object.entries(BLACK)) {
    let x = PV('black/' + k);
    if (!x) { x = figma.variables.createVariable('black/' + k, prim, 'COLOR'); x.setVariableCodeSyntax('WEB', 'var(--lefa-black-' + k + ')'); all.push(x); }
    x.setValueForMode(pm, hex(v));
  }
  // brand: coral +15° 선명 (2026-11-15 사용자 선택) — 원래 램프를 OKLCH에서 색상 +15°, 채도 ×1.3, 밝기 유지.
  // 위험(red)과 색상 차 16.5°, 라이트 글자 brand/700 · 다크 글자 brand/400 모두 대비 4.5 이상
  const BRAND = { 900: '#581b00', 800: '#7f2d00', 700: '#a43d00', 600: '#b64805', 500: '#ca5f28', 400: '#d9815b', 300: '#e5ab93', 200: '#efcec0', 100: '#f6e8e2', 50: '#faf3f0' };
  for (const [k, v] of Object.entries(BRAND)) { const x = PV('brand/' + k); if (x) x.setValueForMode(pm, hex(v)); }
  await buildShadows(prim, pm, PV, all);
  // alpha 규칙: alpha/{색}-{투명도} = {색}/500 × 투명도 — 배경 틴트 전용 (글자 · 아이콘 금지)
  const ALPHA_RULE = '규칙: alpha/{색}-{투명도} = {색}/500 × 투명도. 배경 틴트 전용 (hover · 선택 · 칩 · 배지 배경). 글자 · 아이콘 색으로 쓰지 않는다.';
  for (const [hue, steps] of [['brand', [10, 20]]]) {
    const base = PV(hue + '/500').valuesByMode[pm];
    for (const a of steps) {
      const name = `alpha/${hue}-${a}`;
      let x = PV(name) || PV(`${hue}/alpha-${a}`);
      if (!x) { x = figma.variables.createVariable(name, prim, 'COLOR'); all.push(x); }
      x.name = name; x.setValueForMode(pm, { r: base.r, g: base.g, b: base.b, a: a / 100 });
      x.scopes = ['FRAME_FILL', 'SHAPE_FILL']; x.setVariableCodeSyntax('WEB', `var(--lefa-alpha-${hue}-${a})`); x.description = ALPHA_RULE;
    }
  }
  const P = (n) => {
    if (n === 'SURF') { if (surf) return surf.id; n = 'white/100'; }
    const v = all.find((x) => x.name === n && x.variableCollectionId === prim.id);
    if (!v) throw new Error('primitive 없음: ' + n);
    return v.id;
  };
  let lc = cols.find((c) => c.name === 'ultima-semantic-light');
  if (!lc) { lc = figma.variables.createVariableCollection('ultima-semantic-light'); lc.renameMode(lc.modes[0].modeId, 'Light'); }
  const targets = [[sem, sem.modes[0].modeId, 1], [lc, lc.modes[0].modeId, 2]];
  let n = 0;
  for (const row of SEM) {
    const [name, , , scopes] = row;
    for (const [col, mode, idx] of targets) {
      let v = all.find((x) => x.name === name && x.variableCollectionId === col.id);
      if (!v) { v = figma.variables.createVariable(name, col, 'COLOR'); all.push(v); }
      try { v.setValueForMode(mode, { type: 'VARIABLE_ALIAS', id: P(row[idx]) }); }
      catch (e) { v.setValueForMode(mode, { type: 'VARIABLE_ALIAS', id: P(row[idx] === 'SURF' ? 'white/100' : row[idx]) }); }
      v.scopes = scopes;
      v.setVariableCodeSyntax('WEB', 'var(--' + name.replace(/\//g, '-') + ')');
      n++;
    }
  }
  log.push('semantic 변수 ' + n + '개 갱신 (Dark ' + SEM.length + ' / Light ' + SEM.length + ')');
}

async function loadMaps() {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync();
  const into = (colName, map) => {
    const c = cols.find((x) => x.name === colName);
    if (!c) throw new Error('컬렉션 없음: ' + colName);
    for (const v of vars) if (v.variableCollectionId === c.id) map[v.name] = v;
  };
  into('ultima-semantic', SV); into('ultima-foundation', FV); into('spacing', SP); into('lefa-colors', PRIM);
  for (const s of await figma.getLocalTextStylesAsync()) STY[s.name] = s;
  for (const s of await figma.getLocalEffectStylesAsync()) FX[s.name] = s;
  await resolveAllColors();
  await figma.loadFontAsync(FB);
  const used = ['Text Font/H3', 'Text Font/B2. Body', 'Text Font/B3. Body', 'Text Font/B4. Body', 'Text Font/C1. Caption',
    'Text Font/C2. Caption', 'Text Font/LABEL', 'Button Font/Medium/Small', 'Button Font/Medium/Medium',
    'Text Font/S1. Subtitle', 'Text Font/S2. Subtitle', 'Text Font/C3. Caption'];
  const missing = [];
  for (const n of used) {
    if (!STY[n]) { missing.push(n + '(스타일 없음)'); continue; }
    try { await figma.loadFontAsync(STY[n].fontName); STYLE_OK.add(n); } catch (e) { missing.push(n); }
  }
  if (missing.length) log.push('주의: 폰트를 못 불러와 Inter로 대체된 스타일 — ' + missing.join(', '));
}

// ---------------------------------------------------------------- helpers
const S = (n) => { const v = SV['color/' + n]; if (!v) throw new Error('semantic 없음: ' + n); return v; };
const F = (n) => { const v = FV[n]; if (!v) throw new Error('foundation 없음: ' + n); return v; };
const G = (n) => { const v = SP[n]; if (!v) throw new Error('spacing 없음: ' + n); return v; };
// 변수에 묶되, 기본값 자리에도 실제 색을 넣는다. 인스턴스 안 인스턴스의 덮어쓰기는 내보내기 등에서
// 변수가 풀리지 않고 기본값으로 그려지는 경우가 있어서, 그때도 올바른 색이 보이게 한다.
const RESOLVED = new Map();
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: RESOLVED.get(v.id) || { r: 0, g: 0, b: 0 } }, 'color', v);
async function resolveAllColors() {
  const vars = await figma.variables.getLocalVariablesAsync('COLOR');
  const byId = new Map(vars.map((v) => [v.id, v]));
  const cols = new Map((await figma.variables.getLocalVariableCollectionsAsync()).map((c) => [c.id, c]));
  const get = async (id) => byId.get(id) || (await figma.variables.getVariableByIdAsync(id).catch(() => null));
  const resolve = async (v, depth = 0) => {
    if (!v || depth > 8) return null;
    const col = cols.get(v.variableCollectionId);
    const mode = col ? col.modes[0].modeId : Object.keys(v.valuesByMode)[0];
    const val = v.valuesByMode[mode];
    if (val && val.type === 'VARIABLE_ALIAS') return resolve(await get(val.id), depth + 1);
    return val && 'r' in val ? { r: val.r, g: val.g, b: val.b } : null;
  };
  for (const v of vars) { const c = await resolve(v); if (c) RESOLVED.set(v.id, c); }
}
const fillV = (n, v) => { n.fills = v ? [paint(v)] : []; };
function strokeV(n, v, wVar, align) {
  n.strokes = [paint(v)];
  n.strokeAlign = align || 'INSIDE';
  n.setBoundVariable('strokeWeight', wVar || F('border/width/default'));
}
function radius(n, key) {
  const v = F('radius/' + key);
  for (const p of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(p, v);
}
function setPad(f, p) { if (typeof p === 'number') p = [p, p, p, p]; [f.paddingTop, f.paddingRight, f.paddingBottom, f.paddingLeft] = p; }
function padX(f, v) { f.setBoundVariable('paddingLeft', v); f.setBoundVariable('paddingRight', v); }
function AL(dir, name, gap, pad) {
  const f = figma.createFrame();
  f.name = name; f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.itemSpacing = gap || 0; setPad(f, pad || 0); f.fills = []; f.clipsContent = false;
  return f;
}
function COMP(name, dir, gap, pad) {
  const c = figma.createComponent();
  if (STAGE) STAGE.appendChild(c); // 페이지 원점(0,0)에 흩어지지 않도록 섹션 안 임시 프레임에서 만든다
  c.name = name; c.layoutMode = dir; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO';
  c.itemSpacing = gap || 0; setPad(c, pad || 0); c.fills = []; c.clipsContent = false;
  return c;
}
// 높이 고정 + 폭 hug (HORIZONTAL 오토레이아웃)
function fixH(n, h) { n.counterAxisSizingMode = 'FIXED'; n.resize(n.width, h); n.primaryAxisSizingMode = 'AUTO'; }
// 폭 고정 + 높이 hug (VERTICAL 오토레이아웃)
function fixW(n, w) { n.counterAxisSizingMode = 'FIXED'; n.resize(w, n.height); n.primaryAxisSizingMode = 'AUTO'; }
function fixBoth(n, w, h) { n.resize(w, h); n.primaryAxisSizingMode = 'FIXED'; n.counterAxisSizingMode = 'FIXED'; }
function center(n) { n.primaryAxisAlignItems = 'CENTER'; n.counterAxisAlignItems = 'CENTER'; }

async function T(str, styleName, colorVar, opts) {
  opts = opts || {};
  const t = figma.createText();
  t.fontName = FB;
  t.characters = str;
  if (STYLE_OK.has(styleName)) await t.setTextStyleIdAsync(STY[styleName].id);
  if (colorVar) fillV(t, colorVar);
  t.name = opts.name || str.slice(0, 30);
  if (opts.w) { t.resize(opts.w, t.height); t.textAutoResize = 'HEIGHT'; }
  return t;
}
function tint(n, v) {
  const p = paint(v);
  if (!('findAll' in n)) return;
  for (const x of n.findAll(() => true)) {
    if (x.type === 'FRAME' || x.type === 'INSTANCE' || x.type === 'GROUP') continue;
    if ('strokes' in x && x.strokes.length) x.strokes = [p];
    if ('fills' in x && x.fills !== figma.mixed && x.fills.length) x.fills = [p];
  }
}
// 아이콘을 키우거나 줄여도 선 두께는 1.5로 유지 (rescale은 선도 같이 키운다)
// 아이콘 선 두께: 크기에 비례 (16px = 1.25, 최소 1) — 12 · 14px 작은 아이콘이 두꺼워 보이지 않게
const iconStroke = (w) => Math.max(1, Math.round(1.25 * w / 16 * 100) / 100);
function keepStroke(n) { if ('findAll' in n) { const w = iconStroke(n.width); for (const x of n.findAll((v) => 'strokes' in v && v.strokes.length && v.type !== 'FRAME' && v.type !== 'INSTANCE')) x.strokeWeight = w; } }
// 빌드가 끝난 뒤 컴포넌트 프레임 안의 모든 아이콘 인스턴스(교체된 것 포함)에 같은 규칙 적용
const ICON_SETS = new Set(['140:402', '137:2']);
async function normalizeIconStrokes(frames) {
  const iconIds = new Set(Object.values(ICON));
  let n = 0;
  for (const f of frames) {
    for (const inst of f.findAll((x) => x.type === 'INSTANCE')) {
      const mc = await inst.getMainComponentAsync();
      if (!mc) continue;
      const isIcon = iconIds.has(mc.id) || (mc.parent && ICON_SETS.has(mc.parent.id));
      if (!isIcon) continue;
      const w = iconStroke(Math.max(inst.width, inst.height));
      for (const v of inst.findAll((x) => 'strokes' in x && x.strokes.length && x.type !== 'FRAME' && x.type !== 'INSTANCE')) if (v.strokeWeight !== w) v.strokeWeight = w;
      n++;
    }
  }
  log.push('아이콘 선 두께 정리 ' + n + '개 (16px = 1.25, 크기 비례)');
}
async function icon(key, colorVar, scale, name) {
  const comp = await figma.getNodeByIdAsync(ICON[key]);
  let n;
  if (comp && comp.type === 'COMPONENT') n = comp.createInstance();
  else { n = figma.createFrame(); n.resize(16, 16); n.fills = []; }
  n.name = name || 'Icon';
  tint(n, colorVar);
  if (scale && scale !== 1) n.rescale(scale);
  keepStroke(n);
  return n;
}
function exposeIcons(c) {
  for (const i of c.findAll((n) => n.type === 'INSTANCE')) { try { i.isExposedInstance = true; } catch (e) { /* noop */ } }
}

// 문서 프레임 (1단계와 같은 모양)
async function docFrame(name, idx) {
  const old = section.children.find((c) => c.name === name && c.type === 'FRAME');
  if (old) old.remove();
  const f = AL('VERTICAL', name, 24, 48);
  f.cornerRadius = 32; fillV(f, PRIM['white/100']);
  section.appendChild(f); f.x = COL_X(idx); f.y = ROW_Y;
  fixW(f, 1096);
  f.appendChild(await T(name, 'Text Font/H3', PRIM['black/100']));
  const d = figma.createRectangle(); d.name = 'Divider'; d.resize(1000, 1); fillV(d, PRIM['white/50']);
  f.appendChild(d); d.layoutAlign = 'STRETCH';
  return f;
}
async function group(parent, label, dark) {
  const g = AL('VERTICAL', label, 10, 0);
  parent.appendChild(g); g.layoutAlign = 'STRETCH';
  g.appendChild(await T(label, 'Text Font/B2. Body', PRIM['black/100']));
  const rows = AL('VERTICAL', 'Rows', 16, dark ? 32 : 24);
  rows.cornerRadius = 16; fillV(rows, dark ? S('bg/canvas') : PRIM['white/80']);
  g.appendChild(rows); rows.layoutAlign = 'STRETCH';
  return rows;
}
async function table(rows, cols, data) {
  const h = AL('HORIZONTAL', 'Header', 16, 0); rows.appendChild(h);
  for (const [c, w] of cols) h.appendChild(await T(c, 'Text Font/C2. Caption', PRIM['black/20'], { w }));
  for (const r of data) {
    const row = AL('HORIZONTAL', String(r[0]), 16, 0); rows.appendChild(row);
    for (let i = 0; i < cols.length; i++) {
      row.appendChild(await T(String(r[i]), 'Text Font/B3. Body', i === 0 ? PRIM['black/100'] : PRIM['black/40'], { w: cols[i][1] }));
    }
  }
}
async function caption(panel, str) { panel.appendChild(await T(str, 'Text Font/C2. Caption', S('text/secondary'), { w: 900 })); }

// variants → 컴포넌트 세트 + 격자 배치
function combine(cells, panel, name) {
  const set = figma.combineAsVariants(cells.map((c) => c.node), panel);
  set.name = name;
  set.fills = [];
  set.strokes = [{ type: 'SOLID', color: { r: 0.592, g: 0.278, b: 1 } }];
  set.dashPattern = [6, 4]; set.strokeWeight = 1; set.cornerRadius = 8;
  layoutGrid(set, cells);
  return set;
}
// 세트 안 variant를 row × col 격자로 놓고 세트 크기를 맞춘다
function layoutGrid(set, cells) {
  const gapX = 24, gapY = 20, pad = 24, colW = {}, rowH = {};
  for (const c of cells) {
    colW[c.col] = Math.max(colW[c.col] || 0, c.node.width);
    rowH[c.row] = Math.max(rowH[c.row] || 0, c.node.height);
  }
  const cx = {}, ry = {};
  let acc = pad;
  for (const k of Object.keys(colW).map(Number).sort((a, b) => a - b)) { cx[k] = acc; acc += colW[k] + gapX; }
  const W = acc - gapX + pad;
  acc = pad;
  for (const k of Object.keys(rowH).map(Number).sort((a, b) => a - b)) { ry[k] = acc; acc += rowH[k] + gapY; }
  const H = acc - gapY + pad;
  for (const c of cells) { c.node.x = cx[c.col]; c.node.y = ry[c.row] + (rowH[c.row] - c.node.height) / 2; }
  set.resize(W, H);
}
// variant 자신의 레이어만 (중첩 인스턴스 안쪽 레이어에는 속성을 걸 수 없다)
function ownNodes(v, pred) {
  return v.findAll(pred).filter((n) => { for (let p = n.parent; p && p !== v; p = p.parent) if (p.type === 'INSTANCE') return false; return true; });
}
function propText(set, prop, def, nodeName) {
  const key = set.addComponentProperty(prop, 'TEXT', def);
  for (const v of set.children) for (const n of ownNodes(v, (x) => x.type === 'TEXT' && x.name === nodeName)) {
    n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences || {}, { characters: key });
  }
  return key;
}
function propBool(set, prop, def, nodeName) {
  const key = set.addComponentProperty(prop, 'BOOLEAN', def);
  for (const v of set.children) for (const n of ownNodes(v, (x) => x.name === nodeName)) {
    n.visible = def;
    n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences || {}, { visible: key });
  }
  return key;
}
function describe(set, text) { set.description = text; }

// ---------------------------------------------------------------- BUTTON
const BTN_DESC = {
  Button: '기본 버튼. Variant × Size(sm 28 / md 32 / lg 40) × State. 앞뒤 아이콘은 기본으로 켜져 있고, Leading/Trailing icon으로 끄거나 중첩 인스턴스의 Name으로 교체. Secondary는 기본 배경 없음 — Background 켜고 Background 레이어 채우기를 바꾸면 그 색. Soft는 테두리 없이 채우기만 (기본 bg/surface-3) — Background 레이어 채우기를 바꾸면 그 색, hover/pressed는 State 레이어(text/primary 6% · 12%)가 덮는다.',
  'Icon Button': '아이콘 전용 버튼 (레일, 툴바). lg는 radius/lg + 20px 아이콘. Secondary는 기본 배경 없음 — Background 켜고 Background 레이어 채우기를 바꾸면 그 색.',
};
// Secondary 기본 채우기 없음 · Soft 채우기는 Background 레이어 — 둘 다 buttonBackground()가 레이어를 붙인다
const BTN_VAR = {
  Primary: { bg: ['action/primary', 'action/primary-hover', 'action/primary-pressed'], fg: 'text/on-action' },
  Secondary: { bg: [null, 'state/hover', 'state/pressed'], fg: 'text/primary', stroke: 'border/default' },
  Soft: { bg: [null, null, null], fg: 'text/primary' },
  Ghost: { bg: [null, 'state/hover', 'state/pressed'], fg: 'text/primary' },
  Danger: { bg: ['action/danger', 'action/danger-hover', 'action/danger-pressed'], fg: 'text/on-danger' },
};
const BTN_SIZE = {
  sm: { h: 28, hv: 'size/control/sm', px: 's-10', gap: 's-4', ts: 'Button Font/Medium/Small' },
  md: { h: 32, hv: 'size/control/md', px: 's-12', gap: 's-6', ts: 'Button Font/Medium/Medium' },
  lg: { h: 40, hv: 'size/control/lg', px: 's-16', gap: 's-8', ts: 'Button Font/Medium/Medium' },
};
const BTN_STATES = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled'];
const BTN_CAPTION = 'Variant (Primary · Secondary · Soft · Ghost · Danger) × Size (sm · md · lg) × State (Default · Hover · Pressed · Focus · Disabled)  |  Label(Text) · Leading/Trailing icon(Boolean) · Background(Boolean, Secondary)';
async function buttonCell(vk, sk, st) {
  const v = BTN_VAR[vk], s = BTN_SIZE[sk];
  const c = COMP(`Variant=${vk}, Size=${sk}, State=${st}`, 'HORIZONTAL', 0, 0);
  center(c);
  padX(c, G(s.px)); c.setBoundVariable('itemSpacing', G(s.gap));
  const bg = v.bg[st === 'Hover' ? 1 : st === 'Pressed' ? 2 : 0];
  fillV(c, bg ? S(bg) : null);
  if (v.stroke) strokeV(c, S(v.stroke));
  if (st === 'Focus') strokeV(c, S('border/focus'), F('border/width/strong'), 'OUTSIDE');
  if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
  c.appendChild(await icon('plus', S(v.fg), 1, 'Leading icon'));
  c.appendChild(await T('Button', s.ts, S(v.fg), { name: 'Label' }));
  c.appendChild(await icon('chevDown', S(v.fg), 1, 'Trailing icon'));
  fixH(c, s.h); c.setBoundVariable('height', F(s.hv)); radius(c, 'md');
  exposeIcons(c);
  return c;
}
// 세트 격자: 줄 = Variant × Size, 칸 = State (combine과 같은 간격)
function btnGrid(set) {
  const vk = Object.keys(BTN_VAR), sk = Object.keys(BTN_SIZE);
  return set.children.map((node) => {
    const m = /Variant=([^,]+), Size=([^,]+), State=([^,]+)/.exec(node.name);
    return { node, row: vk.indexOf(m[1]) * sk.length + sk.indexOf(m[2]), col: BTN_STATES.indexOf(m[3]) };
  });
}

async function buildButtons() {
  const f = await docFrame('BUTTON', 0);
  // Button
  let panel = await group(f, 'Button', true);
  let cells = [];
  const vk = Object.keys(BTN_VAR), sk = Object.keys(BTN_SIZE);
  for (let vi = 0; vi < vk.length; vi++) for (let si = 0; si < sk.length; si++) for (let ti = 0; ti < BTN_STATES.length; ti++) {
    cells.push({ node: await buttonCell(vk[vi], sk[si], BTN_STATES[ti]), row: vi * 3 + si, col: ti });
  }
  let set = combine(cells, panel, 'Button');
  propText(set, 'Label', 'Button', 'Label');
  propBool(set, 'Leading icon', true, 'Leading icon');
  propBool(set, 'Trailing icon', true, 'Trailing icon');
  describe(set, BTN_DESC.Button);
  await caption(panel, BTN_CAPTION);

  // Icon Button
  panel = await group(f, 'Icon Button', true);
  const IV = {
    Ghost: { bg: [null, 'state/hover', 'state/selected'] },
    Secondary: { bg: [null, 'state/hover', 'state/selected'], stroke: 'border/default' },
  };
  const IS = { sm: [28, 'size/control/sm', 'md', 1], md: [32, 'size/control/md', 'md', 1], lg: [40, 'size/control/lg', 'lg', 1.125] };
  const IST = ['Default', 'Hover', 'Selected', 'Disabled'];
  cells = [];
  const ivk = Object.keys(IV), isk = Object.keys(IS);
  for (let vi = 0; vi < ivk.length; vi++) for (let si = 0; si < isk.length; si++) for (let ti = 0; ti < IST.length; ti++) {
    const v = IV[ivk[vi]], [px, hv, rk, sc] = IS[isk[si]], st = IST[ti];
    const c = COMP(`Variant=${ivk[vi]}, Size=${isk[si]}, State=${st}`, 'HORIZONTAL', 0, 0);
    center(c);
    const bg = v.bg[st === 'Hover' ? 1 : st === 'Selected' ? 2 : 0];
    fillV(c, bg ? S(bg) : null);
    if (v.stroke) strokeV(c, S(v.stroke));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    c.appendChild(await icon('plus', S(st === 'Default' || st === 'Disabled' ? 'icon/secondary' : 'icon/primary'), sc, 'Icon'));
    fixBoth(c, px, px); c.setBoundVariable('width', F(hv)); c.setBoundVariable('height', F(hv)); radius(c, rk);
    exposeIcons(c);
    cells.push({ node: c, row: vi * 3 + si, col: ti });
  }
  set = combine(cells, panel, 'Icon Button');
  describe(set, BTN_DESC['Icon Button']);
  await caption(panel, 'Variant (Ghost · Secondary) × Size (sm 28 · md 32 · lg 40) × State (Default · Hover · Selected · Disabled)  |  Background(Boolean, Secondary)');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Button', 'Variant · Size · State · Label · Leading/Trailing icon · Background', 'action/*, state/*, border/default·focus, bg/surface-2(Background 켜면), radius/md, s-10·12·16'],
    ['Icon Button', 'Variant · Size · State · Background', 'state/hover·selected, icon/primary·secondary, border/default, radius/md·lg'],
  ]);
  return f;
}

// ---------------------------------------------------------------- INPUT & SELECT
async function inputField(parentVertical, opts) {
  // opts: h, hv, state, valueText, trailing, vertical(textarea)
  const st = opts.state;
  const field = AL(opts.vertical ? 'VERTICAL' : 'HORIZONTAL', 'Field', 0, 0);
  parentVertical.appendChild(field); field.layoutAlign = 'STRETCH';
  // 양옆 10 · (Textarea) 위아래 10 — 글자가 테두리에 붙어 보이지 않게 사방을 같게
  padX(field, G('s-10'));
  field.setBoundVariable('itemSpacing', G('s-8'));
  if (opts.vertical) { field.setBoundVariable('paddingTop', G('s-10')); field.setBoundVariable('paddingBottom', G('s-10')); }
  else field.counterAxisAlignItems = 'CENTER';
  fillV(field, S(st === 'Hover' ? 'state/hover' : 'bg/field'));
  // 포커스: 굵기는 그대로 1px, 색만 border/focus로 (2px 밝은 테두리는 너무 튐)
  if (st === 'Focus' || st === 'Open') strokeV(field, S('border/focus'));
  else if (st === 'Error') strokeV(field, S('feedback/danger'));
  else strokeV(field, S(st === 'Hover' ? 'border/hover' : 'border/default'));
  radius(field, 'md');
  if (!opts.vertical && opts.leading) field.appendChild(await icon('search', S('icon/secondary'), 1, 'Leading icon'));
  const val = await T(opts.valueText, 'Text Font/B3. Body', S(opts.valueColor || 'text/tertiary'), { name: 'Value' });
  field.appendChild(val);
  if (opts.vertical) { val.layoutAlign = 'STRETCH'; val.textAutoResize = 'HEIGHT'; } else val.layoutGrow = 1;
  if (opts.trailing) field.appendChild(await icon(opts.trailing, S('icon/secondary'), 1, 'Trailing icon'));
  // 아이콘은 사방 여백을 위아래와 같게: 32 높이 - 16 아이콘 → 8
  if (opts.trailing && !opts.vertical) field.setBoundVariable('paddingRight', G('s-8'));
  if (opts.vertical) { field.primaryAxisSizingMode = 'FIXED'; field.resize(field.width, opts.h); }
  else { field.counterAxisSizingMode = 'FIXED'; field.resize(field.width, opts.h); if (opts.hv) field.setBoundVariable('height', F(opts.hv)); }
  // layoutAlign STRETCH만으로는 hug 폭이 이겨서 필드가 글자 길이에 맞춰 줄어든다 → Fill container로 고정
  field.layoutSizingHorizontal = 'FILL';
  return field;
}
// 라벨 줄: 글자 + 필수 표시 * (feedback/danger, Required 속성으로 켬)
async function fieldLabelRow() {
  const r = AL('HORIZONTAL', 'Label', 2, 0); r.counterAxisAlignItems = 'CENTER';
  r.appendChild(await T('Label', 'Text Font/LABEL', S('text/secondary'), { name: 'Label text' }));
  r.appendChild(await T('*', 'Text Font/LABEL', S('feedback/danger'), { name: 'Required' }));
  return r;
}
// 도움말 줄: 오류일 땐 앞에 circle-alert 14
async function fieldHelperRow(st) {
  const r = AL('HORIZONTAL', 'Helper', 4, 0); r.counterAxisAlignItems = 'CENTER';
  if (st === 'Error') r.appendChild(await iconN('circle-alert', S('feedback/danger'), 0.875, 'Error icon'));
  r.appendChild(await T('Helper text', 'Text Font/C1. Caption', S(st === 'Error' ? 'feedback/danger' : 'text/tertiary'), { name: 'Helper text' }));
  return r;
}
async function buildInputs() {
  const f = await docFrame('INPUT & SELECT', 1);
  // Input
  let panel = await group(f, 'Input', true);
  const SZ = { md: [32, 'size/control/md'], lg: [40, 'size/control/lg'] };
  const ST = ['Default', 'Hover', 'Focus', 'Error', 'Disabled'];
  let cells = [];
  const szk = Object.keys(SZ);
  for (let si = 0; si < szk.length; si++) for (let ti = 0; ti < ST.length; ti++) {
    const st = ST[ti];
    const c = COMP(`Size=${szk[si]}, State=${st}`, 'VERTICAL', 8, 0);
    c.appendChild(await fieldLabelRow());
    await inputField(c, { h: SZ[szk[si]][0], hv: SZ[szk[si]][1], state: st, valueText: 'Placeholder', leading: true });
    c.appendChild(await fieldHelperRow(st));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    fixW(c, 280);
    exposeIcons(c);
    cells.push({ node: c, row: ti, col: si });
  }
  let set = combine(cells, panel, 'Input');
  propText(set, 'Label', 'Label', 'Label text'); propText(set, 'Placeholder', 'Placeholder', 'Value'); propText(set, 'Helper', 'Helper text', 'Helper text');
  propBool(set, 'Show label', true, 'Label'); propBool(set, 'Show helper', true, 'Helper'); propBool(set, 'Leading icon', false, 'Leading icon'); propBool(set, 'Required', false, 'Required');
  describe(set, '텍스트 입력. 검색 바는 Leading icon을 켜서 사용. Required = 라벨 뒤 * (feedback/danger), Error = 도움말 앞 circle-alert 14.');
  await caption(panel, 'Size (md 32 · lg 40) × State (Default · Hover · Focus · Error · Disabled)  |  Label · Placeholder · Helper(Text) · Show label · Show helper · Leading icon · Required(Boolean)');

  // Textarea
  panel = await group(f, 'Textarea', true);
  const TST = ['Default', 'Focus', 'Error', 'Disabled'];
  cells = [];
  for (let i = 0; i < TST.length; i++) {
    const st = TST[i];
    const c = COMP(`State=${st}`, 'VERTICAL', 8, 0);
    c.appendChild(await fieldLabelRow());
    await inputField(c, { h: 96, state: st, valueText: 'Placeholder', vertical: true });
    c.appendChild(await fieldHelperRow(st));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    fixW(c, 280);
    cells.push({ node: c, row: Math.floor(i / 2), col: i % 2 });
  }
  set = combine(cells, panel, 'Textarea');
  propText(set, 'Label', 'Label', 'Label text'); propText(set, 'Placeholder', 'Placeholder', 'Value'); propText(set, 'Helper', 'Helper text', 'Helper text');
  propBool(set, 'Show label', true, 'Label'); propBool(set, 'Show helper', true, 'Helper'); propBool(set, 'Required', false, 'Required');
  await caption(panel, 'State (Default · Focus · Error · Disabled)  |  높이 96, 패딩 s-10 (사방)');

  // Select
  panel = await group(f, 'Select', true);
  const SST = ['Default', 'Hover', 'Open', 'Disabled'];
  cells = [];
  for (let i = 0; i < SST.length; i++) {
    const st = SST[i];
    const c = COMP(`State=${st}`, 'VERTICAL', 0, 0);
    await inputField(c, { h: 32, hv: 'size/control/md', state: st, valueText: 'General Knowledge', valueColor: 'text/primary', trailing: st === 'Open' ? 'chevUp' : 'chevDown' });
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    fixW(c, 240);
    cells.push({ node: c, row: Math.floor(i / 2), col: i % 2 });
  }
  set = combine(cells, panel, 'Select');
  propText(set, 'Value', 'General Knowledge', 'Value');
  describe(set, '드롭다운 트리거. 열린 상태에서는 아래에 Menu를 4px 띄워 배치.');
  await caption(panel, 'State (Default · Hover · Open · Disabled)  |  Value(Text)');

  // Menu Item
  panel = await group(f, 'Menu Item & Menu', true);
  const MST = ['Default', 'Hover', 'Selected', 'Disabled'];
  cells = [];
  for (let i = 0; i < MST.length; i++) {
    const st = MST[i];
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, 0);
    c.counterAxisAlignItems = 'CENTER';
    padX(c, G('s-8')); c.setBoundVariable('itemSpacing', G('s-8'));
    // 메뉴는 떠 있는 면 위: hover = state/hover-raised, 선택은 배경 없이 체크로만 (macOS 메뉴처럼)
    fillV(c, st === 'Hover' ? S('state/hover-raised') : null);
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    c.appendChild(await icon('folder', S(st === 'Default' || st === 'Disabled' ? 'icon/secondary' : 'icon/primary'), 1, 'Leading icon'));
    const lab = await T('Menu item', 'Text Font/B3. Body', S('text/primary'), { name: 'Label' });
    c.appendChild(lab); lab.layoutGrow = 1;
    const chk = await icon('check', S('icon/primary'), 1, 'Check'); chk.visible = st === 'Selected';
    c.appendChild(chk);
    c.resize(212, 32); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
    c.setBoundVariable('height', F('size/control/md')); radius(c, 'md');
    exposeIcons(c);
    cells.push({ node: c, row: Math.floor(i / 2), col: i % 2 });
  }
  const itemSet = combine(cells, panel, 'Menu Item');
  const labelKey = propText(itemSet, 'Label', 'Menu item', 'Label');
  propBool(itemSet, 'Leading icon', true, 'Leading icon');
  describe(itemSet, '메뉴/드롭다운 항목. 높이 32, radius/md (= Menu radius/lg 12 − 패딩 4). Hover = state/hover-raised, Selected = 체크만 (배경 없음).');

  // Menu (조합 컴포넌트)
  const menu = COMP('Menu', 'VERTICAL', 2, 4);
  fixW(menu, 220);
  fillV(menu, S('bg/surface-2')); strokeV(menu, S('border/default')); radius(menu, 'lg');
  if (FX['Shadow/400']) await menu.setEffectStyleIdAsync(FX['Shadow/400'].id);
  for (const [lab, st] of [['Open', 'Hover'], ['Rename', 'Default'], ['Duplicate', 'Selected'], ['Archive', 'Disabled']]) {
    const v = itemSet.children.find((x) => x.name === 'State=' + st);
    const inst = v.createInstance();
    menu.appendChild(inst); inst.layoutAlign = 'STRETCH';
    try { inst.setProperties({ [labelKey]: lab }); } catch (e) { /* 폰트 미설치 시 기본 라벨 유지 */ }
  }
  menu.description = 'Menu Item 인스턴스를 담는 팝오버. Elevation Level 2 (surface-2 + border/default + Shadow/400).';
  panel.appendChild(menu);
  await caption(panel, 'Menu Item: State (Default · Hover · Selected · Disabled) | Label(Text) · Leading icon(Boolean)   ·   Menu: padding 4 · gap 2 · radius/lg · Shadow/400');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Input', 'Size · State · Label · Placeholder · Helper · Leading icon', 'bg/field, border/default·strong·focus, feedback/danger, radius/md'],
    ['Textarea', 'State · Label · Placeholder · Helper', 'Input과 동일, 높이 96'],
    ['Select', 'State · Value', 'Input 필드 + chevron, Open = border/focus'],
    ['Menu Item / Menu', 'State · Label · Leading icon', 'state/hover-raised, check, bg/surface-2, Shadow/400'],
  ]);
  return f;
}

// ---------------------------------------------------------------- SELECTION CONTROLS
async function controlLabel(c) { c.appendChild(await T('Label', 'Text Font/B3. Body', S('text/primary'), { name: 'Label' })); }
async function buildSelection() {
  const f = await docFrame('SELECTION CONTROLS', 2);
  const ST = ['Default', 'Hover', 'Disabled'];

  // Checkbox
  let panel = await group(f, 'Checkbox', true);
  let cells = [];
  const CH = ['Off', 'On', 'Indeterminate'];
  for (let ci = 0; ci < CH.length; ci++) for (let ti = 0; ti < ST.length; ti++) {
    const ch = CH[ci], st = ST[ti];
    const c = COMP(`Checked=${ch}, State=${st}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    c.setBoundVariable('itemSpacing', G('s-8'));
    const box = AL('HORIZONTAL', 'Box', 0, 0); center(box); fixBoth(box, 16, 16); radius(box, 'xs');
    if (ch === 'Off') { fillV(box, S(st === 'Hover' ? 'state/hover' : 'bg/field')); strokeV(box, S('border/strong')); }
    else { fillV(box, S(st === 'Hover' ? 'action/primary-hover' : 'action/primary')); }
    if (ch === 'On') box.appendChild(await icon('check', S('text/on-action'), 0.75, 'Check'));
    if (ch === 'Indeterminate') { const r = figma.createRectangle(); r.name = 'Dash'; r.resize(8, 2); r.cornerRadius = 1; fillV(r, S('text/on-action')); box.appendChild(r); }
    c.appendChild(box); await controlLabel(c);
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    cells.push({ node: c, row: ci, col: ti });
  }
  let set = combine(cells, panel, 'Checkbox');
  propText(set, 'Label', 'Label', 'Label'); propBool(set, 'Show label', true, 'Label');
  await caption(panel, 'Checked (Off · On · Indeterminate) × State (Default · Hover · Disabled)  |  박스 16, radius/xs');

  // Radio
  panel = await group(f, 'Radio', true);
  cells = [];
  for (let ci = 0; ci < 2; ci++) for (let ti = 0; ti < ST.length; ti++) {
    const on = ci === 1, st = ST[ti];
    const c = COMP(`Checked=${on ? 'On' : 'Off'}, State=${st}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    c.setBoundVariable('itemSpacing', G('s-8'));
    const dot = AL('HORIZONTAL', 'Circle', 0, 0); center(dot); fixBoth(dot, 16, 16); radius(dot, 'full');
    if (!on) { fillV(dot, S(st === 'Hover' ? 'state/hover' : 'bg/field')); strokeV(dot, S('border/strong')); }
    else {
      fillV(dot, S(st === 'Hover' ? 'action/primary-hover' : 'action/primary'));
      const e = figma.createEllipse(); e.name = 'Dot'; e.resize(6, 6); fillV(e, S('text/on-action')); dot.appendChild(e);
    }
    c.appendChild(dot); await controlLabel(c);
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    cells.push({ node: c, row: ci, col: ti });
  }
  set = combine(cells, panel, 'Radio');
  propText(set, 'Label', 'Label', 'Label'); propBool(set, 'Show label', true, 'Label');
  await caption(panel, 'Checked (Off · On) × State (Default · Hover · Disabled)');

  // Switch
  panel = await group(f, 'Switch', true);
  cells = [];
  for (let ci = 0; ci < 2; ci++) for (let ti = 0; ti < ST.length; ti++) {
    const on = ci === 1, st = ST[ti];
    const c = COMP(`Checked=${on ? 'On' : 'Off'}, State=${st}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    c.setBoundVariable('itemSpacing', G('s-8'));
    const tr = AL('HORIZONTAL', 'Track', 0, 2); fixBoth(tr, 32, 18); radius(tr, 'full');
    tr.counterAxisAlignItems = 'CENTER'; tr.primaryAxisAlignItems = on ? 'MAX' : 'MIN';
    if (on) fillV(tr, S(st === 'Hover' ? 'action/primary-hover' : 'action/primary'));
    else { fillV(tr, S('control/track-off')); if (st === 'Hover') strokeV(tr, S('border/hover')); }
    const k = figma.createEllipse(); k.name = 'Knob'; k.resize(14, 14); fillV(k, S(on ? 'text/on-action' : 'control/knob')); tr.appendChild(k);
    c.appendChild(tr); await controlLabel(c);
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    cells.push({ node: c, row: ci, col: ti });
  }
  set = combine(cells, panel, 'Switch');
  propText(set, 'Label', 'Label', 'Label'); propBool(set, 'Show label', true, 'Label');
  await caption(panel, 'Checked (Off · On) × State (Default · Hover · Disabled)  |  트랙 32×18, 노브 14, radius/full');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Checkbox', 'Checked · State · Label · Show label', 'bg/field, border/strong, action/primary, text/on-action, radius/xs'],
    ['Radio', 'Checked · State · Label · Show label', 'action/primary, control/knob, radius/full'],
    ['Switch', 'Checked · State · Label · Show label', 'control/track-off, action/primary, control/knob'],
  ]);
  return f;
}

// ---------------------------------------------------------------- BADGE & TAG
async function buildBadges() {
  const f = await docFrame('BADGE & TAG', 3);

  // Badge (count)
  let panel = await group(f, 'Badge', true);
  let cells = [];
  const BV = { Neutral: ['bg/surface-3', 'text/primary'], Brand: ['brand/bg', 'brand/fg'], Danger: ['feedback/danger-bg', 'feedback/danger'] };
  let i = 0;
  for (const k of Object.keys(BV)) {
    const c = COMP(`Variant=${k}`, 'HORIZONTAL', 0, 0); center(c);
    padX(c, G('s-6')); fillV(c, S(BV[k][0]));
    c.appendChild(await T('10', 'Text Font/C2. Caption', S(BV[k][1]), { name: 'Count' }));
    fixH(c, 24); c.setBoundVariable('height', F('size/control/xs')); c.minWidth = 24; radius(c, 'sm');
    cells.push({ node: c, row: 0, col: i++ });
  }
  let set = combine(cells, panel, 'Badge');
  propText(set, 'Count', '10', 'Count');
  describe(set, '숫자 배지 (트리 아이템 카운트 등). 높이 24, 최소 폭 24, radius/sm.');
  await caption(panel, 'Variant (Neutral · Brand · Danger)  |  Count(Text)');

  // Tag
  panel = await group(f, 'Tag', true);
  cells = [];
  const TV = {
    Neutral: ['bg/surface-3', 'text/secondary'], Brand: ['brand/bg', 'brand/fg'], Success: ['feedback/success-bg', 'feedback/success'],
    Warning: ['feedback/warning-bg', 'feedback/warning'], Danger: ['feedback/danger-bg', 'feedback/danger'], Info: ['feedback/info-bg', 'feedback/info'],
  };
  i = 0;
  for (const k of Object.keys(TV)) {
    const c = COMP(`Color=${k}`, 'HORIZONTAL', 0, 0); c.counterAxisAlignItems = 'CENTER';
    padX(c, G('s-8')); c.setBoundVariable('itemSpacing', G('s-4')); fillV(c, S(TV[k][0]));
    const dot = figma.createEllipse(); dot.name = 'Dot'; dot.resize(6, 6); fillV(dot, S(TV[k][1])); c.appendChild(dot);
    c.appendChild(await T(k, 'Text Font/C2. Caption', S(TV[k][1]), { name: 'Label' }));
    c.appendChild(await icon('x', S(TV[k][1]), 0.75, 'Remove'));
    fixH(c, 24); c.setBoundVariable('height', F('size/control/xs')); radius(c, 'sm');
    cells.push({ node: c, row: Math.floor(i / 3), col: i % 3 }); i++;
  }
  set = combine(cells, panel, 'Tag');
  propText(set, 'Label', 'Tag', 'Label'); propBool(set, 'Dot', true, 'Dot'); propBool(set, 'Removable', false, 'Remove');
  await caption(panel, 'Color (Neutral · Brand · Success · Warning · Danger · Info)  |  Label(Text) · Dot · Removable(Boolean)');

  // Chip
  panel = await group(f, 'Chip', true);
  cells = [];
  const CST = ['Default', 'Hover'];
  for (let si = 0; si < 2; si++) for (let ti = 0; ti < CST.length; ti++) {
    const on = si === 1, st = CST[ti];
    const c = COMP(`Selected=${on ? 'On' : 'Off'}, State=${st}`, 'HORIZONTAL', 0, 0); c.counterAxisAlignItems = 'CENTER';
    padX(c, G('s-12')); c.setBoundVariable('itemSpacing', G('s-6'));
    if (on) fillV(c, S(st === 'Hover' ? 'state/pressed' : 'state/selected'));
    else { fillV(c, st === 'Hover' ? S('state/hover') : null); strokeV(c, S('border/default')); }
    const ck = await icon('check', S(on ? 'icon/primary' : 'icon/secondary'), 0.75, 'Check'); ck.visible = on; c.appendChild(ck);
    c.appendChild(await T('Filter', 'Text Font/B4. Body', S(on ? 'text/primary' : 'text/secondary'), { name: 'Label' }));
    fixH(c, 28); c.setBoundVariable('height', F('size/control/sm')); radius(c, 'sm');
    cells.push({ node: c, row: si, col: ti });
  }
  set = combine(cells, panel, 'Chip');
  propText(set, 'Label', 'Filter', 'Label');
  describe(set, '필터/선택 칩. 선택 시 state/selected 채움 + 체크 (brand는 강조에만).');
  await caption(panel, 'Selected (Off · On) × State (Default · Hover)  |  Label(Text)');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Badge', 'Variant · Count', 'bg/surface-3, brand/*, feedback/danger*, radius/sm, control/xs'],
    ['Tag', 'Color · Label · Dot · Removable', 'feedback/*-bg + feedback/*, radius/sm'],
    ['Chip', 'Selected · State · Label', 'border/default, state/selected·pressed, text/primary, radius/sm, control/sm'],
  ]);
  return f;
}

// ---------------------------------------------------------------- CARD
async function buildCards() {
  const f = await docFrame('CARD', 4);
  const panel = await group(f, 'Card', true);
  const CS = { Default: ['bg/surface-1', 'border/subtle'], Hover: ['bg/surface-2', 'border/default'], Selected: ['bg/surface-2', 'border/strong'] };
  const cells = [];
  let i = 0;
  for (const st of Object.keys(CS)) {
    const c = COMP(`State=${st}`, 'VERTICAL', 12, 0);
    c.setBoundVariable('itemSpacing', G('s-12'));
    for (const p of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) c.setBoundVariable(p, G('s-16'));
    fillV(c, S(CS[st][0])); strokeV(c, S(CS[st][1])); radius(c, 'lg');
    const th = AL('HORIZONTAL', 'Thumbnail', 0, 0); center(th);
    c.appendChild(th); th.layoutAlign = 'STRETCH';
    th.counterAxisSizingMode = 'FIXED'; th.resize(208, 120);
    fillV(th, S('bg/surface-3')); radius(th, 'md');
    th.appendChild(await icon('folder', S('icon/secondary'), 2, 'Icon'));
    const txt = AL('VERTICAL', 'Text', 2, 0); c.appendChild(txt); txt.layoutAlign = 'STRETCH';
    txt.appendChild(await T('Onboarding', 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
    txt.appendChild(await T('15 Files', 'Text Font/C1. Caption', S('text/secondary'), { name: 'Meta' }));
    fixW(c, 240);
    exposeIcons(c);
    cells.push({ node: c, row: 0, col: i++ });
  }
  const set = combine(cells, panel, 'Card');
  propText(set, 'Title', 'Onboarding', 'Title'); propText(set, 'Meta', '15 Files', 'Meta'); propBool(set, 'Thumbnail', true, 'Thumbnail');
  describe(set, '폴더/콘텐츠 카드. Elevation Level 0 (surface-1 + border/subtle), 패딩 s-16, radius/lg.');
  await caption(panel, 'State (Default · Hover · Selected)  |  Title · Meta(Text) · Thumbnail(Boolean)  |  폭 240, 카드 사이 s-16');

  const spec = await group(f, 'spec', false);
  await table(spec, [['State', 180], ['Surface', 380], ['Border', 360]], [
    ['Default', 'color/bg/surface-1', 'color/border/subtle'],
    ['Hover', 'color/bg/surface-2', 'color/border/default'],
    ['Selected', 'color/bg/surface-2', 'color/border/strong'],
  ]);
  return f;
}

// ================================================================ 3단계 (Lumen 카탈로그 기준)
// 2단계 세트(Button · Badge · Icon Button · Menu)를 인스턴스로 재사용한다.
function setOf(name) { return section.findOne((n) => n.type === 'COMPONENT_SET' && n.name === name); }
function compOf(name) { return section.findOne((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET' && n.name === name); }
// 세트의 variant 인스턴스. props는 속성 이름(접미사 #id 없이)으로 받는다.
function inst(setName, variant, props) {
  const s = setOf(setName) || setOf3[setName];
  if (!s) throw new Error('세트 없음: ' + setName);
  const v = s.children.find((c) => c.name === variant);
  if (!v) throw new Error(`variant 없음: ${setName} / ${variant}`);
  const i = v.createInstance();
  if (props) applyProps(i, s, props);
  return i;
}
const setOf3 = {}; // 이번 실행에서 만든 세트 (section.findOne 보다 빠르고 확실하게)
function applyProps(i, s, props) {
  const defs = s.componentPropertyDefinitions;
  const p = {};
  for (const [k, val] of Object.entries(props)) {
    const key = Object.keys(defs).find((d) => d.split('#')[0] === k);
    if (key) p[key] = val;
  }
  if (Object.keys(p).length) i.setProperties(p);
}
async function swapIcon(instance, nestedName, key, colorVar) {
  const n = instance.findOne((x) => x.type === 'INSTANCE' && x.name === nestedName);
  const comp = await figma.getNodeByIdAsync(ICON[key]);
  if (n && comp) { n.swapComponent(comp); n.name = nestedName; if (colorVar) tint(n, colorVar); } // 다른 세트로 바꾸면 이름이 세트 이름이 되므로 되돌린다
}
function hline(n, colorVar, side) { // 한쪽 테두리만 1px
  n.strokes = [paint(colorVar)]; n.strokeAlign = 'INSIDE';
  n.strokeTopWeight = 0; n.strokeBottomWeight = 0; n.strokeLeftWeight = 0; n.strokeRightWeight = 0;
  n['stroke' + side + 'Weight'] = 1;
}
const textOf = (n, name) => n.findOne((x) => x.type === 'TEXT' && x.name === name);

// ---------------------------------------------------------------- DATA DISPLAY: Avatar · List Item · Table
async function buildDataDisplay() {
  const f = await docFrame('DATA DISPLAY', 0);

  // Avatar
  let panel = await group(f, 'Avatar', true);
  const SZ = { xs: [20, 'Text Font/C3. Caption'], sm: [24, 'Text Font/C2. Caption'], md: [32, 'Text Font/B4. Body'], lg: [40, 'Text Font/S2. Subtitle'], xl: [48, 'Text Font/S1. Subtitle'] };
  const TONE = { Neutral: ['bg/surface-3', 'text/secondary'], Brand: ['brand/bg', 'brand/fg'], Success: ['feedback/success-bg', 'feedback/success'], Info: ['feedback/info-bg', 'feedback/info'] };
  let cells = [];
  const tk = Object.keys(TONE), sk = Object.keys(SZ);
  for (let ti = 0; ti < tk.length; ti++) for (let si = 0; si < sk.length; si++) {
    const [px, ts] = SZ[sk[si]], [bg, fg] = TONE[tk[ti]];
    const c = COMP(`Size=${sk[si]}, Tone=${tk[ti]}`, 'HORIZONTAL', 0, 0); center(c);
    fillV(c, S(bg)); radius(c, 'full');
    const ini = await T('A', ts, S(fg), { name: 'Initials' });
    ini.leadingTrim = 'CAP_HEIGHT'; // 대문자 높이를 원 가운데에 (웹 text-box: trim-both cap alphabetic)
    c.appendChild(ini);
    fixBoth(c, px, px);
    cells.push({ node: c, row: ti, col: si });
  }
  let set = combine(cells, panel, 'Avatar'); setOf3['Avatar'] = set;
  propText(set, 'Initials', 'A', 'Initials');
  describe(set, '이니셜 아바타. 이미지가 없을 때의 폴백. 코드에서는 이름으로 톤을 자동 선택.');
  // Avatar Group
  const grp = COMP('Avatar Group', 'HORIZONTAL', -8, 0);
  for (const [t, ini] of [['Brand', 'K'], ['Success', 'A'], ['Info', 'M']]) {
    const a = inst('Avatar', `Size=md, Tone=${t}`, { Initials: ini });
    strokeV(a, S('bg/canvas'), F('border/width/strong'), 'OUTSIDE'); grp.appendChild(a);
  }
  const more = inst('Avatar', 'Size=md, Tone=Neutral', { Initials: '+2' });
  strokeV(more, S('bg/canvas'), F('border/width/strong'), 'OUTSIDE'); grp.appendChild(more);
  grp.description = '겹친 아바타 + 남은 수. 사이 -8, 바깥 링 2px(bg/canvas).';
  panel.appendChild(grp);
  await caption(panel, 'Avatar: Size (xs 20 · sm 24 · md 32 · lg 40 · xl 48) × Tone (Neutral · Brand · Success · Info) | Initials(Text)   ·   Avatar Group: 간격 -8, 링 2px');

  // List Item
  panel = await group(f, 'List Item', true);
  cells = [];
  const LST = ['Default', 'Hover', 'Selected'];
  for (let li = 0; li < 2; li++) for (let ti = 0; ti < LST.length; ti++) {
    const two = li === 1, st = LST[ti];
    const c = COMP(`Lines=${two ? 'Two' : 'One'}, State=${st}`, 'HORIZONTAL', 12, 0);
    c.counterAxisAlignItems = 'CENTER'; padX(c, G('s-12')); c.setBoundVariable('itemSpacing', G('s-12'));
    fillV(c, st === 'Hover' ? S('state/hover') : st === 'Selected' ? S('state/selected') : null);
    const av = inst('Avatar', two ? 'Size=md, Tone=Success' : 'Size=sm, Tone=Brand', { Initials: two ? 'A' : 'K' }); av.name = 'Leading'; c.appendChild(av);
    const txt = AL('VERTICAL', 'Text', 0, 0); c.appendChild(txt); txt.layoutGrow = 1;
    txt.appendChild(await T(two ? 'Anton Weber' : 'kevin@mail.com', two ? 'Text Font/B4. Body' : 'Text Font/B3. Body', S('text/primary'), { name: 'Title' }));
    if (two) txt.appendChild(await T('antonwe@gmail.com', 'Text Font/C1. Caption', S('text/secondary'), { name: 'Description' }));
    c.appendChild(await T('2d', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Meta' }));
    c.appendChild(await icon('chevRight', S('icon/secondary'), 1, 'Trailing'));
    c.resize(320, two ? 56 : 40); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED'; radius(c, 'md');
    exposeIcons(c);
    cells.push({ node: c, row: ti, col: li });
  }
  set = combine(cells, panel, 'List Item'); setOf3['List Item'] = set;
  propText(set, 'Title', 'Anton Weber', 'Title'); propText(set, 'Meta', '2d', 'Meta');
  propBool(set, 'Leading', true, 'Leading'); propBool(set, 'Show meta', true, 'Meta'); propBool(set, 'Trailing', true, 'Trailing');
  describe(set, '목록 행. 한 줄 40 / 두 줄 56. 행 사이는 선 대신 여백.');
  await caption(panel, 'Lines (One 40 · Two 56) × State (Default · Hover · Selected) | Title · Meta(Text) · Leading · Show meta · Trailing(Boolean)');

  // Table: Header Cell · Row · Table
  panel = await group(f, 'Table', true);
  cells = [];
  const SORT = ['None', 'Asc', 'Desc'];
  for (let i = 0; i < SORT.length; i++) {
    const c = COMP(`Sort=${SORT[i]}`, 'HORIZONTAL', 4, 0); c.counterAxisAlignItems = 'CENTER';
    c.appendChild(await T('Name', 'Text Font/B3. Body', S(SORT[i] === 'None' ? 'text/secondary' : 'text/primary'), { name: 'Label' }));
    if (SORT[i] !== 'None') c.appendChild(await icon(SORT[i] === 'Asc' ? 'arrowUp' : 'arrowDown', S('icon/secondary'), 0.875, 'Sort icon'));
    fixH(c, 40);
    cells.push({ node: c, row: 0, col: i });
  }
  const headSet = combine(cells, panel, 'Table Header Cell'); setOf3['Table Header Cell'] = headSet;
  propText(headSet, 'Label', 'Name', 'Label');
  cells = [];
  const RST = ['Default', 'Hover', 'Selected'];
  for (let i = 0; i < RST.length; i++) {
    const st = RST[i];
    const r = COMP(`State=${st}`, 'HORIZONTAL', 16, 0); r.counterAxisAlignItems = 'CENTER';
    padX(r, G('s-16')); r.setBoundVariable('itemSpacing', G('s-16'));
    fillV(r, st === 'Hover' ? S('state/hover') : st === 'Selected' ? S('state/selected') : null);
    hline(r, S('border/subtle'), 'Bottom');
    const nameCell = AL('HORIZONTAL', 'Cell/Name', 8, 0); nameCell.counterAxisAlignItems = 'CENTER'; r.appendChild(nameCell); nameCell.layoutGrow = 1;
    nameCell.appendChild(await icon('fileText', S('icon/secondary'), 1, 'File icon'));
    nameCell.appendChild(await T('Onboarding-Guide.pdf', 'Text Font/B3. Body', S('text/primary'), { name: 'Name' }));
    const userCell = AL('HORIZONTAL', 'Cell/User', 8, 0); userCell.counterAxisAlignItems = 'CENTER'; r.appendChild(userCell);
    userCell.appendChild(inst('Avatar', 'Size=sm, Tone=Brand', { Initials: 'K' }));
    userCell.appendChild(await T('kevin@mail.com', 'Text Font/B3. Body', S('text/primary'), { name: 'User' }));
    userCell.counterAxisSizingMode = 'AUTO'; userCell.primaryAxisSizingMode = 'FIXED'; userCell.resize(240, userCell.height);
    const metaCell = await T('2 days ago', 'Text Font/B3. Body', S('text/secondary'), { name: 'Modified', w: 120 }); r.appendChild(metaCell);
    r.resize(872, 48); r.primaryAxisSizingMode = 'FIXED'; r.counterAxisSizingMode = 'FIXED';
    exposeIcons(r);
    cells.push({ node: r, row: i, col: 0 });
  }
  const rowSet = combine(cells, panel, 'Table Row'); setOf3['Table Row'] = rowSet;
  const nameKey = propText(rowSet, 'Name', 'Onboarding-Guide.pdf', 'Name');
  const userKey = propText(rowSet, 'User', 'kevin@mail.com', 'User');
  const modKey = propText(rowSet, 'Modified', '2 days ago', 'Modified');
  describe(rowSet, '표 행 48. 열: Name(채움) · Added By 240 · Modified 120, 사이 s-16.');
  // Table (조합)
  const tbl = COMP('Table', 'VERTICAL', 0, 0);
  fillV(tbl, S('bg/surface-1')); strokeV(tbl, S('border/subtle')); radius(tbl, 'lg'); tbl.clipsContent = true;
  const head = AL('HORIZONTAL', 'Header', 16, 0); tbl.appendChild(head); head.counterAxisAlignItems = 'CENTER';
  padX(head, G('s-16')); hline(head, S('border/subtle'), 'Bottom');
  for (const [label, sort, w] of [['Name', 'Asc', 0], ['Added By', 'None', 240], ['Modified', 'None', 120]]) {
    const h = inst('Table Header Cell', `Sort=${sort}`, { Label: label }); head.appendChild(h);
    if (w) { h.resize(w, h.height); } else h.layoutGrow = 1;
  }
  for (const [n, u, m, st] of [['Onboarding-Guide.pdf', 'kevin@mail.com', '2 days ago', 'Default'], ['Product-Roadmap.docx', 'antonwe@gmail.com', 'Yesterday', 'Hover'], ['Team-Interviews.mp4', 'mia@mail.com', 'Mar 4', 'Default']]) {
    const row = inst('Table Row', `State=${st}`); tbl.appendChild(row);
    try { row.setProperties({ [nameKey]: n, [userKey]: u, [modKey]: m }); } catch (e) { /* 폰트 없으면 기본값 */ }
  }
  fixW(tbl, 872); head.layoutSizingHorizontal = 'FILL';
  tbl.description = 'Header Cell + Row 조합. 바깥 radius/lg + border/subtle, 행 hover는 state/hover.';
  panel.appendChild(tbl);
  await caption(panel, 'Table Header Cell: Sort (None · Asc · Desc)   ·   Table Row: State (Default · Hover · Selected) | Name · User · Modified(Text)   ·   Table: 조합');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Avatar · Avatar Group', 'Size · Tone · Initials', 'feedback/*-bg + fg, brand/*, radius/full'],
    ['List Item', 'Lines · State · Title · Meta · Leading · Trailing', 'state/hover·selected, radius/md, s-12'],
    ['Table · Header Cell · Row', 'Sort · State · Name · User · Modified', 'bg/surface-1, border/subtle, state/*, radius/lg'],
  ]);
  return f;
}

// ---------------------------------------------------------------- NAVIGATION: SegmentedControl · Tabs · TreeView
async function buildNavigation() {
  const f = await docFrame('NAVIGATION', 1);

  // Segment + Segmented Control
  let panel = await group(f, 'Segmented Control', true);
  let cells = [];
  const SST = ['Default', 'Hover', 'Selected'];
  const SSZ = { sm: [28, 'size/control/sm'], md: [32, 'size/control/md'] };
  const ssk = Object.keys(SSZ);
  for (let si = 0; si < ssk.length; si++) for (let ti = 0; ti < SST.length; ti++) {
    const st = SST[ti];
    const c = COMP(`Size=${ssk[si]}, State=${st}`, 'HORIZONTAL', 6, 0); center(c);
    padX(c, G('s-16')); c.setBoundVariable('itemSpacing', G('s-6'));
    if (st === 'Selected') { fillV(c, S('bg/surface-3')); if (FX['Shadow/100']) await c.setEffectStyleIdAsync(FX['Shadow/100'].id); }
    c.appendChild(await T('Folders', 'Text Font/B4. Body', S(st === 'Default' ? 'text/secondary' : 'text/primary'), { name: 'Label' }));
    fixH(c, SSZ[ssk[si]][0]); c.setBoundVariable('height', F(SSZ[ssk[si]][1])); radius(c, 'md');
    cells.push({ node: c, row: si, col: ti });
  }
  const segSet = combine(cells, panel, 'Segment'); setOf3['Segment'] = segSet;
  const segKey = propText(segSet, 'Label', 'Folders', 'Label');
  const sc = COMP('Segmented Control', 'HORIZONTAL', 4, 4);
  fillV(sc, S('bg/canvas')); strokeV(sc, S('border/subtle')); radius(sc, 'lg');
  for (const [lab, st] of [['Folders', 'Selected'], ['Tags', 'Default']]) {
    const s = inst('Segment', `Size=md, State=${st}`); sc.appendChild(s);
    try { s.setProperties({ [segKey]: lab }); } catch (e) { /* noop */ }
  }
  sc.counterAxisSizingMode = 'AUTO'; sc.primaryAxisSizingMode = 'AUTO';
  // 항목은 라벨 길이만큼 (웹 · Rust 기본). 같은 폭은 인스턴스 폭을 고정하고 항목을 Fill로 (웹 fullWidth · Rust .full_width(true))
  sc.description = '바깥 radius/lg 12 − 패딩 4 = Segment radius/md 8. 항목은 라벨 길이만큼(좌우 16). 같은 폭이 필요하면 폭을 고정하고 항목을 Fill로 (fullWidth).';
  panel.appendChild(sc);
  await caption(panel, 'Segment: Size (sm 28 · md 32) × State (Default · Hover · Selected) | Label   ·   Segmented Control: 패딩 4 · 사이 4 · bg/canvas + border/subtle');

  // Tab + Tab List
  panel = await group(f, 'Tabs', true);
  cells = [];
  const TST = ['Default', 'Hover', 'Selected', 'Disabled'];
  for (let i = 0; i < TST.length; i++) {
    const st = TST[i];
    const c = COMP(`State=${st}`, 'HORIZONTAL', 6, 0); center(c);
    padX(c, G('s-12')); c.setBoundVariable('itemSpacing', G('s-6'));
    if (st === 'Selected') { c.strokes = [paint(S('text/primary'))]; c.strokeAlign = 'INSIDE'; c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0; c.strokeBottomWeight = 2; }
    if (st === 'Hover') fillV(c, S('state/hover'));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    c.appendChild(await T('All files', 'Text Font/B4. Body', S(st === 'Selected' || st === 'Hover' ? 'text/primary' : 'text/secondary'), { name: 'Label' }));
    const b = inst('Badge', 'Variant=Neutral'); b.name = 'Count'; c.appendChild(b);
    fixH(c, 40); c.setBoundVariable('height', F('size/control/lg'));
    if (st === 'Hover') { c.topLeftRadius = 8; c.topRightRadius = 8; }
    cells.push({ node: c, row: 0, col: i });
  }
  const tabSet = combine(cells, panel, 'Tab'); setOf3['Tab'] = tabSet;
  const tabKey = propText(tabSet, 'Label', 'All files', 'Label');
  const tabCountKey = propBool(tabSet, 'Count', false, 'Count');
  const tl = COMP('Tab List', 'HORIZONTAL', 4, 0);
  hline(tl, S('border/subtle'), 'Bottom');
  for (const [lab, st, cnt] of [['All files', 'Selected', false], ['Shared', 'Default', true], ['Archived', 'Default', false]]) {
    const t = inst('Tab', `State=${st}`); tl.appendChild(t);
    try { t.setProperties({ [tabKey]: lab, [tabCountKey]: cnt }); } catch (e) { /* noop */ }
  }
  tl.description = '밑줄 탭. 선택 표시는 text/primary 2px. 아래 border/subtle 1px.';
  panel.appendChild(tl);
  await caption(panel, 'Tab: State (Default · Hover · Selected · Disabled) | Label(Text) · Count(Boolean)   ·   Tab List: 사이 4, 아래 선');

  // Tree Item + Tree View
  panel = await group(f, 'Tree View', true);
  cells = [];
  const TRS = ['Default', 'Hover', 'Selected'];
  for (let lv = 0; lv < 3; lv++) for (let ti = 0; ti < TRS.length; ti++) {
    const st = TRS[ti], on = st !== 'Default';
    const c = COMP(`Level=${lv}, State=${st}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    c.paddingLeft = 8; c.setBoundVariable('paddingRight', G('s-4')); c.setBoundVariable('itemSpacing', G('s-8'));
    fillV(c, st === 'Hover' ? S('state/hover') : st === 'Selected' ? S('state/selected') : null);
    if (lv > 0) {
      const ind = figma.createFrame(); ind.name = 'Indent'; ind.fills = []; ind.clipsContent = false;
      ind.resize(lv * 20 - 8, 32);
      for (let d = 0; d < lv; d++) { const line = figma.createRectangle(); line.name = 'Guide'; line.resize(1, 32); line.x = d * 20 + 7; line.y = 0; fillV(line, S('border/default')); ind.appendChild(line); }
      c.appendChild(ind);
    }
    c.appendChild(await icon(st === 'Selected' ? 'folderOpen' : 'folder', S(on ? 'icon/primary' : 'icon/secondary'), 1, 'Icon'));
    const lab = await T('General Knowledge', 'Text Font/B3. Body', S(on ? 'text/primary' : 'text/secondary'), { name: 'Label' });
    c.appendChild(lab); lab.layoutGrow = 1;
    c.appendChild(await T('10', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Count' }));
    c.resize(264, 32); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
    c.setBoundVariable('height', F('size/control/md')); radius(c, 'md');
    exposeIcons(c);
    cells.push({ node: c, row: lv, col: ti });
  }
  const treeSet = combine(cells, panel, 'Tree Item'); setOf3['Tree Item'] = treeSet;
  const trLabel = propText(treeSet, 'Label', 'General Knowledge', 'Label');
  const trCount = propBool(treeSet, 'Count', true, 'Count');
  const tv = COMP('Tree View', 'VERTICAL', 2, 0);
  const TREE = [['General Knowledge', 0, 'Selected', '10'], ['Onboarding', 1, 'Default', '3'], ['Subfolder 1', 2, 'Default', '5'], ['Subfolder 2', 2, 'Default', '10'],
    ['Integrations', 1, 'Hover', null], ['Documents', 1, 'Default', null], ['Onboarding Design', 0, 'Default', null], ['Team Interviews', 0, 'Default', null]];
  const badgeSet = setOf('Badge');
  for (const [lab, lv, st, cnt] of TREE) {
    const t = inst('Tree Item', `Level=${lv}, State=${st}`); tv.appendChild(t);
    try { t.setProperties({ [trLabel]: lab, [trCount]: Boolean(cnt) }); } catch (e) { /* noop */ }
    if (cnt) { const ct = t.findOne((x) => x.type === 'TEXT' && x.name === 'Count'); if (ct) try { await figma.loadFontAsync(ct.fontName); ct.characters = cnt; } catch (e) { /* noop */ } }
  }
  tv.description = '폴더 트리. 들여쓰기 20, 연결선 border/default, 개수는 옅은 숫자(text/tertiary).';
  panel.appendChild(tv);
  await caption(panel, 'Tree Item: Level (0 · 1 · 2) × State (Default · Hover · Selected) | Label(Text) · Count(Boolean)   ·   Tree View: 레퍼런스 사이드바 트리');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Segment · Segmented Control', 'Size · State · Label', 'bg/canvas, bg/surface-3 + Shadow/100, radius/lg → md'],
    ['Tab · Tab List', 'State · Label · Count', 'text/primary 2px 밑줄, border/subtle, control/lg'],
    ['Tree Item · Tree View', 'Level · State · Label · Count', 'state/hover·selected, border/default 연결선, control/md'],
  ]);
  return f;
}

// 화살표(45° 회전 사각형)의 중심을 말풍선 가장자리 가운데에 둔다. 회전 기준점에 의존하지 않도록 실제 그려진 박스로 보정.
function placeArrow(c, ar, placement) {
  const w = c.width, h = c.height;
  const want = { Top: [w / 2, h], Bottom: [w / 2, 0], Left: [w, h / 2], Right: [0, h / 2] }[placement];
  const bb = ar.absoluteBoundingBox, cb = c.absoluteBoundingBox;
  if (!bb || !cb) return;
  ar.x += want[0] - (bb.x - cb.x + bb.width / 2);
  ar.y += want[1] - (bb.y - cb.y + bb.height / 2);
}

// ---------------------------------------------------------------- OVERLAY: Tooltip · Popover · Dropdown Menu · Dialog
async function buildOverlay() {
  const f = await docFrame('OVERLAY', 2);

  // Tooltip
  let panel = await group(f, 'Tooltip', true);
  let cells = [];
  const PL = ['Top', 'Bottom', 'Left', 'Right'];
  for (let i = 0; i < PL.length; i++) {
    const c = COMP(`Placement=${PL[i]}`, 'HORIZONTAL', 0, [4, 8, 4, 8]); center(c);
    fillV(c, S('text/primary')); radius(c, 'sm');
    c.appendChild(await T('새 폴더', 'Text Font/C2. Caption', S('bg/canvas'), { name: 'Label' }));
    const ar = figma.createRectangle(); ar.name = 'Arrow'; ar.resize(8, 8); fillV(ar, S('text/primary'));
    c.appendChild(ar); ar.layoutPositioning = 'ABSOLUTE'; ar.rotation = 45;
    placeArrow(c, ar, PL[i]);
    c.clipsContent = false;
    cells.push({ node: c, row: 0, col: i });
  }
  let set = combine(cells, panel, 'Tooltip'); setOf3['Tooltip'] = set;
  propText(set, 'Label', '새 폴더', 'Label');
  describe(set, '아이콘 버튼 라벨. 반전 색(text/primary 배경 + bg/canvas 글자), radius/sm, 지연 400ms.');
  await caption(panel, 'Placement (Top · Bottom · Left · Right) | Label(Text)   ·   반전 색, 화살표 8');

  // Popover + Dropdown Menu
  panel = await group(f, 'Popover · Dropdown Menu', true);
  const row = AL('HORIZONTAL', 'Row', 32, 0); panel.appendChild(row);
  const pop = COMP('Popover', 'VERTICAL', 12, 16);
  fillV(pop, S('bg/surface-2')); strokeV(pop, S('border/default')); radius(pop, 'lg');
  if (FX['Shadow/400']) await pop.setEffectStyleIdAsync(FX['Shadow/400'].id);
  pop.appendChild(await T('폴더 공유', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }));
  pop.appendChild(await T('링크가 있는 팀원은 누구나 이 폴더를 볼 수 있어요.', 'Text Font/B3. Body', S('text/secondary'), { name: 'Body', w: 248 }));
  const act = AL('HORIZONTAL', 'Actions', 8, 0); act.primaryAxisAlignItems = 'MAX'; pop.appendChild(act); act.layoutSizingHorizontal = 'FILL';
  act.appendChild(inst('Button', 'Variant=Secondary, Size=sm, State=Default', { Label: '취소', 'Leading icon': false, 'Trailing icon': false }));
  act.appendChild(inst('Button', 'Variant=Primary, Size=sm, State=Default', { Label: '링크 복사', 'Leading icon': false, 'Trailing icon': false }));
  fixW(pop, 280);
  pop.description = '트리거에 붙는 떠 있는 패널(트리거 아래 6). Elevation Level 2, 패딩 16, 폭 280.';
  row.appendChild(pop);
  const dd = COMP('Dropdown Menu', 'VERTICAL', 6, 0);
  dd.appendChild(inst('Button', 'Variant=Secondary, Size=md, State=Default', { Label: '정렬', 'Leading icon': false, 'Trailing icon': true }));
  const menu = compOf('Menu');
  if (menu) dd.appendChild(menu.createInstance());
  dd.description = '트리거 버튼 + Menu. 트리거 아래 6px, 바깥 클릭 · Esc로 닫힘.';
  row.appendChild(dd);
  await caption(panel, 'Popover: surface-2 + border/default + Shadow/400, 패딩 16   ·   Dropdown Menu: Button + Menu, 사이 6 (Popover도 트리거 아래 6)');

  // Dialog
  panel = await group(f, 'Dialog', true);
  cells = [];
  const DSZ = { sm: 400, md: 520 };
  const DT = ['Default', 'Danger'];
  for (let si = 0; si < 2; si++) for (let ti = 0; ti < 2; ti++) {
    const size = Object.keys(DSZ)[si], tone = DT[ti];
    const c = COMP(`Size=${size}, Tone=${tone}`, 'VERTICAL', 16, 0);
    for (const p of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) c.setBoundVariable(p, G('s-24'));
    c.setBoundVariable('itemSpacing', G('s-16'));
    fillV(c, S('bg/surface-2')); strokeV(c, S('border/subtle')); radius(c, 'xl');
    if (FX['Shadow/700']) await c.setEffectStyleIdAsync(FX['Shadow/700'].id);
    const hd = AL('HORIZONTAL', 'Header', 8, 0); hd.counterAxisAlignItems = 'CENTER'; c.appendChild(hd);
    const title = await T(tone === 'Danger' ? '폴더를 삭제할까요?' : '새 폴더', 'Text Font/S1. Subtitle', S('text/primary'), { name: 'Title' });
    hd.appendChild(title); title.layoutGrow = 1;
    const close = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); close.name = 'Close'; hd.appendChild(close);
    await swapIcon(close, 'Icon', 'x', S('icon/secondary'));
    c.appendChild(await T(tone === 'Danger' ? '“Onboarding” 폴더와 안의 파일 15개가 영구적으로 삭제돼요. 되돌릴 수 없어요.' : '폴더 이름을 정하면 사이드바 트리에 바로 추가돼요.', 'Text Font/B3. Body', S('text/secondary'), { name: 'Body', w: DSZ[size] - 48 }));
    const ft = AL('HORIZONTAL', 'Footer', 8, 0); ft.primaryAxisAlignItems = 'MAX'; c.appendChild(ft);
    ft.appendChild(inst('Button', 'Variant=Secondary, Size=md, State=Default', { Label: '취소', 'Leading icon': false, 'Trailing icon': false }));
    ft.appendChild(inst('Button', `Variant=${tone === 'Danger' ? 'Danger' : 'Primary'}, Size=md, State=Default`, { Label: tone === 'Danger' ? '삭제' : '만들기', 'Leading icon': false, 'Trailing icon': false }));
    fixW(c, DSZ[size]); hd.layoutSizingHorizontal = 'FILL'; ft.layoutSizingHorizontal = 'FILL';
    exposeIcons(c);
    cells.push({ node: c, row: si * 2 + ti, col: 0 });
  }
  set = combine(cells, panel, 'Dialog'); setOf3['Dialog'] = set;
  describe(set, '모달. Elevation Level 3 (surface-2 + Shadow/700), radius/xl, 패딩 s-24, 뒤에 bg/overlay 60%.');
  await caption(panel, 'Size (sm 400 · md 520) × Tone (Default · Danger)   ·   제목 · 본문은 인스턴스에서 직접 수정   ·   패딩 s-24, 사이 s-16, 버튼 오른쪽 정렬');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Tooltip', 'Placement · Label', 'text/primary 배경 + bg/canvas 글자, radius/sm'],
    ['Popover · Dropdown Menu', '— (조합)', 'bg/surface-2, border/default, Shadow/400'],
    ['Dialog', 'Size · Tone', 'bg/surface-2, Shadow/700, radius/xl, s-24, bg/overlay'],
  ]);
  return f;
}

// ---------------------------------------------------------------- FEEDBACK: Toast · Empty State
async function buildFeedback() {
  const f = await docFrame('FEEDBACK', 3);

  let panel = await group(f, 'Toast', true);
  const cells = [];
  const TT = { Neutral: ['bell', 'icon/secondary', '변경 사항을 저장했어요'], Success: ['circleCheck', 'feedback/success', '파일 3개를 올렸어요'], Danger: ['circleX', 'feedback/danger', '업로드에 실패했어요'], Info: ['info', 'feedback/info', '새 버전을 쓸 수 있어요'] };
  const tk = Object.keys(TT);
  for (let i = 0; i < tk.length; i++) {
    const [ic, col, title] = TT[tk[i]];
    const c = COMP(`Tone=${tk[i]}`, 'HORIZONTAL', 12, 12); c.counterAxisAlignItems = 'MIN';
    c.setBoundVariable('itemSpacing', G('s-12'));
    fillV(c, S('bg/surface-2')); strokeV(c, S('border/default')); radius(c, 'lg');
    if (FX['Shadow/600']) await c.setEffectStyleIdAsync(FX['Shadow/600'].id);
    const ico = await icon(ic, S(col), 1, 'Icon'); c.appendChild(ico);
    const tx = AL('VERTICAL', 'Text', 2, 0); c.appendChild(tx); tx.layoutGrow = 1;
    tx.appendChild(await T(title, 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
    tx.appendChild(await T('General Knowledge › Onboarding', 'Text Font/C1. Caption', S('text/secondary'), { name: 'Description' }));
    // 행동 · 닫기는 묶어서 토스트 높이 가운데 (설명이 있어 두 줄이어도 버튼이 위로 붙지 않게). 행동은 Secondary sm
    const ctl = AL('HORIZONTAL', 'Controls', 4, 0); ctl.counterAxisAlignItems = 'CENTER'; c.appendChild(ctl); ctl.layoutAlign = 'STRETCH';
    const action = inst('Button', 'Variant=Secondary, Size=sm, State=Default', { Label: '실행 취소', 'Leading icon': false, 'Trailing icon': false }); action.name = 'Action'; ctl.appendChild(action);
    const close = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); close.name = 'Close'; ctl.appendChild(close);
    await swapIcon(close, 'Icon', 'x', S('icon/secondary'));
    c.paddingTop = 12; c.paddingBottom = 12;
    fixW(c, 380);
    ico.layoutAlign = 'INHERIT';
    exposeIcons(c);
    cells.push({ node: c, row: i, col: 0 });
  }
  const set = combine(cells, panel, 'Toast'); setOf3['Toast'] = set;
  propBool(set, 'Description', true, 'Description'); propBool(set, 'Action', true, 'Action');
  describe(set, '화면 오른쪽 아래 알림. surface-2 + border/default + Shadow/600, 폭 380, 5초 뒤 사라짐 (hover 중엔 멈춤).');
  await caption(panel, 'Tone (Neutral · Success · Danger · Info) | Description · Action(Boolean)   ·   제목 · 설명은 인스턴스에서 직접 수정');

  panel = await group(f, 'Empty State', true);
  const es = COMP('Empty State', 'VERTICAL', 12, 32); es.counterAxisAlignItems = 'CENTER';
  const tile = AL('HORIZONTAL', 'Icon tile', 0, 0); center(tile); fixBoth(tile, 48, 48);
  fillV(tile, S('bg/surface-2')); strokeV(tile, S('border/subtle')); radius(tile, 'lg');
  tile.appendChild(await icon('folderOpen', S('icon/secondary'), 1.25, 'Icon'));
  es.appendChild(tile);
  const et = await T('폴더가 비어 있어요', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }); es.appendChild(et);
  const ed = await T('파일을 끌어다 놓거나 새로 만들어 시작하세요.', 'Text Font/B3. Body', S('text/secondary'), { name: 'Description', w: 320 });
  ed.textAlignHorizontal = 'CENTER'; es.appendChild(ed);
  const ea = AL('HORIZONTAL', 'Actions', 8, 0); ea.paddingTop = 4; es.appendChild(ea);
  ea.appendChild(inst('Button', 'Variant=Secondary, Size=md, State=Default', { Label: '업로드', 'Leading icon': true, 'Trailing icon': false }));
  ea.appendChild(inst('Button', 'Variant=Primary, Size=md, State=Default', { Label: '새 폴더', 'Leading icon': true, 'Trailing icon': false }));
  const up = ea.children[0]; await swapIcon(up, 'Leading icon', 'upload', S('text/primary'));
  fixW(es, 440);
  exposeIcons(es);
  es.description = '빈 폴더 · 검색 결과 없음. 아이콘 타일 48 + 제목 + 설명 + 행동.';
  panel.appendChild(es);
  await caption(panel, 'Empty State: 아이콘 타일 48 (radius/lg) · S2 제목 · B3 설명 · 버튼');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Toast', 'Tone · Description · Action', 'bg/surface-2, border/default, Shadow/600, feedback/*'],
    ['Empty State', '— (조합)', 'bg/surface-2 타일, text/secondary'],
  ]);
  return f;
}

// 채우기 전용 레이어 (Kbd · 입력 Fill) — 자식은 프레임 테두리 위에 그려지므로, 테두리(INSIDE) 두께만큼 안으로 들여
// 테두리를 덮지 않는다. 모서리 = 프레임 radius − 테두리
const CORNERS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
function insetBg(r, box) {
  const w = box.strokes.length && box.strokeWeight !== figma.mixed && box.strokeAlign !== 'OUTSIDE' ? box.strokeWeight : 0;
  if (box.layoutMode !== 'NONE') r.layoutPositioning = 'ABSOLUTE';
  r.x = w; r.y = w; r.resize(Math.max(0.01, box.width - 2 * w), Math.max(0.01, box.height - 2 * w));
  r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  for (const c of CORNERS) { if (r.boundVariables && r.boundVariables[c]) r.setBoundVariable(c, null); r[c] = Math.max(0, box[c] - w); }
}

// ================================================================ 4단계 (앱 셸 · 파일 · 상태 · 명령) + 레퍼런스 화면 템플릿
// 아이콘을 이름으로 찾는다 (Icon + Icon Library 세트)
let LUCIDE = null;
async function lucideId(name) {
  if (!LUCIDE) {
    LUCIDE = {};
    for (const sid of ['140:402', '137:2']) {
      const s = await figma.getNodeByIdAsync(sid);
      if (s) for (const c of s.children) { const n = c.name.replace(/^Name=/, ''); if (!LUCIDE[n]) LUCIDE[n] = c.id; }
    }
  }
  return LUCIDE[name] || LUCIDE.file;
}
async function iconN(name, colorVar, scale, layerName) {
  const comp = await figma.getNodeByIdAsync(ICON[name] || await lucideId(name));
  const n = comp.createInstance(); n.name = layerName || 'Icon';
  tint(n, colorVar); if (scale && scale !== 1) n.rescale(scale); keepStroke(n);
  return n;
}
async function swapIconN(instance, nestedName, name, colorVar) {
  const n = instance.findOne((x) => x.type === 'INSTANCE' && x.name === nestedName);
  const comp = await figma.getNodeByIdAsync(ICON[name] || await lucideId(name));
  if (n && comp) { n.swapComponent(comp); n.name = nestedName; if (colorVar) tint(n, colorVar); } // 다른 세트로 바꾸면 이름이 세트 이름이 되므로 되돌린다
}
const fill = (n) => { n.layoutSizingHorizontal = 'FILL'; return n; };

// ---------------------------------------------------------------- STATUS: Spinner · Skeleton · Progress · Alert · Banner
async function buildStatus() {
  const f = await docFrame('STATUS', 2);

  let panel = await group(f, 'Spinner · Skeleton · Progress', true);
  let cells = [];
  const SP = { sm: 16, md: 20, lg: 24 };
  Object.keys(SP).forEach(() => {});
  let i = 0;
  for (const [k, px] of Object.entries(SP)) {
    const c = COMP(`Size=${k}`, 'HORIZONTAL', 0, 0); center(c); fixBoth(c, px, px);
    const track = figma.createEllipse(); track.name = 'Track'; track.resize(px, px);
    track.arcData = { startingAngle: 0, endingAngle: 2 * Math.PI, innerRadius: 0.8 }; fillV(track, S('border/default'));
    const arc = figma.createEllipse(); arc.name = 'Arc'; arc.resize(px, px);
    arc.arcData = { startingAngle: -Math.PI / 2, endingAngle: Math.PI / 2 * 1.2, innerRadius: 0.8 }; fillV(arc, S('icon/primary'));
    c.appendChild(track); c.appendChild(arc);
    track.layoutPositioning = 'ABSOLUTE'; arc.layoutPositioning = 'ABSOLUTE'; track.x = 0; track.y = 0; arc.x = 0; arc.y = 0;
    cells.push({ node: c, row: 0, col: i++ });
  }
  let set = combine(cells, panel, 'Spinner'); setOf3['Spinner'] = set;
  describe(set, '로딩 표시. 트랙 border/default + 호 icon/primary, 0.8s 회전.');
  // Skeleton
  cells = [];
  const SK = [['Text', 200, 12, 'xs'], ['Title', 140, 16, 'xs'], ['Circle', 32, 32, 'full'], ['Rect', 200, 96, 'md']];
  SK.forEach(([n, w, h, r], k) => {
    const c = COMP(`Shape=${n}`, 'HORIZONTAL', 0, 0); fixBoth(c, w, h); fillV(c, S('bg/surface-3')); radius(c, r);
    cells.push({ node: c, row: 0, col: k });
  });
  set = combine(cells, panel, 'Skeleton'); setOf3['Skeleton'] = set;
  describe(set, '내용이 오기 전 자리 표시. bg/surface-3, 1.4s 은은한 shimmer.');
  // Progress
  cells = [];
  const PT = { Neutral: 'text/primary', Success: 'feedback/success', Danger: 'feedback/danger' };
  i = 0;
  for (const [n, col] of Object.entries(PT)) {
    const c = COMP(`Tone=${n}`, 'HORIZONTAL', 0, 0); fixBoth(c, 240, 4); fillV(c, S('bg/surface-3')); radius(c, 'full'); c.clipsContent = true;
    const bar = figma.createRectangle(); bar.name = 'Value'; bar.resize(144, 4); fillV(bar, S(col)); c.appendChild(bar);
    cells.push({ node: c, row: i++, col: 0 });
  }
  set = combine(cells, panel, 'Progress'); setOf3['Progress'] = set;
  describe(set, '진행률 막대 (높이 4, radius/full). 값은 Value 레이어 폭으로.');
  await caption(panel, 'Spinner: Size (sm 16 · md 20 · lg 24)   ·   Skeleton: Shape (Text · Title · Circle · Rect)   ·   Progress: Tone (Neutral · Success · Danger)');

  // Alert
  panel = await group(f, 'Alert · Banner', true);
  cells = [];
  const AT = { Info: ['info', 'feedback/info', 'feedback/info-bg', '새 버전을 쓸 수 있어요', '새로고침하면 Ultima 2.4가 적용돼요.'],
    Success: ['circleCheck', 'feedback/success', 'feedback/success-bg', '동기화가 끝났어요', '모든 기기에서 같은 폴더를 볼 수 있어요.'],
    Warning: ['triangleAlert', 'feedback/warning', 'feedback/warning-bg', '저장 공간이 거의 찼어요', '50 GB 중 46 GB를 쓰고 있어요.'],
    Danger: ['circleX', 'feedback/danger', 'feedback/danger-bg', '연결이 끊겼어요', '변경 사항이 저장되지 않을 수 있어요.'] };
  i = 0;
  for (const [n, [ic, fg, bg, title, desc]] of Object.entries(AT)) {
    const c = COMP(`Tone=${n}`, 'HORIZONTAL', 12, 12); c.counterAxisAlignItems = 'MIN';
    fillV(c, S(bg)); radius(c, 'lg');
    c.appendChild(await icon(ic, S(fg), 1, 'Icon'));
    const tx = AL('VERTICAL', 'Text', 2, 0); c.appendChild(tx); tx.layoutGrow = 1;
    tx.appendChild(await T(title, 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
    tx.appendChild(await T(desc, 'Text Font/B3. Body', S('text/secondary'), { name: 'Description' }));
    const close = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); close.name = 'Close'; c.appendChild(close);
    await swapIcon(close, 'Icon', 'x', S('icon/secondary'));
    fixW(c, 600);
    exposeIcons(c);
    cells.push({ node: c, row: i++, col: 0 });
  }
  set = combine(cells, panel, 'Alert'); setOf3['Alert'] = set;
  propBool(set, 'Close', true, 'Close');
  describe(set, '페이지 안 안내 상자. feedback/*-bg 배경 + 색 아이콘, 제목 text/primary · 설명 text/secondary.');
  // Banner
  cells = [];
  const BT = { Neutral: ['bg/surface-3', 'megaphone', 'icon/secondary'], Brand: ['brand/bg', 'sparkles', 'brand/fg'], Warning: ['feedback/warning-bg', 'triangleAlert', 'feedback/warning'] };
  i = 0;
  for (const [n, [bg, ic, fg]] of Object.entries(BT)) {
    const c = COMP(`Tone=${n}`, 'HORIZONTAL', 8, [0, 16, 0, 16]); center(c);
    fillV(c, S(bg));
    c.appendChild(await iconN(ic, S(fg), 1, 'Icon'));
    c.appendChild(await T('정기 점검: 11월 20일 02:00 – 03:00 동안 업로드가 멈춰요.', 'Text Font/B3. Body', S('text/primary'), { name: 'Message' }));
    c.appendChild(inst('Button', 'Variant=Ghost, Size=sm, State=Default', { Label: '자세히', 'Leading icon': false, 'Trailing icon': false }));
    c.resize(872, 40); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
    cells.push({ node: c, row: i++, col: 0 });
  }
  set = combine(cells, panel, 'Banner'); setOf3['Banner'] = set;
  describe(set, '화면 맨 위 한 줄 공지 (높이 40, 가운데 정렬).');
  await caption(panel, 'Alert: Tone (Info · Success · Warning · Danger) | Close(Boolean)   ·   Banner: Tone (Neutral · Brand · Warning)');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Spinner · Skeleton · Progress', 'Size · Shape · Tone', 'border/default, icon/primary, bg/surface-3, feedback/*'],
    ['Alert · Banner', 'Tone · Close', 'feedback/*-bg + feedback/*, brand/bg, radius/lg'],
  ]);
  return f;
}

// ---------------------------------------------------------------- FILES: File Icon · File Chip · Dropzone · Upload Item
const FILE_KINDS = {
  PDF: ['fileText', 'feedback/danger', 'feedback/danger-bg'], Doc: ['fileText', 'feedback/info', 'feedback/info-bg'],
  Sheet: ['file-spreadsheet', 'feedback/success', 'feedback/success-bg'], Slide: ['presentation', 'feedback/warning', 'feedback/warning-bg'],
  Image: ['file-image', 'brand/fg', 'brand/bg'], Video: ['video', 'brand/fg', 'brand/bg'],
  Archive: ['file-archive', 'icon/secondary', 'bg/surface-3'], Code: ['file-code', 'icon/secondary', 'bg/surface-3'], Other: ['file', 'icon/secondary', 'bg/surface-3'],
};
async function buildFiles() {
  const f = await docFrame('FILES', 1);

  let panel = await group(f, 'File Icon', true);
  let cells = [];
  const FS = { sm: [24, 0.875, 'sm'], md: [32, 1, 'sm'], lg: [40, 1.25, 'md'] };
  const kinds = Object.keys(FILE_KINDS);
  for (let si = 0; si < 3; si++) for (let ki = 0; ki < kinds.length; ki++) {
    const size = Object.keys(FS)[si], [px, sc, r] = FS[size], [ic, fg, bg] = FILE_KINDS[kinds[ki]];
    const c = COMP(`Kind=${kinds[ki]}, Size=${size}`, 'HORIZONTAL', 0, 0); center(c); fixBoth(c, px, px);
    fillV(c, S(bg)); radius(c, r);
    c.appendChild(await iconN(ic, S(fg), sc, 'Icon'));
    cells.push({ node: c, row: si, col: ki });
  }
  let set = combine(cells, panel, 'File Icon'); setOf3['File Icon'] = set;
  describe(set, '파일 종류 타일. 색은 feedback/brand 토큰을 빌려 쓴다 (PDF 빨강 · 문서 파랑 · 시트 초록 · 슬라이드 호박 · 미디어 브랜드).');
  await caption(panel, 'Kind (PDF · Doc · Sheet · Slide · Image · Video · Archive · Code · Other) × Size (sm 24 · md 32 · lg 40)');

  panel = await group(f, 'File Chip · Upload Item', true);
  cells = [];
  ['Default', 'Hover'].forEach(() => {});
  let i = 0;
  for (const st of ['Default', 'Hover']) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 8, [6, 4, 6, 6]); c.counterAxisAlignItems = 'CENTER';
    fillV(c, S(st === 'Hover' ? 'bg/surface-3' : 'bg/surface-2')); strokeV(c, S('border/subtle')); radius(c, 'md');
    c.appendChild(inst('File Icon', 'Kind=PDF, Size=sm'));
    const tx = AL('VERTICAL', 'Text', 0, 0); c.appendChild(tx);
    tx.appendChild(await T('Onboarding-Guide.pdf', 'Text Font/B4. Body', S('text/primary'), { name: 'Name' }));
    tx.appendChild(await T('2.4 MB', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Size' }));
    const x = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); x.name = 'Remove'; c.appendChild(x);
    await swapIcon(x, 'Icon', 'x', S('icon/secondary'));
    exposeIcons(c);
    cells.push({ node: c, row: 0, col: i++ });
  }
  set = combine(cells, panel, 'File Chip'); setOf3['File Chip'] = set;
  propText(set, 'Name', 'Onboarding-Guide.pdf', 'Name'); propText(set, 'Size', '2.4 MB', 'Size'); propBool(set, 'Removable', true, 'Remove');
  describe(set, '첨부된 파일 하나. File Icon sm + 이름 + 크기 + 지우기.');
  // Upload Item
  cells = [];
  const US = { Uploading: ['64% · 2.1 MB / 3.4 MB', 'text/tertiary'], Done: ['3.4 MB · 올림', 'feedback/success'], Error: ['올리지 못했어요 — 다시 시도하세요', 'feedback/danger'] };
  i = 0;
  for (const [st, [meta, col]] of Object.entries(US)) {
    const c = COMP(`Status=${st}`, 'HORIZONTAL', 12, 12); c.counterAxisAlignItems = 'CENTER';
    fillV(c, S('bg/surface-1')); strokeV(c, S(st === 'Error' ? 'feedback/danger' : 'border/subtle')); radius(c, 'lg');
    c.appendChild(inst('File Icon', 'Kind=Doc, Size=md'));
    const tx = AL('VERTICAL', 'Text', 6, 0); c.appendChild(tx); tx.layoutGrow = 1;
    tx.appendChild(await T('Product-Roadmap.docx', 'Text Font/B4. Body', S('text/primary'), { name: 'Name' }));
    if (st === 'Uploading') { const p = inst('Progress', 'Tone=Neutral'); tx.appendChild(p); }
    const m = AL('HORIZONTAL', 'Meta', 4, 0); m.counterAxisAlignItems = 'CENTER'; tx.appendChild(m);
    if (st === 'Done') m.appendChild(await icon('circleCheck', S('feedback/success'), 0.75, 'Done icon'));
    m.appendChild(await T(meta, 'Text Font/C1. Caption', S(col), { name: 'Status' }));
    const act = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); act.name = 'Action'; c.appendChild(act);
    await swapIconN(act, 'Icon', st === 'Error' ? 'rotate-cw' : st === 'Done' ? 'ellipsis' : 'x', S('icon/secondary'));
    fixW(c, 440);
    exposeIcons(c);
    cells.push({ node: c, row: i++, col: 0 });
  }
  set = combine(cells, panel, 'Upload Item'); setOf3['Upload Item'] = set;
  describe(set, '올리는 중 · 완료 · 실패 한 줄. 실패는 테두리 feedback/danger + 다시 시도.');
  await caption(panel, 'File Chip: State (Default · Hover) | Name · Size(Text) · Removable(Boolean)   ·   Upload Item: Status (Uploading · Done · Error)');

  panel = await group(f, 'Dropzone', true);
  cells = [];
  const DZ = { Default: ['border/strong', null, '파일을 끌어다 놓거나 찾아보기', 'cloud-upload'], Active: ['border/focus', 'state/hover', '놓으면 바로 올라가요', 'upload'], Disabled: ['border/default', null, '이 폴더에는 올릴 수 없어요', 'cloud-upload'] };
  i = 0;
  for (const [st, [border, bg, title, ic]] of Object.entries(DZ)) {
    const c = COMP(`State=${st}`, 'VERTICAL', 8, 24); c.counterAxisAlignItems = 'CENTER';
    fillV(c, bg ? S(bg) : null); strokeV(c, S(border), st === 'Active' ? F('border/width/strong') : undefined); c.dashPattern = st === 'Active' ? [] : [6, 4]; radius(c, 'lg');
    const tile = AL('HORIZONTAL', 'Icon tile', 0, 0); center(tile); fixBoth(tile, 40, 40); fillV(tile, S('bg/surface-2')); strokeV(tile, S('border/subtle')); radius(tile, 'md');
    tile.appendChild(await iconN(ic, S(st === 'Active' ? 'icon/primary' : 'icon/secondary'), 1.25, 'Icon')); c.appendChild(tile);
    c.appendChild(await T(title, 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
    c.appendChild(await T('PDF · DOCX · PNG · 최대 50 MB', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Hint' }));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    fixW(c, 440);
    cells.push({ node: c, row: 0, col: i++ });
  }
  set = combine(cells, panel, 'Dropzone'); setOf3['Dropzone'] = set;
  describe(set, '끌어다 놓기 영역. 점선 border/strong, 끌고 들어오면 실선 border/focus 2px + state/hover.');
  // 세트가 넓으면 세로로
  if (set.width > 936) { const kids = set.children; let y = 24; for (const k of kids) { k.x = 24; k.y = y; y += k.height + 20; } set.resize(440 + 48, y + 4); }
  await caption(panel, 'State (Default · Active · Disabled)   ·   점선 6/4, radius/lg');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['File Icon', 'Kind · Size', 'feedback/*(-bg), brand/*, bg/surface-3'],
    ['File Chip · Upload Item', 'State · Status · Name · Size · Removable', 'bg/surface-1·2·3, border/subtle, feedback/*'],
    ['Dropzone', 'State', 'border/strong(점선) · border/focus, state/hover'],
  ]);
  return f;
}

// ---------------------------------------------------------------- COMMAND: Kbd · Search Input · Command Item · Command Menu · Context Menu
async function buildCommand() {
  const f = await docFrame('COMMAND', 3);

  let panel = await group(f, 'Kbd · Search Input', true);
  const kbd = COMP('Kbd', 'HORIZONTAL', 0, [0, 6, 0, 6]); center(kbd);
  strokeV(kbd, S('border/default')); radius(kbd, 'xs');
  kbd.appendChild(await T('⌘K', 'Text Font/C2. Caption', S('text/secondary'), { name: 'Key' }));
  fixH(kbd, 20); kbd.minWidth = 20;
  const kKey = kbd.addComponentProperty('Key', 'TEXT', '⌘K');
  kbd.children[0].componentPropertyReferences = { characters: kKey };
  // 배경은 따로 레이어 — Background(Boolean)로 끄고, 인스턴스에서 이 레이어 채우기만 바꾸면 다른 색 (웹 background · Rust KbdBackground)
  const kbg = figma.createRectangle(); kbg.name = 'Background'; kbd.insertChild(0, kbg);
  insetBg(kbg, kbd); fillV(kbg, S('bg/surface-2'));
  kbg.componentPropertyReferences = { visible: kbd.addComponentProperty('Background', 'BOOLEAN', true) };
  kbd.description = '키보드 단축키 표시. 높이 20, radius/xs. Background 끄면 테두리 · 글자만, 다른 색은 Background 레이어 채우기를 덮어쓴다.';
  const row = AL('HORIZONTAL', 'Row', 24, 0); row.counterAxisAlignItems = 'CENTER'; panel.appendChild(row);
  row.appendChild(kbd);
  let cells = [];
  let i = 0;
  // 크기는 Input과 같게 (sm 28 · md 32 · lg 40). 돋보기 사방 = (높이 − 16) / 2, Kbd 사방 = (높이 − 20) / 2
  const SSZ = { sm: [28, 6, 4], md: [32, 8, 6], lg: [40, 12, 10] };
  // 기본 변형 = 왼쪽 위 → md 줄을 맨 위에 (md · sm · lg)
  for (const [si, sz] of ['md', 'sm', 'lg'].entries()) for (const [ti, st] of ['Default', 'Focus'].entries()) {
    const [h, icIn, kbIn] = SSZ[sz];
    const c = COMP(`Size=${sz}, State=${st}`, 'HORIZONTAL', 8, [0, kbIn, 0, icIn]);
    fillV(c, S('bg/field')); radius(c, 'md');
    if (st === 'Focus') strokeV(c, S('border/focus')); else strokeV(c, S('border/default'));
    c.appendChild(await icon('search', S('icon/secondary'), 1, 'Icon'));
    const ph = await T('Search…', 'Text Font/B3. Body', S('text/tertiary'), { name: 'Placeholder' }); c.appendChild(ph); ph.layoutGrow = 1;
    const k = kbd.createInstance(); k.name = 'Kbd'; c.appendChild(k); k.isExposedInstance = true; // Kbd의 Background를 Search Input에서 바로
    c.resize(240, h); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED'; c.setBoundVariable('height', F('size/control/' + sz));
    cells.push({ node: c, row: si, col: ti });
  }
  let set = combine(cells, panel, 'Search Input'); setOf3['Search Input'] = set;
  for (const v of set.children) v.counterAxisAlignItems = 'CENTER'; // 아이콘 · 글자 · Kbd 세로 가운데
  propText(set, 'Placeholder', 'Search…', 'Placeholder');
  propBool(set, 'Shortcut', true, 'Kbd'); // 단축키 박스 보이기 (웹 showHotkey · Rust show_hotkey)
  describe(set, '검색 입력 + 단축키(⌘K). 크기 sm 28 · md 32 · lg 40 (Input과 같음). 누르면 Command Menu가 열린다. Shortcut 끄면 Kbd 숨김(단축키는 동작), Kbd ▸ Background로 배경 끄기.');
  row.appendChild(set);
  await caption(panel, 'Kbd: Key(Text) · Background(Boolean)   ·   Search Input: Size (sm 28 · md 32 · lg 40) × State (Default · Focus) | Placeholder(Text) · Shortcut · Fill(Boolean)');

  panel = await group(f, 'Command Menu', true);
  cells = [];
  i = 0;
  for (const st of ['Default', 'Active']) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 10, [0, 8, 0, 8]); c.counterAxisAlignItems = 'CENTER';
    fillV(c, st === 'Active' ? S('state/selected') : null); radius(c, 'md');
    c.appendChild(await icon('folder', S(st === 'Active' ? 'icon/primary' : 'icon/secondary'), 1, 'Icon'));
    const l = await T('새 폴더', 'Text Font/B3. Body', S('text/primary'), { name: 'Label' }); c.appendChild(l); l.layoutGrow = 1;
    const k = kbd.createInstance(); k.name = 'Shortcut'; c.appendChild(k);
    try { k.setProperties({ [kKey]: '⌘N' }); } catch (e) { /* noop */ }
    c.resize(528, 36); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
    exposeIcons(c);
    cells.push({ node: c, row: 0, col: i++ });
  }
  const itemSet = combine(cells, panel, 'Command Item'); setOf3['Command Item'] = itemSet;
  const ciLabel = propText(itemSet, 'Label', '새 폴더', 'Label');
  const ciShort = propBool(itemSet, 'Shortcut', true, 'Shortcut');
  if (itemSet.width > 936) { let y = 24; for (const k of itemSet.children) { k.x = 24; k.y = y; y += 56; } itemSet.resize(576, y + 4); }
  const cm = COMP('Command Menu', 'VERTICAL', 0, 0);
  fillV(cm, S('bg/surface-2')); strokeV(cm, S('border/default')); radius(cm, 'xl'); cm.clipsContent = true;
  if (FX['Shadow/700']) await cm.setEffectStyleIdAsync(FX['Shadow/700'].id);
  const top = AL('HORIZONTAL', 'Search', 10, [0, 16, 0, 16]); top.counterAxisAlignItems = 'CENTER'; cm.appendChild(top);
  top.appendChild(await icon('search', S('icon/secondary'), 1, 'Icon'));
  const q = await T('명령이나 파일 이름을 입력하세요…', 'Text Font/B2. Body', S('text/tertiary'), { name: 'Query' }); top.appendChild(q); q.layoutGrow = 1;
  const esc = kbd.createInstance(); top.appendChild(esc); try { esc.setProperties({ [kKey]: 'esc' }); } catch (e) { /* noop */ }
  hline(top, S('border/subtle'), 'Bottom');
  const list = AL('VERTICAL', 'List', 2, 8); cm.appendChild(list);
  const ITEMS = [['제안', null], ['새 폴더', ['folder-plus', '⌘N', 'Active']], ['파일 올리기', ['upload', '⌘U']], ['링크 복사', ['link', '⌘L']],
    ['이동', null], ['General Knowledge로 이동', ['folder', null]], ['설정', ['settings', '⌘,']]];
  for (const [label, spec] of ITEMS) {
    if (!spec) { const g = await T(label, 'Text Font/C2. Caption', S('text/tertiary'), { name: 'Group' }); g.name = 'Group'; const w = AL('HORIZONTAL', 'Group', 0, [8, 8, 4, 8]); w.appendChild(g); list.appendChild(w); continue; }
    const [ic, sc, st] = spec;
    const it = inst('Command Item', `State=${st || 'Default'}`); list.appendChild(it);
    try { it.setProperties({ [ciLabel]: label, [ciShort]: Boolean(sc) }); } catch (e) { /* noop */ }
    await swapIconN(it, 'Icon', ic, S(st ? 'icon/primary' : 'icon/secondary'));
    if (sc) { const k = it.findOne((x) => x.type === 'INSTANCE' && x.name === 'Shortcut'); if (k) try { k.setProperties({ [kKey]: sc }); } catch (e) { /* noop */ } }
  }
  const foot = AL('HORIZONTAL', 'Footer', 16, [0, 16, 0, 16]); foot.counterAxisAlignItems = 'CENTER'; cm.appendChild(foot);
  hline(foot, S('border/subtle'), 'Top');
  foot.appendChild(await T('↑ ↓  이동     ↵  실행     esc  닫기', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Hints' }));
  fixW(cm, 560);
  for (const n of [top, list, foot]) n.layoutSizingHorizontal = 'FILL';
  top.counterAxisSizingMode = 'FIXED'; top.resize(top.width, 52); foot.counterAxisSizingMode = 'FIXED'; foot.resize(foot.width, 36);
  cm.description = '⌘K로 여는 빠른 실행. 입력하면 걸러지고 ↑↓ · ↵로 실행. Elevation 3.';
  panel.appendChild(cm);
  await caption(panel, 'Command Item: State (Default · Active) | Label(Text) · Shortcut(Boolean)   ·   Command Menu: 검색 52 + 목록 + 힌트 36, radius/xl, Shadow/700');

  panel = await group(f, 'Context Menu', true);
  const ctx = COMP('Context Menu', 'VERTICAL', 2, 4);
  fixW(ctx, 220); fillV(ctx, S('bg/surface-2')); strokeV(ctx, S('border/default')); radius(ctx, 'lg');
  if (FX['Shadow/400']) await ctx.setEffectStyleIdAsync(FX['Shadow/400'].id);
  const miSet = setOf('Menu Item');
  const miLabel = Object.keys(miSet.componentPropertyDefinitions).find((k) => k.startsWith('Label'));
  const CTX = [['열기', 'folderOpen', 'Hover'], ['이름 바꾸기', 'pencil', 'Default'], ['복제', 'copy', 'Default'], ['다른 폴더로 이동', 'folder-input', 'Default'], ['---'], ['삭제', 'trash', 'Default', true]];
  for (const [label, ic, st, danger] of CTX) {
    if (label === '---') { const sep = figma.createRectangle(); sep.name = 'Separator'; sep.resize(212, 1); fillV(sep, S('border/subtle')); ctx.appendChild(sep); sep.layoutSizingHorizontal = 'FILL'; continue; }
    const it = miSet.children.find((c) => c.name === `State=${st}`).createInstance(); ctx.appendChild(it); it.layoutSizingHorizontal = 'FILL';
    try { it.setProperties({ [miLabel]: label }); } catch (e) { /* noop */ }
    await swapIconN(it, 'Leading icon', ic, S(danger ? 'feedback/danger' : st === 'Hover' ? 'icon/primary' : 'icon/secondary'));
    if (danger) { const t = it.findOne((x) => x.type === 'TEXT' && x.name === 'Label'); if (t) t.fills = [paint(S('feedback/danger'))]; }
  }
  ctx.description = '파일 · 폴더 우클릭 메뉴. Menu Item 재사용, 지우기는 feedback/danger.';
  panel.appendChild(ctx);
  await caption(panel, 'Context Menu: Menu Item 조합 + 구분선 + 위험한 항목은 feedback/danger');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Kbd · Search Input', 'Key · Background · Size · State · Placeholder · Shortcut · Fill', 'bg/surface-2(끌 수 있음), border/default · border/focus, radius/xs · md'],
    ['Command Item · Command Menu', 'State · Label · Shortcut', 'state/selected, bg/surface-2, Shadow/700, radius/xl'],
    ['Context Menu', '— (조합)', 'Menu Item, feedback/danger, Shadow/400'],
  ]);
  return f;
}

// ---------------------------------------------------------------- APP SHELL: Breadcrumb · Rail · Sidebar
async function buildRail() {
  const rail = COMP('Rail', 'VERTICAL', 8, [12, 8, 12, 8]); rail.counterAxisAlignItems = 'CENTER';
  fillV(rail, S('bg/sidebar')); hline(rail, S('border/subtle'), 'Right');
  const logo = AL('HORIZONTAL', 'Logo', 0, 0); center(logo); fixBoth(logo, 28, 28); fillV(logo, S('brand/fg')); radius(logo, 'md');
  logo.appendChild(await iconN('layers', S('bg/canvas'), 1, 'Mark')); rail.appendChild(logo);
  const gap = figma.createFrame(); gap.name = 'Gap'; gap.fills = []; gap.resize(40, 8); rail.appendChild(gap);
  const items = [];
  for (const [ic, sel] of [['house', false], ['database', true], ['arrow-left-right', false], ['chart-column', false], ['camera', false], ['settings', false]]) {
    const b = inst('Icon Button', `Variant=Ghost, Size=lg, State=${sel ? 'Selected' : 'Default'}`); b.name = 'Rail/' + ic; rail.appendChild(b);
    await swapIconN(b, 'Icon', ic, S(sel ? 'icon/primary' : 'icon/secondary'));
    b.isExposedInstance = true; // 칸마다 State · 아이콘을 인스턴스에서 바로
    items.push(b);
  }
  for (const k of [4, 5]) { const key = rail.addComponentProperty(`Item ${k + 1}`, 'BOOLEAN', false); items[k].visible = false; items[k].componentPropertyReferences = { visible: key }; }
  const logoKey = rail.addComponentProperty('Logo', 'BOOLEAN', true); logo.componentPropertyReferences = { visible: logoKey }; gap.componentPropertyReferences = { visible: logoKey };
  rail.counterAxisSizingMode = 'FIXED'; rail.resize(56, 720); rail.primaryAxisSizingMode = 'FIXED';
  rail.setBoundVariable('width', F('layout/rail'));
  rail.description = '왼쪽 아이콘 레일 (폭 56). Icon Button lg, 선택은 State=Selected. 칸 4개 + Item 5 · Item 6(기본 숨김), Logo 끄기 가능.';
  return rail;
}
async function buildSidebar() {
  const sb = COMP('Sidebar', 'VERTICAL', 0, 0);
  fillV(sb, S('bg/sidebar')); hline(sb, S('border/subtle'), 'Right');
  const head = AL('HORIZONTAL', 'Header', 4, [0, 8, 0, 16]); head.counterAxisAlignItems = 'CENTER'; sb.appendChild(head);
  const title = await T('Knowledge Base', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }); head.appendChild(title); title.layoutGrow = 1;
  for (const ic of ['plus', 'panel-left']) { const b = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); head.appendChild(b); await swapIconN(b, 'Icon', ic, S('icon/secondary')); }
  hline(head, S('border/subtle'), 'Bottom');
  const search = AL('VERTICAL', 'Search', 0, 12); sb.appendChild(search); hline(search, S('border/subtle'), 'Bottom');
  const si = inst('Search Input', 'Size=md, State=Default'); search.appendChild(si); si.layoutSizingHorizontal = 'FILL';
  const body = AL('VERTICAL', 'Body', 8, 12); sb.appendChild(body);
  const seg = AL('HORIZONTAL', 'Segmented', 4, 4); fillV(seg, S('bg/canvas')); strokeV(seg, S('border/subtle')); radius(seg, 'lg'); body.appendChild(seg);
  const segSet = setOf('Segment'), segKey = Object.keys(segSet.componentPropertyDefinitions).find((k) => k.startsWith('Label'));
  for (const [lab, st] of [['Folders', 'Selected'], ['Tags', 'Default']]) {
    const s = segSet.children.find((c) => c.name === `Size=md, State=${st}`).createInstance(); seg.appendChild(s); s.layoutSizingHorizontal = 'FILL';
    try { s.setProperties({ [segKey]: lab }); } catch (e) { /* noop */ }
  }
  const tree = AL('VERTICAL', 'Tree', 2, 0); body.appendChild(tree);
  const trSet = setOf('Tree Item'), defs = trSet.componentPropertyDefinitions;
  const trLabel = Object.keys(defs).find((k) => k.startsWith('Label')), trCount = Object.keys(defs).find((k) => k.startsWith('Count'));
  const badgeSet = setOf('Badge');
  for (const [lab, lv, st, cnt] of [['General Knowledge', 0, 'Selected', '10'], ['Onboarding', 1, 'Default', '3'], ['Subfolder 1', 2, 'Default', '5'], ['Subfolder 2', 2, 'Default', '10'],
    ['Integrations', 1, 'Default', null], ['Documents', 1, 'Default', null], ['Onboarding Design', 0, 'Default', null], ['Team Interviews', 0, 'Default', null]]) {
    const t = trSet.children.find((c) => c.name === `Level=${lv}, State=${st}`).createInstance(); tree.appendChild(t); t.layoutSizingHorizontal = 'FILL';
    try { t.setProperties({ [trLabel]: lab, [trCount]: Boolean(cnt) }); } catch (e) { /* noop */ }
    if (cnt) { const ct = t.findOne((x) => x.type === 'TEXT' && x.name === 'Count'); if (ct) try { await figma.loadFontAsync(ct.fontName); ct.characters = cnt; } catch (e) { /* noop */ } }
  }
  sb.counterAxisSizingMode = 'FIXED'; sb.resize(264, 720); sb.primaryAxisSizingMode = 'FIXED';
  sb.setBoundVariable('width', F('layout/sidebar'));
  for (const n of [head, search, body, seg, tree]) n.layoutSizingHorizontal = 'FILL';
  head.counterAxisSizingMode = 'FIXED'; head.resize(head.width, 48); head.setBoundVariable('height', F('layout/header'));
  sb.description = '보조 사이드바 (폭 264): 제목 + 검색 + Segmented + Tree.';
  return sb;
}
async function buildAppShell() {
  const f = await docFrame('APP SHELL', 0);
  let panel = await group(f, 'Breadcrumb', true);
  let cells = [];
  let i = 0;
  for (const st of ['Default', 'Hover', 'Current']) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, [2, 4, 2, 4]); center(c);
    fillV(c, st === 'Hover' ? S('state/hover') : null); radius(c, 'sm');
    c.appendChild(await T('Onboarding', st === 'Current' ? 'Text Font/B4. Body' : 'Text Font/B3. Body', S(st === 'Default' ? 'text/secondary' : 'text/primary'), { name: 'Label' }));
    cells.push({ node: c, row: 0, col: i++ });
  }
  const bcSet = combine(cells, panel, 'Breadcrumb Item'); setOf3['Breadcrumb Item'] = bcSet;
  const bcKey = propText(bcSet, 'Label', 'Onboarding', 'Label');
  const bc = COMP('Breadcrumb', 'HORIZONTAL', 2, 0); bc.counterAxisAlignItems = 'CENTER';
  const crumbs = [['General Knowledge', 'Default'], ['Onboarding', 'Default'], ['Subfolder 1', 'Current']];
  for (let k = 0; k < crumbs.length; k++) {
    const it = bcSet.children.find((c) => c.name === `State=${crumbs[k][1]}`).createInstance(); bc.appendChild(it);
    try { it.setProperties({ [bcKey]: crumbs[k][0] }); } catch (e) { /* noop */ }
    if (k < crumbs.length - 1) bc.appendChild(await icon('chevRight', S('text/tertiary'), 0.875, 'Separator'));
  }
  bc.description = '현재 위치. 마지막은 Current (aria-current="page"), 구분 chevron text/tertiary.';
  panel.appendChild(bc);
  await caption(panel, 'Breadcrumb Item: State (Default · Hover · Current) | Label   ·   Breadcrumb: 조합 (길면 가운데를 … 로 접음)');

  // Folder Card: 아이콘 타일 + 이름 + 개수 한 줄 (큰 빈 썸네일 대신)
  panel = await group(f, 'Folder Card', true);
  cells = [];
  const FCS = { Default: ['bg/surface-1', 'border/subtle', 'folder'], Hover: ['bg/surface-2', 'border/default', 'folder'], Selected: ['bg/surface-2', 'border/strong', 'folderOpen'] };
  i = 0;
  for (const [st, [bg, bd, ic]] of Object.entries(FCS)) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 12, 12); c.counterAxisAlignItems = 'CENTER';
    fillV(c, S(bg)); strokeV(c, S(bd)); radius(c, 'lg');
    const tile = AL('HORIZONTAL', 'Tile', 0, 0); center(tile); fixBoth(tile, 36, 36); fillV(tile, S('bg/surface-3')); radius(tile, 'md');
    tile.appendChild(await icon(ic, S(st === 'Selected' ? 'icon/primary' : 'icon/secondary'), 1.125, 'Icon')); c.appendChild(tile);
    const tx = AL('VERTICAL', 'Text', 0, 0); c.appendChild(tx); tx.layoutGrow = 1;
    tx.appendChild(await T('Onboarding', 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
    tx.appendChild(await T('15 Files', 'Text Font/C1. Caption', S('text/secondary'), { name: 'Meta' }));
    fixW(c, 220);
    exposeIcons(c);
    cells.push({ node: c, row: 0, col: i++ });
  }
  const fcSet = combine(cells, panel, 'Folder Card'); setOf3['Folder Card'] = fcSet;
  propText(fcSet, 'Title', 'Onboarding', 'Title'); propText(fcSet, 'Meta', '15 Files', 'Meta');
  describe(fcSet, '폴더 카드 (가로형). 타일 36 + 이름 B4 + 개수 C1, 패딩 12, radius/lg. 선택은 열린 폴더 아이콘.');
  await caption(panel, 'State (Default · Hover · Selected) | Title · Meta(Text)   ·   폭 220, 카드 사이 12');

  panel = await group(f, 'Rail · Sidebar', true);
  const row = AL('HORIZONTAL', 'Row', 24, 0); panel.appendChild(row);
  const rail = await buildRail(); row.appendChild(rail);
  const sb = await buildSidebar(); row.appendChild(sb);
  await caption(panel, 'Rail: 폭 56, Icon Button lg   ·   Sidebar: 폭 264, 헤더 48 + Search Input + Segmented + Tree Item');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Breadcrumb', 'State · Label', 'text/secondary → primary, text/tertiary 구분'],
    ['Rail · Sidebar', '— (조합)', 'layout/rail 56 · sidebar 264 · header 48, bg/surface-1, border/subtle'],
  ]);
  return f;
}

// ---------------------------------------------------------------- TEMPLATE: 레퍼런스 화면 조립
async function buildTemplate() {
  const name = 'TEMPLATE · KNOWLEDGE BASE';
  const old = section.children.find((c) => c.name === name && c.type === 'FRAME'); if (old) old.remove();
  const f = AL('VERTICAL', name, 24, 48); f.cornerRadius = 32; fillV(f, PRIM['white/100']);
  section.appendChild(f); f.x = COL_X(4); f.y = ROW_Y;
  f.appendChild(await T(name, 'Text Font/H3', PRIM['black/100']));
  f.appendChild(await T('Ultima 부품만으로 조립한 레퍼런스 화면 (1280 × 720). 모든 요소가 인스턴스라 컴포넌트를 고치면 여기도 바뀐다.', 'Text Font/B3. Body', PRIM['black/40']));
  const app = COMP('Knowledge Base', 'HORIZONTAL', 0, 0); app.clipsContent = true;
  fillV(app, S('bg/canvas')); strokeV(app, S('border/subtle')); radius(app, '2xl');
  app.appendChild(compOf3('Rail').createInstance());
  app.appendChild(compOf3('Sidebar').createInstance());
  const main = AL('VERTICAL', 'Main', 0, 0); app.appendChild(main); main.layoutGrow = 1; main.layoutAlign = 'STRETCH';
  const head = AL('HORIZONTAL', 'Header', 8, [0, 24, 0, 24]); head.counterAxisAlignItems = 'CENTER'; main.appendChild(head);
  hline(head, S('border/subtle'), 'Bottom');
  head.appendChild(compOf3('Breadcrumb').createInstance());
  const sp = figma.createFrame(); sp.name = 'Spacer'; sp.fills = []; sp.resize(10, 10); head.appendChild(sp); sp.layoutGrow = 1;
  head.appendChild(inst('Button', 'Variant=Secondary, Size=sm, State=Default', { Label: '공유', 'Leading icon': true, 'Trailing icon': false }));
  await swapIconN(head.children[head.children.length - 1], 'Leading icon', 'share-2', S('text/primary'));
  head.appendChild(inst('Button', 'Variant=Primary, Size=sm, State=Default', { Label: '새로 만들기', 'Leading icon': true, 'Trailing icon': true }));
  const content = AL('VERTICAL', 'Content', 16, [24, 24, 24, 24]); main.appendChild(content);
  const heading = async (label, count) => {
    const h = AL('HORIZONTAL', label, 6, 0); h.counterAxisAlignItems = 'CENTER';
    h.appendChild(await T(label, 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }));
    h.appendChild(await T(count, 'Text Font/B3. Body', S('text/tertiary'), { name: 'Count' }));
    return h;
  };
  content.appendChild(await heading('Folders', '3'));
  const cards = AL('HORIZONTAL', 'Cards', 12, 0); content.appendChild(cards);
  const fc = setOf('Folder Card'), fd = fc.componentPropertyDefinitions;
  const fT = Object.keys(fd).find((k) => k.startsWith('Title')), fM = Object.keys(fd).find((k) => k.startsWith('Meta'));
  for (const [t, m, st] of [['Onboarding', '15 Files', 'Selected'], ['Integrations', '5 Files', 'Default'], ['Documents', '10 Files', 'Default']]) {
    const c = fc.children.find((x) => x.name === `State=${st}`).createInstance(); cards.appendChild(c);
    try { c.setProperties({ [fT]: t, [fM]: m }); } catch (e) { /* noop */ }
  }
  const gap = figma.createFrame(); gap.name = 'Gap'; gap.fills = []; gap.resize(10, 8); content.appendChild(gap);
  content.appendChild(await heading('Files', '3'));
  content.appendChild(compOf('Table').createInstance());
  app.resize(1280, 720); app.primaryAxisSizingMode = 'FIXED'; app.counterAxisSizingMode = 'FIXED';
  for (const n of [head, content]) n.layoutSizingHorizontal = 'FILL';
  head.counterAxisSizingMode = 'FIXED'; head.resize(head.width, 48);
  app.description = '레퍼런스(Knowledge Base) 화면 템플릿 — Rail + Sidebar + Header(Breadcrumb · 버튼) + Folders(Folder Card) + Files(Table).';
  f.appendChild(app);
  f.counterAxisSizingMode = 'AUTO';
  return f;
}
function compOf3(name) { return compOf(name); }


// ================================================================ 5단계: PICKERS · CALENDAR · DISCLOSURE · PAGINATION & STEPPER · DRAWER · CHART
// 스펙: 필드 안 박스는 사방 여백 = 위아래 여백, 떠 있는 패널 = surface-2 + border/default + Shadow/400 + radius/lg + 패딩 4
async function floatPanel(name, pad) {
  const p = AL('VERTICAL', name, 2, pad === undefined ? 4 : pad);
  fillV(p, S('bg/surface-2')); strokeV(p, S('border/default')); radius(p, 'lg');
  if (FX['Shadow/400']) await p.setEffectStyleIdAsync(FX['Shadow/400'].id);
  return p;
}
function menuRow(label, state) { return inst('Menu Item', `State=${state || 'Default'}`, { Label: label, 'Leading icon': false }); }
// 필드 틀 (높이 32, bg/field, 1px 테두리, radius/md) — 안쪽 배치는 호출하는 쪽에서
function fieldBox(name, st, pad) {
  const f = AL('HORIZONTAL', name, 4, pad); f.counterAxisAlignItems = 'CENTER';
  fillV(f, S(st === 'Hover' ? 'state/hover' : 'bg/field'));
  strokeV(f, S(st === 'Focus' || st === 'Open' ? 'border/focus' : 'border/default'));
  radius(f, 'md');
  return f;
}
function grow(n) { n.layoutGrow = 1; return n; }
async function gap(parent, w) { const r = AL('HORIZONTAL', 'Spacer', 0, 0); r.resize(1, 1); r.counterAxisSizingMode = 'FIXED'; parent.appendChild(r); r.layoutGrow = 1; return r; }

async function buildPickers() {
  const f = await docFrame('PICKERS', 0);
  const OPTS = ['General Knowledge', 'Onboarding', 'Design System', 'Archive'];

  // Select Menu
  let panel = await group(f, 'Select Menu · Combobox', true);
  let row = AL('VERTICAL', 'Row', 24, 0); panel.appendChild(row);
  let cells = [];
  ['Default', 'Open'].forEach(() => {});
  for (const [i, st] of ['Default', 'Open'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 4, 0);
    await inputField(c, { h: 32, hv: 'size/control/md', state: st, valueText: 'General Knowledge', valueColor: 'text/primary', trailing: st === 'Open' ? 'chevUp' : 'chevDown' });
    if (st === 'Open') {
      const m = await floatPanel('Listbox'); c.appendChild(m); m.layoutSizingHorizontal = 'FILL';
      OPTS.forEach(() => {});
      for (const [k, o] of OPTS.entries()) { const r = menuRow(o, k === 0 ? 'Selected' : k === 1 ? 'Hover' : 'Default'); m.appendChild(r); r.layoutSizingHorizontal = 'FILL'; }
    }
    fixW(c, 240);
    cells.push({ node: c, row: 0, col: i });
  }
  let set = combine(cells, panel, 'Select Menu'); setOf3['Select Menu'] = set; row.appendChild(set);
  propText(set, 'Value', 'General Knowledge', 'Value');
  describe(set, 'Menu형 단일 선택. 트리거 = Select 필드, 목록 = Menu Item (선택 = Selected). 트리거 아래 4px, 폭 = 트리거 폭, 최대 높이 280.');
  // Combobox
  cells = [];
  for (const [i, st] of ['Default', 'Open', 'Empty'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 4, 0);
    await inputField(c, { h: 32, hv: 'size/control/md', state: st === 'Default' ? 'Default' : 'Focus', valueText: st === 'Default' ? '폴더 검색…' : st === 'Open' ? 'On' : 'xyz', valueColor: st === 'Default' ? 'text/tertiary' : 'text/primary', trailing: st === 'Default' ? 'chevDown' : 'chevUp' });
    if (st !== 'Default') {
      const m = await floatPanel('Listbox'); c.appendChild(m); m.layoutSizingHorizontal = 'FILL';
      if (st === 'Open') for (const [k, o] of ['Onboarding', 'Onboarding (보관)'].entries()) { const r = menuRow(o, k === 0 ? 'Hover' : 'Default'); m.appendChild(r); r.layoutSizingHorizontal = 'FILL'; }
      else { const e = AL('HORIZONTAL', 'Empty', 0, [8, 10, 8, 10]); e.appendChild(await T('결과 없음', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Empty' })); m.appendChild(e); }
    }
    fixW(c, 240);
    cells.push({ node: c, row: 0, col: i });
  }
  set = combine(cells, panel, 'Combobox'); setOf3['Combobox'] = set; row.appendChild(set);
  describe(set, '입력해서 거르는 선택. 입력 + Listbox, 결과 없으면 "결과 없음"(C1 text/tertiary).');
  await caption(panel, 'Select Menu: State (Default · Open) | Value   ·   Combobox: State (Default · Open · Empty)   ·   목록 = Menu Item, 패널 surface-2 + border/default + Shadow/400, 패딩 4');

  // Multi Select · Tag Input
  panel = await group(f, 'Multi Select · Tag Input', true);
  row = AL('VERTICAL', 'Row', 24, 0); panel.appendChild(row);
  const tagI = (label) => inst('Tag', 'Color=Neutral', { Label: label, Dot: false, Removable: true });
  cells = [];
  for (const [i, st] of ['Default', 'Open'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 4, 0);
    // Tag 24 → 위아래 4 (테두리 포함) → 사방 4, 오른쪽 chevron은 사방 8
    const fb = fieldBox('Field', st, [4, 8, 4, 4]); c.appendChild(fb);
    for (const t of ['Design', 'Research']) fb.appendChild(tagI(t));
    await gap(fb);
    fb.appendChild(await icon(st === 'Open' ? 'chevUp' : 'chevDown', S('icon/secondary'), 1, 'Chevron'));
    fb.counterAxisSizingMode = 'FIXED'; fb.resize(fb.width, 32); fb.layoutSizingHorizontal = 'FILL';
    if (st === 'Open') {
      const m = await floatPanel('Listbox'); c.appendChild(m); m.layoutSizingHorizontal = 'FILL';
      for (const [k, o] of ['Design', 'Research', 'Marketing', 'Engineering'].entries()) {
        const r = AL('HORIZONTAL', 'Option', 8, [0, 10, 0, 10]); r.counterAxisAlignItems = 'CENTER'; radius(r, 'md');
        if (k === 2) fillV(r, S('state/hover-raised'));
        r.appendChild(inst('Checkbox', `Checked=${k < 2 ? 'On' : 'Off'}, State=Default`, { 'Show label': false }));
        r.appendChild(await T(o, 'Text Font/B3. Body', S('text/primary'), { name: 'Label' }));
        m.appendChild(r); r.counterAxisSizingMode = 'FIXED'; r.resize(r.width, 32); r.layoutSizingHorizontal = 'FILL';
      }
    }
    fixW(c, 280);
    cells.push({ node: c, row: 0, col: i });
  }
  set = combine(cells, panel, 'Multi Select'); setOf3['Multi Select'] = set; row.appendChild(set);
  describe(set, '여러 개 선택. 필드 안 Tag(24, Removable) — 사방 4, 목록 항목은 Checkbox + 라벨 (높이 32).');
  cells = [];
  for (const [i, st] of ['Default', 'Focus'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 0, 0);
    const fb = fieldBox('Field', st, [4, 10, 4, 4]); c.appendChild(fb);
    for (const t of ['react', 'figma']) fb.appendChild(tagI(t));
    const ph = await T(st === 'Focus' ? 'tok' : '태그 추가…', 'Text Font/B3. Body', S(st === 'Focus' ? 'text/primary' : 'text/tertiary'), { name: 'Placeholder' });
    fb.appendChild(ph); ph.layoutGrow = 1;
    fb.counterAxisSizingMode = 'FIXED'; fb.resize(fb.width, 32); fb.layoutSizingHorizontal = 'FILL';
    fixW(c, 280);
    cells.push({ node: c, row: 0, col: i });
  }
  set = combine(cells, panel, 'Tag Input'); setOf3['Tag Input'] = set; row.appendChild(set);
  describe(set, '자유 입력 태그. Enter · 쉼표로 추가, 빈 입력에서 Backspace로 마지막 태그 삭제, 중복 무시.');
  await caption(panel, 'Multi Select: State (Default · Open)   ·   Tag Input: State (Default · Focus)   ·   필드 높이 32(내용 많으면 줄바꿈), Tag 사방 4');

  // Number Stepper
  panel = await group(f, 'Number Stepper', true);
  cells = [];
  for (const [i, st] of ['Default', 'Focus', 'Disabled'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, 0);
    const fb = fieldBox('Field', st === 'Focus' ? 'Focus' : 'Default', 4); fb.itemSpacing = 0; c.appendChild(fb);
    const btn = async (ic, nm, off) => {
      const b = AL('HORIZONTAL', nm, 0, 0); center(b); fixBoth(b, 24, 24); radius(b, 'sm');
      b.appendChild(await iconN(ic, S(off ? 'text/tertiary' : 'icon/secondary'), 0.875, 'Icon')); return b;
    };
    fb.appendChild(await btn('minus', 'Decrement', false));
    const v = await T('12', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }); v.textAlignHorizontal = 'CENTER';
    fb.appendChild(v); v.layoutGrow = 1;
    fb.appendChild(await btn('plus', 'Increment', false));
    fb.primaryAxisSizingMode = 'FIXED'; fb.counterAxisSizingMode = 'FIXED'; fb.resize(120, 32);
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    cells.push({ node: c, row: 0, col: i });
  }
  set = combine(cells, panel, 'Number Stepper'); setOf3['Number Stepper'] = set;
  propText(set, 'Value', '12', 'Value');
  describe(set, '수량 입력 (폭 120). 양쪽 24 버튼 사방 4, 값 가운데. min · max · step, 끝에선 버튼 비활성, ↑↓ · PageUp/Down.');
  await caption(panel, 'State (Default · Focus · Disabled) | Value   ·   role="spinbutton"');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Select Menu · Combobox', 'State · Value', 'Select 필드, Menu Item, bg/surface-2, Shadow/400'],
    ['Multi Select · Tag Input', 'State', 'Tag(Neutral · Removable), Checkbox, border/focus'],
    ['Number Stepper', 'State · Value', 'bg/field, icon/secondary, radius/md · sm'],
  ]);
  return f;
}

// 2026년 11월: 1일 = 일요일, 30일
const CAL = (() => {
  const cells = [];
  for (let d = 1; d <= 30; d++) cells.push({ d, out: false });
  for (let d = 1; cells.length < 42; d++) cells.push({ d, out: true });
  return cells;
})();
async function buildCalendar() {
  const f = await docFrame('CALENDAR', 1);
  let panel = await group(f, 'Calendar Day', true);
  let cells = [];
  const DS = ['Default', 'Hover', 'Today', 'Selected', 'Range', 'Outside', 'Disabled'];
  for (const [i, st] of DS.entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, 0); center(c); fixBoth(c, 32, 32);
    radius(c, st === 'Range' ? 'none' : 'md');
    if (st === 'Hover') fillV(c, S('state/hover-raised'));
    if (st === 'Selected') fillV(c, S('action/primary'));
    if (st === 'Range') fillV(c, S('state/selected'));
    if (st === 'Today') strokeV(c, S('border/default'));
    const fg = st === 'Selected' ? 'text/on-action' : (st === 'Outside' || st === 'Disabled') ? 'text/tertiary' : 'text/primary';
    c.appendChild(await T('15', 'Text Font/B3. Body', S(fg), { name: 'Day' }));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    cells.push({ node: c, row: 0, col: i });
  }
  let set = combine(cells, panel, 'Calendar Day'); setOf3['Calendar Day'] = set;
  propText(set, 'Day', '15', 'Day');
  describe(set, '날짜 칸 32×32. Today = border/default 링, Selected = action/primary, Range(사이) = state/selected · radius 0, Outside = text/tertiary.');
  await caption(panel, 'State (Default · Hover · Today · Selected · Range · Outside · Disabled) | Day');

  panel = await group(f, 'Calendar · Date Picker', true);
  const row = AL('VERTICAL', 'Row', 24, 0); panel.appendChild(row);
  cells = [];
  for (const [i, mode] of ['Single', 'Range'].entries()) {
    const c = COMP(`Mode=${mode}`, 'VERTICAL', 4, 12);
    const hd = AL('HORIZONTAL', 'Header', 0, [0, 0, 0, 4]); hd.counterAxisAlignItems = 'CENTER'; c.appendChild(hd);
    hd.appendChild(await T('2026년 11월', 'Text Font/B4. Body', S('text/primary'), { name: 'Month' }));
    await gap(hd);
    for (const [nm, ic] of [['Prev', 'chevron-left'], ['Next', 'chevron-right']]) {
      const b = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); b.name = nm; hd.appendChild(b);
      await swapIconN(b, 'Icon', ic, S('icon/secondary'));
    }
    hd.counterAxisSizingMode = 'FIXED'; hd.resize(224, 32); hd.layoutSizingHorizontal = 'FILL';
    const wk = AL('HORIZONTAL', 'Weekdays', 0, 0); c.appendChild(wk);
    for (const w of ['일', '월', '화', '수', '목', '금', '토']) {
      const b = AL('HORIZONTAL', w, 0, 0); center(b); fixBoth(b, 32, 24);
      b.appendChild(await T(w, 'Text Font/C1. Caption', S('text/tertiary'))); wk.appendChild(b);
    }
    const grid = AL('VERTICAL', 'Days', 0, 0); c.appendChild(grid);
    for (let r = 0; r < 6; r++) {
      const wr = AL('HORIZONTAL', 'Week ' + (r + 1), 0, 0); grid.appendChild(wr);
      for (let k = 0; k < 7; k++) {
        const { d, out } = CAL[r * 7 + k];
        let st = out ? 'Outside' : 'Default';
        if (!out && mode === 'Single') { if (d === 15) st = 'Today'; if (d === 18) st = 'Selected'; }
        if (!out && mode === 'Range') { if (d === 10 || d === 15) st = 'Selected'; else if (d > 10 && d < 15) st = 'Range'; }
        const dc = inst('Calendar Day', `State=${st}`, { Day: String(d) }); wr.appendChild(dc);
      }
    }
    c.description = '';
    cells.push({ node: c, row: 0, col: i });
  }
  let cal = combine(cells, panel, 'Calendar'); setOf3['Calendar'] = cal; row.appendChild(cal);
  describe(cal, '달력 (폭 248 = 32×7 + 패딩 12×2). 헤더 32: 월 B4 + Prev/Next Icon Button sm. 요일 24 C1 text/tertiary, 일요일 시작. 방향키 · PageUp/Down · Enter.');
  // Date Picker
  cells = [];
  for (const [i, st] of ['Default', 'Open'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 4, 0);
    const fb = fieldBox('Field', st, [0, 10, 0, 8]); fb.itemSpacing = 8; c.appendChild(fb);
    fb.appendChild(await iconN('calendar', S('icon/secondary'), 1, 'Icon'));
    const v = await T('2026. 11. 18', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }); fb.appendChild(v); v.layoutGrow = 1;
    fb.counterAxisSizingMode = 'FIXED'; fb.resize(fb.width, 32); fb.layoutSizingHorizontal = 'FILL';
    if (st === 'Open') {
      const m = await floatPanel('Popover', 0); c.appendChild(m);
      m.appendChild(inst('Calendar', 'Mode=Single'));
    }
    fixW(c, 248);
    cells.push({ node: c, row: 0, col: i });
  }
  const dp = combine(cells, panel, 'Date Picker'); setOf3['Date Picker'] = dp; row.appendChild(dp);
  propText(dp, 'Value', '2026. 11. 18', 'Value');
  describe(dp, '날짜 필드 + Calendar 팝오버. 아이콘 사방 8, 값 "YYYY. MM. DD", 기간이면 "2026. 11. 10 – 11. 15".');
  await caption(panel, 'Calendar: Mode (Single · Range)   ·   Date Picker: State (Default · Open) | Value   ·   팝오버 surface-2 + border/default + Shadow/400');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Calendar Day', 'State · Day', 'action/primary, state/hover · selected, border/default, text/tertiary'],
    ['Calendar · Date Picker', 'Mode · State · Value', 'Icon Button sm, C1 요일, bg/surface-2, Shadow/400'],
  ]);
  return f;
}

async function buildDisclosure() {
  const f = await docFrame('DISCLOSURE', 2);
  const panel = await group(f, 'Accordion', true);
  const row = AL('VERTICAL', 'Row', 24, 0); panel.appendChild(row);
  const cells = [];
  for (const [i, st] of ['Closed', 'Hover', 'Open'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 0, 0);
    const hd = AL('HORIZONTAL', 'Header', 8, 0); hd.counterAxisAlignItems = 'CENTER'; c.appendChild(hd);
    const t = await T('공유 링크는 언제 만료되나요?', 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }); hd.appendChild(t); t.layoutGrow = 1;
    hd.appendChild(await icon(st === 'Open' ? 'chevUp' : 'chevDown', S(st === 'Hover' ? 'icon/primary' : 'icon/secondary'), 1, 'Chevron'));
    hd.counterAxisSizingMode = 'FIXED'; hd.resize(hd.width, 44);
    if (st === 'Open') {
      const body = AL('VERTICAL', 'Content', 0, [0, 0, 16, 0]); c.appendChild(body);
      body.appendChild(await T('기본은 7일이에요. 폴더 설정 › 공유에서 1일 · 30일 · 만료 없음으로 바꿀 수 있어요.', 'Text Font/B3. Body', S('text/secondary'), { name: 'Body', w: 480 }));
      body.layoutSizingHorizontal = 'FILL';
    }
    hline(c, S('border/subtle'), 'Bottom');
    fixW(c, 480); hd.layoutSizingHorizontal = 'FILL';
    cells.push({ node: c, row: i, col: 0 });
  }
  const set = combine(cells, panel, 'Accordion Item'); setOf3['Accordion Item'] = set; row.appendChild(set);
  propText(set, 'Title', '공유 링크는 언제 만료되나요?', 'Title');
  describe(set, '접고 펴는 항목. 헤더 44: 제목 B4 + chevron 16 (열리면 위로, 200ms). 내용 B3 text/secondary, 아래 16. 항목 사이 border/subtle.');
  const acc = COMP('Accordion', 'VERTICAL', 0, 0);
  const QS = [['Open', '공유 링크는 언제 만료되나요?'], ['Closed', '삭제한 파일은 어디서 복구하나요?'], ['Closed', '업로드 용량 제한이 있나요?']];
  for (const [st, q] of QS) { const it = inst('Accordion Item', `State=${st}`, { Title: q }); acc.appendChild(it); it.layoutSizingHorizontal = 'FILL'; }
  fixW(acc, 480);
  acc.description = 'Accordion Item 묶음. type single(하나만 열림) | multiple.';
  row.appendChild(acc);
  await caption(panel, 'Accordion Item: State (Closed · Hover · Open) | Title   ·   Accordion: 항목 3개 예시   ·   좌우 패딩 0 (감싸는 쪽이 정함)');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Accordion Item · Accordion', 'State · Title', 'text/primary · secondary, icon/secondary → primary(hover), border/subtle'],
  ]);
  return f;
}

async function buildPagination() {
  const f = await docFrame('PAGINATION & STEPPER', 3);
  let panel = await group(f, 'Pagination', true);
  let cells = [];
  for (const [i, st] of ['Default', 'Hover', 'Current', 'Disabled', 'Ellipsis'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, [0, 8, 0, 8]); center(c);
    c.counterAxisSizingMode = 'FIXED'; c.resize(32, 32); c.minWidth = 32; c.primaryAxisSizingMode = 'AUTO';
    radius(c, 'md');
    if (st === 'Hover') fillV(c, S('state/hover'));
    if (st === 'Current') fillV(c, S('state/selected'));
    c.appendChild(await T(st === 'Ellipsis' ? '…' : '4', st === 'Current' ? 'Text Font/B4. Body' : 'Text Font/B3. Body', S(st === 'Current' ? 'text/primary' : st === 'Ellipsis' ? 'text/tertiary' : 'text/secondary'), { name: 'Label' }));
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    cells.push({ node: c, row: 0, col: i });
  }
  let set = combine(cells, panel, 'Pagination Item'); setOf3['Pagination Item'] = set;
  propText(set, 'Label', '4', 'Label');
  describe(set, '페이지 번호 32×32 (최소 폭 32, 좌우 8), radius/md. Current = state/selected + text/primary.');
  const pg = COMP('Pagination', 'HORIZONTAL', 4, 0); pg.counterAxisAlignItems = 'CENTER';
  const nav = async (nm, ic) => { const b = inst('Icon Button', 'Variant=Ghost, Size=md, State=Default'); b.name = nm; await swapIconN(b, 'Icon', ic, S('icon/secondary')); return b; };
  pg.appendChild(await nav('Prev', 'chevron-left'));
  for (const l of ['1', '…', '4', '5', '6', '…', '20']) pg.appendChild(inst('Pagination Item', `State=${l === '…' ? 'Ellipsis' : l === '5' ? 'Current' : 'Default'}`, { Label: l }));
  pg.appendChild(await nav('Next', 'chevron-right'));
  pg.description = '[‹] 1 … 4 5 6 … 20 [›], 사이 4. 앞뒤 1개 · 양 끝 1개 보이기.';
  panel.appendChild(pg);
  await caption(panel, 'Pagination Item: State (Default · Hover · Current · Disabled · Ellipsis) | Label   ·   Pagination: Icon Button md + Pagination Item');

  panel = await group(f, 'Stepper', true);
  cells = [];
  for (const [i, st] of ['Complete', 'Current', 'Upcoming'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    const dot = AL('HORIZONTAL', 'Indicator', 0, 0); center(dot); fixBoth(dot, 24, 24); radius(dot, 'full');
    if (st === 'Complete') { fillV(dot, S('action/primary')); dot.appendChild(await iconN('check', S('text/on-action'), 0.875, 'Check')); }
    else {
      if (st === 'Current') { fillV(dot, S('bg/canvas')); strokeV(dot, S('text/primary')); } else strokeV(dot, S('border/default'));
      dot.appendChild(await T('2', st === 'Current' ? 'Text Font/C2. Caption' : 'Text Font/C1. Caption', S(st === 'Current' ? 'text/primary' : 'text/tertiary'), { name: 'Number' }));
    }
    c.appendChild(dot);
    const tx = AL('VERTICAL', 'Text', 0, 0); c.appendChild(tx);
    tx.appendChild(await T('워크스페이스', st === 'Current' ? 'Text Font/B4. Body' : 'Text Font/B3. Body', S(st === 'Upcoming' ? 'text/tertiary' : 'text/primary'), { name: 'Label' }));
    tx.appendChild(await T('이름 · 주소', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Description' }));
    cells.push({ node: c, row: 0, col: i });
  }
  set = combine(cells, panel, 'Step'); setOf3['Step'] = set;
  propText(set, 'Label', '워크스페이스', 'Label'); propText(set, 'Description', '이름 · 주소', 'Description'); propBool(set, 'Show description', true, 'Description');
  describe(set, '단계 하나. 원 24 + 라벨 B3(현재 B4) + 설명 C1. Complete = action/primary + check, Current = text/primary 테두리, Upcoming = border/default.');
  const sp = COMP('Stepper', 'HORIZONTAL', 8, 0); sp.counterAxisAlignItems = 'CENTER';
  const STEPS = [['Complete', '계정 만들기', '이메일 인증'], ['Current', '워크스페이스', '이름 · 주소'], ['Upcoming', '팀 초대', '나중에 해도 돼요'], ['Upcoming', '완료', '']];
  for (const [k, [st, l, d]] of STEPS.entries()) {
    if (k > 0) { const ln = figma.createRectangle(); ln.name = 'Connector'; ln.resize(40, 1); fillV(ln, S(STEPS[k - 1][0] === 'Complete' ? 'border/strong' : 'border/default')); sp.appendChild(ln); ln.layoutGrow = 1; }
    const it = inst('Step', `State=${st}`, { Label: l, Description: d || ' ', 'Show description': Boolean(d) });
    const num = it.findOne((x) => x.type === 'TEXT' && x.name === 'Number'); if (num) num.characters = String(k + 1);
    sp.appendChild(it);
  }
  sp.primaryAxisSizingMode = 'FIXED'; sp.resize(760, sp.height);
  sp.description = '가로 단계 표시. 연결선 1px (지난 단계 뒤 border/strong, 그 외 border/default), 사이 8, 남은 폭 채움.';
  panel.appendChild(sp);
  await caption(panel, 'Step: State (Complete · Current · Upcoming) | Label · Description · Show description   ·   Stepper: Step + 연결선');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Pagination Item · Pagination', 'State · Label', 'state/hover · selected, text/secondary → primary, radius/md'],
    ['Step · Stepper', 'State · Label · Description', 'action/primary, text/on-action, border/default · strong'],
  ]);
  return f;
}

async function drawerBody(c) {
  const body = AL('VERTICAL', 'Body', 16, 24); c.appendChild(body); body.layoutSizingHorizontal = 'FILL'; body.layoutGrow = 1;
  for (const [k, v] of [['이름', 'Q4 로드맵.pdf'], ['종류', 'PDF 문서'], ['크기', '2.4 MB'], ['수정한 날짜', '2026. 11. 14 오후 3:20'], ['위치', 'General Knowledge › Planning']]) {
    const r = AL('VERTICAL', k, 2, 0); body.appendChild(r);
    r.appendChild(await T(k, 'Text Font/C1. Caption', S('text/tertiary')));
    r.appendChild(await T(v, 'Text Font/B3. Body', S('text/primary')));
  }
}
async function buildDrawer() {
  const f = await docFrame('DRAWER', 4);
  const panel = await group(f, 'Drawer', true);
  const cells = [];
  const DW = { sm: 320, md: 400, lg: 560 };
  for (const [i, [sz, w]] of Object.entries(DW).entries()) {
    const c = COMP(`Size=${sz}`, 'VERTICAL', 0, 0);
    fillV(c, S('bg/surface-2')); hline(c, S('border/subtle'), 'Left');
    if (FX['Shadow/700']) await c.setEffectStyleIdAsync(FX['Shadow/700'].id);
    const hd = AL('HORIZONTAL', 'Header', 8, [0, 16, 0, 24]); hd.counterAxisAlignItems = 'CENTER'; c.appendChild(hd);
    const t = await T('파일 정보', 'Text Font/S1. Subtitle', S('text/primary'), { name: 'Title' }); hd.appendChild(t); t.layoutGrow = 1;
    const close = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); close.name = 'Close'; hd.appendChild(close);
    await swapIcon(close, 'Icon', 'x', S('icon/secondary'));
    hd.counterAxisSizingMode = 'FIXED'; hd.resize(hd.width, 56); hd.layoutSizingHorizontal = 'FILL';
    await drawerBody(c);
    const ft = AL('HORIZONTAL', 'Footer', 8, [16, 24, 16, 24]); ft.primaryAxisAlignItems = 'MAX'; c.appendChild(ft);
    hline(ft, S('border/subtle'), 'Top');
    ft.appendChild(inst('Button', 'Variant=Secondary, Size=md, State=Default', { Label: '닫기', 'Leading icon': false, 'Trailing icon': false }));
    ft.appendChild(inst('Button', 'Variant=Primary, Size=md, State=Default', { Label: '열기', 'Leading icon': false, 'Trailing icon': false }));
    ft.layoutSizingHorizontal = 'FILL';
    c.resize(w, 560); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
    exposeIcons(c);
    cells.push({ node: c, row: i, col: 0 });
  }
  const set = combine(cells, panel, 'Drawer'); setOf3['Drawer'] = set;
  propBool(set, 'Footer', true, 'Footer');
  describe(set, '옆에서 나오는 패널 (높이 100%). sm 320 · md 400 · lg 560, surface-2 + 붙은 반대쪽 border/subtle + Shadow/700. 헤더 56(S1 + 닫기), 본문 패딩 24, 푸터 border-top + 버튼 오른쪽. 뒤 bg/overlay 60%.');
  // 예시: overlay 위 배치
  const ex = AL('HORIZONTAL', 'Drawer · 예시', 0, 0); ex.primaryAxisAlignItems = 'MAX'; ex.clipsContent = true;
  ex.fills = [Object.assign({}, paint(S('bg/overlay')), { opacity: 0.6 })]; radius(ex, 'lg');
  const di = inst('Drawer', 'Size=md'); ex.appendChild(di); di.layoutSizingVertical = 'FILL';
  ex.primaryAxisSizingMode = 'FIXED'; ex.counterAxisSizingMode = 'FIXED'; ex.resize(900, 560);
  panel.appendChild(ex); ex.layoutSizingHorizontal = 'FILL';
  await caption(panel, 'Size (sm 320 · md 400 · lg 560) | Footer(Boolean)   ·   예시: bg/overlay 60% 위 오른쪽 Drawer md   ·   Esc · 바깥 클릭으로 닫힘, 200ms 슬라이드');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Drawer', 'Size · Footer', 'bg/surface-2, border/subtle, Shadow/700, bg/overlay, S1'],
  ]);
  return f;
}

// 차트: 시리즈 색 = brand/fg, feedback/info, feedback/success, feedback/warning (새 토큰 없음)
const CH = { labels: ['6월', '7월', '8월', '9월', '10월', '11월'], series: [['업로드', 'brand/fg', [120, 180, 150, 220, 260, 240]], ['공유', 'feedback/info', [60, 90, 80, 120, 140, 170]]], max: 300, ticks: [0, 100, 200, 300] };
async function chartFrame(name, W, H) {
  const c = figma.createComponent(); if (STAGE) STAGE.appendChild(c);
  c.name = name; c.resize(W, H); c.fills = []; c.clipsContent = false;
  const AX = 32, BX = 20, plotW = W - AX, plotH = H - BX;
  for (const t of CH.ticks) {
    const y = plotH - (t / CH.max) * plotH;
    const ln = figma.createRectangle(); ln.name = 'Grid ' + t; ln.resize(plotW, 1); fillV(ln, S('border/subtle')); c.appendChild(ln); ln.x = AX; ln.y = Math.min(y, plotH - 1);
    const lb = await T(String(t), 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Y ' + t }); c.appendChild(lb);
    lb.textAlignHorizontal = 'RIGHT'; lb.resize(AX - 8, lb.height); lb.x = 0; lb.y = Math.max(0, Math.min(H - lb.height, y - lb.height / 2));
  }
  const cw = plotW / CH.labels.length;
  for (const [k, l] of CH.labels.entries()) {
    const lb = await T(l, 'Text Font/C1. Caption', S('text/tertiary'), { name: 'X ' + l }); c.appendChild(lb);
    lb.textAlignHorizontal = 'CENTER'; lb.resize(cw, lb.height); lb.x = AX + k * cw; lb.y = plotH + 4;
  }
  return { c, AX, plotW, plotH, cw };
}
async function buildChart() {
  const f = await docFrame('CHART', 5);
  const panel = await group(f, 'Bar Chart · Line Chart', true);
  const row = AL('HORIZONTAL', 'Row', 40, 0); row.counterAxisAlignItems = 'MIN'; panel.appendChild(row);
  // Bar
  const bar = await chartFrame('Bar Chart', 440, 200);
  {
    const { c, AX, plotH, cw } = bar;
    const gw = cw * 0.65, bw = (gw - 2) / CH.series.length;
    // hover 띠 (10월)
    const band = figma.createRectangle(); band.name = 'Hover band'; band.resize(cw, plotH); fillV(band, S('state/hover')); radius(band, 'sm');
    c.insertChild(0, band); band.x = AX + 4 * cw; band.y = 0;
    for (const [si, [nm, col, vals]] of CH.series.entries()) {
      for (const [k, v] of vals.entries()) {
        const h = Math.round((v / CH.max) * plotH);
        const r = figma.createRectangle(); r.name = `${nm} ${CH.labels[k]}`; r.resize(bw, h); fillV(r, S(col));
        r.setBoundVariable('topLeftRadius', F('radius/xs')); r.setBoundVariable('topRightRadius', F('radius/xs'));
        c.appendChild(r); r.x = AX + k * cw + (cw - gw) / 2 + si * (bw + 2); r.y = plotH - h;
      }
    }
    c.description = '세로 막대 (440 × 200 예시, 실제 폭 100%). 카테고리 폭의 65%, 시리즈 사이 2, 위 모서리 radius/xs. 격자 border/subtle, 축 C1 text/tertiary. hover = state/hover 띠 + Chart Tooltip.';
  }
  row.appendChild(bar.c);
  // Line
  const line = await chartFrame('Line Chart', 440, 200);
  {
    const { c, AX, plotH, cw } = line;
    const px = (k) => AX + k * cw + cw / 2;
    const py = (v) => plotH - (v / CH.max) * plotH;
    const hx = px(4);
    const guide = figma.createRectangle(); guide.name = 'Hover guide'; guide.resize(1, plotH); fillV(guide, S('border/default')); c.appendChild(guide); guide.x = hx; guide.y = 0;
    for (const [nm, col, vals] of CH.series) {
      const pts = vals.map((v, k) => [px(k), py(v)]);
      const minX = Math.min(...pts.map((p) => p[0])), minY = Math.min(...pts.map((p) => p[1]));
      // 영역 채움 (같은 색 10% → 0%)
      const rgb = RESOLVED.get(S(col).id) || { r: 0.5, g: 0.5, b: 0.5 };
      const area = figma.createVector(); area.name = nm + ' area';
      const ad = 'M ' + pts.map((p) => `${p[0] - minX} ${p[1] - minY}`).join(' L ') + ` L ${pts[pts.length - 1][0] - minX} ${plotH - minY} L 0 ${plotH - minY} Z`;
      area.vectorPaths = [{ windingRule: 'NONZERO', data: ad }];
      area.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { ...rgb, a: 0.1 } }, { position: 1, color: { ...rgb, a: 0 } }] }];
      area.strokes = []; c.appendChild(area); area.x = minX; area.y = minY;
      const v = figma.createVector(); v.name = nm;
      v.vectorPaths = [{ windingRule: 'NONE', data: 'M ' + pts.map((p) => `${p[0] - minX} ${p[1] - minY}`).join(' L ') }];
      v.fills = []; v.strokes = [paint(S(col))]; v.strokeWeight = 1.5; v.strokeJoin = 'ROUND'; v.strokeCap = 'ROUND';
      c.appendChild(v); v.x = minX; v.y = minY;
      const dot = figma.createEllipse(); dot.name = nm + ' point'; dot.resize(6, 6); fillV(dot, S(col));
      dot.strokes = [paint(S('bg/canvas'))]; dot.strokeWeight = 2; dot.strokeAlign = 'OUTSIDE';
      c.appendChild(dot); dot.x = hx - 3; dot.y = py(vals[4]) - 3;
    }
    c.description = '선 1.5, 점은 hover 때만(반지름 3 + bg 2px 테두리), 영역 채움 10% → 0%. hover = 세로 기준선 border/default + Chart Tooltip.';
  }
  row.appendChild(line.c);
  // Legend · Tooltip
  const row2 = AL('HORIZONTAL', 'Row', 40, 0); row2.counterAxisAlignItems = 'MIN'; panel.appendChild(row2);
  const lg = COMP('Chart Legend', 'HORIZONTAL', 16, 0); lg.counterAxisAlignItems = 'CENTER';
  for (const [nm, col] of CH.series) {
    const it = AL('HORIZONTAL', nm, 6, 0); it.counterAxisAlignItems = 'CENTER';
    const d = figma.createRectangle(); d.name = 'Swatch'; d.resize(8, 8); d.cornerRadius = 2; fillV(d, S(col)); it.appendChild(d);
    it.appendChild(await T(nm, 'Text Font/C1. Caption', S('text/secondary'), { name: 'Label' })); lg.appendChild(it);
  }
  lg.description = '범례: 점 8 (radius 2) + 라벨 C1 text/secondary, 사이 6, 항목 사이 16.';
  row2.appendChild(lg);
  const tip = COMP('Chart Tooltip', 'VERTICAL', 4, [8, 10, 8, 10]);
  fillV(tip, S('bg/surface-2')); strokeV(tip, S('border/default')); radius(tip, 'md');
  if (FX['Shadow/400']) await tip.setEffectStyleIdAsync(FX['Shadow/400'].id);
  tip.appendChild(await T('10월', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Title' }));
  for (const [nm, col, vals] of CH.series) {
    const r = AL('HORIZONTAL', nm, 6, 0); r.counterAxisAlignItems = 'CENTER'; tip.appendChild(r);
    const d = figma.createRectangle(); d.name = 'Swatch'; d.resize(8, 8); d.cornerRadius = 2; fillV(d, S(col)); r.appendChild(d);
    const l = await T(nm, 'Text Font/C1. Caption', S('text/secondary'), { name: 'Label' }); r.appendChild(l); l.layoutGrow = 1;
    r.appendChild(await T(String(vals[4]), 'Text Font/C1. Caption', S('text/primary'), { name: 'Value' }));
    r.layoutSizingHorizontal = 'FILL';
  }
  fixW(tip, 160);
  tip.description = '차트 hover 정보. surface-2 + border/default + Shadow/400, radius/md, 패딩 8 10.';
  row2.appendChild(tip);
  await caption(panel, 'Bar Chart · Line Chart: 440 × 200 예시 (코드에선 폭 100%)   ·   시리즈 색 순서 brand/fg → feedback/info → success → warning   ·   Chart Legend · Chart Tooltip');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Bar Chart · Line Chart', '— (데이터로 그림)', 'brand/fg, feedback/info·success·warning, border/subtle, text/tertiary'],
    ['Chart Legend · Chart Tooltip', '—', 'text/secondary · primary, bg/surface-2, Shadow/400'],
  ]);
  return f;
}


// ================================================================ 6단계: SLIDER · FORM · SETTINGS · TEMPLATE · SETTINGS
// 스펙: scratchpad step6-spec.md — 트랙 4 · thumb 16(knob + border/default + Shadow/200) · 채움 action/primary
// 인스턴스에서 늘려 써도 되게: Track = STRETCH, Value = 오토레이아웃 프레임(STRETCH) 안에 Fill(FILL)이 있고,
// 손잡이 · 링은 Fill 끝(MAX, Range 시작은 MIN)에 붙는다. 인스턴스에서는 크기를 덮어쓸 수 없어서
// 값은 Value의 padding으로 정한다: 오른쪽 = 끝에서 남은 길이, 왼쪽 = Range 시작 위치.
async function sliderComp(name, type, st, w) {
  const c = figma.createComponent(); if (STAGE) STAGE.appendChild(c);
  c.name = name; c.resize(w, 20); c.fills = []; c.clipsContent = false;
  const track = figma.createRectangle(); track.name = 'Track'; track.resize(w, 4); track.cornerRadius = 2; fillV(track, S('control/track-off')); c.appendChild(track); track.x = 0; track.y = 8;
  track.constraints = { horizontal: 'STRETCH', vertical: 'CENTER' };
  const [a, b] = type === 'Range' ? [0.25, 0.7] : [0, 0.6];
  const fx = Math.round(a * w);
  const val = AL('HORIZONTAL', 'Value', 0, [0, w - Math.round(b * w), 0, fx]); val.counterAxisAlignItems = 'CENTER';
  c.appendChild(val); fixBoth(val, w, 20); val.x = 0; val.y = 0; val.constraints = { horizontal: 'STRETCH', vertical: 'CENTER' };
  const fl = figma.createFrame(); fl.name = 'Fill'; fl.resize(Math.round((b - a) * w), 4); fl.cornerRadius = 2; fl.clipsContent = false; fillV(fl, S('action/primary'));
  val.appendChild(fl); fl.layoutGrow = 1;
  const thumbs = type === 'Range' ? [a, b] : [b];
  const put = (n, cx, d, end) => { fl.appendChild(n); n.x = cx - fx - d; n.y = 2 - d; n.constraints = { horizontal: end ? 'MAX' : 'MIN', vertical: 'CENTER' }; };
  for (const [k, v] of thumbs.entries()) {
    const cx = Math.round(v * w), end = k === thumbs.length - 1;
    if (st === 'Hover' && end) { const ring = figma.createEllipse(); ring.name = 'Hover ring'; ring.resize(24, 24); fillV(ring, S('state/hover-raised')); put(ring, cx, 12, true); }
    const t = figma.createEllipse(); t.name = thumbs.length > 1 ? (k ? 'Thumb end' : 'Thumb start') : 'Thumb'; t.resize(16, 16);
    fillV(t, S('control/knob')); strokeV(t, S('border/default'));
    if (FX['Shadow/200']) await t.setEffectStyleIdAsync(FX['Shadow/200'].id);
    put(t, cx, 8, end);
    if (st === 'Focus' && end) { const o = figma.createEllipse(); o.name = 'Focus ring'; o.resize(24, 24); o.fills = []; strokeV(o, S('border/focus'), F('border/width/strong')); put(o, cx, 12, true); }
  }
  if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
  return c;
}
async function buildSlider() {
  const f = await docFrame('SLIDER', 0);
  let panel = await group(f, 'Slider · Range Slider', true);
  const cells = [];
  const SS = ['Default', 'Hover', 'Focus', 'Disabled'];
  for (const [ti, type] of ['Single', 'Range'].entries()) for (const [si, st] of SS.entries()) {
    cells.push({ node: await sliderComp(`Type=${type}, State=${st}`, type, st, 240), row: si, col: ti });
  }
  const set = combine(cells, panel, 'Slider'); setOf3['Slider'] = set;
  describe(set, '값 고르기. 트랙 4 control/track-off, 채움 action/primary, thumb 16 control/knob + border/default + Shadow/200. Hover = 바깥 4 링 state/hover-raised, Focus = 2px border/focus 링. ← → · PageUp/Down · Home/End. 폭은 늘려 쓰고, 값은 Value 레이어 padding(오른쪽 = 끝에서 남은 길이, 왼쪽 = Range 시작).');
  // 값 · 눈금 예시
  const ex = COMP('Slider · 값/눈금', 'VERTICAL', 6, 0);
  const top = AL('HORIZONTAL', 'Row', 12, 0); top.counterAxisAlignItems = 'CENTER'; ex.appendChild(top);
  top.appendChild(inst('Slider', 'Type=Single, State=Default'));
  const val = await T('60', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }); val.textAlignHorizontal = 'RIGHT'; val.resize(40, val.height); top.appendChild(val);
  const marks = AL('HORIZONTAL', 'Marks', 0, 0); marks.primaryAxisAlignItems = 'SPACE_BETWEEN'; ex.appendChild(marks);
  for (const m of ['0', '25', '50', '75', '100']) marks.appendChild(await T(m, 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Mark ' + m }));
  marks.primaryAxisSizingMode = 'FIXED'; marks.resize(240, marks.height);
  ex.description = 'showValue(오른쪽 값 B3, 폭 40, 사이 12) + marks(아래 C1 text/tertiary).';
  panel.appendChild(ex);
  await caption(panel, 'Type (Single · Range) × State (Default · Hover · Focus · Disabled)   ·   높이 20, 폭 240 예시 (코드는 100%)   ·   값/눈금 예시');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Slider', 'Type · State', 'control/track-off, action/primary, control/knob, border/default · focus, state/hover-raised, Shadow/200'],
  ]);
  return f;
}

async function errorSummary() {
  const c = COMP('Error Summary', 'HORIZONTAL', 12, 12); c.counterAxisAlignItems = 'MIN';
  fillV(c, S('feedback/danger-bg')); radius(c, 'lg');
  c.appendChild(await icon('circleX', S('feedback/danger'), 1, 'Icon'));
  const tx = AL('VERTICAL', 'Text', 4, 0); c.appendChild(tx); tx.layoutGrow = 1;
  tx.appendChild(await T('입력한 내용을 확인해 주세요', 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
  for (const m of ['이름을 입력해 주세요', '이메일 형식이 아니에요']) {
    const t = await T('• ' + m, 'Text Font/B3. Body', S('feedback/danger'), { name: 'Item' }); t.textDecoration = 'UNDERLINE'; tx.appendChild(t);
  }
  fixW(c, 480);
  c.description = '제출 실패 시 폼 위 요약. feedback/danger-bg + circle-x, 항목은 해당 필드로 가는 링크(밑줄). 요약에 포커스, role="alert".';
  return c;
}
async function buildForm() {
  const f = await docFrame('FORM', 1);
  let panel = await group(f, 'Field · Required · Error', true);
  const row = AL('HORIZONTAL', 'Row', 24, 0); row.counterAxisAlignItems = 'MIN'; panel.appendChild(row);
  const fi = (st, props) => { const i = inst('Input', `Size=md, State=${st}`, props); i.resize(280, i.height); return i; };
  row.appendChild(fi('Default', { Label: '이름', Required: true, Placeholder: '홍길동', 'Show helper': false }));
  row.appendChild(fi('Error', { Label: '이메일', Required: true, Placeholder: 'yujun@', Helper: '이메일 형식이 아니에요' }));
  row.appendChild(fi('Default', { Label: '회사', Placeholder: '(선택)', Helper: '팀원에게만 보여요' }));
  await caption(panel, 'Input Required(*) · Error(도움말 앞 circle-alert 14 + feedback/danger)   ·   선택 항목은 라벨 뒤 "(선택)" C1 text/tertiary (코드 optional)');

  panel = await group(f, 'Error Summary · Form Section', true);
  const col = AL('VERTICAL', 'Col', 24, 0); panel.appendChild(col);
  const es = await errorSummary(); col.appendChild(es); setOf3['Error Summary'] = es;
  const fs = COMP('Form Section', 'VERTICAL', 16, 0);
  const hd = AL('VERTICAL', 'Header', 4, 0); fs.appendChild(hd);
  hd.appendChild(await T('프로필', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }));
  hd.appendChild(await T('다른 팀원에게 보이는 정보예요.', 'Text Font/B3. Body', S('text/secondary'), { name: 'Description' }));
  for (const [lab, ph, req] of [['이름', '홍길동', true], ['이메일', 'name@company.com', true]]) {
    const i = inst('Input', 'Size=md, State=Default', { Label: lab, Required: req, Placeholder: ph, 'Show helper': false }); fs.appendChild(i); i.layoutSizingHorizontal = 'FILL';
  }
  const ta = inst('Textarea', 'State=Default', { Label: '소개', Placeholder: '어떤 일을 하는지 적어 주세요', Helper: '최대 200자' }); fs.appendChild(ta); ta.layoutSizingHorizontal = 'FILL';
  const act = AL('HORIZONTAL', 'Actions', 8, 0); act.primaryAxisAlignItems = 'MAX'; fs.appendChild(act);
  act.appendChild(inst('Button', 'Variant=Secondary, Size=md, State=Default', { Label: '취소', 'Leading icon': false, 'Trailing icon': false }));
  act.appendChild(inst('Button', 'Variant=Primary, Size=md, State=Default', { Label: '저장', 'Leading icon': false, 'Trailing icon': false }));
  fixW(fs, 480); hd.layoutSizingHorizontal = 'FILL'; act.layoutSizingHorizontal = 'FILL';
  fs.description = '폼 묶음: 제목 S2 + 설명 B3 text/secondary + 필드(사이 16). 섹션 사이 32.';
  col.appendChild(fs);
  await caption(panel, 'Error Summary: 제출 실패 시 위에, 항목 누르면 그 필드로   ·   Form Section: 제목 · 설명 · 필드 16 · 버튼 오른쪽');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Input · Textarea', 'Required(+)', 'feedback/danger (*) · circle-alert 14'],
    ['Error Summary', '—', 'feedback/danger-bg · feedback/danger, radius/lg, 패딩 12'],
    ['Form Section', '—', 'S2 · B3 text/secondary, gap 16'],
  ]);
  return f;
}

// Setting Row: 왼쪽 제목 B4 + 설명 C1, 오른쪽 컨트롤. 위아래 16, 아래 border/subtle
async function settingControl(kind) {
  if (kind === 'Switch') return inst('Switch', 'Checked=On, State=Default', { 'Show label': false });
  if (kind === 'Select') { const i = inst('Select', 'State=Default', { Value: 'General Knowledge' }); i.resize(200, i.height); return i; }
  if (kind === 'Button') return inst('Button', 'Variant=Secondary, Size=sm, State=Default', { Label: '변경', 'Leading icon': false, 'Trailing icon': false });
  const r = AL('HORIZONTAL', 'Slider', 12, 0); r.counterAxisAlignItems = 'CENTER';
  const sl = inst('Slider', 'Type=Single, State=Default'); r.appendChild(sl);
  const v = await T('60 MB', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }); v.textAlignHorizontal = 'RIGHT'; v.resize(48, v.height); r.appendChild(v);
  return r;
}
async function buildSettings() {
  const f = await docFrame('SETTINGS', 2);
  let panel = await group(f, 'Setting Row', true);
  const cells = [];
  const SR = { Switch: ['새 파일 알림', '내 폴더에 파일이 올라오면 알려 드려요'], Select: ['기본 폴더', '업로드한 파일이 처음 들어갈 곳'], Button: ['비밀번호', '마지막 변경 3개월 전'], Slider: ['최대 업로드 크기', '파일 하나당 올릴 수 있는 크기'] };
  for (const [i, [kind, [t, d]]] of Object.entries(SR).entries()) {
    const c = COMP(`Control=${kind}`, 'HORIZONTAL', 24, [16, 0, 16, 0]); c.counterAxisAlignItems = 'CENTER';
    const tx = AL('VERTICAL', 'Text', 2, 0); c.appendChild(tx); tx.layoutGrow = 1;
    tx.appendChild(await T(t, 'Text Font/B4. Body', S('text/primary'), { name: 'Title' }));
    tx.appendChild(await T(d, 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Description' }));
    c.appendChild(await settingControl(kind));
    hline(c, S('border/subtle'), 'Bottom');
    c.primaryAxisSizingMode = 'FIXED'; c.resize(560, c.height);
    exposeIcons(c);
    cells.push({ node: c, row: i, col: 0 });
  }
  const set = combine(cells, panel, 'Setting Row'); setOf3['Setting Row'] = set;
  propText(set, 'Title', '설정 이름', 'Title'); propText(set, 'Description', '설명', 'Description'); propBool(set, 'Show description', true, 'Description');
  describe(set, '설정 한 줄. 제목 B4 + 설명 C1 text/tertiary (사이 2), 오른쪽 컨트롤, 사이 24. 위아래 16, 아래 border/subtle (마지막 줄은 코드에서 생략).');
  await caption(panel, 'Control (Switch · Select · Button · Slider) | Title · Description · Show description   ·   폭 560 예시');

  panel = await group(f, 'Save Bar', true);
  const sb = COMP('Save Bar', 'HORIZONTAL', 8, [12, 16, 12, 16]); sb.counterAxisAlignItems = 'CENTER';
  fillV(sb, S('bg/surface-2')); strokeV(sb, S('border/default')); radius(sb, 'lg');
  if (FX['Shadow/600']) await sb.setEffectStyleIdAsync(FX['Shadow/600'].id);
  const msg = await T('저장하지 않은 변경 사항이 있어요', 'Text Font/B3. Body', S('text/primary'), { name: 'Message' }); sb.appendChild(msg); msg.layoutGrow = 1;
  sb.appendChild(inst('Button', 'Variant=Secondary, Size=sm, State=Default', { Label: '되돌리기', 'Leading icon': false, 'Trailing icon': false }));
  sb.appendChild(inst('Button', 'Variant=Primary, Size=sm, State=Default', { Label: '저장', 'Leading icon': false, 'Trailing icon': false }));
  sb.primaryAxisSizingMode = 'FIXED'; sb.resize(640, sb.height); // 가로 오토레이아웃: 폭은 primary 축
  sb.description = '값이 바뀌면 본문 아래에 고정. surface-2 + border/default + Shadow/600, radius/lg, 패딩 12 16.';
  panel.appendChild(sb); setOf3['Save Bar'] = sb;
  await caption(panel, 'Save Bar: 메시지 B3 + 되돌리기(Secondary sm) · 저장(Primary sm)');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Setting Row', 'Control · Title · Description', 'B4 · C1 text/tertiary, border/subtle, gap 24, 위아래 16'],
    ['Save Bar', '—', 'bg/surface-2, border/default, Shadow/600, radius/lg'],
  ]);
  return f;
}

async function buildSettingsTemplate() {
  const name = 'TEMPLATE · SETTINGS';
  const old = section.children.find((c) => c.name === name && c.type === 'FRAME'); if (old) old.remove();
  const f = AL('VERTICAL', name, 24, 48); f.cornerRadius = 32; fillV(f, PRIM['white/100']);
  section.appendChild(f); f.x = COL_X(3); f.y = ROW_Y;
  f.appendChild(await T(name, 'Text Font/H3', PRIM['black/100']));
  f.appendChild(await T('설정 화면 (1280 × 1000). Rail + 설정 목록 + Form Section · Setting Row + Save Bar. 모두 인스턴스.', 'Text Font/B3. Body', PRIM['black/40']));
  const app = COMP('Settings', 'HORIZONTAL', 0, 0); app.clipsContent = true;
  fillV(app, S('bg/canvas')); strokeV(app, S('border/subtle')); radius(app, '2xl');
  const rail = compOf('Rail').createInstance(); app.appendChild(rail); rail.layoutSizingVertical = 'FILL';
  // 설정 목록 사이드바
  const side = AL('VERTICAL', 'Settings Nav', 0, 0); app.appendChild(side); fillV(side, S('bg/sidebar')); hline(side, S('border/subtle'), 'Right');
  const sh = AL('HORIZONTAL', 'Header', 0, [0, 16, 0, 16]); sh.counterAxisAlignItems = 'CENTER'; side.appendChild(sh); hline(sh, S('border/subtle'), 'Bottom');
  sh.appendChild(await T('Settings', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }));
  const nav = AL('VERTICAL', 'Nav', 2, 12); side.appendChild(nav);
  for (const [ic, lab, sel] of [['user', '프로필', true], ['bell', '알림', false], ['users', '워크스페이스', false], ['upload', '업로드', false], ['shield', '보안', false], ['credit-card', '결제', false]]) {
    const it = AL('HORIZONTAL', lab, 8, [0, 8, 0, 8]); it.counterAxisAlignItems = 'CENTER'; radius(it, 'md');
    if (sel) fillV(it, S('state/selected'));
    it.appendChild(await iconN(ic, S(sel ? 'icon/primary' : 'icon/secondary'), 1, 'Icon'));
    it.appendChild(await T(lab, 'Text Font/B3. Body', S(sel ? 'text/primary' : 'text/secondary'), { name: 'Label' }));
    nav.appendChild(it); it.counterAxisSizingMode = 'FIXED'; it.resize(it.width, 32); it.layoutSizingHorizontal = 'FILL';
  }
  side.primaryAxisSizingMode = 'FIXED'; side.counterAxisSizingMode = 'FIXED'; side.resize(240, 1000);
  for (const n of [sh, nav]) n.layoutSizingHorizontal = 'FILL';
  sh.counterAxisSizingMode = 'FIXED'; sh.resize(sh.width, 48);
  // 메인
  const main = AL('VERTICAL', 'Main', 0, 0); app.appendChild(main); main.layoutGrow = 1; main.layoutAlign = 'STRETCH';
  const head = AL('HORIZONTAL', 'Header', 6, [0, 32, 0, 32]); head.counterAxisAlignItems = 'CENTER'; main.appendChild(head); hline(head, S('border/subtle'), 'Bottom');
  head.appendChild(await T('Settings', 'Text Font/B3. Body', S('text/secondary'))); head.appendChild(await icon('chevRight', S('text/tertiary'), 0.875, 'Separator'));
  head.appendChild(await T('프로필', 'Text Font/B4. Body', S('text/primary')));
  const content = AL('VERTICAL', 'Content', 32, [32, 32, 120, 32]); main.appendChild(content);
  const sec = async (title, desc) => {
    const s = AL('VERTICAL', title, 0, 0); content.appendChild(s);
    const h = AL('VERTICAL', 'Header', 4, [0, 0, 8, 0]); s.appendChild(h);
    h.appendChild(await T(title, 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }));
    if (desc) h.appendChild(await T(desc, 'Text Font/B3. Body', S('text/secondary'), { name: 'Description' }));
    s.primaryAxisSizingMode = 'AUTO'; s.counterAxisSizingMode = 'FIXED'; s.resize(640, s.height); h.layoutSizingHorizontal = 'FILL';
    return s;
  };
  // 프로필
  let s1 = await sec('프로필', '다른 팀원에게 보이는 정보예요.'); s1.itemSpacing = 16;
  const av = AL('HORIZONTAL', 'Avatar row', 12, 0); av.counterAxisAlignItems = 'CENTER'; s1.appendChild(av);
  av.appendChild(inst('Avatar', 'Size=lg, Tone=Brand', { Initials: '신' }));
  av.appendChild(inst('Button', 'Variant=Secondary, Size=sm, State=Default', { Label: '사진 바꾸기', 'Leading icon': false, 'Trailing icon': false }));
  const two = AL('HORIZONTAL', 'Name · Email', 16, 0); s1.appendChild(two); two.layoutSizingHorizontal = 'FILL';
  for (const [lab, ph] of [['이름', '신유준'], ['이메일', 'yujun@ultima.app']]) {
    const i = inst('Input', 'Size=md, State=Default', { Label: lab, Required: true, Placeholder: ph, 'Show helper': false }); two.appendChild(i); i.layoutGrow = 1;
  }
  const row = (kind, t, d, last) => {
    const r = inst('Setting Row', `Control=${kind}`, { Title: t, Description: d });
    return r;
  };
  // 알림
  const s2 = await sec('알림');
  for (const [t, d] of [['새 파일 알림', '내 폴더에 파일이 올라오면 알려 드려요'], ['멘션', '누군가 나를 언급하면 바로 알려 드려요'], ['주간 요약 메일', '매주 월요일 오전 9시']]) { const r = row('Switch', t, d); s2.appendChild(r); r.layoutSizingHorizontal = 'FILL'; }
  // 업로드
  const s3 = await sec('업로드');
  for (const [k, t, d] of [['Slider', '최대 업로드 크기', '파일 하나당 올릴 수 있는 크기'], ['Select', '기본 폴더', '업로드한 파일이 처음 들어갈 곳']]) { const r = row(k, t, d); s3.appendChild(r); r.layoutSizingHorizontal = 'FILL'; }
  // 위험 구역
  const s4 = await sec('위험 구역');
  const dz = row('Button', '워크스페이스 삭제', '모든 폴더와 파일이 영구적으로 삭제돼요'); s4.appendChild(dz); dz.layoutSizingHorizontal = 'FILL';
  let btn = null;
  for (const x of dz.findAll((n) => n.type === 'INSTANCE')) { const mc = await x.getMainComponentAsync(); if (mc && mc.parent && mc.parent.name === 'Button') { btn = x; break; } }
  const dv = setOf('Button').children.find((c) => c.name === 'Variant=Danger, Size=sm, State=Default');
  if (btn && dv) { btn.swapComponent(dv); const lt = btn.findOne((x) => x.type === 'TEXT'); if (lt) { await figma.loadFontAsync(lt.fontName); lt.characters = '삭제'; } }
  // 저장 바 (본문 아래 고정)
  const bar = compOf('Save Bar').createInstance(); main.appendChild(bar); bar.layoutPositioning = 'ABSOLUTE';
  app.resize(1280, 1000); app.primaryAxisSizingMode = 'FIXED'; app.counterAxisSizingMode = 'FIXED';
  for (const n of [head, content]) n.layoutSizingHorizontal = 'FILL';
  head.counterAxisSizingMode = 'FIXED'; head.resize(head.width, 48);
  bar.x = 32; bar.y = 1000 - 24 - bar.height;
  app.description = '설정 템플릿 — Rail + 설정 목록(240) + Header + Form Section · Setting Row(최대 폭 640) + Save Bar.';
  f.appendChild(app);
  return f;
}


// ================================================================ 7단계: DATA TABLE · TOGGLE & GROUPS · INPUTS+ · LAYOUT & DISPLAY · CONTENT
// 스펙: scratchpad step7-spec.md (웹 · egui와 같은 수치)
let MONO = null;
async function monoFont() {
  if (MONO) return MONO;
  for (const fam of ['JetBrains Mono', 'Roboto Mono', 'IBM Plex Mono', 'Menlo']) {
    try { await figma.loadFontAsync({ family: fam, style: 'Regular' }); MONO = { family: fam, style: 'Regular' }; return MONO; } catch (e) { /* 다음 */ }
  }
  MONO = FB; return MONO;
}
async function monoText(str, size, colorVar, name) {
  const t = figma.createText(); t.fontName = await monoFont(); t.characters = str; t.fontSize = size || 13;
  t.lineHeight = { value: Math.round((size || 13) * 20 / 13), unit: 'PIXELS' }; fillV(t, colorVar); t.name = name || 'Code'; return t;
}
// 빈 여백(남은 폭 채움). 빈 오토레이아웃 프레임은 기본 높이 100이 남으므로 1로 고정
function spacer(parent) { const r = AL('HORIZONTAL', 'Spacer', 0, 0); r.resize(1, 1); r.counterAxisSizingMode = 'FIXED'; parent.appendChild(r); r.layoutGrow = 1; return r; }
function fixHW(n, w, h) { n.resize(w, h); n.primaryAxisSizingMode = 'FIXED'; n.counterAxisSizingMode = 'FIXED'; }
function btn(variant, size, label, lead) {
  const b = inst('Button', `Variant=${variant}, Size=${size}, State=Default`, { Label: label, 'Leading icon': Boolean(lead), 'Trailing icon': false });
  return b;
}
async function btnIcon(variant, size, label, lead) {
  const b = btn(variant, size, label, lead);
  if (lead) await swapIconN(b, 'Leading icon', lead, S(variant === 'Danger' ? 'text/on-danger' : variant === 'Primary' ? 'text/on-action' : 'text/primary'));
  return b;
}
async function iconBtn(variant, size, ic, color) {
  const b = inst('Icon Button', `Variant=${variant}, Size=${size}, State=Default`);
  await swapIconN(b, 'Icon', ic, S(color || 'icon/secondary'));
  return b;
}
function check(state) { return inst('Checkbox', `Checked=${state}, State=Default`, { 'Show label': false }); }

// ───────────────────────── DATA TABLE
async function buildDataTable() {
  const f = await docFrame('DATA TABLE', 0);
  const panel = await group(f, 'Data Table', true);
  const cells = [];
  const ROWS = [['Onboarding-Guide.pdf', 'kevin@mail.com', '2 days ago'], ['Product-Roadmap.docx', 'antonwe@gmail.com', 'Yesterday'], ['Q3-Metrics.xlsx', 'kevin@mail.com', 'Feb 28'], ['Team-Interviews.mp4', 'mia@mail.com', 'Mar 4']];
  const COLS = [['', 40], ['Name', 0], ['Added By', 200], ['Modified', 140], ['', 48]];
  for (const [ci, st] of ['Default', 'Selected', 'Empty'].entries()) {
    const c = COMP(`State=${st}`, 'VERTICAL', 12, 0);
    // 툴바 · 일괄 작업 바
    if (st === 'Selected') {
      // 툴바와 같은 32, 안의 sm(28) 버튼은 사방 2
      const bar = AL('HORIZONTAL', 'Batch Bar', 8, [0, 2, 0, 12]); bar.counterAxisAlignItems = 'CENTER'; c.appendChild(bar);
      fillV(bar, S('bg/surface-2')); strokeV(bar, S('border/default')); radius(bar, 'md');
      bar.appendChild(await T('2개 선택됨', 'Text Font/B4. Body', S('text/primary'), { name: 'Count' }));
      bar.appendChild(await btnIcon('Secondary', 'sm', '이동', 'folder-input'));
      bar.appendChild(await btnIcon('Secondary', 'sm', '다운로드', 'download'));
      bar.appendChild(await btnIcon('Danger', 'sm', '삭제', 'trash'));
      spacer(bar);
      bar.appendChild(btn('Ghost', 'sm', '선택 해제'));
      bar.counterAxisSizingMode = 'FIXED'; bar.resize(bar.width, 32); bar.layoutSizingHorizontal = 'FILL';
    } else {
      const tb = AL('HORIZONTAL', 'Toolbar', 8, 0); tb.counterAxisAlignItems = 'CENTER'; c.appendChild(tb);
      const si = inst('Search Input', 'Size=md, State=Default'); tb.appendChild(si); si.resize(240, si.height);
      spacer(tb);
      tb.appendChild(await btnIcon('Secondary', 'sm', '열', 'columns-3'));
      tb.layoutSizingHorizontal = 'FILL';
    }
    // 표
    const t = AL('VERTICAL', 'Table', 0, 0); c.appendChild(t); t.clipsContent = true;
    fillV(t, S('bg/surface-1')); strokeV(t, S('border/subtle')); radius(t, 'lg');
    const row = async (cellsFn, h, sel, name, last) => {
      const r = AL('HORIZONTAL', name, 0, 0); r.counterAxisAlignItems = 'CENTER'; t.appendChild(r);
      if (sel) fillV(r, S('state/selected'));
      if (!last) hline(r, S('border/subtle'), 'Bottom');
      for (const [k, [_, w]] of COLS.entries()) {
        const cell = AL('HORIZONTAL', 'Cell ' + k, 8, [0, k === 0 ? 0 : 16, 0, k === 0 ? 0 : 16]); cell.counterAxisAlignItems = 'CENTER';
        if (k === 0 || k === 4) cell.primaryAxisAlignItems = 'CENTER';
        r.appendChild(cell);
        await cellsFn(cell, k);
        cell.counterAxisSizingMode = 'FIXED'; cell.resize(w || 100, h);
        if (w) { cell.primaryAxisSizingMode = 'FIXED'; cell.resize(w, h); } else cell.layoutGrow = 1;
      }
      r.layoutSizingHorizontal = 'FILL';
      return r;
    };
    const selRows = st === 'Selected' ? [0, 1] : [];
    await row(async (cell, k) => {
      if (k === 0) cell.appendChild(check(st === 'Selected' ? 'Indeterminate' : 'Off'));
      else if (k === 4) { /* 빈 칸 */ }
      else {
        cell.appendChild(await T(COLS[k][0], 'Text Font/C2. Caption', S('text/secondary')));
        if (k === 1) cell.appendChild(await iconN('arrow-up', S('icon/secondary'), 0.875, 'Sort'));
      }
    }, 40, false, 'Header');
    if (st === 'Empty') {
      const e = AL('VERTICAL', 'Empty', 8, 32); e.counterAxisAlignItems = 'CENTER'; t.appendChild(e); e.layoutSizingHorizontal = 'FILL';
      const tile = AL('HORIZONTAL', 'Tile', 0, 0); center(tile); fixBoth(tile, 40, 40); fillV(tile, S('bg/surface-2')); strokeV(tile, S('border/subtle')); radius(tile, 'md');
      tile.appendChild(await iconN('search-x', S('icon/secondary'), 1.25, 'Icon')); e.appendChild(tile);
      e.appendChild(await T('결과 없음', 'Text Font/B4. Body', S('text/primary')));
      e.appendChild(await T('다른 검색어를 입력해 보세요', 'Text Font/C1. Caption', S('text/tertiary')));
    } else {
      for (const [i, [n, by, mod]] of ROWS.entries()) {
        await row(async (cell, k) => {
          if (k === 0) cell.appendChild(check(selRows.includes(i) ? 'On' : 'Off'));
          if (k === 1) { cell.appendChild(await iconN('file-text', S('icon/secondary'), 1, 'Icon')); cell.appendChild(await T(n, 'Text Font/B3. Body', S('text/primary'))); }
          if (k === 2) cell.appendChild(await T(by, 'Text Font/B3. Body', S('text/secondary')));
          if (k === 3) cell.appendChild(await T(mod, 'Text Font/B3. Body', S('text/secondary')));
          if (k === 4) cell.appendChild(await iconBtn('Ghost', 'sm', 'ellipsis'));
        }, 48, selRows.includes(i), 'Row ' + (i + 1), false);
      }
    }
    // 푸터
    const ft = AL('HORIZONTAL', 'Footer', 8, [0, 16, 0, 16]); ft.counterAxisAlignItems = 'CENTER'; t.appendChild(ft);
    hline(ft, S('border/subtle'), 'Top');
    ft.appendChild(await T(st === 'Empty' ? '0 / 0' : '1–4 / 42', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Range' }));
    spacer(ft);
    const pg = compOf('Pagination'); if (pg && st !== 'Empty') ft.appendChild(pg.createInstance());
    ft.counterAxisSizingMode = 'FIXED'; ft.resize(ft.width, 48); ft.layoutSizingHorizontal = 'FILL';
    fixW(c, 760); t.layoutSizingHorizontal = 'FILL';
    exposeIcons(c);
    cells.push({ node: c, row: ci, col: 0 });
  }
  const set = combine(cells, panel, 'Data Table'); setOf3['Data Table'] = set;
  describe(set, '파일 목록 표. 선택 열 40(Checkbox, 헤더 = 전체 선택 · 일부면 indeterminate), 행 메뉴 열 48, 정렬 헤더, 툴바(Search Input 240 + 열 보이기), 선택하면 일괄 작업 바(surface-2 · border/default · 40), 푸터 48(범위 + Pagination), 결과 없음.');
  await caption(panel, 'State (Default · Selected · Empty)   ·   헤더 40 · 행 48 · 선택 행 state/selected   ·   폭 760 예시 (코드는 100%)');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Data Table', 'State', 'Table + Checkbox + Search Input + Pagination, state/selected, bg/surface-2 (일괄 작업 바)'],
  ]);
  return f;
}

// ───────────────────────── TOGGLE & GROUPS
async function toggleNode(name, size, st, ic) {
  const s = size === 'sm' ? 28 : 32;
  const c = COMP(name, 'HORIZONTAL', 0, 0); center(c); fixBoth(c, s, s); radius(c, 'md');
  if (st === 'Hover') fillV(c, S('state/hover'));
  if (st === 'On') fillV(c, S('state/selected'));
  c.appendChild(await iconN(ic, S(st === 'Off' || st === 'Disabled' ? 'icon/secondary' : 'icon/primary'), 1, 'Icon'));
  if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
  return c;
}
async function buildToggles() {
  const f = await docFrame('TOGGLE & GROUPS', 1);
  let panel = await group(f, 'Toggle', true);
  let cells = [];
  for (const [si, sz] of ['sm', 'md'].entries()) for (const [ti, st] of ['Off', 'Hover', 'On', 'Disabled'].entries()) {
    cells.push({ node: await toggleNode(`Size=${sz}, State=${st}`, sz, st, 'bold'), row: si, col: ti });
  }
  const tset = combine(cells, panel, 'Toggle'); setOf3['Toggle'] = tset;
  describe(tset, '눌린 상태가 있는 버튼. sm 28 · md 32, 켜짐 = state/selected + icon/primary, aria-pressed. 글자가 있으면 좌우 10 · gap 6.');
  await caption(panel, 'Size (sm · md) × State (Off · Hover · On · Disabled)');

  panel = await group(f, 'Toggle Group', true);
  const row = AL('HORIZONTAL', 'Row', 24, 0); row.counterAxisAlignItems = 'CENTER'; panel.appendChild(row);
  const grp = async (name, icons, on) => {
    const g = COMP(name, 'HORIZONTAL', 2, 2); g.counterAxisAlignItems = 'CENTER';
    fillV(g, S('bg/field')); strokeV(g, S('border/default')); radius(g, 'md');
    for (const [k, ic] of icons.entries()) {
      const it = AL('HORIZONTAL', 'Item ' + (k + 1), 0, 0); center(it); fixBoth(it, 26, 26); radius(it, 'sm');
      const sel = on.includes(k); if (sel) fillV(it, S('state/selected'));
      it.appendChild(await iconN(ic, S(sel ? 'icon/primary' : 'icon/secondary'), 1, 'Icon')); g.appendChild(it);
    }
    return g;
  };
  const g1 = await grp('Toggle Group · Single', ['text-align-start', 'text-align-center', 'text-align-end'], [0]);
  g1.description = 'type="single" (radiogroup). 1px border/default, radius/md, 패딩 2, 사이 2, 항목 26 · radius/sm. ← → Home End.';
  const g2 = await grp('Toggle Group · Multiple', ['bold', 'italic', 'underline'], [0, 2]);
  g2.description = 'type="multiple". 여러 개 켜짐.';
  row.appendChild(g1); row.appendChild(g2);
  await caption(panel, 'Single(정렬) · Multiple(서식)   ·   그룹 높이 32 = 항목 26 + 패딩 2 × 2 + 테두리');

  panel = await group(f, 'Button Group · Split Button', true);
  const row2 = AL('HORIZONTAL', 'Row', 24, 0); row2.counterAxisAlignItems = 'CENTER'; panel.appendChild(row2);
  const bg = COMP('Button Group', 'HORIZONTAL', -1, 0); bg.counterAxisAlignItems = 'CENTER';
  const labels = [['이전', 'chevron-left'], ['오늘', null], ['다음', 'chevron-right']];
  for (const [k, [l, ic]] of labels.entries()) {
    const b = await btnIcon('Secondary', 'md', l, ic);
    bg.appendChild(b);
    if (k > 0) { b.topLeftRadius = 0; b.bottomLeftRadius = 0; }
    if (k < labels.length - 1) { b.topRightRadius = 0; b.bottomRightRadius = 0; }
  }
  bg.description = 'Secondary 버튼을 붙인 묶음: 바깥 모서리만 radius/md, 맞닿은 테두리는 1px로 겹침(-1).';
  row2.appendChild(bg);
  const sp = COMP('Split Button', 'HORIZONTAL', -1, 0); sp.counterAxisAlignItems = 'CENTER';
  const main = await btnIcon('Secondary', 'md', '업로드', 'upload'); main.topRightRadius = 0; main.bottomRightRadius = 0; sp.appendChild(main);
  const more = await iconBtn('Secondary', 'md', 'chevron-down', 'icon/secondary'); more.topLeftRadius = 0; more.bottomLeftRadius = 0; sp.appendChild(more);
  sp.description = '분할 버튼: 기본 행동 + 오른쪽 chevron(정사각) → Dropdown Menu.';
  row2.appendChild(sp);
  await caption(panel, 'Button Group: 이전 · 오늘 · 다음   ·   Split Button: 업로드 | ⌄ (메뉴)'); // Style 세트 · 캡션은 buttonGroupSet()이
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Toggle', 'Size · State', 'state/hover · selected, icon/secondary → primary, radius/md'],
    ['Toggle Group', 'single · multiple', 'bg/field, border/default, radius/md · sm'],
    ['Button Group · Split Button', '—', 'Button Secondary, radius/md (바깥만)'],
  ]);
  return f;
}

// ───────────────────────── INPUTS+
async function buildInputsPlus() {
  const f = await docFrame('INPUTS+', 2);
  let panel = await group(f, 'Input Group · Password Input', true);
  let cells = [];
  const addon = async (text) => {
    const a = AL('HORIZONTAL', 'Addon', 0, [0, 10, 0, 10]); a.counterAxisAlignItems = 'CENTER'; fillV(a, S('bg/surface-1'));
    a.appendChild(await T(text, 'Text Font/B3. Body', S('text/tertiary'), { name: 'Addon text' }));
    a.layoutAlign = 'STRETCH';
    return a;
  };
  const btn24 = async (ic, nm) => { const b = AL('HORIZONTAL', nm, 0, 0); center(b); fixBoth(b, 24, 24); radius(b, 'sm'); b.appendChild(await iconN(ic, S('icon/secondary'), 0.875, 'Icon')); return b; };
  for (const [i, kind] of ['Prefix', 'Suffix', 'Button'].entries()) {
    const c = COMP(`Addon=${kind}`, 'HORIZONTAL', 0, 0);
    const fb = fieldBox('Field', 'Default', 0); fb.itemSpacing = 0; fb.clipsContent = true; c.appendChild(fb);
    if (kind === 'Prefix') { const a = await addon('https://'); fb.appendChild(a); hline(a, S('border/default'), 'Right'); }
    const v = await T(kind === 'Prefix' ? 'ultima.app/kb' : kind === 'Suffix' ? '50' : 'sk-live-••••••3f9a', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' });
    const vw = AL('HORIZONTAL', 'Value', 0, [0, 10, 0, 10]); vw.counterAxisAlignItems = 'CENTER'; vw.appendChild(v); fb.appendChild(vw); vw.layoutGrow = 1;
    if (kind === 'Suffix') { const a = await addon('MB'); fb.appendChild(a); hline(a, S('border/default'), 'Left'); }
    if (kind === 'Button') { const w = AL('HORIZONTAL', 'Trailing', 0, [0, 4, 0, 0]); w.counterAxisAlignItems = 'CENTER'; w.appendChild(await btn24('copy', 'Copy')); fb.appendChild(w); }
    fixHW(fb, 280, 32); fb.counterAxisAlignItems = 'CENTER';
    for (const ch of fb.children) if (ch.name === 'Addon') ch.layoutAlign = 'STRETCH';
    cells.push({ node: c, row: i, col: 0 });
  }
  let set = combine(cells, panel, 'Input Group'); setOf3['Input Group'] = set;
  describe(set, '필드 안 앞 · 뒤 addon. 글자 addon: 좌우 10, bg/surface-1, B3 text/tertiary, border/default 세로선. 버튼 addon: 24 버튼 사방 4.');
  cells = [];
  for (const [i, st] of ['Hidden', 'Visible'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, 0);
    const fb = fieldBox('Field', 'Default', [0, 4, 0, 8]); fb.itemSpacing = 8; c.appendChild(fb);
    fb.appendChild(await iconN('lock', S('icon/secondary'), 1, 'Leading icon'));
    const v = await T(st === 'Hidden' ? '••••••••••' : 'ultima-2026!', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }); fb.appendChild(v); v.layoutGrow = 1;
    fb.appendChild(await btn24(st === 'Hidden' ? 'eye' : 'eye-off', 'Toggle'));
    fixHW(fb, 280, 32);
    cells.push({ node: c, row: i, col: 0 });
  }
  set = combine(cells, panel, 'Password Input'); setOf3['Password Input'] = set;
  describe(set, 'Input + 오른쪽 24 버튼 eye / eye-off (사방 4), "비밀번호 보기 · 숨기기". 앞 lock 아이콘은 선택.');
  await caption(panel, 'Input Group: Addon (Prefix · Suffix · Button)   ·   Password Input: State (Hidden · Visible)');

  panel = await group(f, 'OTP Input', true);
  cells = [];
  for (const [i, st] of ['Empty', 'Typing', 'Filled', 'Error'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    const digits = st === 'Empty' ? '' : st === 'Typing' ? '481' : '481902';
    for (let k = 0; k < 6; k++) {
      if (k === 3) { const d = await T('–', 'Text Font/S1. Subtitle', S('text/tertiary'), { name: 'Separator' }); const w = AL('HORIZONTAL', 'Sep', 0, [0, 4, 0, 4]); w.appendChild(d); c.appendChild(w); }
      const cell = AL('HORIZONTAL', 'Cell ' + (k + 1), 0, 0); center(cell); fixBoth(cell, 40, 40); radius(cell, 'md');
      fillV(cell, S('bg/field'));
      const focus = st === 'Typing' && k === 3;
      strokeV(cell, S(st === 'Error' ? 'feedback/danger' : focus ? 'border/focus' : 'border/default'));
      if (digits[k]) cell.appendChild(await T(digits[k], 'Text Font/S1. Subtitle', S('text/primary'), { name: 'Digit' }));
      if (focus) { const caret = figma.createRectangle(); caret.name = 'Caret'; caret.resize(1, 20); fillV(caret, S('text/primary')); cell.appendChild(caret); }
      c.appendChild(cell);
    }
    cells.push({ node: c, row: i, col: 0 });
  }
  set = combine(cells, panel, 'OTP Input'); setOf3['OTP Input'] = set;
  describe(set, '인증 코드 6칸 (40×40, 사이 8, 3칸마다 "–"). 칸 bg/field + border/default, 지금 칸 border/focus, 오류 feedback/danger, 글자 S1. 붙여넣기 · Backspace · ← →.');
  await caption(panel, 'State (Empty · Typing · Filled · Error)');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Input Group', 'Addon', 'bg/surface-1, text/tertiary, border/default'],
    ['Password Input', 'State', 'icon/secondary, 24 버튼 사방 4'],
    ['OTP Input', 'State', 'bg/field, border/default · focus, feedback/danger, S1'],
  ]);
  return f;
}

// ───────────────────────── LAYOUT & DISPLAY
async function buildLayoutDisplay() {
  const f = await docFrame('LAYOUT & DISPLAY', 3);
  let panel = await group(f, 'Resizable', true);
  let cells = [];
  for (const [i, st] of ['Default', 'Active'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, 0); center(c); fixBoth(c, 8, 200);
    const ln = figma.createRectangle(); ln.name = 'Line'; ln.resize(st === 'Active' ? 2 : 1, 200); fillV(ln, S(st === 'Active' ? 'border/focus' : 'border/subtle')); c.appendChild(ln);
    cells.push({ node: c, row: 0, col: i });
  }
  const hset = combine(cells, panel, 'Resize Handle'); setOf3['Resize Handle'] = hset;
  describe(hset, '패널 사이 손잡이. 잡는 영역 8, 선 1px border/subtle → hover · 드래그 · 포커스 2px border/focus. 키보드 ← → 2%, Home/End, 더블클릭 = 기본 크기.');
  const rz = COMP('Resizable', 'HORIZONTAL', 0, 0); rz.clipsContent = true; strokeV(rz, S('border/subtle')); radius(rz, 'lg');
  const pane = async (label, bgTok, w) => {
    const p = AL('VERTICAL', label, 0, 0); center(p); fillV(p, S(bgTok));
    p.appendChild(await T(label, 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Label' }));
    rz.appendChild(p); p.layoutAlign = 'STRETCH';
    if (w) { p.primaryAxisSizingMode = 'FIXED'; p.counterAxisSizingMode = 'FIXED'; p.resize(w, 200); } else { p.primaryAxisSizingMode = 'FIXED'; p.resize(p.width, 200); p.layoutGrow = 1; }
    return p;
  };
  await pane('Sidebar · 25%', 'bg/sidebar', 190);
  const h1 = hset.children.find((x) => x.name === 'State=Default').createInstance(); rz.appendChild(h1);
  await pane('List · 45%', 'bg/canvas', 0);
  const h2 = hset.children.find((x) => x.name === 'State=Active').createInstance(); rz.appendChild(h2);
  await pane('Preview · 30%', 'bg/surface-1', 230);
  fixHW(rz, 760, 200);
  rz.description = '가로 3패널 예시 (%, min · max). 세로 방향도 같은 손잡이.';
  panel.appendChild(rz);
  await caption(panel, 'Resize Handle: State (Default · Active)   ·   Resizable: 사이드바 | 목록 | 미리보기');

  panel = await group(f, 'Separator · Scroll Area', true);
  const row = AL('HORIZONTAL', 'Row', 32, 0); row.counterAxisAlignItems = 'MIN'; panel.appendChild(row);
  cells = [];
  for (const [i, kind] of ['Horizontal', 'Labeled', 'Vertical'].entries()) {
    const c = COMP(`Orientation=${kind}`, kind === 'Vertical' ? 'VERTICAL' : 'HORIZONTAL', 12, 0); c.counterAxisAlignItems = 'CENTER';
    const line = (w, h) => { const r = figma.createRectangle(); r.name = 'Line'; r.resize(w, h); fillV(r, S('border/subtle')); return r; };
    if (kind === 'Horizontal') c.appendChild(line(240, 1));
    if (kind === 'Labeled') { const a = line(100, 1); c.appendChild(a); c.appendChild(await T('또는', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Label' })); c.appendChild(line(100, 1)); }
    if (kind === 'Vertical') c.appendChild(line(1, 40));
    cells.push({ node: c, row: i, col: 0 });
  }
  const sset = combine(cells, panel, 'Separator'); setOf3['Separator'] = sset; row.appendChild(sset);
  describe(sset, '1px border/subtle. 라벨이 있으면 가운데 C1 text/tertiary, 선과 사이 12.');
  cells = [];
  for (const [i, st] of ['Scrolling', 'Hover'].entries()) {
    const c = figma.createComponent(); if (STAGE) STAGE.appendChild(c);
    c.name = `State=${st}`; c.resize(240, 180); c.clipsContent = true; fillV(c, S('bg/surface-1')); strokeV(c, S('border/subtle')); radius(c, 'lg');
    for (let k = 0; k < 6; k++) {
      const t = await T(['General Knowledge', 'Onboarding', 'Design System', 'Archive', 'Team Interviews', 'Q4 Planning'][k], 'Text Font/B3. Body', S('text/primary'));
      c.appendChild(t); t.x = 12; t.y = 10 + k * 32;
    }
    const th = figma.createRectangle(); th.name = 'Thumb'; const w = st === 'Hover' ? 8 : 6; th.resize(w, 64); th.cornerRadius = w / 2;
    fillV(th, S(st === 'Hover' ? 'border/strong' : 'border/default')); c.appendChild(th); th.x = 240 - 2 - w; th.y = 24;
    cells.push({ node: c, row: 0, col: i });
  }
  const aset = combine(cells, panel, 'Scroll Area'); setOf3['Scroll Area'] = aset; row.appendChild(aset);
  describe(aset, '얇은 스크롤바: thumb 6 (hover 8), radius/full, border/default (hover border/strong), track 투명, 스크롤 · hover 중에만.');
  await caption(panel, 'Separator: Horizontal · Labeled · Vertical   ·   Scroll Area: Scrolling · Hover');

  panel = await group(f, 'Hover Card', true);
  const hc = COMP('Hover Card', 'VERTICAL', 12, 16);
  fillV(hc, S('bg/surface-2')); strokeV(hc, S('border/default')); radius(hc, 'lg');
  if (FX['Shadow/400']) await hc.setEffectStyleIdAsync(FX['Shadow/400'].id);
  const top = AL('HORIZONTAL', 'Header', 12, 0); top.counterAxisAlignItems = 'CENTER'; hc.appendChild(top);
  top.appendChild(inst('Avatar', 'Size=lg, Tone=Neutral', { Initials: 'K' }));
  const nm = AL('VERTICAL', 'Name', 2, 0); top.appendChild(nm);
  nm.appendChild(await T('Kevin Park', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }));
  nm.appendChild(await T('kevin@mail.com', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Subtitle' }));
  hc.appendChild(await T('Onboarding 외 3개 폴더 편집', 'Text Font/B3. Body', S('text/secondary'), { name: 'Body', w: 248 }));
  hc.appendChild(await T('2일 전 활동', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Meta' }));
  fixW(hc, 280);
  hc.description = '올리고 400ms 뒤 열림, 떠나면 200ms 뒤 닫힘(카드 위면 유지), 키보드 포커스로도 열림. 폭 280, 패딩 16, 떠 있는 패널, 트리거 아래 8.';
  const ex = AL('VERTICAL', 'Hover Card · 예시', 8, 0); panel.appendChild(ex);
  const trig = await T('@kevin', 'Text Font/B4. Body', S('brand/fg'), { name: 'Trigger' }); trig.textDecoration = 'UNDERLINE'; ex.appendChild(trig);
  ex.appendChild(hc);
  await caption(panel, 'Hover Card: 사용자 미리보기 (Avatar lg + 이름 S2 + 이메일 C1 + 설명 B3 + 활동 C1)');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Resize Handle · Resizable', 'State', 'border/subtle → border/focus 2px, 잡는 영역 8'],
    ['Separator · Scroll Area', 'Orientation · State', 'border/subtle, border/default · strong (thumb)'],
    ['Hover Card', '—', 'bg/surface-2, border/default, Shadow/400, 패딩 16'],
  ]);
  return f;
}

// ───────────────────────── CONTENT
async function buildContent() {
  const f = await docFrame('CONTENT', 4);
  let panel = await group(f, 'Code Block · Code', true);
  let cells = [];
  // 문법 강조 예시 (웹 · Rust와 같은 짝): 키워드 brand/fg · 문자열 feedback/success · 숫자 · 타입 feedback/warning · 함수 feedback/info · 주석 text/tertiary · 기호 text/secondary
  const TOK = { k: 'brand/fg', s: 'feedback/success', n: 'feedback/warning', t: 'feedback/warning', f: 'feedback/info', c: 'text/tertiary', p: 'text/secondary', '': 'text/primary' };
  const LINES = [
    [['import', 'k'], [' { ', 'p'], ['Button', 't'], [' } ', 'p'], ['from', 'k'], [' ', ''], ["'ultima-ds'", 's']],
    [['import', 'k'], [' ', ''], ["'ultima-ds/styles.css'", 's']],
    [['const', 'k'], [' size ', ''], ['=', 'p'], [' ', ''], ['32', 'n'], [' ', ''], ['// md', 'c']],
    [['render', 'f'], ['(', 'p'], ['<Button', 'k'], [' />', 'p'], [')', 'p']],
  ];
  for (const [i, ln] of ['Off', 'On'].entries()) {
    const c = COMP(`Line numbers=${ln}`, 'VERTICAL', 0, 0); c.clipsContent = true;
    fillV(c, S('bg/surface-1')); strokeV(c, S('border/subtle')); radius(c, 'lg');
    const hd = AL('HORIZONTAL', 'Header', 0, [0, 4, 0, 12]); hd.counterAxisAlignItems = 'CENTER'; c.appendChild(hd);
    hd.appendChild(await T('App.tsx', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Title' }));
    spacer(hd);
    hd.appendChild(await iconBtn('Ghost', 'sm', 'copy'));
    hline(hd, S('border/subtle'), 'Bottom');
    hd.counterAxisSizingMode = 'FIXED'; hd.resize(hd.width, 36); hd.layoutSizingHorizontal = 'FILL';
    const body = AL('VERTICAL', 'Body', 0, [12, 16, 12, 16]); c.appendChild(body);
    for (const [k, l] of LINES.entries()) {
      const r = AL('HORIZONTAL', 'Line ' + (k + 1), 16, 0); body.appendChild(r);
      if (ln === 'On') { const n = await monoText(String(k + 1), 13, S('text/tertiary'), 'Number'); n.textAlignHorizontal = 'RIGHT'; n.resize(24, n.height); n.textAutoResize = 'HEIGHT'; r.appendChild(n); }
      const txt = await monoText(l.map((x) => x[0]).join(''), 13, S('text/primary'), 'Code');
      let at = 0;
      for (const [str, kind] of l) { if (kind) txt.setRangeFills(at, at + str.length, [paint(S(TOK[kind]))]); at += str.length; }
      r.appendChild(txt);
    }
    body.layoutSizingHorizontal = 'FILL';
    fixW(c, 480);
    exposeIcons(c);
    cells.push({ node: c, row: i, col: 0 });
  }
  let set = combine(cells, panel, 'Code Block'); setOf3['Code Block'] = set;
  describe(set, '코드 상자. surface-1 + border/subtle, radius/lg. 헤더 36 (파일명 C1 + 복사 → 2초간 check), 본문 패딩 12 16, 고정폭 13/20, 줄 번호 선택. language를 주면 문법 강조: 키워드 brand/fg · 문자열 feedback/success · 숫자/타입 feedback/warning · 함수/속성 feedback/info · 주석 text/tertiary · 기호 text/secondary.');
  const code = COMP('Code', 'HORIZONTAL', 0, [1, 4, 1, 4]); fillV(code, S('bg/surface-3')); radius(code, 'xs');
  code.appendChild(await monoText('useForm()', 12, S('text/primary'), 'Code'));
  code.description = '인라인 코드: bg/surface-3, radius/xs, 패딩 1 4, 고정폭 0.9em.';
  panel.appendChild(code);
  await caption(panel, 'Code Block: Line numbers (Off · On)   ·   Code: 인라인');

  panel = await group(f, 'Timeline', true);
  cells = [];
  const TL = { Dot: ['brand/fg', null], Icon: [null, 'upload'], Comment: [null, 'message-square'] };
  for (const [i, kind] of Object.keys(TL).entries()) {
    const c = COMP(`Type=${kind}`, 'HORIZONTAL', 12, 0); c.counterAxisAlignItems = 'MIN';
    // 연결선은 표식 위아래로 늘 4px. 점(top 6)은 위 6 중 2px을 앞 줄 선이 이어 들어오고(Lead-in) 4px 비운다.
    // 다음 항목이 아이콘(top 0)이면 선을 항목 끝보다 4px 먼저 끊는다(Next is icon).
    const rail = AL('VERTICAL', 'Rail', 0, 0); rail.counterAxisAlignItems = 'CENTER'; c.appendChild(rail);
    rail.counterAxisSizingMode = 'FIXED'; rail.resize(24, rail.height);
    if (kind === 'Dot') {
      const lead = AL('VERTICAL', 'Lead', 0, 0); lead.counterAxisAlignItems = 'CENTER'; fixBoth(lead, 1, 6); rail.appendChild(lead);
      const li = figma.createRectangle(); li.name = 'Lead-in'; li.resize(1, 2); fillV(li, S('border/subtle')); lead.appendChild(li);
      const d = figma.createEllipse(); d.name = 'Dot'; d.resize(8, 8); fillV(d, S(TL[kind][0])); rail.appendChild(d);
    } else {
      const m = AL('HORIZONTAL', 'Marker', 0, 0); center(m); fixBoth(m, 24, 24); radius(m, 'full'); fillV(m, S('bg/surface-3'));
      m.appendChild(await iconN(TL[kind][1], S('icon/secondary'), 0.875, 'Icon')); rail.appendChild(m);
    }
    const g1 = AL('VERTICAL', 'Gap', 0, 0); fixBoth(g1, 1, 4); rail.appendChild(g1);
    const ln = figma.createRectangle(); ln.name = 'Connector'; ln.resize(1, 24); fillV(ln, S('border/subtle')); rail.appendChild(ln); ln.layoutGrow = 1;
    const tail = AL('VERTICAL', 'Tail gap', 0, 0); fixBoth(tail, 1, 4); rail.appendChild(tail);
    const ct = AL('VERTICAL', 'Content', 8, [0, 0, 16, 0]); c.appendChild(ct); ct.layoutGrow = 1;
    const hd = AL('HORIZONTAL', 'Header', 4, 0); hd.counterAxisAlignItems = 'CENTER'; ct.appendChild(hd);
    hd.appendChild(await T(kind === 'Comment' ? 'Mia Han' : 'Kevin Park', 'Text Font/B4. Body', S('text/primary'), { name: 'Actor' }));
    hd.appendChild(await T(kind === 'Dot' ? '님이 폴더를 만들었어요' : kind === 'Icon' ? '님이 파일 3개를 올렸어요' : '님이 댓글을 남겼어요', 'Text Font/B3. Body', S('text/primary'), { name: 'Title' }));
    spacer(hd);
    hd.appendChild(await T(kind === 'Dot' ? '3일 전' : kind === 'Icon' ? '어제' : '2시간 전', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Time' }));
    hd.layoutSizingHorizontal = 'FILL';
    if (kind === 'Comment') {
      const box = AL('VERTICAL', 'Comment', 0, 12); fillV(box, S('bg/surface-1')); strokeV(box, S('border/subtle')); radius(box, 'lg'); ct.appendChild(box);
      box.appendChild(await T('온보딩 가이드 3장에 스크린샷 추가했어요. 확인 부탁드려요!', 'Text Font/B3. Body', S('text/primary'), { name: 'Body', w: 400 }));
      box.layoutSizingHorizontal = 'FILL';
    }
    // 가로 오토레이아웃: 폭은 primary 축 고정, 높이는 내용에 맞춤
    c.primaryAxisSizingMode = 'FIXED'; c.resize(480, c.height); c.counterAxisSizingMode = 'AUTO'; rail.layoutAlign = 'STRETCH';
    cells.push({ node: c, row: i, col: 0 });
  }
  set = combine(cells, panel, 'Timeline Item'); setOf3['Timeline Item'] = set;
  propBool(set, 'Lead-in', true, 'Lead-in');
  propBool(set, 'Connector', true, 'Connector');
  propBool(set, 'Next is icon', false, 'Tail gap');
  describe(set, '활동 기록 한 줄. 레일 24: 점 8(tone, top 6) 또는 아이콘 원 24(surface-3 + 14), 연결선 1px border/subtle은 표식 위아래로 늘 4px 떨어진다. 첫 항목은 Lead-in 끄기, 마지막은 Connector 끄기, 다음 항목이 아이콘이면 Next is icon 켜기. 제목 B3(행동자 B4) + 시간 C1 text/tertiary, 댓글 상자 surface-1. 항목 사이 16.');
  await caption(panel, 'Type (Dot · Icon · Comment)   ·   tone: neutral · brand · success · danger (점 색)');
  // 예시: 섞인 순서 — 선은 어디서나 표식 위아래 4px
  const tlEx = AL('VERTICAL', 'Timeline', 0, 0); panel.appendChild(tlEx);
  const tlv = (k) => set.children.find((v) => v.name === `Type=${k}`);
  for (const [k, props] of [['Dot', { 'Lead-in': false, 'Next is icon': true }], ['Comment', { 'Next is icon': true }], ['Icon', {}], ['Dot', {}], ['Dot', { Connector: false }]]) {
    const it = tlv(k).createInstance(); applyProps(it, set, props); tlEx.appendChild(it);
  }

  panel = await group(f, 'Inline Edit', true);
  cells = [];
  for (const [i, st] of ['Default', 'Hover', 'Editing'].entries()) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 4, 0); c.counterAxisAlignItems = 'CENTER';
    if (st === 'Editing') {
      const fb = fieldBox('Field', 'Focus', [0, 10, 0, 10]); c.appendChild(fb);
      fb.appendChild(await T('Q4 로드맵 (최종)', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }));
      const caret = figma.createRectangle(); caret.name = 'Caret'; caret.resize(1, 16); fillV(caret, S('text/primary')); fb.appendChild(caret);
      fixHW(fb, 200, 28);
      c.appendChild(await iconBtn('Ghost', 'sm', 'check'));
      c.appendChild(await iconBtn('Ghost', 'sm', 'x'));
    } else {
      const v = AL('HORIZONTAL', 'View', 6, [2, 6, 2, 6]); v.counterAxisAlignItems = 'CENTER'; radius(v, 'sm'); c.appendChild(v);
      if (st === 'Hover') fillV(v, S('state/hover'));
      v.appendChild(await T('Q4 로드맵', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }));
      if (st === 'Hover') v.appendChild(await iconN('pencil', S('icon/secondary'), 0.875, 'Pencil'));
    }
    exposeIcons(c);
    cells.push({ node: c, row: 0, col: i });
  }
  set = combine(cells, panel, 'Inline Edit'); setOf3['Inline Edit'] = set;
  describe(set, '그 자리에서 이름 바꾸기. 보기: hover면 state/hover + pencil 14. 편집: Input sm 28 + check · x (사이 4). Enter 저장, Esc 취소, 바깥 클릭 저장.');
  await caption(panel, 'State (Default · Hover · Editing)');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Code Block · Code', 'Line numbers', 'bg/surface-1 · surface-3, border/subtle, 고정폭 13/20'],
    ['Timeline Item', 'Type', 'border/subtle, bg/surface-3, brand/fg · feedback/*, text/tertiary'],
    ['Inline Edit', 'State', 'state/hover, border/focus, Icon Button sm'],
  ]);
  return f;
}

// ---------------------------------------------------------------- cleanup & relocate
// 이전 실행이 중간에 멈추며 남긴 조각 정리: 페이지 바로 아래에 떨어진 우리 variant 컴포넌트, 임시 프레임
function cleanupStrays() {
  let n = 0;
  for (const c of [...page.children]) {
    if ((c.type === 'COMPONENT' && (OUR_VARIANT.test(c.name) || c.name === 'Menu')) || c.name === '__ultima_staging') { c.remove(); n++; }
  }
  for (const c of [...section.children]) if (c.name === '__ultima_staging') { c.remove(); n++; }
  if (n) log.push(`이전 실행 잔여물 ${n}개 정리`);
}

// 1단계(ROW1)는 윗줄, 2단계(ROW2)는 그 아래 줄로 정렬하고 섹션 크기를 내용에 맞춘다
function relocate() {
  const GAP = 77, X0 = 63, Y0 = 53, ROW_GAP = 160;
  const pick = (name) => {
    const inSection = section.children.find((c) => c.type === 'FRAME' && c.name === name);
    if (inSection) return { f: inSection, moved: false };
    const onPage = page.children.find((c) => c.type === 'FRAME' && c.name === name);
    if (onPage) { section.appendChild(onPage); return { f: onPage, moved: true }; }
    return null;
  };
  const moved = [], missing = [];
  let x = X0, bottom1 = Y0, right = 0;
  for (const name of ROW1) {
    const r = pick(name); if (!r) { missing.push(name); continue; }
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = Y0; x += r.f.width + GAP;
    bottom1 = Math.max(bottom1, Y0 + r.f.height);
  }
  right = Math.max(right, x);
  const y2 = bottom1 + ROW_GAP;
  const row2 = [];
  let bottom2 = y2;
  x = X0;
  for (const name of ROW2) {
    const r = pick(name); if (!r) { missing.push(name); continue; }
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y2; x += r.f.width + GAP;
    bottom2 = Math.max(bottom2, y2 + r.f.height);
    row2.push(r.f);
  }
  right = Math.max(right, x);
  // 3단계 줄 (있는 것만)
  const y3 = bottom2 + ROW_GAP;
  const row3 = [];
  let bottom3 = y3;
  x = X0;
  for (const name of ROW3) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y3; x += r.f.width + GAP;
    bottom3 = Math.max(bottom3, y3 + r.f.height);
    row3.push(r.f);
  }
  right = Math.max(right, x);
  // 4단계 줄
  const y4 = bottom3 + ROW_GAP;
  const row4 = [];
  let bottom4 = y4;
  x = X0;
  for (const name of ROW4) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y4; x += r.f.width + GAP;
    bottom4 = Math.max(bottom4, y4 + r.f.height);
    row4.push(r.f);
  }
  right = Math.max(right, x);
  // 5단계 줄
  const y5 = bottom4 + ROW_GAP;
  const row5 = [];
  let bottom5 = y5;
  x = X0;
  for (const name of ROW5) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y5; x += r.f.width + GAP;
    bottom5 = Math.max(bottom5, y5 + r.f.height);
    row5.push(r.f);
  }
  right = Math.max(right, x);
  // 6단계 줄
  const y6 = bottom5 + ROW_GAP;
  const row6 = [];
  let bottom6 = y6;
  x = X0;
  for (const name of ROW6) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y6; x += r.f.width + GAP;
    bottom6 = Math.max(bottom6, y6 + r.f.height);
    row6.push(r.f);
  }
  right = Math.max(right, x);
  // 7단계 줄
  const y7 = bottom6 + ROW_GAP;
  const row7 = [];
  let bottom7 = y7;
  x = X0;
  for (const name of ROW7) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y7; x += r.f.width + GAP;
    bottom7 = Math.max(bottom7, y7 + r.f.height);
    row7.push(r.f);
  }
  right = Math.max(right, x);
  // 8단계 줄
  const y8 = bottom7 + ROW_GAP;
  const row8 = [];
  let bottom8 = y8;
  x = X0;
  for (const name of ROW8) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y8; x += r.f.width + GAP;
    bottom8 = Math.max(bottom8, y8 + r.f.height);
    row8.push(r.f);
  }
  right = Math.max(right, x);
  // 9단계 줄
  const y9 = bottom8 + ROW_GAP;
  const row9 = [];
  let bottom9 = y9;
  x = X0;
  for (const name of ROW9) {
    const r = pick(name); if (!r) continue;
    if (r.moved) moved.push(name);
    r.f.x = x; r.f.y = y9; x += r.f.width + GAP;
    bottom9 = Math.max(bottom9, y9 + r.f.height);
    row9.push(r.f);
  }
  right = Math.max(right, x);
  const bottom = row9.length ? bottom9 : row8.length ? bottom8 : row7.length ? bottom7 : row6.length ? bottom6 : row5.length ? bottom5 : row4.length ? bottom4 : row3.length ? bottom3 : bottom2;
  // 넓히기만 하고 줄이지는 않는다 (섹션 안 다른 요소가 밖으로 밀려나지 않도록)
  section.resizeWithoutConstraints(Math.max(section.width, right - GAP + X0), Math.max(section.height, bottom + ROW_GAP));
  log.push(`2단계 프레임 ${row2.length}/${ROW2.length}개를 1단계 아래 줄(y=${Math.round(y2)})에 배치`);
  if (row3.length) log.push(`3단계 프레임 ${row3.length}/${ROW3.length}개를 그 아래 줄(y=${Math.round(y3)})에 배치`);
  if (row4.length) log.push(`4단계 프레임 ${row4.length}/${ROW4.length}개를 그 아래 줄(y=${Math.round(y4)})에 배치`);
  if (row5.length) log.push(`5단계 프레임 ${row5.length}/${ROW5.length}개를 그 아래 줄(y=${Math.round(y5)})에 배치`);
  if (row6.length) log.push(`6단계 프레임 ${row6.length}/${ROW6.length}개를 그 아래 줄(y=${Math.round(y6)})에 배치`);
  if (row7.length) log.push(`7단계 프레임 ${row7.length}/${ROW7.length}개를 그 아래 줄(y=${Math.round(y7)})에 배치`);
  if (row8.length) log.push(`8단계 프레임 ${row8.length}/${ROW8.length}개를 그 아래 줄(y=${Math.round(y8)})에 배치`);
  if (row9.length) log.push(`9단계 프레임 ${row9.length}/${ROW9.length}개를 그 아래 줄(y=${Math.round(y9)})에 배치`);
  if (moved.length) log.push('섹션 밖에서 옮겨온 프레임: ' + moved.join(', '));
  if (missing.length) log.push('없는 프레임: ' + missing.join(', '));
  const target = row9.length ? row9 : row8.length ? row8 : row7.length ? row7 : row6.length ? row6 : row5.length ? row5 : row4.length ? row4 : row3.length ? row3 : row2.length ? row2 : [section];
  figma.currentPage.selection = target;
  figma.viewport.scrollAndZoomIntoView(target);
  return row2;
}

// ---------------------------------------------------------------- main
async function setup() {
  page = await figma.getNodeByIdAsync(PAGE_ID);
  if (!page) throw new Error('product 페이지(0:1)를 찾을 수 없습니다. mypj_v2 파일에서 실행하세요.');
  await figma.setCurrentPageAsync(page);
  section = await figma.getNodeByIdAsync(SECTION_ID);
  if (!section) throw new Error('Ultima 섹션(115:2)을 찾을 수 없습니다.');
}

let currentStep = null;
async function build() {
  cleanupStrays();
  figma.notify('1/6 semantic 토큰 갱신 중…');
  await buildTokens();
  await loadMaps();
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  const steps = [['BUTTON', buildButtons], ['INPUT & SELECT', buildInputs], ['SELECTION CONTROLS', buildSelection], ['BADGE & TAG', buildBadges], ['CARD', buildCards]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 2}/6 ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const variants = sets.reduce((a, s) => a + s.children.length, 0);
  log.push(`컴포넌트 세트 ${sets.length}개 · variant ${variants}개 + Menu`);
  relocate();
}

async function build3() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Button', 'Badge', 'Icon Button']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 먼저 2단계를 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  const steps = [['DATA DISPLAY', buildDataDisplay], ['NAVIGATION', buildNavigation], ['OVERLAY', buildOverlay], ['FEEDBACK', buildFeedback]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 1}/4 ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const singles = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  log.push(`3단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

async function build4() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Button', 'Icon Button', 'Badge', 'Menu Item', 'Segment', 'Tree Item', 'Card']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 2 · 3단계를 먼저 만드세요.');
  if (!compOf('Table')) throw new Error('Table 컴포넌트가 없습니다. 3단계를 먼저 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  // 의존 순서: STATUS(Progress) → FILES → COMMAND(Search Input) → APP SHELL(Rail · Sidebar · Breadcrumb) → TEMPLATE
  const steps = [['STATUS', buildStatus], ['FILES', buildFiles], ['COMMAND', buildCommand], ['APP SHELL', buildAppShell], ['TEMPLATE · KNOWLEDGE BASE', buildTemplate]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 1}/5 ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const singles = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  log.push(`4단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

async function build5() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Button', 'Icon Button', 'Menu Item', 'Tag', 'Checkbox']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 2 · 3단계를 먼저 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  const steps = [['PICKERS', buildPickers], ['CALENDAR', buildCalendar], ['DISCLOSURE', buildDisclosure], ['PAGINATION & STEPPER', buildPagination], ['DRAWER', buildDrawer], ['CHART', buildChart]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 1}/6 ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  await normalizeIconStrokes(frames);
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const singles = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  log.push(`5단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

async function build6() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Button', 'Input', 'Textarea', 'Switch', 'Select', 'Avatar']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 2 · 3단계를 먼저 만드세요.');
  if (!compOf('Rail')) throw new Error('Rail이 없습니다. 4단계를 먼저 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  // 의존 순서: SLIDER → FORM → SETTINGS(Setting Row · Save Bar, Slider 사용) → TEMPLATE
  const steps = [['SLIDER', buildSlider], ['FORM', buildForm], ['SETTINGS', buildSettings], ['TEMPLATE · SETTINGS', buildSettingsTemplate]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 1}/4 ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  await normalizeIconStrokes(frames);
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const singles = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  log.push(`6단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

// ================================================================ 8단계: DRAG VALUE · COLOR PICKER · WINDOW · SUBMENU
// 스펙: scratchpad stage8-spec — 웹 · Rust와 같은 치수
async function fx(n, name) { if (FX[name]) await n.setEffectStyleIdAsync(FX[name].id); }
const hexRgb = (hex) => ({ r: parseInt(hex.slice(1, 3), 16) / 255, g: parseInt(hex.slice(3, 5), 16) / 255, b: parseInt(hex.slice(5, 7), 16) / 255 });
const solid = (hex, a) => ({ type: 'SOLID', color: hexRgb(hex), opacity: a === undefined ? 1 : a });
// 가로 그라데이션 (왼 → 오) / 세로 (위 → 아래)
const H_GRAD = [[1, 0, 0], [0, 1, 0]];
const V_GRAD = [[0, 1, 0], [-1, 0, 1]];
function grad(stops, tf) {
  return { type: 'GRADIENT_LINEAR', gradientTransform: tf || H_GRAD, gradientStops: stops.map(([pos, hex, a]) => ({ position: pos, color: Object.assign(hexRgb(hex), { a: a === undefined ? 1 : a }) })) };
}
// 값 글자 (B3 크기 mono, tabular)
async function mono14(str, colorVar, name) { const t = await monoText(str, 13, colorVar, name); t.lineHeight = { value: 20, unit: 'PIXELS' }; return t; }

// ───────────────────────── DRAG VALUE
async function dragValueNode(size, st, opts) {
  opts = opts || {};
  const h = size === 'sm' ? 28 : 32;
  const fb = fieldBox('Field', st === 'Dragging' || st === 'Editing' ? 'Focus' : st, [0, 10, 0, 10]); fb.itemSpacing = 6;
  const pre = await T(opts.prefix || 'X', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Prefix' }); fb.appendChild(pre);
  const vw = AL('HORIZONTAL', 'Value', 1, 0); vw.counterAxisAlignItems = 'CENTER';
  vw.appendChild(await T(opts.value || '128.5', 'Text Font/B3. Body', S('text/primary'), { name: 'Value' }));
  if (st === 'Editing') { const caret = figma.createRectangle(); caret.name = 'Caret'; caret.resize(1, 16); fillV(caret, S('text/primary')); vw.appendChild(caret); }
  vw.appendChild(await T(opts.suffix || '°', 'Text Font/B3. Body', S('text/tertiary'), { name: 'Suffix' }));
  fb.appendChild(vw);
  fixHW(fb, opts.w || 120, h); fb.counterAxisAlignItems = 'CENTER';
  return fb;
}
async function buildDragValue() {
  const f = await docFrame('DRAG VALUE', 0);
  let panel = await group(f, 'Drag Value', true);
  const cells = [];
  const STS = ['Default', 'Hover', 'Dragging', 'Editing'];
  for (const [r, size] of ['md', 'sm'].entries()) for (const [c, st] of STS.entries()) {
    const comp = COMP(`Size=${size}, State=${st}`, 'HORIZONTAL', 0, 0);
    comp.appendChild(await dragValueNode(size, st));
    cells.push({ node: comp, row: r, col: c });
  }
  const set = combine(cells, panel, 'Drag Value'); setOf3['Drag Value'] = set;
  propText(set, 'Value', '128.5', 'Value');
  propText(set, 'Prefix', 'X', 'Prefix');
  propText(set, 'Suffix', '°', 'Suffix');
  propBool(set, 'Show prefix', true, 'Prefix');
  propBool(set, 'Show suffix', true, 'Suffix');
  describe(set, '끌어서 값 조절. Input과 같은 칸, 앞 글자 C1 text/tertiary(사이 6), 값 B3 tabular, 단위 text/tertiary. 커서 ew-resize, 4px당 step 1번 · Shift ×10 · Alt ×0.1, 클릭 = 텍스트 편집, ↑↓ ±step. Dragging = border/focus.');
  await caption(panel, 'Size (md 32 · sm 28) × State (Default · Hover · Dragging · Editing) | Value · Prefix · Suffix(Text) · Show prefix · Show suffix(Boolean)');

  // 예시: 위치 · 회전 (X · Y · Z)
  panel = await group(f, '예시 · Transform', true);
  const ex = AL('VERTICAL', 'Transform', 8, 0); panel.appendChild(ex);
  for (const [lab, vals, suf] of [['위치', ['0.00', '1.25', '-3.40'], 'm'], ['회전', ['0', '45', '90'], '°']]) {
    const row = AL('HORIZONTAL', lab, 8, 0); row.counterAxisAlignItems = 'CENTER';
    const l = await T(lab, 'Text Font/B3. Body', S('text/secondary'), { name: 'Label', w: 56 }); row.appendChild(l);
    for (const [k, axis] of ['X', 'Y', 'Z'].entries()) {
      const i = inst('Drag Value', 'Size=sm, State=Default', { Value: vals[k], Prefix: axis, Suffix: suf });
      row.appendChild(i);
    }
    ex.appendChild(row);
  }
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Drag Value', 'Size · State · Value · Prefix · Suffix', 'bg/field, border/default · focus, text/tertiary, radius/md'],
  ]);
  return f;
}

// ───────────────────────── COLOR PICKER
const CP = { hex: '#CA5F28', hue: '#FF5500', sx: 173, sy: 30, hx: 12 }; // 브랜드 coral: h 20° s 80% v 79%
async function thumb(fillHex) {
  const t = figma.createEllipse(); t.name = 'Thumb'; t.resize(14, 14);
  t.fills = [solid(fillHex)]; t.strokes = [solid('#FFFFFF')]; t.strokeWeight = 2; t.strokeAlign = 'INSIDE';
  await fx(t, 'Shadow/200');
  return t;
}
function swatchRect(hex, size, name) {
  const s = figma.createFrame(); s.name = name || 'Swatch'; s.resize(size, size); s.fills = [solid(hex)];
  radius(s, 'xs'); strokeV(s, S('border/subtle')); s.clipsContent = true;
  return s;
}
async function colorTrigger(variant, size, st) {
  const h = size === 'sm' ? 28 : 32;
  const inset = (h - 16) / 2;
  if (variant === 'Swatch') {
    const fb = fieldBox('Field', st === 'Open' ? 'Open' : st, 0); center(fb);
    fb.appendChild(swatchRect(CP.hex, 16)); fixHW(fb, h, h); center(fb);
    return fb;
  }
  const fb = fieldBox('Field', st === 'Open' ? 'Open' : st, [0, 10, 0, inset]); fb.itemSpacing = 8;
  fb.appendChild(swatchRect(CP.hex, 16));
  fb.appendChild(await mono14(CP.hex, S('text/primary'), 'Hex'));
  fixHW(fb, 140, h); fb.counterAxisAlignItems = 'CENTER';
  return fb;
}
async function colorPanel(alpha) {
  const p = AL('VERTICAL', 'Panel', 12, 12);
  fillV(p, S('bg/surface-2')); strokeV(p, S('border/default')); radius(p, 'lg'); await fx(p, 'Shadow/400');
  // 채도/명도 영역
  const sv = figma.createFrame(); sv.name = 'Saturation · Brightness'; sv.resize(216, 144); radius(sv, 'sm'); sv.clipsContent = true;
  sv.fills = [solid(CP.hue), grad([[0, '#FFFFFF', 1], [1, '#FFFFFF', 0]]), grad([[0, '#000000', 0], [1, '#000000', 1]], V_GRAD)];
  p.appendChild(sv);
  const th = await thumb(CP.hex); sv.appendChild(th); th.x = CP.sx - 7; th.y = CP.sy - 7;
  sv.clipsContent = false;
  // hue 막대
  const bar = (name) => { const b = figma.createFrame(); b.name = name; b.resize(216, 12); b.cornerRadius = 6; return b; };
  const hue = bar('Hue');
  hue.fills = [grad([[0, '#FF0000'], [1 / 6, '#FFFF00'], [2 / 6, '#00FF00'], [3 / 6, '#00FFFF'], [4 / 6, '#0000FF'], [5 / 6, '#FF00FF'], [1, '#FF0000']])];
  p.appendChild(hue);
  const ht = await thumb(CP.hue); hue.appendChild(ht); ht.x = CP.hx - 7; ht.y = -1;
  if (alpha) {
    const al = bar('Alpha'); al.clipsContent = true; al.fills = [solid('#FFFFFF')];
    for (let x = 0; x < 216; x += 6) for (let y = 0; y < 12; y += 6) if (((x + y) / 6) % 2 === 0) {
      const q = figma.createRectangle(); q.resize(6, 6); q.x = x; q.y = y; q.fills = [solid('#CCCCCC')]; q.name = 'Checker'; al.appendChild(q);
    }
    const g = figma.createRectangle(); g.name = 'Gradient'; g.resize(216, 12); g.fills = [grad([[0, CP.hex, 0], [1, CP.hex, 1]])]; al.appendChild(g);
    const wrap = AL('HORIZONTAL', 'Alpha', 0, 0); wrap.appendChild(al); p.appendChild(wrap);
    al.clipsContent = true;
    const at = await thumb(CP.hex); wrap.appendChild(at); at.layoutPositioning = 'ABSOLUTE'; at.x = 216 * 0.8 - 7; at.y = -1;
  }
  // HEX (+ %)
  const row = AL('HORIZONTAL', 'Inputs', 8, 0);
  const hexF = fieldBox('Hex', 'Default', [0, 8, 0, 8]);
  hexF.appendChild(await mono14(alpha ? CP.hex + 'CC' : CP.hex, S('text/primary'), 'Hex'));
  fixHW(hexF, alpha ? 152 : 216, 28); hexF.counterAxisAlignItems = 'CENTER';
  row.appendChild(hexF);
  if (alpha) { const pf = fieldBox('Alpha %', 'Default', [0, 8, 0, 8]); pf.appendChild(await mono14('80%', S('text/primary'), 'Alpha value')); fixHW(pf, 56, 28); pf.counterAxisAlignItems = 'CENTER'; row.appendChild(pf); }
  p.appendChild(row);
  // 견본 8칸 × 2줄 (20, 사이 8)
  const SW = ['#CA5F28', '#E5484D', '#F5A524', '#30A46C', '#12A594', '#0090FF', '#6E56CF', '#D6409F', '#FFFFFF', '#D4D4D4', '#A3A3A3', '#737373', '#525252', '#383838', '#1F1F1F', '#000000'];
  const grid = AL('VERTICAL', 'Swatches', 8, 0);
  for (let r = 0; r < 2; r++) {
    const line = AL('HORIZONTAL', 'Row', 8, 0);
    for (let k = 0; k < 8; k++) {
      const hex = SW[r * 8 + k];
      const s = swatchRect(hex, 20);
      if (r === 0 && k === 0) { // 고른 견본: 2px 틈 + 1px 링
        s.effects = [{ type: 'DROP_SHADOW', color: Object.assign(RESOLVED.get(S('text/primary').id) || { r: 1, g: 1, b: 1 }, { a: 1 }), offset: { x: 0, y: 0 }, radius: 0, spread: 3, visible: true, blendMode: 'NORMAL', showShadowBehindNode: false },
          { type: 'DROP_SHADOW', color: Object.assign(RESOLVED.get(S('bg/surface-2').id) || { r: 0, g: 0, b: 0 }, { a: 1 }), offset: { x: 0, y: 0 }, radius: 0, spread: 2, visible: true, blendMode: 'NORMAL', showShadowBehindNode: false }];
        s.name = 'Swatch (selected)';
      }
      line.appendChild(s);
    }
    grid.appendChild(line);
  }
  p.appendChild(grid);
  fixW(p, 240);
  return p;
}
async function buildColorPicker() {
  const f = await docFrame('COLOR PICKER', 1);
  let panel = await group(f, 'Color Picker · Trigger', true);
  let cells = [];
  let r = 0;
  for (const variant of ['Field', 'Swatch']) for (const size of ['md', 'sm']) {
    for (const [c, st] of ['Default', 'Hover', 'Open'].entries()) {
      const comp = COMP(`Variant=${variant}, Size=${size}, State=${st}`, 'HORIZONTAL', 0, 0);
      comp.appendChild(await colorTrigger(variant, size, st));
      cells.push({ node: comp, row: r, col: c });
    }
    r++;
  }
  let set = combine(cells, panel, 'Color Picker'); setOf3['Color Picker'] = set;
  describe(set, '색상 선택 트리거. Field: Select 같은 칸 + 16 견본(radius/xs, border/subtle) + HEX mono. Swatch: 정사각(32 · 28) 견본만, aria-label 필수. Open = border/focus.');
  await caption(panel, 'Variant (Field · Swatch) × Size (md · sm) × State (Default · Hover · Open)');

  panel = await group(f, 'Color Picker · Panel', true);
  cells = [];
  for (const [c, alpha] of [false, true].entries()) {
    const comp = COMP(`Alpha=${alpha}`, 'HORIZONTAL', 0, 0);
    comp.appendChild(await colorPanel(alpha));
    cells.push({ node: comp, row: 0, col: c });
  }
  set = combine(cells, panel, 'Color Picker Panel'); setOf3['Color Picker Panel'] = set;
  describe(set, '너비 240, 패딩 12, 사이 12. 채도/명도 216×144 radius/sm, hue · alpha 막대 높이 12 radius full, 손잡이 14 원(흰 2px + Shadow/200). HEX Input sm mono, 견본 8칸 20 사이 8, 고른 견본 2px 틈 + 1px text/primary 링.');
  await caption(panel, 'Alpha (false · true)   ·   ← → ↑ ↓ (Shift ×10), HEX는 Enter · blur로 확정');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Color Picker', 'Variant · Size · State', 'bg/field, border/default · focus, border/subtle, radius/md · xs'],
    ['Color Picker Panel', 'Alpha', 'bg/surface-2, border/default, Shadow/400 · 200, radius/lg · sm'],
  ]);
  return f;
}

// ───────────────────────── WINDOW (모달 아님)
async function windowNode(st) {
  const w = AL('VERTICAL', 'Window', 0, 0);
  fillV(w, S('bg/surface-2')); strokeV(w, S('border/default')); radius(w, 'lg'); await fx(w, 'Shadow/500'); w.clipsContent = true;
  const bar = AL('HORIZONTAL', 'Title bar', 4, [0, 4, 0, 12]); bar.counterAxisAlignItems = 'CENTER';
  const title = await T('카메라', 'Text Font/B4. Body', S(st === 'Active' ? 'text/primary' : 'text/secondary'), { name: 'Title' });
  bar.appendChild(title); title.layoutGrow = 1;
  const act = await iconBtn('Ghost', 'sm', 'rotate-ccw'); act.name = 'Action'; bar.appendChild(act);
  const close = await iconBtn('Ghost', 'sm', 'x'); close.name = 'Close'; bar.appendChild(close);
  w.appendChild(bar); bar.layoutAlign = 'STRETCH'; fixH(bar, 40); bar.primaryAxisSizingMode = 'FIXED'; bar.layoutAlign = 'STRETCH';
  hline(bar, S('border/subtle'), 'Bottom');
  const body = AL('VERTICAL', 'Body', 12, 16);
  for (const [lab, val, suf, pre] of [['시야각', '60', '°', 'FOV'], ['가까운 면', '0.10', 'm', 'N'], ['먼 면', '1000', 'm', 'F']]) {
    const row = AL('HORIZONTAL', lab, 8, 0); row.counterAxisAlignItems = 'CENTER';
    const l = await T(lab, 'Text Font/B3. Body', S('text/secondary'), { name: 'Label' }); row.appendChild(l); l.layoutGrow = 1;
    row.appendChild(inst('Drag Value', 'Size=sm, State=Default', { Value: val, Prefix: pre, Suffix: suf }));
    body.appendChild(row); row.layoutAlign = 'STRETCH';
  }
  w.appendChild(body); body.layoutAlign = 'STRETCH';
  const foot = AL('HORIZONTAL', 'Footer', 8, [12, 16, 12, 16]); foot.primaryAxisAlignItems = 'MAX'; foot.counterAxisAlignItems = 'CENTER';
  foot.appendChild(btn('Secondary', 'sm', '재설정')); foot.appendChild(btn('Primary', 'sm', '적용'));
  w.appendChild(foot); foot.layoutAlign = 'STRETCH'; foot.primaryAxisSizingMode = 'FIXED';
  hline(foot, S('border/subtle'), 'Top');
  fixW(w, 360);
  // 고정 폭이 정해진 뒤에 채우기 (라벨이 남은 폭을 먹고 값 칸이 오른쪽 끝에 붙도록)
  for (const n of [bar, body, foot]) n.layoutSizingHorizontal = 'FILL';
  for (const row of body.children) row.layoutSizingHorizontal = 'FILL';
  return w;
}
async function buildWindow() {
  const f = await docFrame('WINDOW', 2);
  let panel = await group(f, 'Window', true);
  const cells = [];
  for (const [c, st] of ['Active', 'Inactive'].entries()) {
    const comp = COMP(`State=${st}`, 'HORIZONTAL', 0, 0);
    comp.appendChild(await windowNode(st));
    cells.push({ node: comp, row: 0, col: c });
  }
  const set = combine(cells, panel, 'Window'); setOf3['Window'] = set;
  propText(set, 'Title', '카메라', 'Title');
  propBool(set, 'Footer', true, 'Footer');
  propBool(set, 'Action', true, 'Action');
  describe(set, '모달이 아닌 도구 창. 배경 막 · 포커스 가두기 없음, 여러 개 동시에, 누른 창이 맨 앞. surface-2 + border/default + Shadow/500 + radius/lg, 기본 너비 360. 제목 줄 40(패딩 0 4 0 12, B4, 끌어서 이동) + border/subtle, 본문 패딩 16, 푸터 12 16. 뒤에 있는 창은 제목 text/secondary. resizable = 오른쪽 아래 12px, 최소 240×160. Esc = 창 안 포커스일 때 닫기.');
  await caption(panel, 'State (Active · Inactive) | Title(Text) · Footer · Action(Boolean)');

  panel = await group(f, '예시 · 두 창', true);
  const stage = figma.createFrame(); stage.name = 'Two windows'; stage.fills = []; stage.resize(640, 360); stage.clipsContent = false;
  panel.appendChild(stage);
  const back = set.children.find((v) => v.name === 'State=Inactive').createInstance();
  applyProps(back, set, { Title: '진단', Footer: false, Action: false }); stage.appendChild(back); back.x = 0; back.y = 0;
  const front = set.children.find((v) => v.name === 'State=Active').createInstance();
  stage.appendChild(front); front.x = 240; front.y = 64;
  stage.resize(640, Math.max(front.y + front.height, back.height) + 8);
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Window', 'State · Title · Footer · Action', 'bg/surface-2, border/default · subtle, Shadow/500, radius/lg'],
  ]);
  return f;
}

// ───────────────────────── SUBMENU
async function buildSubmenu() {
  const f = await docFrame('SUBMENU', 3);
  let panel = await group(f, 'Submenu Trigger', true);
  const cells = [];
  const STS = ['Default', 'Hover', 'Open', 'Disabled'];
  for (let i = 0; i < STS.length; i++) {
    const st = STS[i];
    const c = COMP(`State=${st}`, 'HORIZONTAL', 0, 0);
    c.counterAxisAlignItems = 'CENTER';
    padX(c, G('s-8')); c.setBoundVariable('itemSpacing', G('s-8'));
    fillV(c, st === 'Hover' || st === 'Open' ? S('state/hover-raised') : null);
    if (st === 'Disabled') c.setBoundVariable('opacity', F('state/opacity/disabled'));
    c.appendChild(await iconN('file-input', S(st === 'Hover' || st === 'Open' ? 'icon/primary' : 'icon/secondary'), 1, 'Leading icon'));
    const lab = await T('가져오기', 'Text Font/B3. Body', S('text/primary'), { name: 'Label' });
    c.appendChild(lab); lab.layoutGrow = 1;
    c.appendChild(await iconN('chevron-right', S('text/tertiary'), 1, 'Chevron'));
    c.resize(212, 32); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
    c.setBoundVariable('height', F('size/control/md')); radius(c, 'md');
    exposeIcons(c);
    cells.push({ node: c, row: Math.floor(i / 2), col: i % 2 });
  }
  const set = combine(cells, panel, 'Submenu Trigger'); setOf3['Submenu Trigger'] = set;
  propText(set, 'Label', '가져오기', 'Label');
  propBool(set, 'Leading icon', true, 'Leading icon');
  describe(set, '하위 메뉴를 여는 Menu Item. 오른쪽 chevron-right text/tertiary. 열려 있는 동안(Open) state/hover-raised 유지. hover 150ms · → · Enter로 열고 ← · Esc로 닫는다.');
  await caption(panel, 'State (Default · Hover · Open · Disabled) | Label(Text) · Leading icon(Boolean)');

  // 예시: 메뉴 + 하위 메뉴 (부모 오른쪽 바깥 + 4, 첫 항목이 트리거와 같은 줄 = 트리거 top − 5)
  panel = await group(f, 'Menu · Submenu', true);
  const ex = COMP('Menu · Submenu', 'HORIZONTAL', 0, 0); ex.layoutMode = 'NONE'; ex.fills = []; ex.clipsContent = false;
  const menu = await floatPanel('Menu', 4); fixW(menu, 220);
  const mi = setOf('Menu Item');
  const miLabel = Object.keys(mi.componentPropertyDefinitions).find((k) => k.startsWith('Label'));
  const addItem = async (m, label, ic, st) => {
    const it = mi.children.find((c) => c.name === `State=${st || 'Default'}`).createInstance(); m.appendChild(it); it.layoutSizingHorizontal = 'FILL';
    try { it.setProperties({ [miLabel]: label }); } catch (e) { /* noop */ }
    await swapIconN(it, 'Leading icon', ic, S('icon/secondary'));
  };
  const sep = (m) => { const s = figma.createRectangle(); s.name = 'Separator'; s.resize(212, 1); fillV(s, S('border/subtle')); m.appendChild(s); s.layoutSizingHorizontal = 'FILL'; };
  await addItem(menu, '새 파일', 'file-plus');
  await addItem(menu, '열기…', 'folder-open');
  sep(menu);
  const trig = set.children.find((v) => v.name === 'State=Open').createInstance(); menu.appendChild(trig); trig.layoutSizingHorizontal = 'FILL';
  const trig2 = set.children.find((v) => v.name === 'State=Default').createInstance(); menu.appendChild(trig2); trig2.layoutSizingHorizontal = 'FILL';
  applyProps(trig2, set, { Label: '내보내기' }); await swapIconN(trig2, 'Leading icon', 'file-output', S('icon/secondary'));
  sep(menu);
  await addItem(menu, '설정', 'settings');
  ex.appendChild(menu); menu.x = 0; menu.y = 0;
  const sub = await floatPanel('Submenu', 4); fixW(sub, 200);
  await addItem(sub, '이미지…', 'image');
  await addItem(sub, 'CSV 표…', 'table');
  await addItem(sub, 'Markdown…', 'file-text');
  ex.appendChild(sub);
  sub.x = menu.width + 4; sub.y = trig.y - 5 + menu.y;
  ex.resize(sub.x + sub.width + 8, Math.max(menu.height, sub.y + sub.height) + 8);
  panel.appendChild(ex);
  ex.description = '하위 메뉴 위치: 부모 메뉴 오른쪽 바깥 + 4, 위 = 트리거 top − 5(첫 항목이 트리거와 같은 줄). 오른쪽 공간이 없으면 왼쪽으로.';
  await caption(panel, '하위 메뉴 = Menu와 같은 틀(surface-2 · border/default · Shadow/400 · 패딩 4). 잎 항목을 고르면 메뉴 전체가 닫힌다.');
  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Submenu Trigger', 'State · Label · Leading icon', 'state/hover-raised, text/tertiary chevron'],
    ['Menu · Submenu', '— (조합)', 'Menu Item, bg/surface-2, Shadow/400'],
  ]);
  return f;
}

async function build8() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Button', 'Icon Button', 'Menu Item']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 앞 단계를 먼저 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  const steps = [['DRAG VALUE', buildDragValue], ['COLOR PICKER', buildColorPicker], ['WINDOW', buildWindow], ['SUBMENU', buildSubmenu]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 1}/${steps.length} ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  await normalizeIconStrokes(frames);
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const singles = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  log.push(`8단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

async function build7() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Button', 'Icon Button', 'Checkbox', 'Search Input', 'Avatar']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 앞 단계를 먼저 만드세요.');
  if (!compOf('Pagination')) throw new Error('Pagination이 없습니다. 5단계를 먼저 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  const frames = [];
  const steps = [['DATA TABLE', buildDataTable], ['TOGGLE & GROUPS', buildToggles], ['INPUTS+', buildInputsPlus], ['LAYOUT & DISPLAY', buildLayoutDisplay], ['CONTENT', buildContent]];
  for (let k = 0; k < steps.length; k++) {
    currentStep = steps[k][0];
    figma.notify(`${k + 1}/5 ${currentStep} 만드는 중…`);
    frames.push(await steps[k][1]());
    log.push(currentStep + ' 완료');
  }
  currentStep = null;
  STAGE.remove(); STAGE = null;
  await normalizeIconStrokes(frames);
  const sets = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT_SET'));
  const singles = frames.flatMap((fr) => fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  log.push(`7단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

// ================================================================ 9단계: APP CHROME — 데스크톱 툴 화면 조각 (Litor 등)
// Doc Tab · Title Bar · Panel Header · Section Header · Property Row
// 탭 닫기 — Icon Button을 줄여 쓰지 않고 전용 20 칸 (아이콘 12, radius/xs)
async function tabClose() {
  const x = AL('HORIZONTAL', 'Close', 0, 0); center(x); fixBoth(x, 20, 20); radius(x, 'xs');
  x.appendChild(await iconN('x', S('icon/secondary'), 0.75, 'Icon'));
  return x;
}
async function buildAppChrome() {
  const f = await docFrame('APP CHROME', 0);

  let panel = await group(f, 'Doc Tab · Title Bar', true);
  let cells = [], i = 0;
  for (const st of ['Default', 'Hover', 'Active']) {
    const c = COMP(`State=${st}`, 'HORIZONTAL', 4, [6, 6, 6, 10]); c.counterAxisAlignItems = 'CENTER';
    radius(c, 'md');
    if (st === 'Hover') fillV(c, S('state/hover'));
    if (st === 'Active') { fillV(c, S('bg/surface-2')); strokeV(c, S('border/subtle')); }
    const l = await T('file.io', 'Text Font/B4. Body', S(st === 'Default' ? 'text/secondary' : 'text/primary'), { name: 'Label' }); c.appendChild(l); l.layoutGrow = 1;
    c.appendChild(await tabClose());
    c.strokesIncludedInLayout = false; // Active 테두리가 높이를 늘리지 않게
    c.resize(148, 32); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'AUTO'; // 높이 = 위아래 6 + 닫기 20
    cells.push({ node: c, row: 0, col: i++ });
  }
  let set = combine(cells, panel, 'Doc Tab'); setOf3['Doc Tab'] = set;
  for (const v of set.children) v.counterAxisAlignItems = 'CENTER';
  propText(set, 'Label', 'file.io', 'Label'); propBool(set, 'Close', true, 'Close');
  describe(set, '문서 탭 (높이 32 = 위아래 6 + 닫기 20, 폭 148, radius/md). Active = bg/surface-2 + border/subtle, Hover = state/hover, 닫기 = 전용 20 칸(x 12).');

  const tb = COMP('Title Bar', 'HORIZONTAL', 4, [0, 8, 0, 0]); tb.counterAxisAlignItems = 'CENTER';
  fillV(tb, S('bg/sidebar')); hline(tb, S('border/subtle'), 'Bottom');
  const logo = AL('HORIZONTAL', 'Logo', 0, 0); center(logo); fixBoth(logo, 56, 40); tb.appendChild(logo);
  logo.appendChild(await iconN('box', S('icon/primary'), 1, 'Mark'));
  const tabs = AL('HORIZONTAL', 'Tabs', 4, 0); tabs.counterAxisAlignItems = 'CENTER'; tb.appendChild(tabs);
  for (const st of ['Active', 'Default', 'Default']) { const t = inst('Doc Tab', `State=${st}`); t.name = 'Doc Tab'; tabs.appendChild(t); t.isExposedInstance = true; }
  const nt = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); nt.name = 'New tab'; tabs.appendChild(nt); await swapIconN(nt, 'Icon', 'plus', S('icon/secondary'));
  fixBoth(tb, 960, 40); tb.primaryAxisSizingMode = 'FIXED';
  const tbTabs = tb.addComponentProperty('Tabs', 'BOOLEAN', true); tabs.componentPropertyReferences = { visible: tbTabs };
  tb.description = '창 제목 줄 (높이 40, bg/sidebar + 아래 border/subtle). 로고 칸 56(레일 폭) + Doc Tab + 새 탭. Tabs 끄면 로고만.';
  const row = AL('VERTICAL', 'Col', 16, 0); panel.appendChild(row); row.appendChild(set); row.appendChild(tb);
  await caption(panel, 'Doc Tab: State (Default · Hover · Active) | Label(Text) · Close(Boolean)   ·   Title Bar: Tabs(Boolean), 탭은 노출 인스턴스');

  panel = await group(f, 'Panel Header · Section Header', true);
  const ph = COMP('Panel Header', 'HORIZONTAL', 4, [0, 8, 0, 16]); ph.counterAxisAlignItems = 'CENTER';
  fillV(ph, S('bg/sidebar')); hline(ph, S('border/subtle'), 'Bottom');
  const pt = await T('build', 'Text Font/S2. Subtitle', S('text/primary'), { name: 'Title' }); ph.appendChild(pt); pt.layoutGrow = 1;
  const pm = await T('26597c', 'Text Font/C1. Caption', S('text/tertiary'), { name: 'Meta' }); ph.appendChild(pm);
  const pa = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); pa.name = 'Action'; ph.appendChild(pa); await swapIconN(pa, 'Icon', 'plus', S('icon/secondary')); pa.isExposedInstance = true;
  fixBoth(ph, 264, 48); ph.setBoundVariable('height', F('layout/header'));
  pt.componentPropertyReferences = { characters: ph.addComponentProperty('Title', 'TEXT', 'build') };
  pm.componentPropertyReferences = { characters: ph.addComponentProperty('Meta', 'TEXT', '26597c') };
  pm.visible = false; pm.componentPropertyReferences = Object.assign({}, pm.componentPropertyReferences, { visible: ph.addComponentProperty('Show meta', 'BOOLEAN', false) });
  pa.visible = false; pa.componentPropertyReferences = { visible: ph.addComponentProperty('Action', 'BOOLEAN', false) };
  ph.description = '패널 제목 (높이 48 = layout/header, S2, 아래 border/subtle). Meta(C1 text/tertiary) · Action(Icon Button sm)은 켜서 쓴다. Sidebar 헤더와 같은 규격.';

  const sh = COMP('Section Header', 'HORIZONTAL', 8, 0); sh.counterAxisAlignItems = 'CENTER';
  const sl = await T('rigs', 'Text Font/LABEL', S('text/secondary'), { name: 'Label' }); sh.appendChild(sl); sl.layoutGrow = 1;
  const sa = inst('Icon Button', 'Variant=Ghost, Size=sm, State=Default'); sa.name = 'Action'; sh.appendChild(sa); await swapIconN(sa, 'Icon', 'plus', S('icon/secondary')); sa.isExposedInstance = true;
  fixBoth(sh, 240, 28);
  sl.componentPropertyReferences = { characters: sh.addComponentProperty('Label', 'TEXT', 'rigs') };
  sa.visible = false; sa.componentPropertyReferences = { visible: sh.addComponentProperty('Action', 'BOOLEAN', false) };
  sh.description = '패널 안 구획 제목 (LABEL text/secondary, 높이 28). Action = 오른쪽 Icon Button sm (추가 등).';
  const r2 = AL('HORIZONTAL', 'Row', 24, 0); r2.counterAxisAlignItems = 'CENTER'; panel.appendChild(r2); r2.appendChild(ph); r2.appendChild(sh);
  await caption(panel, 'Panel Header: Title · Meta(Text) · Show meta · Action(Boolean)   ·   Section Header: Label(Text) · Action(Boolean)');

  panel = await group(f, 'Property Row', true);
  cells = []; i = 0;
  const W = 248;
  const fillIn = (n) => { n.layoutSizingHorizontal = 'FILL'; const fld = n.findOne((x) => x.name === 'Field'); if (fld) fld.layoutSizingHorizontal = 'FILL'; };
  const dv = (parent, value, prefix, suffix) => {
    const d = inst('Drag Value', 'Size=sm, State=Default', { Value: value, Prefix: prefix || 'X', Suffix: suffix || '°', 'Show prefix': Boolean(prefix), 'Show suffix': Boolean(suffix) });
    parent.appendChild(d); d.isExposedInstance = true; fillIn(d); return d;
  };
  for (const ctl of ['Text', 'Color', 'Number', 'Vector', 'Select', 'Slider']) {
    const c = COMP(`Control=${ctl}`, 'HORIZONTAL', 8, 0); c.counterAxisAlignItems = 'CENTER';
    const k = await T({ Text: 'weight', Color: 'color', Number: 'angle', Vector: 'pivot', Select: 'kinds', Slider: 'angle' }[ctl], 'Text Font/C1. Caption', S('text/secondary'), { name: 'Key' });
    c.appendChild(k); k.resize(44, k.height); k.textAutoResize = 'HEIGHT';
    if (ctl === 'Text') { const v = await T('1.3 g', 'Text Font/B4. Body', S('text/primary'), { name: 'Value' }); c.appendChild(v); v.layoutGrow = 1; v.textAlignHorizontal = 'RIGHT'; }
    if (ctl === 'Color') { const sp = AL('HORIZONTAL', 'Spacer', 0, 0); c.appendChild(sp); sp.layoutGrow = 1; const cp = inst('Color Picker', 'Variant=Swatch, Size=sm, State=Default'); c.appendChild(cp); cp.isExposedInstance = true; }
    if (ctl === 'Number') dv(c, '0', null, '°');
    if (ctl === 'Vector') { dv(c, '510.5', 'X'); dv(c, '712.8', 'Y'); dv(c, '-154.9', 'Z'); }
    if (ctl === 'Select') { const se = inst('Select', 'State=Default', { Value: 'click hinge' }); c.appendChild(se); se.isExposedInstance = true; fillIn(se); }
    if (ctl === 'Slider') {
      const d = dv(c, '0', null, '°'); d.layoutSizingHorizontal = 'FIXED'; d.resize(72, d.height); const fld = d.findOne((x) => x.name === 'Field'); if (fld) fld.layoutSizingHorizontal = 'FILL';
      const sl2 = inst('Slider', 'Type=Single, State=Default'); c.appendChild(sl2); sl2.isExposedInstance = true; sl2.layoutSizingHorizontal = 'FILL';
    }
    c.counterAxisSizingMode = 'FIXED'; c.resize(W, 32); c.primaryAxisSizingMode = 'FIXED';
    cells.push({ node: c, row: i++, col: 0 });
  }
  set = combine(cells, panel, 'Property Row'); setOf3['Property Row'] = set;
  for (const v of set.children) v.counterAxisAlignItems = 'CENTER';
  propText(set, 'Key', 'weight', 'Key'); propText(set, 'Value', '1.3 g', 'Value');
  describe(set, '인스펙터 한 줄 (높이 32, 키 44 C1 text/secondary + 사이 8). Control: Text(값 B4 오른쪽) · Color(Color Picker 견본) · Number(Drag Value) · Vector(X Y Z Drag Value) · Select · Slider(Drag Value 72 + Slider). 안쪽 컨트롤은 노출 인스턴스.');
  await caption(panel, 'Property Row: Control (Text · Color · Number · Vector · Select · Slider) | Key · Value(Text)   ·   폭은 늘려 쓴다 (패널 안쪽 폭)');

  const spec = await group(f, 'spec', false);
  await table(spec, [['Component', 180], ['Properties', 380], ['Tokens', 360]], [
    ['Doc Tab', 'State · Label · Close', 'bg/surface-2 + border/subtle (Active), state/hover, radius/md'],
    ['Title Bar', 'Tabs', 'bg/sidebar, border/subtle, 높이 40 · 로고 칸 56'],
    ['Panel Header', 'Title · Meta · Show meta · Action', 'layout/header 48, S2, C1 text/tertiary, border/subtle'],
    ['Section Header', 'Label · Action', 'LABEL text/secondary, 높이 28'],
    ['Property Row', 'Control · Key · Value', 'C1 text/secondary (키 44), B4 text/primary, Drag Value sm · Select · Slider · Color Picker'],
  ]);
  return f;
}

async function build9() {
  cleanupStrays();
  await loadMaps();
  for (const need of ['Icon Button', 'Drag Value', 'Select', 'Slider', 'Color Picker']) if (!setOf(need)) throw new Error(need + ' 세트가 없습니다. 앞 단계를 먼저 만드세요.');
  STAGE = figma.createFrame();
  STAGE.name = '__ultima_staging'; STAGE.fills = []; STAGE.resize(10, 10);
  section.appendChild(STAGE); STAGE.x = 63; STAGE.y = 53;
  currentStep = 'APP CHROME';
  figma.notify('APP CHROME 만드는 중…');
  const fr = await buildAppChrome();
  log.push(currentStep + ' 완료');
  currentStep = null;
  STAGE.remove(); STAGE = null;
  await normalizeIconStrokes([fr]);
  const sets = fr.findAll((n) => n.type === 'COMPONENT_SET');
  const singles = fr.findAll((n) => n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET');
  log.push(`9단계: 컴포넌트 세트 ${sets.length}개 · variant ${sets.reduce((a, s) => a + s.children.length, 0)}개 + 조합 컴포넌트 ${singles.length}개`);
  relocate();
}

// command: 'build' | 'build3' … 'build9' | 'fill' | 'button-bg' | 'usability' | 'icons' | 'relocate'. 성공하면 log 배열, 실패하면 정리 후 단계 정보를 붙여 throw.
// ================================================================ 입력 Fill 끄기 — 입력 세트마다 Fill(Boolean)
// 칸 채우기(bg/field · state/hover)를 Background 레이어로 옮기고 Fill에 묶는다. 끄면 어느 상태에서도 테두리만
// (웹 filled={false} · 러스트 .filled(false)). 빌드 단계 뒤에 매번 돌고, 여러 번 돌려도 같다
const FILL_SETS = ['Input', 'Textarea', 'Select', 'Search Input', 'Select Menu', 'Combobox', 'Multi Select', 'Tag Input', 'Number Stepper',
  'Date Picker', 'Drag Value', 'Color Picker', 'Input Group', 'Password Input', 'OTP Input', 'Inline Edit'];
async function fieldFill() {
  const own = (v) => [v, ...v.findAll((n) => { for (let p = n.parent; p && p !== v; p = p.parent) if (p.type === 'INSTANCE') return false; return n.type !== 'INSTANCE'; })];
  for (const name of FILL_SETS) {
    const set = section.findOne((n) => n.type === 'COMPONENT_SET' && n.name === name);
    if (!set) continue;
    let key = Object.keys(set.componentPropertyDefinitions).find((k) => k.startsWith('Fill#'));
    let moved = 0;
    for (const v of set.children) {
      // 칸 = 'Field' 프레임 · OTP 'Cell n' · Search Input은 변형 자체
      const boxes = own(v).filter((n) => (n.type === 'FRAME' || n === v) && (n.name === 'Field' || /^Cell \d+$/.test(n.name) || (name === 'Search Input' && n === v)));
      for (const box of boxes) {
        const bg = box.findChild((n) => n.name === 'Background');
        if (bg) { insetBg(bg, box); if (key) bg.componentPropertyReferences = { visible: key }; continue; }
        if (box.fills === figma.mixed || !box.fills.length) continue;
        if (!key) key = set.addComponentProperty('Fill', 'BOOLEAN', true);
        const r = figma.createRectangle(); r.name = 'Background';
        box.insertChild(0, r); insetBg(r, box);
        r.fills = box.fills; box.fills = [];
        r.componentPropertyReferences = { visible: key };
        moved++;
      }
    }
    if (moved) log.push(`${name}: Fill ${moved}칸`);
  }
}

// ================================================================ 버튼 배경 — Secondary Background(Boolean) · Soft 변형
// Secondary: 기본 채우기 없음(테두리만), hover/pressed = state 색. 쉬는 상태(Default · Focus · Disabled)에만 Background 레이어
// (bg/surface-2)를 두고 Background에 묶는다 — 켜고 레이어 채우기를 덮어쓰면 그 색 (웹 background · Rust .background()).
// Soft(Button만): 테두리 없이 Background 레이어(bg/surface-3)가 늘 보이고, hover/pressed는 그 위에 State 레이어
// (text/primary 6% · 12%) — 레이어 채우기를 바꾸면 모든 상태가 그 색 기준 (웹 color-mix · Rust lerp와 같음).
// 빌드 단계 뒤에 매번 돌고, 여러 번 돌려도 같다. 기존 파일에 Soft가 없으면 만들어 넣는다
const BTN_BG = { Button: { Hover: 'state/hover', Pressed: 'state/pressed' }, 'Icon Button': { Hover: 'state/hover', Selected: 'state/selected' } };
const SOFT_TINT = { Hover: 0.06, Pressed: 0.12 };
// 버튼의 채우기 레이어는 모서리 없이 꽉 채우고, 모양은 변형 프레임이 clip으로 정한다 (clip을 켜면 테두리가 자식 위에 그려진다).
// 그래서 묶음에서 바깥 프레임 모서리만 덮어쓰면 되고, 변형을 바꿔도(덮어쓰기가 유지되는 건 바깥 프레임뿐) 모양이 깨지지 않는다
function bgLayer(v, name, index) {
  let r = v.findChild((x) => x.name === name);
  if (!r) { r = figma.createRectangle(); r.name = name; v.insertChild(index, r); }
  v.clipsContent = true;
  r.layoutPositioning = 'ABSOLUTE';
  r.x = 0; r.y = 0; r.resize(v.width, v.height);
  r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  for (const k of CORNERS) { if (r.boundVariables && r.boundVariables[k]) r.setBoundVariable(k, null); r[k] = 0; }
  return r;
}
function boundTo(r, v) { const f0 = r.fills[0]; return f0 && f0.boundVariables && f0.boundVariables.color && f0.boundVariables.color.id === v.id; }
async function addSoft(set) {
  if (set.children.some((v) => v.name.includes('Variant=Soft'))) return;
  const keys = Object.keys(set.componentPropertyDefinitions);
  const key = (p) => keys.find((k) => k.startsWith(p + '#'));
  for (const sk of Object.keys(BTN_SIZE)) for (const st of BTN_STATES) {
    const c = await buttonCell('Soft', sk, st);
    set.appendChild(c);
    for (const [prop, node, field] of [['Label', 'Label', 'characters'], ['Leading icon', 'Leading icon', 'visible'], ['Trailing icon', 'Trailing icon', 'visible']]) {
      const k = key(prop), n = c.findChild((x) => x.name === node);
      if (k && n) n.componentPropertyReferences = { [field]: k };
    }
  }
  layoutGrid(set, btnGrid(set));
  const cap = set.parent.findOne((n) => n.type === 'TEXT' && n.characters.startsWith('Variant (Primary'));
  if (cap) { await figma.loadFontAsync(cap.fontName); cap.characters = BTN_CAPTION; }
  log.push('Button: Soft 15개');
}
// 묶음 안 버튼 모서리: 바깥만 radius, 안쪽 0. 버튼 안 Background · State 레이어도 같이 (인스턴스 모서리 덮어쓰기는 자식까지 안 내려가서)
function groupCorners(i, first, last) {
  const r = i.mainComponent.topLeftRadius;
  const set = (n, rr) => {
    n.topLeftRadius = first ? rr : 0; n.bottomLeftRadius = first ? rr : 0;
    n.topRightRadius = last ? rr : 0; n.bottomRightRadius = last ? rr : 0;
  };
  set(i, r);
  for (const ch of i.children) if (ch.name === 'Background' || ch.name === 'State') set(ch, 0); // 예전 덮어쓰기 정리 — 모양은 clip이
}
// Button Group = Style 변형 세트 (Secondary · Soft · Ghost). Secondary는 맞닿은 테두리를 겹치고(-1), 테두리 없는 Soft · Ghost는
// 겹치면 한 덩어리 · 반투명 색은 겹친 줄이 진해지므로 1px 띄워 바탕이 구분선 (웹 .ult-button-group 규칙 · Rust button_group_with와 같음).
// Figma는 이웃에 따라 간격을 못 바꾸니 Style로 고른다 — 한 묶음에 종류를 섞으면 인스턴스의 간격(Spacing)을 1로.
// 예전 단일 컴포넌트(Button Group · Button Group · Soft)는 변형으로 합친다 (기존 인스턴스는 그대로 이어진다)
const BG_STYLES = { Secondary: -1, Soft: 1, Ghost: 1 };
async function buttonGroupSet() {
  let set = section.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button Group');
  if (!set) {
    const base = compNamed('Button Group'); if (!base) return;
    const parent = base.parent, at = parent.children.indexOf(base);
    const comps = [];
    for (const st of Object.keys(BG_STYLES)) {
      let c = st === 'Secondary' ? base : compNamed('Button Group · ' + st);
      if (!c) {
        c = base.clone(); parent.appendChild(c);
        for (const i of c.children) if (i.type === 'INSTANCE') i.setProperties({ Variant: st });
      }
      c.name = 'Style=' + st;
      comps.push(c);
    }
    set = figma.combineAsVariants(comps, parent, at);
    set.name = 'Button Group';
    set.fills = []; set.strokes = [{ type: 'SOLID', color: { r: 0.592, g: 0.278, b: 1 } }];
    set.dashPattern = [6, 4]; set.strokeWeight = 1; set.cornerRadius = 8;
    log.push('Button Group: Style 변형 세트로');
  }
  for (const v of set.children) {
    const st = (v.name.match(/Style=(\w+)/) || [])[1];
    if (st in BG_STYLES) v.itemSpacing = BG_STYLES[st];
    const items = v.children.filter((n) => n.type === 'INSTANCE');
    items.forEach((i, k) => groupCorners(i, k === 0, k === items.length - 1));
  }
  layoutGrid(set, set.children.map((node, k) => ({ node, row: k, col: 0 })));
  const cap = set.parent.parent && set.parent.parent.findOne((n) => n.type === 'TEXT' && n.characters.startsWith('Button Group:'));
  const capText = 'Button Group: Style (Secondary · Soft · Ghost) · Item 2~4   ·   Split Button: 업로드 | ⌄ (메뉴)';
  if (cap && cap.characters !== capText) { await figma.loadFontAsync(cap.fontName); cap.characters = capText; }
  set.description = '버튼 묶음 (Style = Secondary · Soft · Ghost). 바깥 모서리만 radius/md. Secondary는 맞닿은 테두리 1px 겹침, Soft · Ghost는 1px 띄워 바탕이 구분선. 종류를 섞으면 인스턴스 간격(Spacing)을 1로. 항목 수는 Item 2~4.';
}

async function buttonBackground() {
  for (const name of Object.keys(BTN_BG)) {
    const set = section.findOne((n) => n.type === 'COMPONENT_SET' && n.name === name);
    if (!set) continue;
    if (name === 'Button') await addSoft(set);
    let key = Object.keys(set.componentPropertyDefinitions).find((k) => k.startsWith('Background#'));
    if (!key) key = set.addComponentProperty('Background', 'BOOLEAN', false);
    describe(set, BTN_DESC[name]);
    for (const v of set.children) v.clipsContent = true;
    let n = 0;
    for (const v of set.children) {
      const st = (v.name.match(/State=([^,]+)/) || [])[1];
      if (/(^|, )Variant=Soft(,|$)/.test(v.name)) {
        fillV(v, null);
        const bg = bgLayer(v, 'Background', 0);
        if (!boundTo(bg, S('bg/surface-3'))) fillV(bg, S('bg/surface-3'));
        const tint = SOFT_TINT[st];
        if (tint) { const r = bgLayer(v, 'State', 1); fillV(r, S('text/primary')); r.opacity = tint; } // 변수에 묶인 채우기는 투명도가 1로 돌아가서 레이어 opacity로
        continue;
      }
      if (!/(^|, )Variant=Secondary(,|$)/.test(v.name)) continue;
      const act = BTN_BG[name][st];
      fillV(v, act ? S(act) : null);
      let bg = v.findChild((x) => x.name === 'Background');
      if (act) { if (bg) bg.remove(); continue; }
      if (!bg) n++;
      bg = bgLayer(v, 'Background', 0);
      const f0 = bg.fills[0];
      if (!f0 || !(f0.boundVariables && f0.boundVariables.color)) fillV(bg, S('bg/surface-2')); // 변수에 안 묶인 채우기도 다시
      bg.componentPropertyReferences = { visible: key };
    }
    if (n) log.push(`${name}: Secondary Background ${n}개`);
  }
}

// ================================================================ 다루기 쉽게 — 글자 속성 · 중첩 인스턴스 노출 · 항목 개수(Item N)
// 조합 컴포넌트를 인스턴스로 꺼냈을 때 속성 패널에서 바로 고치게 한다. 빌드 단계 뒤에 매번 돌고, 여러 번 돌려도 같다
//  1) 같은 이름 글자 레이어에 번호를 붙이고   2) 목록에 숨긴 여분 항목 + Item N(Boolean)   3) 글자 → TEXT 속성   4) 중첩 인스턴스 노출
const compNamed = (name) => section.findOne((n) => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && n.name === name);
const variantsOf = (c) => (c.type === 'COMPONENT_SET' ? c.children : [c]);
const propOf = (c, name) => Object.keys(c.componentPropertyDefinitions).find((k) => k.split('#')[0] === name);

// 같은 이름이 여러 개면 TEXT 속성을 따로 걸 수 없어서 번호를 붙인다
const NUMBER_LAYERS = { 'Error Summary': [['Item', 'Message']], 'Chart Legend': [['Label', 'Label']] };

// 목록: head = 늘 보이는 앞 단위 수, tail = 늘 보이는 뒤 단위 수, pairs = 첫 단위 뒤로 (구분선, 항목) 둘씩 한 단위,
// extra = 숨긴 채로 더 넣을 단위 수 (가운데 마지막 단위를 복제), offset = 이름 번호에서 뺄 앞 단위 수
const ITEM_LISTS = [
  { name: 'Menu', head: 1, extra: 4 },
  { name: 'Context Menu', head: 1, extra: 3 },
  { name: 'Avatar Group', head: 1, extra: 2 },
  { name: 'Segmented Control', head: 2, extra: 3 },
  { name: 'Tab List', head: 1, extra: 3 },
  { name: 'Tree View', head: 1, extra: 4 },
  { name: 'Accordion', head: 1, extra: 3 },
  { name: 'Table', pick: (n) => n.name !== 'Header', head: 1, extra: 5 },
  { name: 'Toggle Group · Single', head: 2, extra: 2 },
  { name: 'Toggle Group · Multiple', head: 2, extra: 2 },
  { name: 'Button Group', head: 1, tail: 1, extra: 2 },                 // 처음 · 끝 모서리는 그대로, 가운데만 늘고 준다
  { name: 'Breadcrumb', head: 1, tail: 1, pairs: true, extra: 2 },     // (Separator, Item) 한 쌍씩
  { name: 'Stepper', head: 1, pairs: true, extra: 2 },                 // (Connector, Step) 한 쌍씩
  { name: 'Error Summary', path: 'Text', head: 1, offset: 1, extra: 2 },
  { name: 'Multi Select', path: 'Field', pick: (n) => n.name === 'Tag', head: 1, extra: 2 },
  { name: 'Tag Input', path: 'Field', pick: (n) => n.name === 'Tag', head: 1, extra: 2 },
];

// 글자 레이어 → TEXT 속성 ([레이어, 속성 이름] 또는 같은 이름). 같은 이름 Boolean이 있으면 'Show …'로 바꾼다
const TEXT_PROPS = {
  Popover: ['Title', 'Body'], Dialog: ['Title', 'Body'], Toast: ['Title', 'Description'], 'Empty State': ['Title', 'Description'],
  Alert: ['Title', 'Description'], Banner: ['Message'], 'Upload Item': ['Name', ['Status', 'Detail']], Dropzone: ['Title', 'Hint'],
  'Command Menu': [['Query', 'Placeholder']], Combobox: ['Value'], 'Tag Input': ['Placeholder'], 'Input Group': [['Addon text', 'Addon label'], 'Value'],
  'Color Picker': ['Hex'], 'Color Picker Panel': ['Hex'], 'Inline Edit': ['Value'], Code: ['Code'], 'Code Block': ['Title'],
  'Timeline Item': ['Actor', 'Title', 'Time'], 'Hover Card': ['Title', 'Subtitle', 'Body', 'Meta'],
  'Error Summary': ['Title', 'Message 1', 'Message 2', 'Message 3', 'Message 4'], 'Form Section': ['Title', 'Description'],
  'Save Bar': ['Message'], Sidebar: ['Title'], Drawer: ['Title'], 'Chart Legend': ['Label 1', 'Label 2'], 'Tree Item': ['Count'],
  Step: ['Number'],
};
// 항목을 켜면 커져야 하는데 높이가 고정이던 것 → 내용에 맞춤 (가로 배치라 세로 = counter 축)
const HUG_HEIGHT = ['Error Summary'];

// 중첩 인스턴스 노출 — 항목 · 버튼 · 입력 같은 내용물. 장식 아이콘(셰브론 · 구분선 · 닫기)은 뺀다
const EXPOSE = ['Menu', 'Context Menu', 'Dropdown Menu', 'Avatar Group', 'Table', 'Segmented Control', 'Tab List', 'Tree View', 'Popover', 'Banner',
  'Command Menu', 'Breadcrumb', 'Sidebar', 'Multi Select', 'Tag Input', 'Accordion', 'Pagination', 'Stepper', 'Form Section', 'Save Bar', 'Window',
  'Menu · Submenu', 'Toggle', 'Toggle Group · Single', 'Toggle Group · Multiple', 'Button Group', 'Split Button', 'Hover Card', 'Slider · 값/눈금', 'Title Bar'];
const ICON_CONTENT = new Set(['Toggle', 'Toggle Group · Single', 'Toggle Group · Multiple']); // 아이콘 자체가 내용인 컴포넌트
const ICON_SETS_NAMES = new Set(['Icon', 'Icon Library']);

function numberLayers() {
  for (const [name, rules] of Object.entries(NUMBER_LAYERS)) {
    const c = compNamed(name); if (!c) continue;
    for (const v of variantsOf(c)) for (const [from, to] of rules) {
      const ts = ownNodes(v, (n) => n.type === 'TEXT' && n.name === from);
      if (ts.length > 1 || from !== to) ts.forEach((t, i) => { t.name = `${to} ${i + 1}`; });
    }
  }
}

// 이름 끝 번호를 늘린다 ('Message 2' + 1 → 'Message 3'); 번호가 없으면 그대로
const bumpName = (name, d) => name.replace(/ (\d+)$/, (_, x) => ' ' + (Number(x) + d));
function itemLists() {
  for (const spec of ITEM_LISTS) {
    const c = compNamed(spec.name); if (!c) continue;
    if (Object.keys(c.componentPropertyDefinitions).some((k) => /^(Item|Separator) \d+#/.test(k))) continue; // 이미 함
    const keys = {};
    for (const v of variantsOf(c)) {
      const box = spec.path ? v.findOne((n) => n.name === spec.path && 'children' in n) : v;
      if (!box) continue;
      const ch = box.children.filter(spec.pick || (() => true));
      const units = [];
      if (spec.pairs) { units.push([ch[0]]); for (let i = 1; i + 1 < ch.length; i += 2) units.push([ch[i], ch[i + 1]]); }
      else for (const n of ch) units.push([n]);
      const head = spec.head || 0, tail = spec.tail || 0;
      const mid = units.slice(head, units.length - tail);
      const tpl = mid.length ? mid[mid.length - 1] : units[head - 1];
      // 여분 단위: 템플릿을 복제해 가운데 끝(꼬리 앞)에 넣는다
      let at = box.children.indexOf((mid.length ? mid[mid.length - 1] : units[head - 1]).slice(-1)[0]) + 1;
      const extras = [];
      for (let e = 0; e < spec.extra; e++) {
        const u = tpl.map((n) => { const x = n.clone(); x.name = bumpName(n.name, e + 1); return x; });
        for (const n of u) box.insertChild(at++, n);
        extras.push(u);
      }
      // 이름 붙이기 · Boolean 묶기 (구분선만 있는 단위는 'Separator n')
      const all = [...units.slice(0, head), ...mid, ...extras, ...units.slice(units.length - tail)];
      let item = 0, sep = 0;
      all.forEach((u, idx) => {
        const isSep = u.length === 1 && /^(Separator|Connector)$/.test(u[0].name);
        const k = isSep ? ++sep : ++item - (spec.offset || 0);
        if (idx < head || idx >= all.length - tail) return;
        const prop = isSep ? `Separator ${k}` : `Item ${k}`;
        if (!keys[prop]) keys[prop] = c.addComponentProperty(prop, 'BOOLEAN', !extras.includes(u));
        for (const n of u) { n.visible = !extras.includes(u); n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences || {}, { visible: keys[prop] }); }
      });
    }
    log.push(`${spec.name}: 항목 ${Object.keys(keys).length}개 토글`);
  }
}

async function textProps() {
  let n = 0;
  for (const [name, list] of Object.entries(TEXT_PROPS)) {
    const c = compNamed(name); if (!c) continue;
    for (const e of list) {
      const [layer, prop] = Array.isArray(e) ? e : [e, e];
      const ex = propOf(c, prop);
      if (ex && c.componentPropertyDefinitions[ex].type === 'TEXT') continue;
      if (ex && c.componentPropertyDefinitions[ex].type !== 'BOOLEAN') throw new Error(`${name}: '${prop}'는 이미 ${c.componentPropertyDefinitions[ex].type} 속성`);
      const nodes = variantsOf(c).flatMap((v) => ownNodes(v, (x) => x.type === 'TEXT' && x.name === layer));
      if (!nodes.length) continue;
      if (ex) c.editComponentProperty(ex, { name: 'Show ' + prop.toLowerCase() }); // Boolean과 이름이 겹치면 Boolean을 'Show …'로
      const key = c.addComponentProperty(prop, 'TEXT', nodes[0].characters);
      for (const t of nodes) t.componentPropertyReferences = Object.assign({}, t.componentPropertyReferences || {}, { characters: key });
      n++;
    }
  }
  if (n) log.push(`글자 속성 ${n}개`);
}

function exposeNested() {
  let n = 0;
  for (const name of EXPOSE) {
    const c = compNamed(name); if (!c) continue;
    for (const v of variantsOf(c)) for (const i of ownNodes(v, (x) => x.type === 'INSTANCE')) {
      if (i.isExposedInstance) continue;
      const main = i.mainComponent, setName = main ? (main.parent.type === 'COMPONENT_SET' ? main.parent.name : main.name) : '';
      if (ICON_SETS_NAMES.has(setName) && !ICON_CONTENT.has(name)) continue;
      try { i.isExposedInstance = true; n++; } catch (e) { /* 노출 못 하는 위치 */ }
    }
  }
  if (n) log.push(`중첩 인스턴스 노출 ${n}개`);
}

// 숨긴 여분 항목은 기본 상태로 (비활성 · 선택된 항목을 복제했으면 State=Default)
function extrasToDefault() {
  for (const spec of ITEM_LISTS) {
    const c = compNamed(spec.name); if (!c) continue;
    const defs = c.componentPropertyDefinitions;
    for (const v of variantsOf(c)) for (const n of ownNodes(v, (x) => x.type === 'INSTANCE' && x.componentPropertyReferences && x.componentPropertyReferences.visible)) {
      const d = defs[n.componentPropertyReferences.visible];
      const st = n.componentProperties.State;
      if (!d || d.defaultValue !== false || !st || st.value === 'Default') continue;
      try { n.setProperties({ State: 'Default' }); } catch (e) { /* Default가 없는 세트 (Step 등) */ }
    }
  }
}

// 태그가 들어가는 칸은 웹처럼 줄바꿈 (flex-wrap) — 셰브론은 오른쪽 위 고정, 입력 글자는 최소 폭 80
const WRAP_FIELDS = ['Multi Select', 'Tag Input'];
function wrapFields() {
  for (const name of WRAP_FIELDS) {
    const c = compNamed(name); if (!c) continue;
    for (const v of variantsOf(c)) {
      const f = v.findOne((n) => n.name === 'Field' && n.type === 'FRAME');
      if (!f) continue;
      f.strokesIncludedInLayout = false; // 높이를 내용에 맞추면 테두리 1px씩이 더해져 34가 되므로 (고정 32일 때와 같게)
      if (f.layoutWrap === 'WRAP') continue;
      const chev = f.findChild((n) => n.name === 'Chevron');
      if (chev) {
        const inset = (f.height - chev.height) / 2;
        f.paddingRight = inset + chev.width + 4; // 웹 padding-right: icon-inset + icon + s-4
        chev.layoutPositioning = 'ABSOLUTE'; chev.x = f.width - inset - chev.width; chev.y = inset;
        chev.constraints = { horizontal: 'MAX', vertical: 'MIN' };
      }
      const sp = f.findChild((n) => n.name === 'Spacer'); if (sp) sp.resize(1, sp.height);
      const ph = f.findChild((n) => n.name === 'Placeholder' && n.type === 'TEXT');
      if (ph) { ph.textTruncation = 'ENDING'; ph.maxLines = 1; ph.resize(80, ph.height); }
      f.layoutWrap = 'WRAP';
      f.setBoundVariable('counterAxisSpacing', G('s-4'));
      f.minHeight = f.height;
      f.counterAxisSizingMode = 'AUTO';
    }
  }
}

async function usability() {
  await buttonGroupSet(); // 항목 토글보다 먼저 — 세트의 변형마다 같은 Item N을 건다
  numberLayers();
  itemLists();
  extrasToDefault();
  wrapFields();
  for (const name of HUG_HEIGHT) { const c = compNamed(name); if (c) for (const v of variantsOf(c)) if (v.layoutMode === 'HORIZONTAL') v.counterAxisSizingMode = 'AUTO'; }
  await textProps();
  exposeNested();
}

async function runUltima(command) {
  try {
    await setup();
    if (command === 'icons') { await normalizeIconStrokes(section.children.filter((c) => c.type === 'FRAME' && !ROW1.includes(c.name))); return log; }
    if (command === 'relocate') { cleanupStrays(); relocate(); return log; }
    if (command === 'build3') { await build3(); await fieldFill(); await usability(); return log; }
    if (command === 'build4') { await build4(); await fieldFill(); await usability(); return log; }
    if (command === 'build5') { await build5(); await fieldFill(); await usability(); return log; }
    if (command === 'build6') { await build6(); await fieldFill(); await usability(); return log; }
    if (command === 'build7') { await build7(); await fieldFill(); await usability(); return log; }
    if (command === 'build8') { await build8(); await fieldFill(); await usability(); return log; }
    if (command === 'build9') { await build9(); await fieldFill(); await usability(); return log; }
    if (command === 'fill') { await fieldFill(); return log; }
    if (command === 'button-bg') { await loadMaps(); await buttonBackground(); relocate(); return log; }
    if (command === 'usability') { if (!(typeof args !== 'undefined' && args && args.noSave)) await figma.saveVersionHistoryAsync('Ultima: 다루기 쉽게 전'); await loadMaps(); await usability(); return log; }
    await build();
    await fieldFill();
    await buttonBackground();
    await usability();
    return log;
  } catch (e) {
    // 실패한 단계의 반쯤 만든 프레임과 임시 프레임을 지워 캔버스에 조각을 남기지 않는다
    try { if (STAGE && !STAGE.removed) STAGE.remove(); } catch (_) { /* noop */ }
    try {
      if (currentStep && section) {
        const half = section.children.find((c) => c.type === 'FRAME' && c.name === currentStep);
        if (half) half.remove();
      }
    } catch (_) { /* noop */ }
    const where = currentStep ? `[${currentStep} 단계] ` : '';
    throw new Error(where + (e && e.message ? e.message : e) + ' — 완료된 것: ' + (log.join(' · ') || '없음'));
  }
}

// 독립 플러그인으로 실행될 때만 자동 실행. Claude Bridge의 run_js로 보낼 때는 args.bridge=true 이고
// 이 파일 끝에 `return await runUltima(args.command);` 를 붙여 보낸다.
if (!(typeof args !== 'undefined' && args && args.bridge)) {
  runUltima(figma.command)
    .then((l) => figma.closePlugin((figma.command === 'relocate' ? '재배치 완료 — ' : 'Ultima 2단계 완료 — ') + l.join(' · ')))
    .catch((e) => { console.error(e); figma.closePlugin('오류 ' + e.message); });
}
