// Claude Bridge run_js 로 실행: Figma의 Ultima 토큰(변수 · 텍스트 스타일 · 그림자)을 JSON으로 돌려준다.
const COLS = ['lefa-colors', 'ultima-colors', 'spacing', 'ultima-foundation', 'ultima-semantic', 'ultima-semantic-light'];
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const byId = new Map(vars.map((v) => [v.id, v]));
const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('') + (c.a !== undefined && c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, '0') : '');
async function describe(val) {
  if (val && typeof val === 'object' && val.type === 'VARIABLE_ALIAS') {
    let t = byId.get(val.id);
    if (!t) { try { t = await figma.variables.getVariableByIdAsync(val.id); } catch (e) { t = null; } }
    if (!t) return { alias: null };
    const tc = cols.find((c) => c.id === t.variableCollectionId);
    const out = { alias: t.name, aliasCollection: tc ? tc.name : 'library' };
    if (!tc) { // 라이브러리 변수: 첫 모드 값을 풀어서 저장
      const m = Object.keys(t.valuesByMode)[0];
      const rv = t.valuesByMode[m];
      out.value = rv && typeof rv === 'object' && 'r' in rv ? hex(rv) : rv;
    }
    return out;
  }
  if (val && typeof val === 'object' && 'r' in val) return { value: hex(val) };
  return { value: val };
}
const out = { exportedAt: new Date().toISOString(), collections: {}, textStyles: [], effectStyles: [] };
for (const name of COLS) {
  const c = cols.find((x) => x.name === name);
  if (!c) continue;
  const mode = c.modes[0].modeId;
  const list = [];
  for (const id of c.variableIds) {
    const v = byId.get(id);
    list.push(Object.assign({ name: v.name, type: v.resolvedType, web: v.codeSyntax && v.codeSyntax.WEB || null }, await describe(v.valuesByMode[mode])));
  }
  out.collections[name] = list;
}
for (const s of await figma.getLocalTextStylesAsync()) {
  if (!/^(Text Font|Button Font)\//.test(s.name)) continue;
  out.textStyles.push({ name: s.name, family: s.fontName.family, style: s.fontName.style, size: s.fontSize,
    lineHeight: s.lineHeight.unit === 'PIXELS' ? s.lineHeight.value : null, letterSpacing: s.letterSpacing,
    textCase: s.textCase });
}
for (const s of await figma.getLocalEffectStylesAsync()) {
  out.effectStyles.push({ name: s.name, effects: s.effects.filter((e) => e.type === 'DROP_SHADOW').map((e) => ({ x: e.offset.x, y: e.offset.y, blur: e.radius, spread: e.spread || 0, color: hex(e.color) })) });
}
return out;
