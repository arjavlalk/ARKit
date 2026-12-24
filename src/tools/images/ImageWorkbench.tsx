import { useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Pipette } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { buildIcoFromPngs, canvasToBlob, extractDominantPalette, loadImageFile } from './imageUtils';
import { downloadBlob, formatBytes, pctChange, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

// Universal Image Converter / Compressor / Resizer / Cropper / Rotate / Filters / Rounded / Watermark / Strip EXIF / Batch
export function ImageEditor({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'convert';
  const defaultFmt = params?.to || 'image/webp';

  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [format, setFormat] = useState<string>(defaultFmt);
  const [quality, setQuality] = useState<number>(mode === 'compress' ? 0.72 : 0.88);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [keepAspect, setKeepAspect] = useState(true);
  const [rotate, setRotate] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [cropRatio, setCropRatio] = useState<string>('none');
  const [radius, setRadius] = useState(mode === 'round' ? 48 : 0);
  const [padding, setPadding] = useState(0);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [transparentBg, setTransparentBg] = useState(true);

  // Filters
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blur, setBlur] = useState(0);
  const [grayscale, setGrayscale] = useState(mode === 'grayscale' ? 100 : 0);
  const [sepia, setSepia] = useState(0);
  const [invert, setInvert] = useState(0);
  const [hue, setHue] = useState(0);

  // Watermark
  const [wmText, setWmText] = useState(mode === 'watermark' ? '© ARKit' : '');
  const [wmOpacity, setWmOpacity] = useState(0.55);
  const [wmPos, setWmPos] = useState<'br' | 'bl' | 'tr' | 'tl' | 'center' | 'tile'>('br');
  const [wmColor, setWmColor] = useState('#ffffff');

  const [previewUrl, setPreviewUrl] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');
  const [batchBusy, setBatchBusy] = useState(false);

  const primary = files[0];

  useEffect(() => {
    setFormat(defaultFmt);
  }, [defaultFmt]);

  useEffect(() => {
    if (!primary) {
      setImg(null);
      return;
    }
    setError('');
    loadImageFile(primary)
      .then((loaded) => {
        setImg(loaded);
        setWidth(loaded.naturalWidth);
        setHeight(loaded.naturalHeight);
      })
      .catch((e: Error) => setError(e.message));
  }, [primary]);

  const filterCss = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px) grayscale(${grayscale}%) sepia(${sepia}%) invert(${invert}%) hue-rotate(${hue}deg)`;

  useEffect(() => {
    if (!img) return;
    let cancelled = false;
    const render = async () => {
      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;

      // Crop rectangle
      let sx = 0, sy = 0, sw = srcW, sh = srcH;
      if (cropRatio !== 'none') {
        const [rw, rh] = cropRatio.split(':').map(Number);
        const target = rw / rh;
        const current = srcW / srcH;
        if (current > target) {
          sw = Math.round(srcH * target);
          sx = Math.round((srcW - sw) / 2);
        } else {
          sh = Math.round(srcW / target);
          sy = Math.round((srcH - sh) / 2);
        }
      }

      const tw = Math.max(1, width || sw);
      const th = Math.max(1, height || sh);
      const swap = rotate % 180 !== 0;
      const baseW = (swap ? th : tw) + padding * 2;
      const baseH = (swap ? tw : th) + padding * 2;

      const canvas = document.createElement('canvas');
      canvas.width = baseW;
      canvas.height = baseH;
      const ctx = canvas.getContext('2d')!;

      const outMime = format === 'image/x-icon' ? 'image/png' : format;
      if (outMime === 'image/jpeg' || (!transparentBg && outMime !== 'image/x-icon')) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, baseW, baseH);
      }

      if (radius > 0) {
        const r = Math.min(radius, Math.min(baseW - padding * 2, baseH - padding * 2) / 2);
        const x = padding, y = padding, w = baseW - padding * 2, h = baseH - padding * 2;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        ctx.clip();
      }

      ctx.save();
      ctx.filter = filterCss;
      ctx.translate(baseW / 2, baseH / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      ctx.drawImage(img, sx, sy, sw, sh, -tw / 2, -th / 2, tw, th);
      ctx.restore();

      if (radius > 0) ctx.restore();

      if (wmText.trim()) {
        ctx.save();
        ctx.globalAlpha = wmOpacity;
        ctx.fillStyle = wmColor;
        const fs = Math.max(14, Math.round(Math.min(baseW, baseH) * 0.055));
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 6;
        if (wmPos === 'tile') {
          ctx.rotate(-0.35);
          for (let y = -baseH; y < baseH * 2; y += fs * 3.8) {
            for (let x = -baseW; x < baseW * 2; x += fs * (wmText.length * 0.8 + 3)) {
              ctx.fillText(wmText, x, y);
            }
          }
        } else {
          const pad = fs * 0.6;
          if (wmPos === 'br') { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(wmText, baseW - pad, baseH - pad); }
          if (wmPos === 'bl') { ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(wmText, pad, baseH - pad); }
          if (wmPos === 'tr') { ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(wmText, baseW - pad, pad); }
          if (wmPos === 'tl') { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(wmText, pad, pad); }
          if (wmPos === 'center') { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(wmText, baseW / 2, baseH / 2); }
        }
        ctx.restore();
      }

      let blob: Blob;
      if (format === 'image/x-icon') {
        const icoCanvas = document.createElement('canvas');
        icoCanvas.width = 64; icoCanvas.height = 64;
        icoCanvas.getContext('2d')!.drawImage(canvas, 0, 0, 64, 64);
        const png = await canvasToBlob(icoCanvas, 'image/png', 1);
        blob = await buildIcoFromPngs([{ size: 64, png }]);
      } else {
        blob = await canvasToBlob(canvas, outMime, quality);
      }
      if (cancelled) return;
      setOutBlob(blob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    };
    const t = setTimeout(render, 60);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [img, format, quality, width, height, rotate, flipX, flipY, cropRatio, radius, padding, bgColor, transparentBg, filterCss, wmText, wmOpacity, wmPos, wmColor]);

  const extMap: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/bmp': 'bmp',
    'image/x-icon': 'ico'
  };

  const downloadSingle = () => {
    if (!outBlob || !primary) return;
    downloadBlob(outBlob, replaceExt(primary.name, extMap[format] || 'png'));
  };

  const downloadBatchZip = async () => {
    if (files.length < 2) return;
    setBatchBusy(true);
    try {
      const zip = new JSZip();
      for (const f of files) {
        const loaded = await loadImageFile(f);
        const canvas = document.createElement('canvas');
        const tw = mode === 'resize' && width ? width : loaded.naturalWidth;
        const th = mode === 'resize' && height ? height : loaded.naturalHeight;
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext('2d')!;
        if (format === 'image/jpeg') {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, tw, th);
        }
        ctx.filter = filterCss;
        ctx.drawImage(loaded, 0, 0, tw, th);
        const blob = await canvasToBlob(canvas, format === 'image/x-icon' ? 'image/png' : format, quality);
        zip.file(replaceExt(f.name, extMap[format] || 'png'), blob);
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'arkit-images.zip');
    } finally {
      setBatchBusy(false);
    }
  };

  const handleWidthChange = (w: number) => {
    setWidth(w);
    if (keepAspect && img && w > 0) {
      setHeight(Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth)));
    }
  };

  const handleHeightChange = (h: number) => {
    setHeight(h);
    if (keepAspect && img && h > 0) {
      setWidth(Math.max(1, Math.round((h * img.naturalWidth) / img.naturalHeight)));
    }
  };

  const resetAdjust = () => {
    setBrightness(100); setContrast(100); setSaturation(100); setBlur(0);
    setGrayscale(0); setSepia(0); setInvert(0); setHue(0);
    setRotate(0); setFlipX(false); setFlipY(false); setRadius(0); setPadding(0);
    setCropRatio('none'); setWmText('');
    if (img) { setWidth(img.naturalWidth); setHeight(img.naturalHeight); }
  };

  return (
    <div className="space-y-5">
      {!primary ? (
        <FileDrop
          accept="image/*,.svg,.bmp,.gif,.webp,.png,.jpg,.jpeg"
          multiple={mode === 'batch' || mode === 'convert' || mode === 'compress'}
          title="Drop image(s) to edit or convert"
          subtitle="PNG, JPG, WebP, GIF, BMP, SVG — metadata is automatically stripped on export"
          onFiles={setFiles}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_330px]">
          <div className="space-y-3">
            <div className="ark-panel ark-checker flex min-h-[320px] items-center justify-center overflow-hidden p-4">
              {error ? (
                <p className="text-sm text-[var(--danger)]">{error}</p>
              ) : previewUrl ? (
                <img src={previewUrl} alt="Processed preview" className="max-h-[480px] max-w-full rounded-lg object-contain shadow-sm" />
              ) : (
                <p className="text-sm text-[var(--fg-muted)]">Rendering...</p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)] tabular-nums">
              <span>
                {primary.name} · {img?.naturalWidth}×{img?.naturalHeight}px · Original {formatBytes(primary.size)}
                {outBlob && (
                  <>
                    {' → '}
                    <span className="font-semibold text-[var(--local)]">{formatBytes(outBlob.size)} ({pctChange(primary.size, outBlob.size)})</span>
                  </>
                )}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={resetAdjust} className="ark-btn ark-btn-ghost !px-2.5 !py-1 !text-xs">Reset</button>
                <button type="button" onClick={() => setFiles([])} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">Change file</button>
              </div>
            </div>
            {files.length > 1 && (
              <p className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--accent-text)]">
                {files.length} images loaded for batch export. Preview shows the first file.
              </p>
            )}
          </div>

          <div className="ark-panel space-y-4 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="ark-label">Format</label>
                <select className="ark-input !py-1.5 text-xs" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/webp">WebP</option>
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/bmp">BMP</option>
                  <option value="image/x-icon">ICO (64px)</option>
                </select>
              </div>
              <div>
                <label className="ark-label">Quality ({Math.round(quality * 100)}%)</label>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  disabled={format === 'image/png' || format === 'image/bmp' || format === 'image/x-icon'}
                  value={quality}
                  onChange={(e) => setQuality(+e.target.value)}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="ark-label !mb-0">Dimensions (px)</label>
                <label className="inline-flex items-center gap-1 text-[11px] text-[var(--fg-muted)]">
                  <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} />
                  Lock ratio
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" className="ark-input !py-1.5 text-xs tabular-nums" value={width} onChange={(e) => handleWidthChange(+e.target.value)} placeholder="Width" />
                <input type="number" className="ark-input !py-1.5 text-xs tabular-nums" value={height} onChange={(e) => handleHeightChange(+e.target.value)} placeholder="Height" />
              </div>
            </div>

            <div>
              <label className="ark-label">Crop Aspect & Transform</label>
              <div className="flex flex-wrap gap-1.5">
                {['none', '1:1', '16:9', '9:16', '4:5', '4:3'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCropRatio(r)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                      cropRatio === r ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]' : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                    }`}
                  >
                    {r === 'none' ? 'Free' : r}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-1.5">
                <button type="button" onClick={() => setRotate((r) => (r + 270) % 360)} className="ark-btn ark-btn-secondary flex-1 !px-2 !py-1.5" title="Rotate left"><RotateCcw className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setRotate((r) => (r + 90) % 360)} className="ark-btn ark-btn-secondary flex-1 !px-2 !py-1.5" title="Rotate right"><RotateCw className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setFlipX((v) => !v)} className="ark-btn ark-btn-secondary flex-1 !px-2 !py-1.5" title="Flip horizontal"><FlipHorizontal className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setFlipY((v) => !v)} className="ark-btn ark-btn-secondary flex-1 !px-2 !py-1.5" title="Flip vertical"><FlipVertical className="h-3.5 w-3.5" /></button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="ark-label">Corners ({radius}px)</label>
                <input type="range" min={0} max={200} value={radius} onChange={(e) => setRadius(+e.target.value)} className="w-full accent-[var(--accent)]" />
              </div>
              <div>
                <label className="ark-label">Padding ({padding}px)</label>
                <input type="range" min={0} max={120} value={padding} onChange={(e) => setPadding(+e.target.value)} className="w-full accent-[var(--accent)]" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
                <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} />
                Transparent BG
              </label>
              <input type="color" value={bgColor} onChange={(e) => { setBgColor(e.target.value); setTransparentBg(false); }} className="h-7 w-10 cursor-pointer rounded border border-[var(--border)] bg-transparent" />
            </div>

            <details className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5" open={mode === 'filters'}>
              <summary className="cursor-pointer text-xs font-semibold text-[var(--fg)]">Filters & Adjustments</summary>
              <div className="mt-3 space-y-2 text-[11px]">
                {[
                  ['Brightness', brightness, setBrightness, 0, 200],
                  ['Contrast', contrast, setContrast, 0, 200],
                  ['Saturation', saturation, setSaturation, 0, 200],
                  ['Grayscale', grayscale, setGrayscale, 0, 100],
                  ['Sepia', sepia, setSepia, 0, 100],
                  ['Blur (px)', blur, setBlur, 0, 20],
                  ['Hue Rotate', hue, setHue, 0, 360],
                  ['Invert', invert, setInvert, 0, 100]
                ].map(([label, val, setter, min, max]) => (
                  <label key={label as string} className="grid grid-cols-[80px_1fr_32px] items-center gap-2 text-[var(--fg-muted)]">
                    <span>{label as string}</span>
                    <input type="range" min={min as number} max={max as number} value={val as number} onChange={(e) => (setter as (n: number) => void)(+e.target.value)} className="accent-[var(--accent)]" />
                    <span className="text-right tabular-nums">{val as number}</span>
                  </label>
                ))}
              </div>
            </details>

            <details className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5" open={mode === 'watermark'}>
              <summary className="cursor-pointer text-xs font-semibold text-[var(--fg)]">Watermark</summary>
              <div className="mt-2.5 space-y-2">
                <input className="ark-input !py-1.5 text-xs" placeholder="Watermark text..." value={wmText} onChange={(e) => setWmText(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <select className="ark-input !py-1 text-xs" value={wmPos} onChange={(e) => setWmPos(e.target.value as typeof wmPos)}>
                    <option value="br">Bottom Right</option>
                    <option value="bl">Bottom Left</option>
                    <option value="tr">Top Right</option>
                    <option value="tl">Top Left</option>
                    <option value="center">Center</option>
                    <option value="tile">Tiled Grid</option>
                  </select>
                  <div className="flex items-center gap-2">
                    <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="h-7 w-9 cursor-pointer rounded border border-[var(--border)]" />
                    <input type="range" min={0.1} max={1} step={0.05} value={wmOpacity} onChange={(e) => setWmOpacity(+e.target.value)} className="flex-1 accent-[var(--accent)]" />
                  </div>
                </div>
              </div>
            </details>

            <div className="space-y-2 pt-1">
              <button type="button" onClick={downloadSingle} disabled={!outBlob} className="ark-btn ark-btn-primary w-full">
                <Download className="h-4 w-4" /> Download {extMap[format]?.toUpperCase()}
              </button>
              {files.length > 1 && (
                <button type="button" onClick={downloadBatchZip} disabled={batchBusy} className="ark-btn ark-btn-secondary w-full">
                  <Download className="h-4 w-4" /> {batchBusy ? 'Zipping...' : `Batch Export All (${files.length} → ZIP)`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Color Picker & Palette Extractor
export function ImageColorPicker({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [palette, setPalette] = useState<string[]>([]);
  const [picked, setPicked] = useState('#4f46e5');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    loadImageFile(file).then((img) => {
      const c = canvasRef.current;
      if (!c) return;
      const maxW = 900;
      const scale = Math.min(1, maxW / img.naturalWidth);
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      setPalette(extractDominantPalette(img, 8));
    });
  }, [file]);

  const pickAt = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * c.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * c.height);
    const [r, g, b] = c.getContext('2d')!.getImageData(x, y, 1, 1).data;
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    setPicked(hex);
  };

  const hexToRgb = (hex: string) => {
    const v = parseInt(hex.slice(1), 16);
    return `rgb(${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255})`;
  };

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDrop accept="image/*" title="Drop an image to pick colors & extract palette" onFiles={(f) => setFile(f[0])} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="ark-panel overflow-hidden p-3">
            <canvas ref={canvasRef} onClick={pickAt} className="max-h-[480px] w-full cursor-crosshair rounded-xl object-contain" />
            <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--fg-muted)]">
              <Pipette className="h-3.5 w-3.5" /> Click anywhere on the image to sample the exact pixel color.
            </p>
          </div>
          <div className="ark-panel space-y-4 p-4">
            <div>
              <label className="ark-label">Picked Color</label>
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-xl border border-[var(--border)]" style={{ background: picked }} />
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 font-mono font-semibold text-[var(--fg)]">{picked.toUpperCase()} <CopyButton value={picked.toUpperCase()} size="xs" label="HEX" /></div>
                  <div className="flex items-center gap-2 font-mono text-[var(--fg-muted)]">{hexToRgb(picked)}</div>
                </div>
              </div>
            </div>
            <div>
              <label className="ark-label">Dominant Palette</label>
              <div className="grid grid-cols-2 gap-2">
                {palette.map((c) => (
                  <button key={c} type="button" onClick={() => setPicked(c)} className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-1.5 text-xs hover:border-[var(--accent-border)]">
                    <span className="h-6 w-6 rounded-md border border-black/10" style={{ background: c }} />
                    <span className="font-mono text-[var(--fg)]">{c.toUpperCase()}</span>
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => setFile(null)} className="ark-btn ark-btn-secondary w-full !text-xs">Choose another image</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Favicon Pack Generator
export function FaviconGenerator({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [radiusPct, setRadiusPct] = useState(18);
  const [busy, setBusy] = useState(false);
  const sizes = [16, 32, 48, 180, 192, 512];
  const [previews, setPreviews] = useState<Array<{ size: number; url: string }>>([]);

  useEffect(() => {
    if (!file) return;
    loadImageFile(file).then(async (img) => {
      const list: Array<{ size: number; url: string }> = [];
      for (const s of sizes) {
        const c = document.createElement('canvas');
        c.width = s; c.height = s;
        const ctx = c.getContext('2d')!;
        const r = (radiusPct / 100) * (s / 2);
        if (r > 0) {
          ctx.beginPath();
          ctx.moveTo(r, 0); ctx.arcTo(s, 0, s, s, r); ctx.arcTo(s, s, 0, s, r); ctx.arcTo(0, s, 0, 0, r); ctx.arcTo(0, 0, s, 0, r);
          ctx.closePath(); ctx.clip();
        }
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, s, s);
        const blob = await canvasToBlob(c, 'image/png', 1);
        list.push({ size: s, url: URL.createObjectURL(blob) });
      }
      setPreviews((prev) => { prev.forEach((p) => URL.revokeObjectURL(p.url)); return list; });
    });
  }, [file, radiusPct]);

  const htmlSnippet = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">`;

  const downloadPack = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const img = await loadImageFile(file);
      const zip = new JSZip();
      const icoEntries: Array<{ size: number; png: Blob }> = [];
      for (const s of sizes) {
        const c = document.createElement('canvas');
        c.width = s; c.height = s;
        const ctx = c.getContext('2d')!;
        const r = (radiusPct / 100) * (s / 2);
        if (r > 0) {
          ctx.beginPath();
          ctx.moveTo(r, 0); ctx.arcTo(s, 0, s, s, r); ctx.arcTo(s, s, 0, s, r); ctx.arcTo(0, s, 0, 0, r); ctx.arcTo(0, 0, s, 0, r);
          ctx.closePath(); ctx.clip();
        }
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, s, s);
        const blob = await canvasToBlob(c, 'image/png', 1);
        if (s === 180) zip.file('apple-touch-icon.png', blob);
        else zip.file(`favicon-${s}x${s}.png`, blob);
        if (s <= 48) icoEntries.push({ size: s, png: blob });
      }
      zip.file('favicon.ico', await buildIcoFromPngs(icoEntries));
      zip.file('head-tags.html', htmlSnippet);
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'favicon-pack.zip');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDrop accept="image/*,.svg" title="Drop a logo or square image" subtitle="Generates favicon.ico (16/32/48), Apple Touch Icon, PWA PNGs & HTML tags" onFiles={(f) => setFile(f[0])} />
      ) : (
        <div className="space-y-4">
          <div className="ark-panel flex flex-wrap items-center justify-between gap-4 p-4">
            <label className="flex items-center gap-3 text-sm text-[var(--fg-muted)]">
              Corner radius: <input type="range" min={0} max={100} value={radiusPct} onChange={(e) => setRadiusPct(+e.target.value)} className="accent-[var(--accent)]" />
              <span className="w-10 tabular-nums text-[var(--fg)]">{radiusPct}%</span>
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setFile(null)} className="ark-btn ark-btn-secondary !text-xs">Change</button>
              <button type="button" onClick={downloadPack} disabled={busy} className="ark-btn ark-btn-primary">
                <Download className="h-4 w-4" /> {busy ? 'Building...' : 'Download Favicon ZIP'}
              </button>
            </div>
          </div>
          <div className="ark-panel flex flex-wrap items-end gap-5 p-5">
            {previews.map((p) => (
              <div key={p.size} className="flex flex-col items-center gap-2">
                <img src={p.url} alt={`${p.size}px`} style={{ width: Math.min(p.size, 112), height: Math.min(p.size, 112) }} className="ark-checker rounded-lg" />
                <span className="font-mono text-xs text-[var(--fg-muted)]">{p.size}px</span>
              </div>
            ))}
          </div>
          <div className="ark-panel p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--fg)]">HTML {'<head>'} Snippet</span>
              <CopyButton value={htmlSnippet} size="xs" />
            </div>
            <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-xs text-[var(--fg)]">{htmlSnippet}</pre>
          </div>
        </div>
      )}
    </div>
  );
}

// Placeholder Image Generator
export function PlaceholderGenerator() {
  const [w, setW] = useState(1200);
  const [h, setH] = useState(630);
  const [bg, setBg] = useState('#1e293b');
  const [fg, setFg] = useState('#e2e8f0');
  const [label, setLabel] = useState('');
  const text = label || `${w} × ${h}`;

  const svg = useMemo(
    () =>
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui, sans-serif" font-weight="600" font-size="${Math.round(Math.min(w, h) * 0.12)}">${text.replace(/</g, '&lt;')}</text></svg>`,
    [w, h, bg, fg, text]
  );

  const downloadPng = async () => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.font = `600 ${Math.round(Math.min(w, h) * 0.12)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
    downloadBlob(await canvasToBlob(c, 'image/png'), `placeholder-${w}x${h}.png`);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="ark-panel flex items-center justify-center p-5">
        <div className="max-w-full overflow-hidden rounded-xl border border-[var(--border)]">
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} alt="Placeholder preview" className="max-h-[420px] max-w-full object-contain" />
        </div>
      </div>
      <div className="ark-panel space-y-3.5 p-4">
        <div className="grid grid-cols-2 gap-2">
          <div><label className="ark-label">Width</label><input type="number" className="ark-input" value={w} min={16} max={4000} onChange={(e) => setW(+e.target.value)} /></div>
          <div><label className="ark-label">Height</label><input type="number" className="ark-input" value={h} min={16} max={4000} onChange={(e) => setH(+e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="ark-label">Background</label><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-[var(--border)]" /></div>
          <div><label className="ark-label">Text Color</label><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-[var(--border)]" /></div>
        </div>
        <div><label className="ark-label">Custom Label</label><input className="ark-input" placeholder={`${w} × ${h}`} value={label} onChange={(e) => setLabel(e.target.value)} /></div>
        <div className="flex flex-wrap gap-1.5">
          {[[1200, 630, 'OG'], [1080, 1080, 'IG'], [1920, 1080, 'HD'], [1080, 1920, 'Reel'], [512, 512, 'Icon']].map(([pw, ph, name]) => (
            <button key={name as string} type="button" onClick={() => { setW(pw as number); setH(ph as number); }} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">{name as string}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button type="button" onClick={downloadPng} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> PNG</button>
          <button type="button" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `placeholder-${w}x${h}.svg`)} className="ark-btn ark-btn-secondary !text-xs"><Download className="h-3.5 w-3.5" /> SVG</button>
        </div>
        <CopyButton value={svg} label="Copy SVG Code" className="w-full" />
      </div>
    </div>
  );
}
