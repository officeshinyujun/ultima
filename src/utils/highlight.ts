// 가벼운 문법 강조 (의존성 없음). 정확한 파서가 아니라 눈으로 읽기 쉽게 칠하는 정도.
// 지원: ts · tsx · js · jsx · json · rust · css · html(xml · svg) · bash(sh · shell) · python
// 색은 CSS(.ult-tok--*)에서 semantic 토큰으로 칠한다. Rust(ultima-egui)의 CodeBlock도 같은 종류 · 같은 색.

export type TokenKind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'function' | 'type' | 'property' | 'tag' | 'punct';
export interface Token { kind: TokenKind; text: string }

// 종류 함수가 null을 돌려주면 이 규칙은 건너뛴다 (before = 바로 앞 글자들)
type Rule = [TokenKind | ((m: string, rest: string, before: string) => TokenKind | null), RegExp];

const JS_KW = new Set(('break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return super switch this throw try typeof var void while with yield async await as interface type enum implements private protected public readonly static declare namespace keyof satisfies abstract get set').split(' '));
const JS_CONST = new Set('true false null undefined NaN Infinity'.split(' '));
const RS_KW = new Set(('as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while').split(' '));
const RS_CONST = new Set('true false None Some Ok Err'.split(' '));
const PY_KW = new Set(('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield').split(' '));
const PY_CONST = new Set('True False None self'.split(' '));
const SH_KW = new Set(('if then else elif fi for in do done while until case esac function return export local readonly declare set unset source alias echo cd exit').split(' '));

const ident = (kw: Set<string>, consts: Set<string>, typeCase: boolean) => (m: string, rest: string): TokenKind => {
  if (kw.has(m)) return 'keyword';
  if (consts.has(m)) return 'number';
  if (/^\s*!?\s*\(/.test(rest) || /^!/.test(rest)) return 'function';
  if (typeCase && /^[A-Z]/.test(m)) return 'type';
  return 'plain';
};

const NUM = /^(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)(?:[a-zA-Z_]\w*)?/;
const PUNCT = /^[{}()[\];,.:<>=+\-*/%!&|^~?@#\\]+/;
const WS = /^\s+/;

const RULES: Record<string, Rule[]> = {
  js: [
    ['comment', /^\/\/[^\n]*/], ['comment', /^\/\*[\s\S]*?(?:\*\/|$)/],
    ['string', /^`(?:\\[\s\S]|[^`\\])*`?/], ['string', /^"(?:\\.|[^"\\\n])*"?/], ['string', /^'(?:\\.|[^'\\\n])*'?/],
    // JSX 태그: 앞이 값 자리일 때만 (Array<string> 같은 제네릭은 제외)
    [(_m, _r, before) => (/[\w$)\]]\s*$/.test(before) ? null : 'tag'), /^<\/?[A-Za-z][\w.]*(?=[\s/>])/],
    ['number', NUM],
    [ident(JS_KW, JS_CONST, true), /^[A-Za-z_$][\w$]*/],
    ['punct', PUNCT],
  ],
  rust: [
    ['comment', /^\/\/[^\n]*/], ['comment', /^\/\*[\s\S]*?(?:\*\/|$)/],
    ['type', /^#!?\[[^\]\n]*\]/],
    ['string', /^b?r#*"[\s\S]*?"#*/], ['string', /^b?"(?:\\[\s\S]|[^"\\])*"?/], ['string', /^b?'(?:\\.|[^'\\\n])'/],
    ['keyword', /^'[a-z_]\w*/],
    ['number', NUM],
    [ident(RS_KW, RS_CONST, true), /^[A-Za-z_]\w*/],
    ['punct', PUNCT],
  ],
  python: [
    ['comment', /^#[^\n]*/],
    ['string', /^[rbfuRBFU]{0,2}("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/], ['string', /^[rbfuRBFU]{0,2}("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/],
    ['type', /^@[\w.]+/],
    ['number', NUM],
    [ident(PY_KW, PY_CONST, true), /^[A-Za-z_]\w*/],
    ['punct', PUNCT],
  ],
  bash: [
    ['comment', /^#[^\n]*/],
    ['string', /^"(?:\\.|[^"\\])*"?/], ['string', /^'[^']*'?/],
    ['property', /^\$(?:\{[^}\n]*\}|[A-Za-z_]\w*|[@#?$!*\d-])/],
    ['number', /^\d+\b/],
    ['property', /^--?[A-Za-z][\w-]*/],
    [(m) => (SH_KW.has(m) ? 'keyword' : 'plain'), /^[A-Za-z_][\w.-]*/],
    ['punct', /^[|&;<>(){}[\]=\\]+/],
  ],
  css: [
    ['comment', /^\/\*[\s\S]*?(?:\*\/|$)/],
    ['string', /^"(?:\\.|[^"\\\n])*"?/], ['string', /^'(?:\\.|[^'\\\n])*'?/],
    ['keyword', /^@[\w-]+/],
    ['property', /^--?[A-Za-z][\w-]*(?=\s*:)/],
    ['property', /^[A-Za-z-]+(?=\s*:[^:])/],
    ['number', /^#[\da-fA-F]{3,8}\b/], ['number', /^-?\d*\.?\d+(?:%|[a-zA-Z]+)?/],
    ['function', /^[A-Za-z-]+(?=\()/],
    ['type', /^[.#:]{1,2}[A-Za-z_-][\w-]*/],
    ['plain', /^[A-Za-z_-][\w-]*/],
    ['punct', /^[{}();,:>+~*=[\]!]+/],
  ],
  html: [
    ['comment', /^<!--[\s\S]*?(?:-->|$)/],
    ['tag', /^<\/?[A-Za-z][\w:-]*/], ['tag', /^\/?>/],
    ['property', /^[A-Za-z_:@][\w:.-]*(?==)/],
    ['string', /^"[^"]*"?/], ['string', /^'[^']*'?/],
    ['plain', /^[^<"'\s=/>]+/],
    ['punct', /^[=/]/],
  ],
  json: [
    ['property', /^"(?:\\.|[^"\\\n])*"(?=\s*:)/],
    ['string', /^"(?:\\.|[^"\\\n])*"?/],
    ['number', /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/], ['number', /^(?:true|false|null)\b/],
    ['punct', /^[{}[\],:]/],
  ],
};
const ALIAS: Record<string, string> = {
  ts: 'js', tsx: 'js', js: 'js', jsx: 'js', javascript: 'js', typescript: 'js', mjs: 'js',
  rust: 'rust', rs: 'rust', python: 'python', py: 'python', bash: 'bash', sh: 'bash', shell: 'bash', zsh: 'bash',
  css: 'css', scss: 'css', html: 'html', xml: 'html', svg: 'html', json: 'json', jsonc: 'json',
};

/** 지원하는 언어인지 */
export function isHighlightable(lang?: string): boolean { return Boolean(lang && ALIAS[lang.toLowerCase()]); }

/** 코드 → 줄별 토큰. 모르는 언어면 줄마다 plain 하나 */
export function highlight(code: string, lang?: string): Token[][] {
  const rules = lang ? RULES[ALIAS[lang.toLowerCase()] ?? ''] : undefined;
  const flat: Token[] = [];
  const push = (kind: TokenKind, text: string) => {
    const last = flat[flat.length - 1];
    if (last && last.kind === kind) last.text += text; else flat.push({ kind, text });
  };
  if (!rules) push('plain', code);
  else {
    let i = 0;
    while (i < code.length) {
      const rest = code.slice(i);
      const ws = WS.exec(rest);
      if (ws) { push('plain', ws[0]); i += ws[0].length; continue; }
      let hit = false;
      for (const [kind, re] of rules) {
        const m = re.exec(rest);
        if (!m || !m[0]) continue;
        const k = typeof kind === 'function' ? kind(m[0], rest.slice(m[0].length), code.slice(Math.max(0, i - 40), i)) : kind;
        if (k === null) continue;
        push(k, m[0]);
        i += m[0].length; hit = true; break;
      }
      if (!hit) { push('plain', code[i]); i++; }
    }
  }
  // 줄로 나누기 (여러 줄 주석 · 문자열도 줄마다 같은 종류로)
  const lines: Token[][] = [[]];
  for (const t of flat) {
    const parts = t.text.split('\n');
    parts.forEach((p, k) => {
      if (k > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ kind: t.kind, text: p });
    });
  }
  return lines;
}
