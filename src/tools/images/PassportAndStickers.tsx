import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { canvasToBlob, loadImageFile } from './imageUtils';
import { downloadBlob, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

// Passport & USCIS 2x2 Photo 4x6 Grid Maker (300 DPI: 1200x1800)
export function PassportGridMaker({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [preset, setPreset] = useState<'us' | 'eu' | 'in'>('us');
  const [zoom, setZoom] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const [sheetUrl, setSheetUrl] = useState('');
  const [singleBlob, setSingleBlob] = useState<Blob | null>(null);
  const [sheetBlob, setSheetBlob] = useState<Blob | null>(null);

  const dims = preset === 'us' ? { w: 600, h: 600, label: 'USCIS 2×2 in (600×600 px)' }
    : preset === 'eu' ? { w: 413, h: 531, label: 'EU / UK / JP 35×45 mm (413×531 px)' }
    : { w: 413, h: 413, label: 'India 35×35 mm (413×413 px)' };

  useEffect(() => {
    if (!file) return;
    loadImageFile(file).then(async (img) => {
      // Single cropped photo
      const sc = document.createElement('canvas');
      sc.width = dims.w; sc.height = dims.h;
      const sctx = sc.getContext('2d')!;
      sctx.fillStyle = '#ffffff'; sctx.fillRect(0, 0, dims.w, dims.h);
      const scale = Math.max(dims.w / img.naturalWidth, dims.h / img.naturalHeight) * zoom;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      sctx.drawImage(img, (dims.w - dw) / 2, (dims.h - dh) / 2 + offsetY * 3, dw, dh);
      const sb = await canvasToBlob(sc, 'image/jpeg', 0.95);
      setSingleBlob(sb);

      // 4x6 printable sheet (1800x1200 landscape @ 300 DPI)
      const sheet = document.createElement('canvas');
      sheet.width = 1800; sheet.height = 1200;
      const ctx = sheet.getContext('2d')!;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1800, 1200);
      const cols = Math.floor(1720 / (dims.w + 24));
      const rows = Math.floor(1120 / (dims.h + 24));
      const startX = (1800 - (cols * dims.w + (cols - 1) * 24)) / 2;
      const startY = (1200 - (rows * dims.h + (rows - 1) * 24)) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (dims.w + 24);
          const y = startY + r * (dims.h + 24);
          ctx.drawImage(sc, x, y);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, dims.w, dims.h);
        }
      }
      const gridB = await canvasToBlob(sheet, 'image/jpeg', 0.95);
      setSheetBlob(gridB);
      setSheetUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(gridB); });
    });
  }, [file, preset, zoom, offsetY, dims.w, dims.h]);

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" title="Drop a portrait photo to create a passport / visa 4×6 printable sheet" onFiles={(f) => setFile(f[0])} />
      {file && sheetUrl && (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="ark-panel flex items-center justify-center p-4">
            <img src={sheetUrl} alt="4x6 Passport Grid" className="max-h-[440px] rounded-lg border border-[var(--border)]" />
          </div>
          <div className="ark-panel space-y-4 p-4 text-xs">
            <div>
              <label className="ark-label">Standard Size</label>
              <select className="ark-input text-xs" value={preset} onChange={(e) => setPreset(e.target.value as typeof preset)}>
                <option value="us">USCIS / US Passport (2×2 in)</option>
                <option value="eu">EU / UK / Japan (35×45 mm)</option>
                <option value="in">India Visa / OCI (35×35 mm)</option>
              </select>
              <p className="mt-1 text-[11px] text-[var(--fg-subtle)]">{dims.label} @ 300 DPI</p>
            </div>
            <label className="block">Zoom ({zoom.toFixed(2)}×)<input type="range" min={1} max={2.5} step={0.05} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
            <label className="block">Vertical Offset ({offsetY})<input type="range" min={-80} max={80} value={offsetY} onChange={(e) => setOffsetY(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
            <div className="space-y-2 pt-2">
              <button type="button" onClick={() => sheetBlob && downloadBlob(sheetBlob, `passport-4x6-${preset}.jpg`)} className="ark-btn ark-btn-primary w-full"><Download className="h-4 w-4" /> Download 4×6 Sheet (JPG)</button>
              <button type="button" onClick={() => singleBlob && downloadBlob(singleBlob, `passport-single-${preset}.jpg`)} className="ark-btn ark-btn-secondary w-full"><Download className="h-4 w-4" /> Download Single Photo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// LINE (370x320), Telegram & WhatsApp Sticker Pack Maker
export function StickerPackMaker({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [platform, setPlatform] = useState<'line' | 'telegram' | 'whatsapp'>('line');
  const [pad, setPad] = useState(14);
  const [outline, setOutline] = useState(true);
  const [busy, setBusy] = useState(false);

  const spec = platform === 'line' ? { w: 370, h: 320, mime: 'image/png', ext: 'png', label: 'LINE Creators 370×320 PNG' }
    : platform === 'telegram' ? { w: 512, h: 512, mime: 'image/webp', ext: 'webp', label: 'Telegram 512×512 WebP' }
    : { w: 512, h: 512, mime: 'image/webp', ext: 'webp', label: 'WhatsApp 512×512 WebP' };

  const exportZip = async () => {
    if (files.length === 0) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (let i = 0; i < files.length; i++) {
        const img = await loadImageFile(files[i]);
        const c = document.createElement('canvas');
        c.width = spec.w; c.height = spec.h;
        const ctx = c.getContext('2d')!;
        const maxW = spec.w - pad * 2;
        const maxH = spec.h - pad * 2;
        const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (spec.w - dw) / 2;
        const dy = (spec.h - dh) / 2;
        if (outline) {
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 4;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
        const blob = await canvasToBlob(c, spec.mime, 0.9);
        const name = platform === 'line' ? `${String(i + 1).padStart(2, '0')}.png` : replaceExt(files[i].name, spec.ext);
        zip.file(name, blob);
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `${platform}-stickers.zip`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" multiple title="Drop transparent PNGs or photos to build a sticker pack" onFiles={(f) => setFiles(f)} />
      {files.length > 0 && (
        <div className="ark-panel space-y-4 p-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <select className="ark-input !w-auto" value={platform} onChange={(e) => setPlatform(e.target.value as typeof platform)}>
              <option value="line">LINE Sticker (370×320 PNG)</option>
              <option value="telegram">Telegram Sticker (512×512 WebP)</option>
              <option value="whatsapp">WhatsApp Sticker (512×512 WebP)</option>
            </select>
            <label className="flex items-center gap-2 text-[var(--fg-muted)]">Margin {pad}px <input type="range" min={0} max={48} value={pad} onChange={(e) => setPad(+e.target.value)} className="w-24 accent-[var(--accent)]" /></label>
            <label className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><input type="checkbox" checked={outline} onChange={(e) => setOutline(e.target.checked)} /> Soft white die-cut glow</label>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--fg-muted)]">{files.length} image(s) · {spec.label}</span>
            <button type="button" onClick={exportZip} disabled={busy} className="ark-btn ark-btn-primary">
              <Download className="h-4 w-4" /> {busy ? 'Packing...' : 'Export Sticker Pack ZIP'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
