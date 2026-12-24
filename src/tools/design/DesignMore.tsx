import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// CSS Clip-Path Generator
export function CssClipPathTool() {
  const shapes: Record<string, string> = {
    Triangle: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    Hexagon: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
    Pentagon: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
    Star: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
    Arrow: 'polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)',
    Bevel: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)',
    Diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
  };
  const [shape, setShape] = useState('Hexagon');
  const [clip, setClip] = useState(shapes.Hexagon);
  const css = `clip-path: ${clip};`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="ark-panel ark-checker flex min-h-[280px] items-center justify-center p-8">
        <div className="h-48 w-48 bg-gradient-to-br from-indigo-500 to-teal-400" style={{ clipPath: clip }} />
      </div>
      <div className="ark-panel space-y-4 p-4 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(shapes).map(([k, v]) => (
            <button key={k} type="button" onClick={() => { setShape(k); setClip(v); }} className={`ark-btn ${shape === k ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-2.5 !py-1 !text-xs`}>{k}</button>
          ))}
        </div>
        <div><label className="ark-label">Custom clip-path</label><textarea className="ark-input font-mono text-xs" rows={3} value={clip} onChange={(e) => setClip(e.target.value)} /></div>
        <div className="flex justify-between"><span className="font-semibold">CSS</span><CopyButton value={css} size="xs" /></div>
        <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{css}</pre>
      </div>
    </div>
  );
}

// CSS Pattern Background Generator
export function CssPatternTool() {
  const [kind, setKind] = useState<'dots' | 'grid' | 'stripes' | 'checker'>('dots');
  const [fg, setFg] = useState('#4f46e5');
  const [bg, setBg] = useState('#eef2ff');
  const [size, setSize] = useState(24);

  const bgCss =
    kind === 'dots'
      ? `background-color: ${bg};\nbackground-image: radial-gradient(${fg} 1.5px, transparent 1.5px);\nbackground-size: ${size}px ${size}px;`
      : kind === 'grid'
      ? `background-color: ${bg};\nbackground-image: linear-gradient(${fg}33 1px, transparent 1px), linear-gradient(90deg, ${fg}33 1px, transparent 1px);\nbackground-size: ${size}px ${size}px;`
      : kind === 'stripes'
      ? `background-color: ${bg};\nbackground-image: repeating-linear-gradient(45deg, ${fg}26 0, ${fg}26 2px, transparent 2px, transparent ${size / 2}px);`
      : `background-color: ${bg};\nbackground-image: conic-gradient(${fg}26 90deg, transparent 90deg 180deg, ${fg}26 180deg 270deg, transparent 270deg);\nbackground-size: ${size}px ${size}px;`;

  const styleObj: React.CSSProperties = {};
  bgCss.split('\n').forEach((line) => {
    const [k, v] = line.replace(';', '').split(/:\s(.+)/);
    if (k === 'background-color') styleObj.backgroundColor = v;
    if (k === 'background-image') styleObj.backgroundImage = v;
    if (k === 'background-size') styleObj.backgroundSize = v;
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="min-h-[280px] rounded-2xl border border-[var(--border)]" style={styleObj} />
      <div className="ark-panel space-y-4 p-4 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['dots', 'grid', 'stripes', 'checker'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={`ark-btn ${kind === k ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-2.5 !py-1 !text-xs capitalize`}>{k}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="ark-label">Accent</label><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-full rounded border border-[var(--border)]" /></div>
          <div><label className="ark-label">Base</label><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full rounded border border-[var(--border)]" /></div>
        </div>
        <label className="block">Spacing: {size}px<input type="range" min={10} max={64} value={size} onChange={(e) => setSize(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
        <div className="flex justify-between"><span className="font-semibold">CSS</span><CopyButton value={bgCss} size="xs" /></div>
        <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{bgCss}</pre>
      </div>
    </div>
  );
}
