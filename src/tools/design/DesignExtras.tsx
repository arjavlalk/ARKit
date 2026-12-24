import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// Color-Blindness Simulator (SVG feColorMatrix filters)
export function ColorBlindnessSim() {
  const [colors, setColors] = useState(['#4f46e5', '#059669', '#dc2626', '#d97706', '#0284c7']);
  const [mode, setMode] = useState<'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia'>('deuteranopia');

  const matrices: Record<string, string> = {
    protanopia: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
    deuteranopia: '0.625 0.375 0 0 0  0.700 0.300 0 0 0  0 0.300 0.700 0 0  0 0 0 1 0',
    tritanopia: '0.950 0.050 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
    achromatopsia: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0'
  };

  return (
    <div className="ark-panel max-w-2xl space-y-5 p-5">
      <svg className="hidden"><defs><filter id="ark-cb-sim"><feColorMatrix type="matrix" values={matrices[mode]} /></filter></defs></svg>
      <div className="flex flex-wrap gap-1.5">
        {(['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'] as const).map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={`ark-btn ${mode === m ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs capitalize`}>{m}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {colors.map((c, i) => (
          <input key={i} type="color" value={c} onChange={(e) => setColors((p) => p.map((x, idx) => (idx === i ? e.target.value : x)))} className="h-10 w-14 cursor-pointer rounded-lg border border-[var(--border)]" />
        ))}
      </div>
      <div className="space-y-3">
        <div>
          <p className="mb-1.5 text-xs text-[var(--fg-muted)]">Original Vision</p>
          <div className="grid grid-cols-5 gap-2">
            {colors.map((c, i) => <div key={i} className="h-16 rounded-xl" style={{ background: c }} />)}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs text-[var(--fg-muted)] capitalize">Simulated ({mode})</p>
          <div className="grid grid-cols-5 gap-2" style={{ filter: 'url(#ark-cb-sim)' }}>
            {colors.map((c, i) => <div key={i} className="h-16 rounded-xl" style={{ background: c }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

// Flexbox & CSS Grid Playground
export function FlexGridPlayground() {
  const [layout, setLayout] = useState<'flex' | 'grid'>('flex');
  const [justify, setJustify] = useState('space-between');
  const [align, setAlign] = useState('center');
  const [gap, setGap] = useState(12);
  const [cols, setCols] = useState(3);

  const css = layout === 'flex'
    ? `display: flex;\njustify-content: ${justify};\nalign-items: ${align};\ngap: ${gap}px;`
    : `display: grid;\ngrid-template-columns: repeat(${cols}, minmax(0, 1fr));\ngap: ${gap}px;`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="ark-panel min-h-[260px] p-5" style={layout === 'flex' ? { display: 'flex', justifyContent: justify, alignItems: align, gap } : { display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap }}>
        {[1, 2, 3, 4, 5, 6].slice(0, layout === 'flex' ? 4 : 6).map((n) => (
          <div key={n} className="flex h-16 min-w-14 items-center justify-center rounded-xl bg-[var(--accent)] px-4 font-mono text-sm font-bold text-white">
            {n}
          </div>
        ))}
      </div>
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setLayout('flex')} className={`ark-btn flex-1 ${layout === 'flex' ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}>Flexbox</button>
          <button type="button" onClick={() => setLayout('grid')} className={`ark-btn flex-1 ${layout === 'grid' ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}>CSS Grid</button>
        </div>
        {layout === 'flex' ? (
          <>
            <div><label className="ark-label">justify-content</label><select className="ark-input text-xs" value={justify} onChange={(e) => setJustify(e.target.value)}>{['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'].map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <div><label className="ark-label">align-items</label><select className="ark-input text-xs" value={align} onChange={(e) => setAlign(e.target.value)}>{['flex-start', 'center', 'flex-end', 'stretch'].map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
          </>
        ) : (
          <label className="block">Columns: {cols}<input type="range" min={1} max={6} value={cols} onChange={(e) => setCols(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
        )}
        <label className="block">Gap: {gap}px<input type="range" min={0} max={40} value={gap} onChange={(e) => setGap(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
        <div className="flex items-center justify-between pt-1"><span className="font-semibold">CSS</span><CopyButton value={css} size="xs" /></div>
        <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{css}</pre>
      </div>
    </div>
  );
}

// Modular Type Scale Calculator
export function TypeScaleCalculator() {
  const [base, setBase] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const steps = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl'];
  const rows = steps.map((name, idx) => {
    const px = base * Math.pow(ratio, idx - 2);
    return { name, px: px.toFixed(1), rem: (px / 16).toFixed(3) };
  });
  const cssVars = `:root {\n${rows.map((r) => `  --text-${r.name}: ${r.rem}rem; /* ${r.px}px */`).join('\n')}\n}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="ark-panel space-y-4 p-5">
        {rows.slice().reverse().map((r) => (
          <div key={r.name} className="border-b border-[var(--border)] pb-3 last:border-0">
            <span className="font-mono text-[11px] text-[var(--fg-subtle)]">{r.name} · {r.px}px ({r.rem}rem)</span>
            <p className="mt-0.5 truncate font-display font-bold text-[var(--fg)]" style={{ fontSize: `${r.px}px`, lineHeight: 1.2 }}>
              Modular typography scale
            </p>
          </div>
        ))}
      </div>
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div><label className="ark-label">Base Size (px)</label><input type="number" className="ark-input" value={base} min={12} max={24} onChange={(e) => setBase(+e.target.value)} /></div>
        <div>
          <label className="ark-label">Scale Ratio</label>
          <select className="ark-input text-xs" value={ratio} onChange={(e) => setRatio(+e.target.value)}>
            <option value={1.125}>1.125 — Major Second</option>
            <option value={1.2}>1.200 — Minor Third</option>
            <option value={1.25}>1.250 — Major Third</option>
            <option value={1.333}>1.333 — Perfect Fourth</option>
            <option value={1.414}>1.414 — Augmented Fourth</option>
            <option value={1.618}>1.618 — Golden Ratio</option>
          </select>
        </div>
        <div className="flex justify-between pt-2"><span className="font-semibold">CSS Tokens</span><CopyButton value={cssVars} size="xs" /></div>
        <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{cssVars}</pre>
      </div>
    </div>
  );
}
