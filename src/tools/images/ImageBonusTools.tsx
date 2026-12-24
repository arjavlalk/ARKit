import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { canvasToBlob, loadImageFile } from './imageUtils';
import { downloadBlob } from '../../lib/format';
import type { ToolProps } from '../../types';

// Image <-> Base64 Data URI Converter
export function ImageBase64Tool({ initialFiles }: ToolProps) {
  const [dataUri, setDataUri] = useState('');

  useEffect(() => {
    if (initialFiles?.[0]) {
      const r = new FileReader();
      r.onload = () => setDataUri(String(r.result || ''));
      r.readAsDataURL(initialFiles[0]);
    }
  }, [initialFiles]);

  const onFile = (files: File[]) => {
    const r = new FileReader();
    r.onload = () => setDataUri(String(r.result || ''));
    r.readAsDataURL(files[0]);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" compact title="Drop an image to convert to Base64 Data URI (or paste Data URI below)" onFiles={onFile} />
      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div className="space-y-2">
          <div className="flex justify-between"><label className="ark-label !mb-0">Base64 Data URI</label><CopyButton value={dataUri} size="xs" /></div>
          <textarea className="ark-input font-mono text-xs break-all" rows={8} value={dataUri} onChange={(e) => setDataUri(e.target.value)} placeholder="data:image/png;base64,..." />
        </div>
        <div className="ark-panel ark-checker flex items-center justify-center p-4">
          {dataUri.startsWith('data:image/') ? (
            <img src={dataUri} alt="Decoded" className="max-h-48 max-w-full rounded" />
          ) : (
            <span className="text-xs text-[var(--fg-muted)]">Preview appears here</span>
          )}
        </div>
      </div>
    </div>
  );
}

// SVG -> React JSX / TSX Component Converter
export function SvgToJsxTool() {
  const [svg, setSvg] = useState(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">\n  <circle cx="12" cy="12" r="10"/>\n</svg>`);
  const [name, setName] = useState('MyIcon');

  const jsxBody = svg
    .replace(/\bclass=/g, 'className=')
    .replace(/\bfor=/g, 'htmlFor=')
    .replace(/\b([a-z]+)-([a-z]+)=/g, (_, a, b) => `${a}${b[0].toUpperCase()}${b.slice(1)}=`)
    .replace(/xmlns="[^"]*"\s*/g, '')
    .trim();

  const code = `import type { SVGProps } from 'react';\n\nexport function ${name || 'MyIcon'}(props: SVGProps<SVGSVGElement>) {\n  return (\n    ${jsxBody.replace('<svg', '<svg {...props}')}\n  );\n}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <label className="flex items-center gap-2 text-[var(--fg-muted)]">Component Name <input className="ark-input !w-40 !py-1 font-mono" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <CopyButton value={code} size="xs" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Raw SVG</label><textarea className="ark-input font-mono text-xs" rows={11} value={svg} onChange={(e) => setSvg(e.target.value)} /></div>
        <div><label className="ark-label">React TSX Component</label><textarea readOnly className="ark-input font-mono text-xs" rows={11} value={code} /></div>
      </div>
    </div>
  );
}

// Meme / Social Caption Maker
export function MemeGenerator({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [topText, setTopText] = useState('WHEN IT RUNS');
  const [bottomText, setBottomText] = useState('100% IN THE BROWSER');
  const [fontSize, setFontSize] = useState(46);
  const [outUrl, setOutUrl] = useState('');
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!file) return;
    loadImageFile(file).then(async (img) => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const fs = Math.round((fontSize / 500) * c.width);
      ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(3, Math.round(fs * 0.14));
      ctx.lineJoin = 'round';
      if (topText) {
        ctx.textBaseline = 'top';
        ctx.strokeText(topText.toUpperCase(), c.width / 2, fs * 0.35);
        ctx.fillText(topText.toUpperCase(), c.width / 2, fs * 0.35);
      }
      if (bottomText) {
        ctx.textBaseline = 'bottom';
        ctx.strokeText(bottomText.toUpperCase(), c.width / 2, c.height - fs * 0.35);
        ctx.fillText(bottomText.toUpperCase(), c.width / 2, c.height - fs * 0.35);
      }
      const b = await canvasToBlob(c, 'image/png', 1);
      setBlob(b);
      setOutUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(b); });
    });
  }, [file, topText, bottomText, fontSize]);

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" compact title="Drop an image to add meme captions" onFiles={(f) => setFile(f[0])} />
      {file && outUrl && (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="ark-panel flex justify-center p-4"><img src={outUrl} alt="Meme" className="max-h-[460px] rounded-lg" /></div>
          <div className="ark-panel space-y-3 p-4 text-xs">
            <div><label className="ark-label">Top Text</label><input className="ark-input" value={topText} onChange={(e) => setTopText(e.target.value)} /></div>
            <div><label className="ark-label">Bottom Text</label><input className="ark-input" value={bottomText} onChange={(e) => setBottomText(e.target.value)} /></div>
            <label className="block">Text Scale ({fontSize})<input type="range" min={20} max={90} value={fontSize} onChange={(e) => setFontSize(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
            <button type="button" onClick={() => blob && downloadBlob(blob, 'meme.png')} className="ark-btn ark-btn-primary w-full"><Download className="h-4 w-4" /> Download PNG</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Before / After Image Comparison Slider
export function ImageCompareSlider() {
  const [urlA, setUrlA] = useState('');
  const [urlB, setUrlB] = useState('');
  const [split, setSplit] = useState(50);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <FileDrop accept="image/*" compact title="Drop Image A (Left / Before)" onFiles={(f) => setUrlA(URL.createObjectURL(f[0]))} />
        <FileDrop accept="image/*" compact title="Drop Image B (Right / After)" onFiles={(f) => setUrlB(URL.createObjectURL(f[0]))} />
      </div>
      {urlA && urlB && (
        <div className="ark-panel space-y-3 p-4">
          <div className="relative mx-auto max-w-2xl overflow-hidden rounded-xl border border-[var(--border)] select-none">
            <img src={urlB} alt="After" className="block w-full" />
            <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
              <img src={urlA} alt="Before" className="block w-full" />
            </div>
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${split}%` }} />
          </div>
          <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(+e.target.value)} className="w-full accent-[var(--accent)]" />
        </div>
      )}
    </div>
  );
}
