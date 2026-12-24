import { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, formatBytes, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

function parsePageRanges(spec: string, total: number): number[] {
  const out: number[] = [];
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (part.includes('-')) {
      const [a, b] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        const start = Math.max(1, Math.min(a, b));
        const end = Math.min(total, Math.max(a, b));
        for (let i = start; i <= end; i++) out.push(i - 1);
      }
    } else {
      const n = parseInt(part, 10);
      if (!Number.isNaN(n) && n >= 1 && n <= total) out.push(n - 1);
    }
  }
  return [...new Set(out)];
}

// Merge PDFs
export function PdfMerge({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const merge = async () => {
    if (files.length < 2) return;
    setBusy(true); setError('');
    try {
      const out = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const copied = await out.copyPages(src, src.getPageIndices());
        copied.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), 'merged.pdf');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to merge PDFs');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" multiple compact title="Drop 2 or more PDF files to merge" onFiles={(f) => setFiles((p) => [...p, ...f])} />
      {files.length > 0 && (
        <div className="ark-panel space-y-2 p-4">
          {files.map((f, i) => (
            <div key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <span className="font-mono text-xs text-[var(--fg-subtle)]">{i + 1}.</span>{' '}
                <span className="truncate font-medium text-[var(--fg)]">{f.name}</span>
                <span className="ml-2 text-xs text-[var(--fg-muted)] tabular-nums">{formatBytes(f.size)}</span>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="ark-btn ark-btn-ghost !p-1"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === files.length - 1} className="ark-btn ark-btn-ghost !p-1"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setFiles((p) => p.filter((_, x) => x !== i))} className="ark-btn ark-btn-ghost !p-1"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
          {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFiles([])} className="ark-btn ark-btn-secondary !text-xs">Clear</button>
            <button type="button" onClick={merge} disabled={files.length < 2 || busy} className="ark-btn ark-btn-primary">
              <Download className="h-4 w-4" /> {busy ? 'Merging...' : `Merge ${files.length} PDFs`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Split / Extract / Delete / Reorder / Rotate / Watermark / Page Numbers / Bates / Metadata / Flatten
export function PdfManipulate({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'split';
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState('1-3');
  const [rotation, setRotation] = useState(90);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [wmOpacity, setWmOpacity] = useState(0.28);
  const [batesPrefix, setBatesPrefix] = useState('DOC-');
  const [meta, setMeta] = useState({ title: '', author: '', subject: '', keywords: '', creator: '', producer: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) return;
    setError(''); setMsg('');
    file.arrayBuffer().then((buf) => PDFDocument.load(buf, { ignoreEncryption: true })).then((doc) => {
      setPageCount(doc.getPageCount());
      setRanges(`1-${Math.min(3, doc.getPageCount())}`);
      setMeta({
        title: doc.getTitle() || '',
        author: doc.getAuthor() || '',
        subject: doc.getSubject() || '',
        keywords: doc.getKeywords() || '',
        creator: doc.getCreator() || '',
        producer: doc.getProducer() || ''
      });
    }).catch((e: Error) => setError(e.message));
  }, [file]);

  const run = async () => {
    if (!file) return;
    setBusy(true); setError(''); setMsg('');
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const total = doc.getPageCount();

      if (mode === 'split') {
        const zip = new JSZip();
        for (let i = 0; i < total; i++) {
          const single = await PDFDocument.create();
          const [p] = await single.copyPages(doc, [i]);
          single.addPage(p);
          zip.file(`${replaceExt(file.name, 'pdf').replace(/\.pdf$/, '')}-p${i + 1}.pdf`, await single.save());
        }
        downloadBlob(await zip.generateAsync({ type: 'blob' }), `${replaceExt(file.name, 'zip').replace(/\.zip$/, '')}-pages.zip`);
        setMsg(`Split into ${total} single-page PDFs inside a ZIP.`);
      } else if (mode === 'extract') {
        const idxs = parsePageRanges(ranges, total);
        if (idxs.length === 0) throw new Error('No valid pages matched that range.');
        const out = await PDFDocument.create();
        const copied = await out.copyPages(doc, idxs);
        copied.forEach((p) => out.addPage(p));
        downloadBlob(new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' }), `extracted-${file.name}`);
        setMsg(`Extracted ${idxs.length} page(s).`);
      } else if (mode === 'delete') {
        const toDel = new Set(parsePageRanges(ranges, total));
        const keep = Array.from({ length: total }, (_, i) => i).filter((i) => !toDel.has(i));
        if (keep.length === 0) throw new Error('Cannot delete every page.');
        const out = await PDFDocument.create();
        const copied = await out.copyPages(doc, keep);
        copied.forEach((p) => out.addPage(p));
        downloadBlob(new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' }), `trimmed-${file.name}`);
        setMsg(`Removed ${toDel.size} page(s); ${keep.length} remaining.`);
      } else if (mode === 'rotate') {
        doc.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + rotation) % 360)));
        downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `rotated-${file.name}`);
        setMsg(`Rotated all ${total} pages by ${rotation}°.`);
      } else if (mode === 'watermark') {
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        for (const p of doc.getPages()) {
          const { width, height } = p.getSize();
          const size = Math.max(24, Math.min(width, height) * 0.085);
          p.drawText(watermarkText || 'WATERMARK', {
            x: width * 0.16,
            y: height * 0.42,
            size,
            font,
            color: rgb(0.45, 0.45, 0.5),
            opacity: wmOpacity,
            rotate: degrees(35)
          });
        }
        downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `watermarked-${file.name}`);
        setMsg('Added watermark to all pages.');
      } else if (mode === 'numbers' || mode === 'bates') {
        const font = await doc.embedFont(StandardFonts.Helvetica);
        doc.getPages().forEach((p, idx) => {
          const { width } = p.getSize();
          const label = mode === 'bates' ? `${batesPrefix}${String(idx + 1).padStart(5, '0')}` : `${idx + 1} / ${total}`;
          p.drawText(label, { x: mode === 'bates' ? width - 110 : width / 2 - 16, y: 20, size: 10, font, color: rgb(0.3, 0.3, 0.35) });
        });
        downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `numbered-${file.name}`);
        setMsg(`Added ${mode === 'bates' ? 'Bates' : 'page'} numbers to ${total} pages.`);
      } else if (mode === 'metadata') {
        doc.setTitle(meta.title); doc.setAuthor(meta.author); doc.setSubject(meta.subject);
        doc.setKeywords(meta.keywords ? meta.keywords.split(',').map((s) => s.trim()) : []);
        doc.setCreator(meta.creator); doc.setProducer(meta.producer);
        downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `updated-${file.name}`);
        setMsg('Saved updated PDF metadata.');
      } else if (mode === 'scrub') {
        const clean = await PDFDocument.create();
        const copied = await clean.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => clean.addPage(p));
        clean.setTitle(''); clean.setAuthor(''); clean.setSubject(''); clean.setKeywords([]); clean.setCreator(''); clean.setProducer('');
        downloadBlob(new Blob([(await clean.save({ useObjectStreams: true })) as BlobPart], { type: 'application/pdf' }), `clean-${file.name}`);
        setMsg('Scrubbed all PDF metadata and rebuilt cleanly.');
      } else if (mode === 'flatten') {
        try { doc.getForm().flatten(); } catch {}
        const bytes = await doc.save({ useObjectStreams: true });
        downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `flattened-${file.name}`);
        setMsg(`Flattened & optimized: ${formatBytes(file.size)} → ${formatBytes(bytes.byteLength)}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF operation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" title="Drop a PDF document" onFiles={(f) => setFile(f[0])} />
      {file && (
        <div className="ark-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{file.name}</p>
              <p className="text-xs text-[var(--fg-muted)] tabular-nums">{pageCount} pages · {formatBytes(file.size)}</p>
            </div>
            <button type="button" onClick={() => setFile(null)} className="ark-btn ark-btn-secondary !text-xs">Change PDF</button>
          </div>

          {(mode === 'extract' || mode === 'delete') && (
            <div>
              <label className="ark-label">{mode === 'extract' ? 'Pages to Extract' : 'Pages to Delete'} (e.g. 1-3, 5, 8)</label>
              <input className="ark-input font-mono text-sm" value={ranges} onChange={(e) => setRanges(e.target.value)} />
            </div>
          )}
          {mode === 'rotate' && (
            <div className="flex gap-2">
              {[90, 180, 270].map((a) => (
                <button key={a} type="button" onClick={() => setRotation(a)} className={`ark-btn ${rotation === a ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}>{a}° CW</button>
              ))}
            </div>
          )}
          {mode === 'watermark' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="ark-label">Watermark Text</label><input className="ark-input" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} /></div>
              <div><label className="ark-label">Opacity ({Math.round(wmOpacity * 100)}%)</label><input type="range" min={0.05} max={0.9} step={0.05} value={wmOpacity} onChange={(e) => setWmOpacity(+e.target.value)} className="mt-2 w-full accent-[var(--accent)]" /></div>
            </div>
          )}
          {mode === 'bates' && (
            <div><label className="ark-label">Bates Prefix</label><input className="ark-input !max-w-xs font-mono" value={batesPrefix} onChange={(e) => setBatesPrefix(e.target.value)} /></div>
          )}
          {mode === 'metadata' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(['title', 'author', 'subject', 'keywords', 'creator', 'producer'] as const).map((k) => (
                <div key={k}><label className="ark-label capitalize">{k}</label><input className="ark-input text-xs" value={meta[k]} onChange={(e) => setMeta((m) => ({ ...m, [k]: e.target.value }))} /></div>
              ))}
            </div>
          )}

          {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
          {msg && <p className="text-xs font-medium text-[var(--local)]">{msg}</p>}

          <button type="button" onClick={run} disabled={busy} className="ark-btn ark-btn-primary">
            <Download className="h-4 w-4" /> {busy ? 'Processing PDF...' : 'Process & Download'}
          </button>
        </div>
      )}
    </div>
  );
}

// Images to PDF
export function ImagesToPdf({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [margin, setMargin] = useState(24);
  const [fit, setFit] = useState<'a4' | 'letter' | 'image'>('a4');
  const [busy, setBusy] = useState(false);

  const build = async () => {
    if (files.length === 0) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.create();
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        let embedded;
        if (f.type === 'image/png') embedded = await doc.embedPng(bytes);
        else if (f.type === 'image/jpeg' || f.type === 'image/jpg') embedded = await doc.embedJpg(bytes);
        else {
          // Convert WebP/BMP/GIF via canvas to PNG
          const url = URL.createObjectURL(f);
          const img = await new Promise<HTMLImageElement>((res, rej) => {
            const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url;
          });
          URL.revokeObjectURL(url);
          const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
          c.getContext('2d')!.drawImage(img, 0, 0);
          const pngBlob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/png'));
          embedded = await doc.embedPng(await pngBlob.arrayBuffer());
        }
        const { width, height } = embedded.scale(1);
        const pageSize: [number, number] =
          fit === 'a4' ? [595.28, 841.89] : fit === 'letter' ? [612, 792] : [width + margin * 2, height + margin * 2];
        const page = doc.addPage(pageSize);
        const maxW = pageSize[0] - margin * 2;
        const maxH = pageSize[1] - margin * 2;
        const scale = Math.min(maxW / width, maxH / height, fit === 'image' ? 1 : 999);
        const dw = width * scale;
        const dh = height * scale;
        page.drawImage(embedded, { x: (pageSize[0] - dw) / 2, y: (pageSize[1] - dh) / 2, width: dw, height: dh });
      }
      downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), 'images.pdf');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" multiple title="Drop images to combine into a PDF" onFiles={(f) => setFiles((p) => [...p, ...f])} />
      {files.length > 0 && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-medium text-[var(--fg)]">{files.length} image(s)</span>
            <select className="ark-input !w-auto !py-1" value={fit} onChange={(e) => setFit(e.target.value as typeof fit)}>
              <option value="a4">A4 Page</option>
              <option value="letter">US Letter</option>
              <option value="image">Match Image Size</option>
            </select>
            <label className="flex items-center gap-1.5 text-[var(--fg-muted)]">Margin <input type="number" className="ark-input !w-16 !py-1" value={margin} min={0} max={100} onChange={(e) => setMargin(+e.target.value)} /></label>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setFiles([])} className="ark-btn ark-btn-secondary !text-xs">Clear</button>
            <button type="button" onClick={build} disabled={busy} className="ark-btn ark-btn-primary"><Download className="h-4 w-4" /> {busy ? 'Building...' : 'Create PDF'}</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Sign PDF (draw signature pad & stamp on page)
export function PdfSigner({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [posX, setPosX] = useState(65);
  const [posY, setPosY] = useState(12);
  const [sigWidth, setSigWidth] = useState(180);
  const [drawing, setDrawing] = useState(false);
  const padRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    file.arrayBuffer().then((b) => PDFDocument.load(b, { ignoreEncryption: true })).then((d) => setTotalPages(d.getPageCount()));
  }, [file]);

  const clearPad = () => {
    const c = padRef.current;
    if (c) c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
  };

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * e.currentTarget.width, y: ((e.clientY - r.top) / r.height) * e.currentTarget.height };
  };

  const sign = async () => {
    if (!file || !padRef.current) return;
    const pngBlob = await new Promise<Blob>((res) => padRef.current!.toBlob((b) => res(b!), 'image/png'));
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const sigImg = await doc.embedPng(await pngBlob.arrayBuffer());
    const page = doc.getPage(Math.min(Math.max(1, pageNum), doc.getPageCount()) - 1);
    const { width, height } = page.getSize();
    const h = (sigImg.height / sigImg.width) * sigWidth;
    page.drawImage(sigImg, { x: (posX / 100) * width - sigWidth / 2, y: (posY / 100) * height, width: sigWidth, height: h });
    downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `signed-${file.name}`);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" compact title="Drop a PDF to add your signature" onFiles={(f) => setFile(f[0])} />
      <div className="ark-panel space-y-4 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--fg)]">Draw Your Signature</span>
          <button type="button" onClick={clearPad} className="ark-btn ark-btn-ghost !py-1 !text-xs">Clear</button>
        </div>
        <canvas
          ref={padRef}
          width={640}
          height={180}
          onPointerDown={(e) => {
            setDrawing(true);
            const ctx = e.currentTarget.getContext('2d')!;
            const { x, y } = getPt(e);
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(x, y);
          }}
          onPointerMove={(e) => {
            if (!drawing) return;
            const ctx = e.currentTarget.getContext('2d')!;
            const { x, y } = getPt(e);
            ctx.lineTo(x, y); ctx.stroke();
          }}
          onPointerUp={() => setDrawing(false)}
          onPointerLeave={() => setDrawing(false)}
          className="w-full cursor-crosshair touch-none rounded-xl border border-[var(--border)] bg-white"
        />
        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div><label className="ark-label">Page (1–{totalPages})</label><input type="number" min={1} max={totalPages} className="ark-input" value={pageNum} onChange={(e) => setPageNum(+e.target.value)} /></div>
          <div><label className="ark-label">X Position (%)</label><input type="number" min={5} max={95} className="ark-input" value={posX} onChange={(e) => setPosX(+e.target.value)} /></div>
          <div><label className="ark-label">Y from Bottom (%)</label><input type="number" min={2} max={90} className="ark-input" value={posY} onChange={(e) => setPosY(+e.target.value)} /></div>
          <div><label className="ark-label">Width (pt)</label><input type="number" min={60} max={360} className="ark-input" value={sigWidth} onChange={(e) => setSigWidth(+e.target.value)} /></div>
        </div>
        <button type="button" onClick={sign} disabled={!file} className="ark-btn ark-btn-primary">
          <Download className="h-4 w-4" /> Sign & Download PDF
        </button>
      </div>
    </div>
  );
}
