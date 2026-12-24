import { useState } from 'react';
import { Download, Loader2, Sparkles } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, formatBytes, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

// Lazy-loaded HEIC Converter (downloads heic2any only when this tool is opened)
export function HeicConverter({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [to, setTo] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [outUrl, setOutUrl] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');

  const convert = async () => {
    if (!file) return;
    setBusy(true); setError('');
    try {
      const mod = await import('heic2any');
      const heic2any = mod.default;
      const result = await heic2any({ blob: file, toType: to, quality });
      const blob = Array.isArray(result) ? result[0] : result;
      setOutBlob(blob);
      setOutUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(blob); });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to decode HEIC file.');
    } finally {
      setBusy(false);
    }
  };

  const ext = to === 'image/png' ? 'png' : to === 'image/webp' ? 'webp' : 'jpg';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-soft)] px-3.5 py-2.5 text-xs text-[var(--warn)]">
        On-demand engine: the HEIC decoder (~2 MB) loads only when you click Convert, and runs 100% locally in your browser.
      </div>
      <FileDrop accept=".heic,.heif,image/heic,image/heif" title="Drop an iPhone .HEIC / .HEIF photo" onFiles={(f) => { setFile(f[0]); setOutBlob(null); setOutUrl(''); }} />
      {file && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="text-sm">
            <span className="font-medium text-[var(--fg)]">{file.name}</span>
            <span className="ml-2 text-xs text-[var(--fg-muted)] tabular-nums">{formatBytes(file.size)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select className="ark-input !w-auto !py-1.5 text-xs" value={to} onChange={(e) => setTo(e.target.value as typeof to)}>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
            <input type="range" min={0.4} max={1} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} className="w-20 accent-[var(--accent)]" />
            <button type="button" onClick={convert} disabled={busy} className="ark-btn ark-btn-primary !text-xs">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {busy ? 'Converting...' : 'Convert'}
            </button>
          </div>
        </div>
      )}
      {error && <p className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]">{error}</p>}
      {outUrl && outBlob && file && (
        <div className="ark-panel space-y-3 p-4">
          <img src={outUrl} alt="Converted" className="mx-auto max-h-[420px] rounded-xl" />
          <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span className="tabular-nums">Output: {formatBytes(outBlob.size)}</span>
            <button type="button" onClick={() => downloadBlob(outBlob, replaceExt(file.name, ext))} className="ark-btn ark-btn-primary !text-xs">
              <Download className="h-3.5 w-3.5" /> Download {ext.toUpperCase()}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Lazy-loaded AI Background Remover (@imgly/background-removal)
export function AiBgRemover({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [outUrl, setOutUrl] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');

  const run = async () => {
    if (!file) return;
    setBusy(true); setError(''); setProgress(0); setStatus('Loading AI segmentation model...');
    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const result = await removeBackground(file, {
        progress: (key, current, total) => {
          const pct = total > 0 ? Math.round((current / total) * 100) : 0;
          setProgress(pct);
          setStatus(key.includes('fetch') ? `Downloading model asset (${pct}%)...` : `Removing background locally (${pct}%)...`);
        }
      });
      setOutBlob(result);
      setOutUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(result); });
      setStatus('Done — 100% processed on your device.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Background removal failed. Check console or try a smaller image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-soft)] px-3.5 py-2.5 text-xs text-[var(--warn)]">
        On-demand AI model: the first run downloads the local ONNX model (~40–80 MB, cached by your browser). Your photo never leaves your device.
      </div>
      <FileDrop accept="image/*" title="Drop a portrait, product, or object photo" onFiles={(f) => { setFile(f[0]); setOutBlob(null); setOutUrl(''); }} />
      {file && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <span className="truncate text-sm font-medium text-[var(--fg)]">{file.name} ({formatBytes(file.size)})</span>
          <button type="button" onClick={run} disabled={busy} className="ark-btn ark-btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? 'Processing...' : 'Remove Background'}
          </button>
        </div>
      )}
      {(busy || status) && !error && (
        <div className="ark-panel space-y-2 p-4">
          <p className="text-xs text-[var(--fg-muted)]">{status}</p>
          {busy && (
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${Math.max(5, progress)}%` }} />
            </div>
          )}
        </div>
      )}
      {error && <p className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]">{error}</p>}
      {outUrl && outBlob && file && (
        <div className="ark-panel space-y-3 p-4">
          <div className="ark-checker flex justify-center rounded-xl p-4">
            <img src={outUrl} alt="Transparent cutout" className="max-h-[440px] object-contain" />
          </div>
          <div className="flex justify-end">
            <button type="button" onClick={() => downloadBlob(outBlob, replaceExt(file.name, 'png').replace(/\.png$/, '-nobg.png'))} className="ark-btn ark-btn-primary">
              <Download className="h-4 w-4" /> Download Transparent PNG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
