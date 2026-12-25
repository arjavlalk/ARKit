import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { canvasToBlob, loadImageFile } from './imageUtils';
import { downloadBlob, formatBytes } from '../../lib/format';
import type { ToolProps } from '../../types';

// Device / Browser Window Mockup Frame
export function ImageMockup({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [padding, setPadding] = useState(56);
  const [radius, setRadius] = useState(14);
  const [frame, setFrame] = useState<'macos-dark' | 'macos-light' | 'none'>('macos-dark');
  const [gradient, setGradient] = useState('linear-gradient(135deg, #4f46e5 0%, #0ea5e9 55%, #14b8a6 100%)');
  const [urlBar, setUrlBar] = useState('arkit.app');
  const [imgUrl, setImgUrl] = useState('');

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setImgUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const exportPng = async () => {
    if (!file) return;
    const img = await loadImageFile(file);
    const scale = Math.max(1, Math.min(2, 1600 / img.naturalWidth));
    const iw = Math.round(img.naturalWidth * scale);
    const ih = Math.round(img.naturalHeight * scale);
    const uiScale = iw / 640;
    const pad = Math.round(padding * 0.85 * uiScale);
    const rad = Math.round(radius * uiScale);
    const barH = frame === 'none' ? 0 : Math.round(36 * uiScale);
    const cw = iw + pad * 2;
    const ch = ih + barH + pad * 2;

    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const ctx = c.getContext('2d')!;

    // Extract colors from gradient string
    const hexes = gradient.match(/#[0-9a-fA-F]{6}/g) || ['#4f46e5', '#0ea5e9'];
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    hexes.forEach((h, i) => g.addColorStop(i / Math.max(1, hexes.length - 1), h));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = Math.round(38 * uiScale);
    ctx.shadowOffsetY = Math.round(16 * uiScale);
    ctx.beginPath();
    ctx.roundRect(pad, pad, iw, ih + barH, rad);
    ctx.fillStyle = frame === 'macos-dark' ? '#18181b' : '#f8fafc';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, iw, ih + barH, rad);
    ctx.clip();

    if (frame !== 'none') {
      ctx.fillStyle = frame === 'macos-dark' ? '#18181b' : '#f1f5f9';
      ctx.fillRect(pad, pad, iw, barH);
      const dotR = 5 * uiScale;
      ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
        ctx.beginPath();
        ctx.arc(pad + (18 + i * 16) * uiScale, pad + barH / 2, dotR, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });
      if (urlBar) {
        ctx.fillStyle = frame === 'macos-dark' ? 'rgba(255,255,255,0.65)' : '#475569';
        ctx.font = `500 ${Math.round(12 * uiScale)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(urlBar, pad + iw / 2, pad + barH / 2);
      }
    }
    ctx.drawImage(img, pad, pad + barH, iw, ih);
    ctx.restore();

    downloadBlob(await canvasToBlob(c, 'image/png', 1), 'mockup.png');
  };

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDrop accept="image/*" title="Drop a screenshot to frame in a sleek mockup" onFiles={(f) => setFile(f[0])} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)]" style={{ background: gradient, padding: Math.round(padding * 0.85) }}>
            <div className="w-full max-w-2xl">
              <div className="overflow-hidden shadow-2xl" style={{ borderRadius: radius, background: frame === 'macos-dark' ? '#18181b' : '#f8fafc' }}>
                {frame !== 'none' && (
                  <div className={`flex h-9 items-center gap-2 px-3.5 ${frame === 'macos-dark' ? 'bg-zinc-900 text-zinc-400' : 'bg-slate-100 text-slate-600'}`}>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    <span className="mx-auto text-xs font-medium">{urlBar}</span>
                  </div>
                )}
                <img src={imgUrl} alt="Mockup preview" className="block w-full" />
              </div>
            </div>
          </div>
          <div className="ark-panel space-y-4 p-4">
            <div>
              <label className="ark-label">Window Frame</label>
              <select className="ark-input text-xs" value={frame} onChange={(e) => setFrame(e.target.value as typeof frame)}>
                <option value="macos-dark">macOS Dark</option>
                <option value="macos-light">macOS Light</option>
                <option value="none">Borderless Card</option>
              </select>
            </div>
            <div><label className="ark-label">Title / URL Bar</label><input className="ark-input text-xs" value={urlBar} onChange={(e) => setUrlBar(e.target.value)} /></div>
            <div><label className="ark-label">Padding ({padding}px)</label><input type="range" min={16} max={120} value={padding} onChange={(e) => setPadding(+e.target.value)} className="w-full accent-[var(--accent)]" /></div>
            <div><label className="ark-label">Roundness ({radius}px)</label><input type="range" min={0} max={32} value={radius} onChange={(e) => setRadius(+e.target.value)} className="w-full accent-[var(--accent)]" /></div>
            <div>
              <label className="ark-label">Backdrop</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  'linear-gradient(135deg, #4f46e5 0%, #0ea5e9 55%, #14b8a6 100%)',
                  'linear-gradient(135deg, #f97316 0%, #ec4899 55%, #8b5cf6 100%)',
                  'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
                  'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)'
                ].map((g) => (
                  <button key={g} type="button" onClick={() => setGradient(g)} className="h-9 rounded-lg border border-black/10" style={{ background: g }} />
                ))}
              </div>
            </div>
            <button type="button" onClick={exportPng} className="ark-btn ark-btn-primary w-full"><Download className="h-4 w-4" /> Export High-Res PNG</button>
            <button type="button" onClick={() => setFile(null)} className="ark-btn ark-btn-secondary w-full !text-xs">Change Screenshot</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Photo Collage Maker
export function CollageMaker({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [cols, setCols] = useState(2);
  const [gap, setGap] = useState(12);
  const [bg, setBg] = useState('#ffffff');
  const [outUrl, setOutUrl] = useState('');

  useEffect(() => {
    if (files.length === 0) return;
    Promise.all(files.map(loadImageFile)).then(async (imgs) => {
      const cell = 520;
      const rows = Math.ceil(imgs.length / cols);
      const cw = cols * cell + (cols + 1) * gap;
      const ch = rows * cell + (rows + 1) * gap;
      const c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
      imgs.forEach((im, i) => {
        const r = Math.floor(i / cols);
        const col = i % cols;
        const x = gap + col * (cell + gap);
        const y = gap + r * (cell + gap);
        const side = Math.min(im.naturalWidth, im.naturalHeight);
        ctx.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, x, y, cell, cell);
      });
      const blob = await canvasToBlob(c, 'image/png', 1);
      setOutUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(blob); });
    });
  }, [files, cols, gap, bg]);

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" multiple compact title="Drop 2+ images to build a grid collage" onFiles={(f) => setFiles((prev) => [...prev, ...f])} />
      {files.length > 0 && (
        <>
          <div className="ark-panel flex flex-wrap items-center gap-4 p-3.5 text-xs">
            <label className="flex items-center gap-2">Columns <input type="number" min={1} max={6} value={cols} onChange={(e) => setCols(Math.max(1, +e.target.value))} className="ark-input !w-16 !py-1" /></label>
            <label className="flex items-center gap-2">Gap <input type="range" min={0} max={48} value={gap} onChange={(e) => setGap(+e.target.value)} className="accent-[var(--accent)]" /></label>
            <label className="flex items-center gap-2">BG <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-7 w-9 rounded border border-[var(--border)]" /></label>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={() => setFiles([])} className="ark-btn ark-btn-secondary !text-xs">Clear</button>
              <a href={outUrl} download="collage.png" className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Download PNG</a>
            </div>
          </div>
          {outUrl && <div className="ark-panel flex justify-center p-4"><img src={outUrl} alt="Collage" className="max-h-[480px] rounded-xl" /></div>}
        </>
      )}
    </div>
  );
}

// Image to ASCII Art
export function AsciiArtTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [cols, setCols] = useState(90);
  const [invert, setInvert] = useState(false);
  const [ascii, setAscii] = useState('');

  useEffect(() => {
    if (!file) return;
    const ramp = invert ? ' .:-=+*#%@' : '@%#*+=-:. ';
    loadImageFile(file).then((img) => {
      const ratio = img.naturalHeight / img.naturalWidth;
      const rows = Math.max(8, Math.round(cols * ratio * 0.5));
      const c = document.createElement('canvas');
      c.width = cols; c.height = rows;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0, cols, rows);
      const data = ctx.getImageData(0, 0, cols, rows).data;
      let out = '';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          out += ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length))];
        }
        out += '\n';
      }
      setAscii(out);
    });
  }, [file, cols, invert]);

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" compact title="Drop an image to convert to ASCII art" onFiles={(f) => setFile(f[0])} />
      {ascii && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs text-[var(--fg-muted)]">
              <label className="flex items-center gap-2">Width: {cols} chars <input type="range" min={40} max={180} value={cols} onChange={(e) => setCols(+e.target.value)} className="accent-[var(--accent)]" /></label>
              <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} /> Dark background mode</label>
            </div>
            <CopyButton value={ascii} />
          </div>
          <pre className="ark-panel overflow-x-auto p-4 font-mono text-[8px] leading-[1.05] text-[var(--fg)]">{ascii}</pre>
        </div>
      )}
    </div>
  );
}

// EXIF & Metadata Viewer / Stripper
export function ImageExifTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [info, setInfo] = useState<Array<[string, string]>>([]);
  const [markers, setMarkers] = useState<string[]>([]);

  useEffect(() => {
    if (!file) return;
    (async () => {
      const img = await loadImageFile(file);
      const buf = new Uint8Array(await file.arrayBuffer());
      const found: string[] = [];
      // Detect JPEG APP1 EXIF / XMP / IPTC / ICC markers
      if (buf[0] === 0xff && buf[1] === 0xd8) {
        let off = 2;
        while (off + 4 < buf.length && buf[off] === 0xff) {
          const m = buf[off + 1];
          const len = (buf[off + 2] << 8) | buf[off + 3];
          if (m === 0xe1) found.push('APP1 (EXIF / XMP Metadata)');
          if (m === 0xe2) found.push('APP2 (ICC Color Profile)');
          if (m === 0xed) found.push('APP13 (IPTC / Photoshop)');
          if (m === 0xfe) found.push('COM (Comment)');
          if (m === 0xda) break;
          off += 2 + len;
        }
      } else if (buf[0] === 0x89 && buf[1] === 0x50) {
        const text = new TextDecoder('latin1').decode(buf.slice(0, Math.min(buf.length, 65536)));
        if (text.includes('tEXt') || text.includes('iTXt') || text.includes('zTXt')) found.push('PNG text chunks');
        if (text.includes('eXIf')) found.push('PNG eXIf chunk');
      }
      setMarkers(found);
      setInfo([
        ['File Name', file.name],
        ['MIME Type', file.type || 'Unknown'],
        ['File Size', `${formatBytes(file.size)} (${file.size.toLocaleString()} bytes)`],
        ['Dimensions', `${img.naturalWidth} × ${img.naturalHeight} px`],
        ['Aspect Ratio', (img.naturalWidth / img.naturalHeight).toFixed(3)],
        ['Megapixels', ((img.naturalWidth * img.naturalHeight) / 1_000_000).toFixed(2) + ' MP'],
        ['Last Modified', new Date(file.lastModified).toLocaleString()],
        ['Metadata Blocks', found.length ? found.join(', ') : 'None detected']
      ]);
    })();
  }, [file]);

  const stripAndDownload = async () => {
    if (!file) return;
    const img = await loadImageFile(file);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d')!.drawImage(img, 0, 0);
    const mime = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const blob = await canvasToBlob(c, mime, 0.94);
    downloadBlob(blob, `clean-${file.name}`);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" title="Drop an image to inspect & strip hidden EXIF/metadata" onFiles={(f) => setFile(f[0])} />
      {info.length > 0 && (
        <div className="ark-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--fg)]">Image Report</h3>
            <button type="button" onClick={stripAndDownload} className="ark-btn ark-btn-primary !text-xs">
              <Download className="h-3.5 w-3.5" /> Download Metadata-Free Copy
            </button>
          </div>
          {markers.length > 0 && (
            <p className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-soft)] px-3 py-2 text-xs text-[var(--warn)]">
              Detected metadata containers: {markers.join(', ')}. Downloading a clean copy re-encodes pixels via Canvas, removing EXIF/GPS/camera tags.
            </p>
          )}
          <div className="divide-y divide-[var(--border)]">
            {info.map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                <span className="text-[var(--fg-muted)]">{k}</span>
                <span className="font-mono text-xs text-[var(--fg)]">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Sprite Sheet Packer
export function SpriteSheetPacker({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [gap, setGap] = useState(4);
  const [outUrl, setOutUrl] = useState('');
  const [cssOut, setCssOut] = useState('');
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (files.length === 0) return;
    Promise.all(files.map(async (f) => ({ name: f.name.replace(/\.[^.]+$/, ''), img: await loadImageFile(f) }))).then(async (items) => {
      const totalW = items.reduce((s, x) => s + x.img.naturalWidth, 0) + gap * Math.max(0, items.length - 1);
      const maxH = Math.max(...items.map((x) => x.img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = totalW; c.height = maxH;
      const ctx = c.getContext('2d')!;
      let x = 0;
      const rules: string[] = [`.sprite { background-image: url('spritesheet.png'); background-repeat: no-repeat; display: inline-block; }`];
      for (const item of items) {
        ctx.drawImage(item.img, x, 0);
        const cls = item.name.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
        rules.push(`.sprite-${cls} { width: ${item.img.naturalWidth}px; height: ${item.img.naturalHeight}px; background-position: -${x}px 0; }`);
        x += item.img.naturalWidth + gap;
      }
      const b = await canvasToBlob(c, 'image/png', 1);
      setBlob(b);
      setOutUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(b); });
      setCssOut(rules.join('\n'));
    });
  }, [files, gap]);

  const downloadZip = async () => {
    if (!blob) return;
    const z = new JSZip();
    z.file('spritesheet.png', blob);
    z.file('spritesheet.css', cssOut);
    downloadBlob(await z.generateAsync({ type: 'blob' }), 'spritesheet.zip');
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" multiple compact title="Drop multiple icons/frames to pack a sprite sheet" onFiles={(f) => setFiles(f)} />
      {blob && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">Gap: {gap}px <input type="range" min={0} max={32} value={gap} onChange={(e) => setGap(+e.target.value)} className="accent-[var(--accent)]" /></label>
            <button type="button" onClick={downloadZip} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Download Sheet + CSS ZIP</button>
          </div>
          <div className="ark-panel ark-checker overflow-x-auto p-4"><img src={outUrl} alt="Sprite sheet" className="max-h-56" /></div>
          <div className="ark-panel p-4">
            <div className="mb-2 flex justify-between"><span className="text-xs font-semibold">Generated CSS</span><CopyButton value={cssOut} size="xs" /></div>
            <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-xs">{cssOut}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
