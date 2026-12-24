import { useEffect, useRef, useState } from 'react';
import { Download, Undo2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { canvasToBlob, loadImageFile } from './imageUtils';
import { downloadBlob } from '../../lib/format';
import type { ToolProps } from '../../types';

// Image Blur / Pixelate & Redact
export function ImageRedactTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [boxes, setBoxes] = useState<Array<{ x: number; y: number; w: number; h: number }>>([]);
  const [style, setStyle] = useState<'pixelate' | 'black'>('pixelate');
  const [drag, setDrag] = useState<{ sx: number; sy: number; cx: number; cy: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    loadImageFile(file).then((im) => { setImg(im); setBoxes([]); });
  }, [file]);

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const c = canvasRef.current;
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);

    const all = drag
      ? [...boxes, { x: Math.min(drag.sx, drag.cx), y: Math.min(drag.sy, drag.cy), w: Math.abs(drag.cx - drag.sx), h: Math.abs(drag.cy - drag.sy) }]
      : boxes;

    for (const b of all) {
      if (b.w < 4 || b.h < 4) continue;
      if (style === 'black') {
        ctx.fillStyle = '#090d14';
        ctx.fillRect(b.x, b.y, b.w, b.h);
      } else {
        const block = Math.max(10, Math.round(Math.min(c.width, c.height) * 0.025));
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(1, Math.round(b.w / block));
        tmp.height = Math.max(1, Math.round(b.h / block));
        tmp.getContext('2d')!.drawImage(c, b.x, b.y, b.w, b.h, 0, 0, tmp.width, tmp.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, b.x, b.y, b.w, b.h);
        ctx.imageSmoothingEnabled = true;
      }
    }
  }, [img, boxes, drag, style]);

  const toCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
      y: ((e.clientY - r.top) / r.height) * e.currentTarget.height
    };
  };

  const download = async () => {
    if (!canvasRef.current) return;
    downloadBlob(await canvasToBlob(canvasRef.current, 'image/png', 1), 'redacted.png');
  };

  return (
    <div className="space-y-4">
      {!file ? (
        <FileDrop accept="image/*" title="Drop an image, then drag rectangles to pixelate or black-out sensitive areas" onFiles={(f) => setFile(f[0])} />
      ) : (
        <div className="space-y-3">
          <div className="ark-panel flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
            <div className="flex gap-1.5">
              <button type="button" onClick={() => setStyle('pixelate')} className={`ark-btn ${style === 'pixelate' ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1 !text-xs`}>Pixelate</button>
              <button type="button" onClick={() => setStyle('black')} className={`ark-btn ${style === 'black' ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1 !text-xs`}>Solid Black</button>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setBoxes((b) => b.slice(0, -1))} disabled={boxes.length === 0} className="ark-btn ark-btn-secondary !py-1 !text-xs"><Undo2 className="h-3.5 w-3.5" /> Undo</button>
              <button type="button" onClick={() => setFile(null)} className="ark-btn ark-btn-secondary !py-1 !text-xs">Change</button>
              <button type="button" onClick={download} className="ark-btn ark-btn-primary !py-1 !text-xs"><Download className="h-3.5 w-3.5" /> Export PNG</button>
            </div>
          </div>
          <div className="ark-panel overflow-hidden p-3">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => { const p = toCoords(e); setDrag({ sx: p.x, sy: p.y, cx: p.x, cy: p.y }); }}
              onPointerMove={(e) => { if (!drag) return; const p = toCoords(e); setDrag({ ...drag, cx: p.x, cy: p.y }); }}
              onPointerUp={() => {
                if (drag) {
                  const box = { x: Math.min(drag.sx, drag.cx), y: Math.min(drag.sy, drag.cy), w: Math.abs(drag.cx - drag.sx), h: Math.abs(drag.cy - drag.sy) };
                  if (box.w > 4 && box.h > 4) setBoxes((b) => [...b, box]);
                  setDrag(null);
                }
              }}
              className="mx-auto max-h-[500px] max-w-full cursor-crosshair touch-none rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Code-to-Image Studio
export function CodeToImageStudio() {
  const [code, setCode] = useState(`export function greet(name: string) {\n  return \`Hello from \${name} — 100% local!\`;\n}`);
  const [title, setTitle] = useState('arkit.ts');
  const [gradient, setGradient] = useState('linear-gradient(135deg, #4f46e5, #0ea5e9)');
  const [darkWin, setDarkWin] = useState(true);

  const exportPng = async () => {
    const lines = code.split('\n');
    const pad = 48;
    const lineH = 26;
    const winW = Math.max(540, Math.min(1100, Math.max(...lines.map((l) => l.length)) * 10.5 + 80));
    const winH = 52 + lines.length * lineH + 36;
    const cw = winW + pad * 2;
    const ch = winH + pad * 2;

    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const ctx = c.getContext('2d')!;
    const hexes = gradient.match(/#[0-9a-fA-F]{6}/g) || ['#4f46e5', '#0ea5e9'];
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    hexes.forEach((h, i) => g.addColorStop(i / Math.max(1, hexes.length - 1), h));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.beginPath();
    ctx.roundRect(pad, pad, winW, winH, 14);
    ctx.fillStyle = darkWin ? '#0f141e' : '#ffffff';
    ctx.fill();
    ctx.restore();

    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(pad + 22 + i * 18, pad + 24, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    ctx.fillStyle = darkWin ? '#94a3b8' : '#64748b';
    ctx.font = '500 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, pad + winW / 2, pad + 28);

    ctx.fillStyle = darkWin ? '#e2e8f0' : '#0f172a';
    ctx.font = '15px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => ctx.fillText(line, pad + 28, pad + 68 + idx * lineH));

    downloadBlob(await canvasToBlob(c, 'image/png', 1), 'code-snippet.png');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="flex items-center justify-center rounded-2xl p-8" style={{ background: gradient }}>
        <div className={`w-full max-w-xl overflow-hidden rounded-xl shadow-2xl ${darkWin ? 'bg-[#0f141e] text-slate-100' : 'bg-white text-slate-900'}`}>
          <div className="flex items-center gap-2 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span className="mx-auto text-xs opacity-60">{title}</span>
          </div>
          <pre className="overflow-x-auto px-5 pb-5 font-mono text-xs leading-relaxed">{code}</pre>
        </div>
      </div>
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div><label className="ark-label">Filename</label><input className="ark-input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div><label className="ark-label">Code</label><textarea className="ark-input font-mono" rows={6} value={code} onChange={(e) => setCode(e.target.value)} /></div>
        <label className="inline-flex items-center gap-2 text-[var(--fg-muted)]"><input type="checkbox" checked={darkWin} onChange={(e) => setDarkWin(e.target.checked)} /> Dark editor window</label>
        <div className="grid grid-cols-4 gap-2">
          {['linear-gradient(135deg, #4f46e5, #0ea5e9)', 'linear-gradient(135deg, #ec4899, #f97316)', 'linear-gradient(135deg, #059669, #14b8a6)', 'linear-gradient(135deg, #1e293b, #0f172a)'].map((g) => (
            <button key={g} type="button" onClick={() => setGradient(g)} className="h-8 rounded-lg border border-black/10" style={{ background: g }} />
          ))}
        </div>
        <button type="button" onClick={exportPng} className="ark-btn ark-btn-primary w-full"><Download className="h-4 w-4" /> Export PNG</button>
      </div>
    </div>
  );
}
