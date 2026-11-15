// Rust(egui) 패키지 자산을 맞춰 넣는다 — `npm run tokens`가 같이 부른다.
//  1) Wanted Sans OTF (Regular · Medium · SemiBold) → rust/ultima-egui/assets/fonts   (OFL-1.1)
//  2) lucide 아이콘 폰트 → rust/ultima-egui/assets/lucide.ttf                          (ISC)
//  3) 아이콘 코드포인트 → rust/ultima-egui/src/icons.rs (`icons::CHECK` 같은 char 상수)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CRATE = path.join(ROOT, 'rust/ultima-egui');
const NM = path.join(ROOT, 'node_modules');

if (!fs.existsSync(path.join(CRATE, 'Cargo.toml'))) {
  console.log('rust(egui): ./rust 없음 — 건너뜀 (git clone https://github.com/officeshinyujun/ultima-rust rust)');
  process.exit(0);
}

fs.mkdirSync(path.join(CRATE, 'assets/fonts'), { recursive: true });
fs.mkdirSync(path.join(CRATE, 'src'), { recursive: true });
for (const w of ['Regular', 'Medium', 'SemiBold']) {
  fs.copyFileSync(path.join(NM, `wanted-sans/fonts/otf/WantedSans-${w}.otf`), path.join(CRATE, `assets/fonts/WantedSans-${w}.otf`));
}
fs.copyFileSync(path.join(NM, 'wanted-sans/fonts/OFL.txt'), path.join(CRATE, 'assets/fonts/OFL.txt'));
fs.copyFileSync(path.join(NM, 'lucide-static/font/lucide.ttf'), path.join(CRATE, 'assets/lucide.ttf'));
fs.copyFileSync(path.join(NM, 'lucide-static/LICENSE'), path.join(CRATE, 'assets/LUCIDE-LICENSE'));

const info = JSON.parse(fs.readFileSync(path.join(NM, 'lucide-static/font/info.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(NM, 'lucide-static/package.json'), 'utf8'));
const up = (s) => s.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^(\d)/, '_$1');
const lines = [
  '// 자동 생성 — npm run tokens (scripts/sync-rust.mjs). lucide 아이콘 폰트 코드포인트 (ISC, https://lucide.dev)',
  '//! lucide 아이콘 (char 상수). [`crate::icon`]으로 크기 · 색을 정해 그린다.',
  '#![allow(missing_docs)]',
  '',
  `/// lucide-static 버전`,
  `pub const LUCIDE_VERSION: &str = "${pkg.version}";`,
];
const seen = new Set();
for (const [name, v] of Object.entries(info)) {
  const id = up(name);
  if (seen.has(id)) continue;
  seen.add(id);
  lines.push(`/// \`${name}\``);
  lines.push(`pub const ${id}: char = '\\u{${v.encodedCode.replace('\\', '')}}';`);
}
fs.writeFileSync(path.join(CRATE, 'src/icons.rs'), lines.join('\n') + '\n');
console.log(`rust(egui): fonts 3 · lucide ${seen.size} icons`);
