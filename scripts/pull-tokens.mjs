// Figma에서 토큰을 다시 받아 tokens/figma-export.json 을 갱신한다.
// 준비: Claude Bridge 서버(node bridge.mjs)가 떠 있고, Figma에서 mypj_v2 파일 + Claude Bridge 플러그인이 실행 중일 것.
// 브리지 위치는 FIGMA_BRIDGE_DIR 로 바꿀 수 있다 (기본 ~/projects/figma-claude-bridge).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BRIDGE = process.env.FIGMA_BRIDGE_DIR || path.join(os.homedir(), 'projects/figma-claude-bridge');
const IN = path.join(BRIDGE, 'queue/in');
const OUT = path.join(BRIDGE, 'queue/out');
if (!fs.existsSync(IN)) throw new Error('브리지 큐를 찾을 수 없습니다: ' + IN);

const id = `${Date.now()}-${process.pid}-tokens`;
const code = fs.readFileSync(path.join(ROOT, 'scripts/figma/export-tokens.js'), 'utf8');
const tmp = path.join(IN, `.${id}.tmp`);
fs.writeFileSync(tmp, JSON.stringify({ id, cmd: 'run_js', args: { code, args: {} } }));
fs.renameSync(tmp, path.join(IN, `${id}.json`));

const outFile = path.join(OUT, `${id}.json`);
const deadline = Date.now() + 60_000;
while (Date.now() < deadline) {
  if (fs.existsSync(outFile) && fs.statSync(outFile).size > 0) {
    const res = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    if (!res.ok) throw new Error('Figma 오류: ' + res.error);
    fs.writeFileSync(path.join(ROOT, 'tokens/figma-export.json'), JSON.stringify(res.data, null, 2));
    console.log('tokens/figma-export.json 갱신 —', Object.entries(res.data.collections).map(([k, v]) => `${k} ${v.length}`).join(', '));
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 200));
}
throw new Error('시간 초과: Figma에서 Claude Bridge 플러그인이 실행 중인지, bridge.mjs가 떠 있는지 확인하세요.');
