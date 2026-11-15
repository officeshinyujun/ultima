import { useState } from 'react';
import { Button, Card, Inline, Stack, Text, tokens } from '@ultima/ds';

const groupBy = <T,>(list: readonly T[], key: (t: T) => string) => {
  const m = new Map<string, T[]>();
  for (const x of list) { const k = key(x); m.set(k, [...(m.get(k) ?? []), x]); }
  return [...m.entries()];
};

export function ColorsPage() {
  return (
    <Stack gap={32}>
      <section>
        <h2 className="docs-h2" id="semantic">Semantic</h2>
        <Text tone="secondary">컴포넌트가 쓰는 이름. 오른쪽 위 테마 버튼으로 바꾸면 같은 이름이 다른 값을 가리켜요.</Text>
        {groupBy(tokens.semantic, (t) => t.name.split('/')[1]).map(([g, list]) => (
          <div key={g} className="docs-token-group">
            <Text variant="label" tone="tertiary">{g}</Text>
            <div className="docs-token-grid">
              {list.map((t) => (
                <div key={t.name} className="docs-token">
                  <span className="docs-token__swatch" style={{ background: `var(${t.css})` }} />
                  <span className="docs-token__name">{t.css}</span>
                  <span className="docs-token__meta">dark {t.dark} · light {t.light}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2 className="docs-h2" id="primitives">Primitives · lefa-colors</h2>
        {groupBy(tokens.primitives, (t) => t.name.split('/')[0]).map(([g, list]) => (
          <div key={g} className="docs-token-group">
            <Text variant="label" tone="tertiary">{g}</Text>
            <div className="docs-ramp">
              {list.map((t) => <span key={t.name} title={`${t.css} ${t.value}`} style={{ background: t.value }}><em>{t.name.split('/')[1]}</em></span>)}
            </div>
          </div>
        ))}
      </section>
    </Stack>
  );
}

export function TypographyPage() {
  const text = tokens.type.filter((t) => !t.key.startsWith('button'));
  return (
    <section>
      <h2 className="docs-h2" id="scale">Text Font</h2>
      <div className="docs-type-list">
        {text.map((t) => (
          <div key={t.key} className="docs-type-row">
            <span style={{ fontSize: t.size, lineHeight: `${t.line}px`, fontWeight: t.weight, textTransform: t.upper ? 'uppercase' : undefined }}>
              {t.name.replace('Text Font/', '')} 지식을 정리하는 공간
            </span>
            <code>{t.size}/{t.line} · {t.weight} · --type-{t.key}-*</code>
          </div>
        ))}
      </div>
      <h2 className="docs-h2" id="button-font">Button Font</h2>
      <Text tone="secondary">버튼 라벨 전용. 기본 Button은 Medium/Medium(14/20), sm은 Medium/Small(12/16).</Text>
    </section>
  );
}

export function RadiusPage() {
  const radius = tokens.foundation.filter((t) => t.name.startsWith('radius/') && t.name !== 'radius/none');
  return (
    <Stack gap={32}>
      <section>
        <h2 className="docs-h2" id="radius">Radius</h2>
        <Inline gap={16} wrap align="end">
          {radius.map((t) => (
            <Stack key={t.name} gap={6} align="center">
              <span className="docs-radius-box" style={{ borderRadius: `var(${t.css})` }} />
              <Text variant="c2" tone="secondary">{t.name.split('/')[1]} · {t.value}</Text>
            </Stack>
          ))}
        </Inline>
      </section>
      <section>
        <h2 className="docs-h2" id="nested">겹치는 모서리</h2>
        <Text tone="secondary">바깥 radius/lg 12 − 안쪽 패딩 4 = 안쪽 radius/md 8.</Text>
        <div className="docs-segment"><span data-on>Folders</span><span>Tags</span></div>
      </section>
      <section>
        <h2 className="docs-h2" id="border">Border</h2>
        <Inline gap={16} wrap>
          {['subtle', 'default', 'strong', 'focus'].map((b) => (
            <Stack key={b} gap={6}>
              <span className="docs-border-box" style={{ border: `var(--border-width-${b === 'focus' ? 'strong' : 'default'}) solid var(--color-border-${b})` }} />
              <Text variant="c2" tone="secondary">--color-border-{b}</Text>
            </Stack>
          ))}
        </Inline>
      </section>
    </Stack>
  );
}

export function ElevationPage() {
  const levels = [
    { n: 0, bg: '--color-bg-surface-1', border: '--color-border-subtle', shadow: 'none', use: '카드 · 사이드바 · 테이블' },
    { n: 1, bg: '--color-bg-surface-3', border: 'transparent', shadow: 'var(--shadow-100)', use: '세그먼트 선택 탭' },
    { n: 2, bg: '--color-bg-surface-2', border: '--color-border-default', shadow: 'var(--shadow-400)', use: '드롭다운 · 팝오버' },
    { n: 3, bg: '--color-bg-surface-2', border: '--color-border-subtle', shadow: 'var(--shadow-700)', use: '모달 · 다이얼로그' },
  ];
  return (
    <section>
      <h2 className="docs-h2" id="levels">Levels</h2>
      <div className="docs-elev-grid">
        {levels.map((l) => (
          <div key={l.n} className="docs-elev" style={{ background: `var(${l.bg})`, borderColor: l.border.startsWith('--') ? `var(${l.border})` : l.border, boxShadow: l.shadow }}>
            <Text variant="b4">Level {l.n}</Text>
            <Text variant="c1" tone="secondary">{l.use}</Text>
          </div>
        ))}
      </div>
      <h2 className="docs-h2" id="shadows">Shadow/100 ~ 800</h2>
      <div className="docs-elev-grid">
        {tokens.shadows.map((s) => <div key={s} className="docs-shadow" style={{ boxShadow: `var(--shadow-${s})` }}><Text variant="c2">--shadow-{s}</Text></div>)}
      </div>
    </section>
  );
}

export function SpacingPage() {
  const size = tokens.foundation.filter((t) => t.name.startsWith('size/') || t.name.startsWith('layout/'));
  return (
    <Stack gap={32}>
      <section>
        <h2 className="docs-h2" id="spacing">Spacing</h2>
        <Stack gap={6}>
          {tokens.spacing.map((s) => (
            <Inline key={s.name} gap={12}>
              <code className="docs-code-inline" style={{ width: 64 }}>{s.css}</code>
              <span className="docs-space-bar" style={{ width: `var(${s.css})` }} />
              <Text variant="c1" tone="secondary">{s.value}px</Text>
            </Inline>
          ))}
        </Stack>
      </section>
      <section>
        <h2 className="docs-h2" id="size">Size · Layout</h2>
        <table className="docs-props">
          <thead><tr><th>토큰</th><th>값</th></tr></thead>
          <tbody>{size.map((t) => <tr key={t.name}><td><code>{t.css}</code></td><td>{t.value}</td></tr>)}</tbody>
        </table>
      </section>
    </Stack>
  );
}

export function MotionPage() {
  const [on, setOn] = useState(false);
  return (
    <section>
      <h2 className="docs-h2" id="duration">Duration · Easing</h2>
      <Card>
        <Stack gap={12}>
          {(['fast', 'base', 'slow'] as const).map((d) => (
            <div key={d} className="docs-motion-track">
              <span className="docs-motion-ball" style={{ transform: on ? 'translateX(calc(100% * 0 + 240px))' : 'none', transitionDuration: `var(--motion-duration-${d})` }} />
              <Text variant="c2" tone="secondary">--motion-duration-{d}</Text>
            </div>
          ))}
          <Inline><Button size="sm" variant="secondary" onClick={() => setOn((v) => !v)}>재생</Button></Inline>
        </Stack>
      </Card>
      <Text tone="secondary" style={{ marginTop: 12 }}>--motion-easing-standard: cubic-bezier(0.2, 0, 0, 1) · --motion-easing-exit: cubic-bezier(0.4, 0, 1, 1). prefers-reduced-motion이면 전환을 끕니다.</Text>
    </section>
  );
}
