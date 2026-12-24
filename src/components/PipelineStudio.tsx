import { useState } from 'react';
import JSZip from 'jszip';
import { ArrowDown, Download, Layers, Plus, Trash2, Wand2 } from 'lucide-react';
import { FileDrop } from './FileDrop';
import { CopyButton } from './CopyButton';
import { downloadBlob, formatBytes, replaceExt } from '../lib/format';
import { md5 } from '../lib/hash';

type ImageStep =
  | { id: string; kind: 'resize'; width: number; height: number; keepAspect: boolean }
  | { id: string; kind: 'rotate'; angle: 90 | 180 | 270 }
  | { id: string; kind: 'filter'; preset: 'grayscale' | 'sepia' | 'invert' | 'contrast' | 'warm' }
  | { id: string; kind: 'watermark'; text: string; opacity: number }
  | { id: string; kind: 'round'; radius: number }
  | { id: string; kind: 'export'; format: 'image/webp' | 'image/png' | 'image/jpeg'; quality: number };

type TextStep =
  | { id: string; kind: 'trim' }
  | { id: string; kind: 'dedupe' }
  | { id: string; kind: 'removeBlank' }
  | { id: string; kind: 'sort'; desc: boolean }
  | { id: string; kind: 'case'; mode: 'upper' | 'lower' | 'title' | 'slug' }
  | { id: string; kind: 'replace'; find: string; with: string; regex: boolean }
  | { id: string; kind: 'prefixSuffix'; prefix: string; suffix: string }
  | { id: string; kind: 'encode'; mode: 'base64' | 'url' | 'md5' };

const uid = () => Math.random().toString(36).slice(2, 9);

function loadImg(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode ${file.name}`));
    };
    img.src = url;
  });
}

async function runImagePipeline(file: File, steps: ImageStep[]): Promise<{ blob: Blob; ext: string; name: string }> {
  const img = await loadImg(file);
  let canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  let ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);

  let format: 'image/webp' | 'image/png' | 'image/jpeg' = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
  let quality = 0.85;

  for (const step of steps) {
    if (step.kind === 'resize') {
      let tw = Math.max(1, step.width || canvas.width);
      let th = Math.max(1, step.height || canvas.height);
      if (step.keepAspect) {
        const ratio = Math.min(tw / canvas.width, th / canvas.height);
        tw = Math.max(1, Math.round(canvas.width * ratio));
        th = Math.max(1, Math.round(canvas.height * ratio));
      }
      const next = document.createElement('canvas');
      next.width = tw;
      next.height = th;
      next.getContext('2d')!.drawImage(canvas, 0, 0, tw, th);
      canvas = next;
    } else if (step.kind === 'rotate') {
      const next = document.createElement('canvas');
      const swap = step.angle === 90 || step.angle === 270;
      next.width = swap ? canvas.height : canvas.width;
      next.height = swap ? canvas.width : canvas.height;
      const nctx = next.getContext('2d')!;
      nctx.translate(next.width / 2, next.height / 2);
      nctx.rotate((step.angle * Math.PI) / 180);
      nctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
      canvas = next;
    } else if (step.kind === 'filter') {
      const next = document.createElement('canvas');
      next.width = canvas.width;
      next.height = canvas.height;
      const nctx = next.getContext('2d')!;
      const filters: Record<string, string> = {
        grayscale: 'grayscale(100%)',
        sepia: 'sepia(90%)',
        invert: 'invert(100%)',
        contrast: 'contrast(130%) saturate(115%)',
        warm: 'sepia(25%) saturate(120%) brightness(103%)'
      };
      nctx.filter = filters[step.preset];
      nctx.drawImage(canvas, 0, 0);
      canvas = next;
    } else if (step.kind === 'watermark') {
      ctx = canvas.getContext('2d')!;
      ctx.save();
      ctx.globalAlpha = step.opacity;
      const size = Math.max(16, Math.round(Math.min(canvas.width, canvas.height) * 0.055));
      ctx.font = `700 ${size}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(step.text || 'ARKit', canvas.width - size * 0.7, canvas.height - size * 0.55);
      ctx.restore();
    } else if (step.kind === 'round') {
      const next = document.createElement('canvas');
      next.width = canvas.width;
      next.height = canvas.height;
      const nctx = next.getContext('2d')!;
      const r = Math.min(step.radius, Math.min(canvas.width, canvas.height) / 2);
      nctx.beginPath();
      nctx.moveTo(r, 0);
      nctx.arcTo(canvas.width, 0, canvas.width, canvas.height, r);
      nctx.arcTo(canvas.width, canvas.height, 0, canvas.height, r);
      nctx.arcTo(0, canvas.height, 0, 0, r);
      nctx.arcTo(0, 0, canvas.width, 0, r);
      nctx.closePath();
      nctx.clip();
      nctx.drawImage(canvas, 0, 0);
      canvas = next;
      format = 'image/png';
    } else if (step.kind === 'export') {
      format = step.format;
      quality = step.quality;
    }
  }

  // Re-drawing through canvas automatically strips EXIF/GPS metadata
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), format, quality);
  });
  const ext = format === 'image/webp' ? 'webp' : format === 'image/png' ? 'png' : 'jpg';
  return { blob, ext, name: replaceExt(file.name, ext) };
}

function runTextPipeline(input: string, steps: TextStep[]): string {
  let out = input;
  for (const step of steps) {
    if (step.kind === 'trim') out = out.split(/\r?\n/).map((l) => l.trim()).join('\n');
    else if (step.kind === 'removeBlank') out = out.split(/\r?\n/).filter((l) => l.trim().length > 0).join('\n');
    else if (step.kind === 'dedupe') out = [...new Set(out.split(/\r?\n/))].join('\n');
    else if (step.kind === 'sort') {
      const lines = out.split(/\r?\n/).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (step.desc) lines.reverse();
      out = lines.join('\n');
    } else if (step.kind === 'case') {
      if (step.mode === 'upper') out = out.toUpperCase();
      else if (step.mode === 'lower') out = out.toLowerCase();
      else if (step.mode === 'title') out = out.replace(/\b\w/g, (c) => c.toUpperCase());
      else out = out.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
    } else if (step.kind === 'replace' && step.find) {
      try {
        out = step.regex ? out.replace(new RegExp(step.find, 'g'), step.with) : out.split(step.find).join(step.with);
      } catch {}
    } else if (step.kind === 'prefixSuffix') {
      out = out.split(/\r?\n/).map((l) => `${step.prefix}${l}${step.suffix}`).join('\n');
    } else if (step.kind === 'encode') {
      if (step.mode === 'base64') out = btoa(unescape(encodeURIComponent(out)));
      else if (step.mode === 'url') out = encodeURIComponent(out);
      else out = md5(out);
    }
  }
  return out;
}

export function PipelineStudio() {
  const [mode, setMode] = useState<'image' | 'text'>('image');
  const [files, setFiles] = useState<File[]>([]);
  const [imgSteps, setImgSteps] = useState<ImageStep[]>([
    { id: uid(), kind: 'resize', width: 1200, height: 1200, keepAspect: true },
    { id: uid(), kind: 'export', format: 'image/webp', quality: 0.82 }
  ]);
  const [imgResults, setImgResults] = useState<Array<{ name: string; before: number; after: number; url: string; blob: Blob }>>([]);
  const [running, setRunning] = useState(false);

  const [textInput, setTextInput] = useState('  Apple  \nbanana\n\nApple\ncherry  \n  date');
  const [textSteps, setTextSteps] = useState<TextStep[]>([
    { id: uid(), kind: 'trim' },
    { id: uid(), kind: 'removeBlank' },
    { id: uid(), kind: 'dedupe' },
    { id: uid(), kind: 'sort', desc: false }
  ]);

  const textOutput = runTextPipeline(textInput, textSteps);

  const executeImages = async () => {
    if (files.length === 0) return;
    setRunning(true);
    try {
      imgResults.forEach((r) => URL.revokeObjectURL(r.url));
      const out = [];
      for (const f of files) {
        const res = await runImagePipeline(f, imgSteps);
        out.push({ name: res.name, before: f.size, after: res.blob.size, url: URL.createObjectURL(res.blob), blob: res.blob });
      }
      setImgResults(out);
    } finally {
      setRunning(false);
    }
  };

  const downloadZip = async () => {
    if (imgResults.length === 1) {
      downloadBlob(imgResults[0].blob, imgResults[0].name);
      return;
    }
    const zip = new JSZip();
    imgResults.forEach((r) => zip.file(r.name, r.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'arkit-pipeline.zip');
  };

  const addImgStep = (kind: ImageStep['kind']) => {
    if (kind === 'resize') setImgSteps((s) => [...s, { id: uid(), kind: 'resize', width: 1080, height: 1080, keepAspect: true }]);
    if (kind === 'rotate') setImgSteps((s) => [...s, { id: uid(), kind: 'rotate', angle: 90 }]);
    if (kind === 'filter') setImgSteps((s) => [...s, { id: uid(), kind: 'filter', preset: 'grayscale' }]);
    if (kind === 'watermark') setImgSteps((s) => [...s, { id: uid(), kind: 'watermark', text: '© ARKit', opacity: 0.65 }]);
    if (kind === 'round') setImgSteps((s) => [...s, { id: uid(), kind: 'round', radius: 32 }]);
    if (kind === 'export') setImgSteps((s) => [...s, { id: uid(), kind: 'export', format: 'image/webp', quality: 0.8 }]);
  };

  const addTextStep = (kind: TextStep['kind']) => {
    if (kind === 'trim') setTextSteps((s) => [...s, { id: uid(), kind: 'trim' }]);
    if (kind === 'dedupe') setTextSteps((s) => [...s, { id: uid(), kind: 'dedupe' }]);
    if (kind === 'removeBlank') setTextSteps((s) => [...s, { id: uid(), kind: 'removeBlank' }]);
    if (kind === 'sort') setTextSteps((s) => [...s, { id: uid(), kind: 'sort', desc: false }]);
    if (kind === 'case') setTextSteps((s) => [...s, { id: uid(), kind: 'case', mode: 'lower' }]);
    if (kind === 'replace') setTextSteps((s) => [...s, { id: uid(), kind: 'replace', find: '', with: '', regex: false }]);
    if (kind === 'prefixSuffix') setTextSteps((s) => [...s, { id: uid(), kind: 'prefixSuffix', prefix: '- ', suffix: '' }]);
    if (kind === 'encode') setTextSteps((s) => [...s, { id: uid(), kind: 'encode', mode: 'base64' }]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--fg)]">
            <Layers className="h-6 w-6 text-[var(--accent)]" />
            Pipeline Studio
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Chain multiple steps together and process files or text in one pass (metadata is stripped automatically on image export).
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setMode('image')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${mode === 'image' ? 'bg-[var(--surface)] text-[var(--fg)] shadow-sm' : 'text-[var(--fg-muted)]'}`}
          >
            Image Pipeline
          </button>
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${mode === 'text' ? 'bg-[var(--surface)] text-[var(--fg)] shadow-sm' : 'text-[var(--fg-muted)]'}`}
          >
            Text Pipeline
          </button>
        </div>
      </div>

      {mode === 'image' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <FileDrop
              accept="image/*"
              multiple
              compact
              title={files.length ? `${files.length} image(s) queued — click to add or replace` : 'Drop one or more images'}
              subtitle="Runs sequentially in memory; strips EXIF automatically"
              onFiles={(f) => {
                setFiles(f);
                setImgResults([]);
              }}
            />

            <div className="space-y-2.5">
              {imgSteps.map((step, idx) => (
                <div key={step.id} className="space-y-2">
                  <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-3.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-text)] tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold capitalize text-[var(--fg)]">{step.kind === 'round' ? 'Round Corners' : step.kind === 'export' ? 'Convert & Compress' : step.kind}</span>

                      {step.kind === 'resize' && (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <input type="number" className="ark-input !w-24 !py-1" value={step.width} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'resize' ? { ...x, width: +e.target.value } : x)))} />
                          <span>×</span>
                          <input type="number" className="ark-input !w-24 !py-1" value={step.height} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'resize' ? { ...x, height: +e.target.value } : x)))} />
                          <label className="inline-flex items-center gap-1 text-[var(--fg-muted)]">
                            <input type="checkbox" checked={step.keepAspect} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'resize' ? { ...x, keepAspect: e.target.checked } : x)))} />
                            Fit
                          </label>
                        </div>
                      )}
                      {step.kind === 'rotate' && (
                        <select className="ark-input !w-auto !py-1 text-xs" value={step.angle} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'rotate' ? { ...x, angle: +e.target.value as 90 | 180 | 270 } : x)))}>
                          <option value={90}>90° CW</option>
                          <option value={180}>180°</option>
                          <option value={270}>270° CW</option>
                        </select>
                      )}
                      {step.kind === 'filter' && (
                        <select className="ark-input !w-auto !py-1 text-xs" value={step.preset} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'filter' ? { ...x, preset: e.target.value as typeof step.preset } : x)))}>
                          <option value="grayscale">Grayscale</option>
                          <option value="sepia">Sepia</option>
                          <option value="contrast">Boost Contrast</option>
                          <option value="warm">Warm</option>
                          <option value="invert">Invert</option>
                        </select>
                      )}
                      {step.kind === 'watermark' && (
                        <div className="flex items-center gap-2">
                          <input className="ark-input !w-36 !py-1 text-xs" value={step.text} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'watermark' ? { ...x, text: e.target.value } : x)))} />
                          <input type="range" min={0.1} max={1} step={0.05} value={step.opacity} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'watermark' ? { ...x, opacity: +e.target.value } : x)))} className="w-20" />
                        </div>
                      )}
                      {step.kind === 'round' && (
                        <input type="number" className="ark-input !w-20 !py-1 text-xs" value={step.radius} min={0} max={500} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'round' ? { ...x, radius: +e.target.value } : x)))} />
                      )}
                      {step.kind === 'export' && (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <select className="ark-input !w-auto !py-1" value={step.format} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'export' ? { ...x, format: e.target.value as typeof step.format } : x)))}>
                            <option value="image/webp">WebP</option>
                            <option value="image/jpeg">JPG</option>
                            <option value="image/png">PNG</option>
                          </select>
                          {step.format !== 'image/png' && (
                            <label className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
                              <input type="range" min={0.1} max={1} step={0.02} value={step.quality} onChange={(e) => setImgSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'export' ? { ...x, quality: +e.target.value } : x)))} className="w-20" />
                              <span className="tabular-nums">{Math.round(step.quality * 100)}%</span>
                            </label>
                          )}
                        </div>
                      )}
                    </div>
                    <button type="button" onClick={() => setImgSteps((s) => s.filter((x) => x.id !== step.id))} className="ark-btn ark-btn-ghost !p-1.5">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {idx < imgSteps.length - 1 && (
                    <div className="flex justify-center text-[var(--fg-subtle)]">
                      <ArrowDown className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['resize', 'rotate', 'filter', 'watermark', 'round', 'export'] as const).map((k) => (
                <button key={k} type="button" onClick={() => addImgStep(k)} className="ark-btn ark-btn-secondary !px-2.5 !py-1.5 !text-xs capitalize">
                  <Plus className="h-3.5 w-3.5" /> {k === 'round' ? 'Round' : k}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button type="button" disabled={files.length === 0 || running} onClick={executeImages} className="ark-btn ark-btn-primary">
                <Wand2 className="h-4 w-4" />
                {running ? 'Processing...' : `Run Pipeline (${files.length})`}
              </button>
              {imgResults.length > 0 && (
                <button type="button" onClick={downloadZip} className="ark-btn ark-btn-secondary">
                  <Download className="h-4 w-4" />
                  {imgResults.length > 1 ? 'Download ZIP' : 'Download Image'}
                </button>
              )}
            </div>
          </div>

          <div className="ark-panel p-4">
            <h2 className="text-sm font-semibold text-[var(--fg)]">Output Preview</h2>
            {imgResults.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--fg-muted)]">Add images, configure steps, and run the pipeline to preview results and byte savings.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {imgResults.map((r, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                    <img src={r.url} alt={r.name} className="h-14 w-14 rounded-lg object-cover ark-checker" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[var(--fg)]">{r.name}</p>
                      <p className="text-[11px] text-[var(--fg-muted)] tabular-nums">
                        {formatBytes(r.before)} → <span className="font-semibold text-[var(--local)]">{formatBytes(r.after)}</span>
                      </p>
                    </div>
                    <button type="button" onClick={() => downloadBlob(r.blob, r.name)} className="ark-btn ark-btn-ghost !p-1.5">
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="ark-label">Input Text</label>
              <textarea className="ark-input font-mono text-xs" rows={6} value={textInput} onChange={(e) => setTextInput(e.target.value)} />
            </div>

            <div className="space-y-2">
              {textSteps.map((step, idx) => (
                <div key={step.id} className="ark-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent-text)]">{idx + 1}</span>
                    <span className="font-semibold capitalize text-[var(--fg)]">{step.kind === 'removeBlank' ? 'Remove Blank Lines' : step.kind === 'prefixSuffix' ? 'Prefix / Suffix' : step.kind}</span>
                    {step.kind === 'sort' && (
                      <label className="inline-flex items-center gap-1 text-[var(--fg-muted)]">
                        <input type="checkbox" checked={step.desc} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'sort' ? { ...x, desc: e.target.checked } : x)))} />
                        Reverse
                      </label>
                    )}
                    {step.kind === 'case' && (
                      <select className="ark-input !w-auto !py-1 text-xs" value={step.mode} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'case' ? { ...x, mode: e.target.value as typeof step.mode } : x)))}>
                        <option value="lower">lowercase</option>
                        <option value="upper">UPPERCASE</option>
                        <option value="title">Title Case</option>
                        <option value="slug">url-slug</option>
                      </select>
                    )}
                    {step.kind === 'replace' && (
                      <div className="flex items-center gap-1.5">
                        <input placeholder="Find" className="ark-input !w-24 !py-1 text-xs" value={step.find} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'replace' ? { ...x, find: e.target.value } : x)))} />
                        <input placeholder="Replace" className="ark-input !w-24 !py-1 text-xs" value={step.with} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'replace' ? { ...x, with: e.target.value } : x)))} />
                        <label className="inline-flex items-center gap-1 text-[var(--fg-muted)]">
                          <input type="checkbox" checked={step.regex} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'replace' ? { ...x, regex: e.target.checked } : x)))} />
                          Regex
                        </label>
                      </div>
                    )}
                    {step.kind === 'prefixSuffix' && (
                      <div className="flex items-center gap-1.5">
                        <input placeholder="Prefix" className="ark-input !w-20 !py-1 text-xs" value={step.prefix} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'prefixSuffix' ? { ...x, prefix: e.target.value } : x)))} />
                        <input placeholder="Suffix" className="ark-input !w-20 !py-1 text-xs" value={step.suffix} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'prefixSuffix' ? { ...x, suffix: e.target.value } : x)))} />
                      </div>
                    )}
                    {step.kind === 'encode' && (
                      <select className="ark-input !w-auto !py-1 text-xs" value={step.mode} onChange={(e) => setTextSteps((s) => s.map((x) => (x.id === step.id && x.kind === 'encode' ? { ...x, mode: e.target.value as typeof step.mode } : x)))}>
                        <option value="base64">Base64</option>
                        <option value="url">URL Encode</option>
                        <option value="md5">MD5 Hash</option>
                      </select>
                    )}
                  </div>
                  <button type="button" onClick={() => setTextSteps((s) => s.filter((x) => x.id !== step.id))} className="ark-btn ark-btn-ghost !p-1">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['trim', 'removeBlank', 'dedupe', 'sort', 'case', 'replace', 'prefixSuffix', 'encode'] as const).map((k) => (
                <button key={k} type="button" onClick={() => addTextStep(k)} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">
                  <Plus className="h-3 w-3" /> {k === 'removeBlank' ? 'No blanks' : k === 'prefixSuffix' ? 'Wrap' : k}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="ark-label !mb-0">Live Output</label>
              <CopyButton value={textOutput} size="xs" />
            </div>
            <textarea readOnly className="ark-input font-mono text-xs" rows={14} value={textOutput} />
          </div>
        </div>
      )}
    </div>
  );
}
