import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, formatBytes } from '../../lib/format';
import { Download } from 'lucide-react';
import type { ToolProps } from '../../types';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const v = parseInt(full.slice(0, 6), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  const rp = r / 255, gp = g / 255, bp = b / 255;
  const k = 1 - Math.max(rp, gp, bp);
  if (k === 1) return [0, 0, 0, 100];
  return [Math.round(((1 - rp - k) / (1 - k)) * 100), Math.round(((1 - gp - k) / (1 - k)) * 100), Math.round(((1 - bp - k) / (1 - k)) * 100), Math.round(k * 100)];
}

function rgbToOklch(r: number, g: number, b: number): string {
  const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const rl = lin(r), gl = lin(g), bl = lin(b);
  const l = Math.cbrt(0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl);
  const m = Math.cbrt(0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl);
  const s = Math.cbrt(0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Color Picker & Converter (HEX, RGB, HSL, OKLCH, CMYK + Harmonies)
export function ColorConverter() {
  const [hex, setHex] = useState('#4f46e5');
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const [c, m, y, k] = rgbToCmyk(r, g, b);
  const oklch = rgbToOklch(r, g, b);

  const formats = [
    ['HEX', hex.toUpperCase()],
    ['RGB', `rgb(${r}, ${g}, ${b})`],
    ['HSL', `hsl(${h}, ${s}%, ${l}%)`],
    ['OKLCH', oklch],
    ['CMYK', `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`]
  ];

  const harmonies = [
    ['Complementary', [(h + 180) % 360]],
    ['Analogous', [(h + 330) % 360, h, (h + 30) % 360]],
    ['Triadic', [h, (h + 120) % 360, (h + 240) % 360]],
    ['Split-Comp', [h, (h + 150) % 360, (h + 210) % 360]]
  ] as const;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-4 p-5">
        <div className="flex items-center gap-4">
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-20 w-24 cursor-pointer rounded-xl border border-[var(--border)] bg-transparent" />
          <div className="flex-1">
            <label className="ark-label">HEX Input</label>
            <input className="ark-input font-mono text-base uppercase" value={hex} onChange={(e) => setHex(e.target.value)} />
          </div>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {formats.map(([label, val]) => (
            <div key={label} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <span className="text-xs font-medium text-[var(--fg-muted)]">{label}</span>
              <div className="flex items-center gap-2"><span className="font-mono text-xs text-[var(--fg)]">{val}</span><CopyButton value={val} size="xs" label="" /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="ark-panel space-y-4 p-5">
        <h3 className="text-sm font-semibold text-[var(--fg)]">Color Harmonies</h3>
        {harmonies.map(([name, hues]) => (
          <div key={name}>
            <p className="mb-1.5 text-xs text-[var(--fg-muted)]">{name}</p>
            <div className="flex gap-2">
              {hues.map((hh) => (
                <div key={hh} className="h-11 flex-1 rounded-xl border border-black/10" style={{ background: `hsl(${hh}, ${s}%, ${l}%)` }} title={`hsl(${hh}, ${s}%, ${l}%)`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// WCAG AA / AAA Contrast Checker
export function ContrastChecker() {
  const [fg, setFg] = useState('#11141c');
  const [bg, setBg] = useState('#f6f7f9');
  const ratio = useMemo(() => {
    const l1 = luminance(fg), l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }, [fg, bg]);

  const badge = (pass: boolean) => (
    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${pass ? 'bg-[var(--local-soft)] text-[var(--local)]' : 'bg-[var(--danger-soft)] text-[var(--danger)]'}`}>
      {pass ? 'PASS' : 'FAIL'}
    </span>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="ark-label">Text Color</label>
            <div className="flex gap-2"><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-10 w-12 rounded border border-[var(--border)]" /><input className="ark-input font-mono text-xs" value={fg} onChange={(e) => setFg(e.target.value)} /></div>
          </div>
          <div>
            <label className="ark-label">Background Color</label>
            <div className="flex gap-2"><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-10 w-12 rounded border border-[var(--border)]" /><input className="ark-input font-mono text-xs" value={bg} onChange={(e) => setBg(e.target.value)} /></div>
          </div>
        </div>
        <button type="button" onClick={() => { setFg(bg); setBg(fg); }} className="ark-btn ark-btn-secondary !text-xs">Swap Colors ⇄</button>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-center">
          <p className="text-xs text-[var(--fg-muted)]">Contrast Ratio</p>
          <p className="mt-1 font-display text-4xl font-bold text-[var(--fg)] tabular-nums">{ratio.toFixed(2)}:1</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3"><span>AA Normal (4.5:1)</span>{badge(ratio >= 4.5)}</div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3"><span>AAA Normal (7:1)</span>{badge(ratio >= 7)}</div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3"><span>AA Large (3:1)</span>{badge(ratio >= 3)}</div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3"><span>AAA Large (4.5:1)</span>{badge(ratio >= 4.5)}</div>
        </div>
      </div>
      <div className="flex flex-col justify-center rounded-2xl border border-[var(--border)] p-8" style={{ background: bg, color: fg }}>
        <p className="text-2xl font-bold leading-tight">Readable interfaces build trust.</p>
        <p className="mt-3 text-sm leading-relaxed opacity-90">
          This preview checks how normal body text, buttons, and headings feel with your exact foreground and background pair.
        </p>
      </div>
    </div>
  );
}

// Gradient, Box-Shadow, Glassmorphism, Border-Radius & Fluid Clamp Generators
export function CssGenerator({ params }: ToolProps) {
  const mode = params?.mode || 'gradient';
  const [c1, setC1] = useState('#4f46e5');
  const [c2, setC2] = useState('#0ea5e9');
  const [angle, setAngle] = useState(135);
  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');

  // Shadow
  const [sx, setSx] = useState(0);
  const [sy, setSy] = useState(12);
  const [sblur, setSblur] = useState(32);
  const [sspread, setSspread] = useState(-6);
  const [salpha, setSalpha] = useState(0.22);

  // Glass
  const [gBlur, setGBlur] = useState(16);
  const [gOpacity, setGOpacity] = useState(0.16);

  // Radius
  const [rtl, setRtl] = useState(24);
  const [rtr, setRtr] = useState(64);
  const [rbr, setRbr] = useState(24);
  const [rbl, setRbl] = useState(64);

  // Clamp
  const [minPx, setMinPx] = useState(16);
  const [maxPx, setMaxPx] = useState(36);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1280);

  let previewStyle: React.CSSProperties = {};
  let css = '';

  if (mode === 'gradient') {
    const g =
      gradType === 'linear'
        ? `linear-gradient(${angle}deg, ${c1}, ${c2})`
        : gradType === 'radial'
        ? `radial-gradient(circle, ${c1}, ${c2})`
        : `conic-gradient(from ${angle}deg, ${c1}, ${c2}, ${c1})`;
    previewStyle = { background: g };
    css = `background: ${g};`;
  } else if (mode === 'shadow') {
    const val = `${sx}px ${sy}px ${sblur}px ${sspread}px rgba(17, 20, 28, ${salpha})`;
    previewStyle = { boxShadow: val, background: 'var(--surface)' };
    css = `box-shadow: ${val};`;
  } else if (mode === 'glass') {
    previewStyle = { background: `rgba(255, 255, 255, ${gOpacity})`, backdropFilter: `blur(${gBlur}px)`, border: '1px solid rgba(255,255,255,0.28)' };
    css = `background: rgba(255, 255, 255, ${gOpacity});\nbackdrop-filter: blur(${gBlur}px);\n-webkit-backdrop-filter: blur(${gBlur}px);\nborder: 1px solid rgba(255, 255, 255, 0.28);`;
  } else if (mode === 'radius') {
    const val = `${rtl}px ${rtr}px ${rbr}px ${rbl}px`;
    previewStyle = { borderRadius: val, background: `linear-gradient(135deg, ${c1}, ${c2})` };
    css = `border-radius: ${val};`;
  } else {
    const slope = (maxPx - minPx) / (maxVw - minVw);
    const intercept = minPx - slope * minVw;
    const val = `clamp(${(minPx / 16).toFixed(3)}rem, ${(intercept / 16).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
    css = `font-size: ${val};`;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className={`flex min-h-[280px] items-center justify-center rounded-2xl border border-[var(--border)] p-8 ${mode === 'glass' ? '' : 'bg-[var(--bg-subtle)]'}`} style={mode === 'glass' ? { background: 'linear-gradient(135deg, #4f46e5, #0ea5e9, #10b981)' } : undefined}>
        {mode === 'clamp' ? (
          <p className="text-center font-display font-bold text-[var(--fg)]" style={{ fontSize: css.replace('font-size: ', '').replace(';', '') }}>
            Fluid responsive heading
          </p>
        ) : (
          <div className="h-44 w-64 rounded-2xl" style={previewStyle} />
        )}
      </div>
      <div className="ark-panel space-y-4 p-4 text-xs">
        {mode === 'gradient' && (
          <>
            <select className="ark-input text-xs" value={gradType} onChange={(e) => setGradType(e.target.value as typeof gradType)}>
              <option value="linear">Linear</option><option value="radial">Radial</option><option value="conic">Conic</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="h-9 w-full rounded border border-[var(--border)]" />
              <input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="h-9 w-full rounded border border-[var(--border)]" />
            </div>
            <label className="block">Angle: {angle}°<input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
          </>
        )}
        {mode === 'shadow' && (
          <div className="space-y-2.5">
            {[['Offset X', sx, setSx, -50, 50], ['Offset Y', sy, setSy, -50, 50], ['Blur', sblur, setSblur, 0, 100], ['Spread', sspread, setSspread, -30, 40]].map(([l, v, fn, mn, mx]) => (
              <label key={l as string} className="block">{l as string}: {v as number}px<input type="range" min={mn as number} max={mx as number} value={v as number} onChange={(e) => (fn as (n: number) => void)(+e.target.value)} className="w-full accent-[var(--accent)]" /></label>
            ))}
            <label className="block">Opacity: {salpha}<input type="range" min={0} max={0.8} step={0.02} value={salpha} onChange={(e) => setSalpha(+e.target.value)} className="w-full accent-[var(--accent)]" /></label>
          </div>
        )}
        {mode === 'glass' && (
          <div className="space-y-2.5">
            <label className="block">Blur: {gBlur}px<input type="range" min={0} max={40} value={gBlur} onChange={(e) => setGBlur(+e.target.value)} className="w-full accent-[var(--accent)]" /></label>
            <label className="block">Opacity: {gOpacity}<input type="range" min={0.04} max={0.6} step={0.02} value={gOpacity} onChange={(e) => setGOpacity(+e.target.value)} className="w-full accent-[var(--accent)]" /></label>
          </div>
        )}
        {mode === 'radius' && (
          <div className="grid grid-cols-2 gap-3">
            {[['Top Left', rtl, setRtl], ['Top Right', rtr, setRtr], ['Bottom Right', rbr, setRbr], ['Bottom Left', rbl, setRbl]].map(([l, v, fn]) => (
              <label key={l as string}>{l as string}: {v as number}px<input type="range" min={0} max={120} value={v as number} onChange={(e) => (fn as (n: number) => void)(+e.target.value)} className="w-full accent-[var(--accent)]" /></label>
            ))}
          </div>
        )}
        {mode === 'clamp' && (
          <div className="grid grid-cols-2 gap-2.5">
            <div><label className="ark-label">Min px</label><input type="number" className="ark-input" value={minPx} onChange={(e) => setMinPx(+e.target.value)} /></div>
            <div><label className="ark-label">Max px</label><input type="number" className="ark-input" value={maxPx} onChange={(e) => setMaxPx(+e.target.value)} /></div>
            <div><label className="ark-label">Min vw</label><input type="number" className="ark-input" value={minVw} onChange={(e) => setMinVw(+e.target.value)} /></div>
            <div><label className="ark-label">Max vw</label><input type="number" className="ark-input" value={maxVw} onChange={(e) => setMaxVw(+e.target.value)} /></div>
          </div>
        )}
        <div>
          <div className="mb-1.5 flex items-center justify-between"><span className="font-semibold text-[var(--fg)]">CSS Code</span><CopyButton value={css} size="xs" /></div>
          <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{css}</pre>
        </div>
      </div>
    </div>
  );
}

// SVG Optimizer & Preview
export function SvgOptimizer({ initialFiles }: ToolProps) {
  const [raw, setRaw] = useState(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">\n  <!-- Decorative badge -->\n  <circle cx="60" cy="60" r="50" fill="#4f46e5" />\n  <circle cx="60" cy="60" r="24" fill="#34d399" />\n</svg>`);

  useEffect(() => {
    if (initialFiles?.[0]) initialFiles[0].text().then(setRaw);
  }, [initialFiles]);

  const optimized = useMemo(
    () =>
      raw
        .replace(/<\?xml[\s\S]*?\?>/g, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s{2,}/g, ' ')
        .replace(/>\s+</g, '><')
        .replace(/\s+\/>/g, '/>')
        .trim(),
    [raw]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[var(--fg-muted)] tabular-nums">
          {formatBytes(raw.length)} → <span className="font-semibold text-[var(--local)]">{formatBytes(optimized.length)}</span>
        </span>
        <div className="flex gap-2">
          <CopyButton value={optimized} size="xs" />
          <button type="button" onClick={() => downloadBlob(new Blob([optimized], { type: 'image/svg+xml' }), 'optimized.svg')} className="ark-btn ark-btn-primary !py-1 !text-xs"><Download className="h-3.5 w-3.5" /> Save SVG</button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
        <textarea className="ark-input font-mono text-xs" rows={10} value={raw} onChange={(e) => setRaw(e.target.value)} />
        <div className="ark-panel ark-checker flex items-center justify-center p-4">
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(optimized)}`} alt="SVG preview" className="max-h-40 max-w-full" />
        </div>
      </div>
    </div>
  );
}

// Local Font File Inspector (.ttf, .otf, .woff, .woff2)
export function FontInspector({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [family, setFamily] = useState('');
  const [sample, setSample] = useState('The quick brown fox jumps over the lazy dog 0123456789');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) return;
    setError('');
    const name = `ARKFont_${Date.now()}`;
    file.arrayBuffer().then(async (buf) => {
      const ff = new FontFace(name, buf);
      await ff.load();
      document.fonts.add(ff);
      setFamily(name);
    }).catch(() => setError('Could not load this font file in the browser.'));
  }, [file]);

  return (
    <div className="space-y-4">
      <FileDrop accept=".ttf,.otf,.woff,.woff2" title="Drop a font file (.ttf, .otf, .woff, .woff2)" onFiles={(f) => setFile(f[0])} />
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {file && family && (
        <div className="ark-panel space-y-5 p-5">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-[var(--fg-muted)]">
            <span className="font-semibold text-[var(--fg)]">{file.name}</span>
            <span className="tabular-nums">{formatBytes(file.size)}</span>
          </div>
          <input className="ark-input" value={sample} onChange={(e) => setSample(e.target.value)} />
          <div className="space-y-4 overflow-hidden">
            {[48, 32, 22, 16, 13].map((sz) => (
              <div key={sz} className="border-b border-[var(--border)] pb-3">
                <span className="font-mono text-[10px] text-[var(--fg-subtle)]">{sz}px</span>
                <p style={{ fontFamily: family, fontSize: sz, lineHeight: 1.25 }} className="mt-0.5 text-[var(--fg)]">{sample}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
