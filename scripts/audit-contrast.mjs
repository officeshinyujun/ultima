// tokens/figma-export.json 의 semantic 토큰으로 WCAG 대비를 검사한다. npm run audit:contrast
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens/figma-export.json'), 'utf8'));
const C = src.collections;
const LIB = { 'Surface Color/surface-white': '#ffffff' };
const prim = {};
for (const col of ['lefa-colors', 'ultima-colors']) for (const v of C[col] ?? []) if (!v.alias) prim[`${col}:${v.name}`] = v.value;
const resolve = (v) => (v.alias ? prim[`${v.aliasCollection}:${v.alias}`] ?? LIB[v.alias] ?? v.value : v.value);
const theme = (col) => Object.fromEntries(C[col].map((v) => [v.name.replace('color/', ''), resolve(v)]));
const T = { dark: theme('ultima-semantic'), light: theme('ultima-semantic-light') };

// 반투명(#rrggbbaa)은 아래 색에 합성해서 잰다 (alpha/* 틴트)
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const over = (top, under) => {
  if (!top || top.length <= 7) return top;
  const a = parseInt(top.slice(7, 9), 16) / 255, t = rgb(top), u = rgb(under);
  return '#' + t.map((x, i) => Math.round((x * a + u[i] * (1 - a)) * 255).toString(16).padStart(2, '0')).join('');
};
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [전경, 배경, 최소 대비, 설명]
const PAIRS = [
  ['text/primary', 'bg/canvas', 4.5, '본문'], ['text/primary', 'bg/surface-2', 4.5, '본문 (떠 있는 면)'],
  ['text/secondary', 'bg/canvas', 4.5, '보조 글자'], ['text/secondary', 'bg/surface-1', 4.5, '보조 글자 (카드 · 표)'], ['text/secondary', 'bg/sidebar', 4.5, '보조 글자 (사이드바)'], ['text/tertiary', 'bg/sidebar', 3, '트리 개수 (사이드바)'], ['text/secondary', 'state/selected', 4.5, '선택된 행의 보조 글자'], ['text/secondary', 'bg/surface-3', 4.5, '보조 글자 (선택된 행)'],
  ['text/tertiary', 'bg/canvas', 3, '3차 글자 (메타 · 플레이스홀더, 큰 정보 아님)'], ['text/tertiary', 'bg/field', 3, '플레이스홀더'],
  ['icon/secondary', 'bg/surface-1', 3, '보조 아이콘'], ['icon/secondary', 'state/selected', 3, '보조 아이콘 (선택된 행)'],
  ['text/on-action', 'action/primary', 4.5, 'Primary 버튼'], ['text/on-action', 'action/primary-hover', 4.5, 'Primary hover'], ['text/on-action', 'action/primary-pressed', 4.5, 'Primary pressed'],
  ['text/on-danger', 'action/danger', 4.5, 'Danger 버튼'], ['text/on-danger', 'action/danger-hover', 4.5, 'Danger hover'], ['text/on-danger', 'action/danger-pressed', 4.5, 'Danger pressed'],
  ['brand/fg', 'bg/canvas', 4.5, '브랜드 글자'], ['brand/fg', 'bg/surface-2', 4.5, '브랜드 글자 (떠 있는 면)'], ['brand/fg', 'brand/bg', 4.5, '칩 · 태그 · 배지'], ['brand/fg', 'brand/tint', 4.5, '브랜드 틴트 위 글자'],
  ['feedback/success', 'feedback/success-bg', 4.5, 'Success 태그'], ['feedback/warning', 'feedback/warning-bg', 4.5, 'Warning 태그'],
  ['feedback/danger', 'feedback/danger-bg', 4.5, 'Danger 태그 · 배지'], ['feedback/info', 'feedback/info-bg', 4.5, 'Info 태그'],
  ['feedback/success', 'bg/canvas', 4.5, 'Success 글자'], ['feedback/warning', 'bg/canvas', 4.5, 'Warning 글자'], ['feedback/danger', 'bg/canvas', 4.5, 'Danger 글자 · 오류 메시지'], ['feedback/info', 'bg/canvas', 4.5, 'Info 글자'],
  ['bg/canvas', 'text/primary', 4.5, 'Tooltip (반전)'],
  ['border/focus', 'bg/canvas', 3, '포커스 링'], ['border/focus', 'bg/surface-2', 3, '포커스 링 (떠 있는 면)'],
  ['border/strong', 'bg/field', 3, 'Checkbox · Radio 테두리'], ['control/track-off', 'bg/canvas', 3, 'Switch 꺼진 트랙'], ['control/knob', 'control/track-off', 3, 'Switch 노브'],
  ['text/on-action', 'action/primary', 3, '켜진 Checkbox 체크 · Radio 점'],
  // 입력 테두리는 장식 수준 (입력칸은 바탕 · 글자 · 포커스로도 구분). 2026-11-27 여러 컨트롤이 모일 때 튀지 않게 1.5 → 1.3
  ['border/default', 'bg/field', 1.3, '입력 테두리 (참고: 장식 수준)'], ['border/hover', 'bg/field', 1.8, '입력 hover 테두리 (default보다 분명히)'],
  // 면 · 상태가 서로 보이는지 (장식 수준). 다크 끝은 대비가 눌리니 라이트와 같은 정도(≈1.1)를 기준으로.
  // 2026-11-28 sidebar 15 · hover 21(1.05)에서는 hover가 안 보여 모든 컨트롤이 테두리로만 구분됐다 → black/75 · 65 · 55 추가
  ['bg/sidebar', 'bg/canvas', 1.06, '사이드바 · 캔버스 경계'], ['state/hover', 'bg/sidebar', 1.08, '사이드바 행 hover'],
  ['state/hover-raised', 'bg/surface-2', 1.08, '떠 있는 면 안 hover'], ['state/selected', 'state/hover', 1.04, '선택 · hover 구분'],
];

const override = JSON.parse(process.argv[2] || '{}'); // {"dark":{"brand/fg":"#..."}} 로 후보 비교
const fails = [];
for (const th of ['dark', 'light']) {
  const t = { ...T[th], ...(override[th] || {}) };
  console.log(`\n── ${th}`);
  for (const [fg, bg, min, what] of PAIRS) {
    const bgc = over(t[bg], t['bg/canvas']);       // 반투명 배경은 canvas 위에
    const r = ratio(over(t[fg], bgc), bgc);
    const ok = r >= min;
    if (!ok) fails.push(`${th} ${fg} on ${bg}`);
    console.log(`${ok ? '✓' : '✗'} ${r.toFixed(2).padStart(5)} (≥${min})  ${fg} ${t[fg]} / ${bg} ${t[bg]}  — ${what}`);
  }
}
console.log(`\n${fails.length ? '실패 ' + fails.length + '개: ' + fails.join(', ') : '모두 통과'}`);
process.exitCode = fails.length ? 1 : 0;
