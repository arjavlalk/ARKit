import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import JSZip from 'jszip';
import { ArrowLeft, ArrowRight, Download, Loader2, RotateCw, Trash2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob } from '../../lib/format';
import type { ToolProps } from '../../types';

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}

// Visual PDF Page Reorder / Rotate / Delete (with live thumbnails)
export function PdfVisualReorder({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [pages, setPages] = useState<Array<{ origIndex: number; thumb: string; rot: number }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadThumbs = async (f: File) => {
    setFile(f); setBusy(true); setError(''); setPages([]);
    try {
      const pdfjs = await loadPdfJs();
      const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      const list = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const p = await doc.getPage(i);
        const vp = p.getViewport({ scale: 0.45 });
        const c = document.createElement('canvas');
        c.width = vp.width; c.height = vp.height;
        await p.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
        list.push({ origIndex: i - 1, thumb: c.toDataURL('image/jpeg', 0.8), rot: 0 });
      }
      setPages(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to render PDF thumbnails.');
    } finally {
      setBusy(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    setPages((prev) => {
      const next = [...prev];
      const t = idx + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  const exportPdf = async () => {
    if (!file || pages.length === 0) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, pages.map((p) => p.origIndex));
      copied.forEach((page, i) => {
        if (pages[i].rot !== 0) page.setRotation(degrees((page.getRotation().angle + pages[i].rot) % 360));
        out.addPage(page);
      });
      downloadBlob(new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' }), `reordered-${file.name}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" title="Drop a PDF to visually reorder, rotate, or delete pages" onFiles={(f) => loadThumbs(f[0])} />
      {busy && (
        <div className="flex items-center gap-2 text-sm text-[var(--fg-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" /> Rendering page thumbnails...
        </div>
      )}
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--fg-muted)] tabular-nums">{pages.length} page(s) in export order</span>
            <button type="button" onClick={exportPdf} disabled={busy} className="ark-btn ark-btn-primary">
              <Download className="h-4 w-4" /> Export Reordered PDF
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((p, idx) => (
              <div key={`${p.origIndex}-${idx}`} className="ark-panel flex flex-col p-2">
                <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-[var(--bg-subtle)] p-1">
                  <img src={p.thumb} alt={`Page ${p.origIndex + 1}`} style={{ transform: `rotate(${p.rot}deg)` }} className="max-h-44 transition-transform" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[var(--fg-muted)]">#{idx + 1} (p{p.origIndex + 1})</span>
                  <div className="flex gap-0.5">
                    <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="ark-btn ark-btn-ghost !p-1" title="Move left"><ArrowLeft className="h-3 w-3" /></button>
                    <button type="button" onClick={() => move(idx, 1)} disabled={idx === pages.length - 1} className="ark-btn ark-btn-ghost !p-1" title="Move right"><ArrowRight className="h-3 w-3" /></button>
                    <button type="button" onClick={() => setPages((prev) => prev.map((x, i) => (i === idx ? { ...x, rot: (x.rot + 90) % 360 } : x)))} className="ark-btn ark-btn-ghost !p-1" title="Rotate 90°"><RotateCw className="h-3 w-3" /></button>
                    <button type="button" onClick={() => setPages((prev) => prev.filter((_, i) => i !== idx))} disabled={pages.length === 1} className="ark-btn ark-btn-ghost !p-1" title="Delete page"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Word (.docx) to Printable PDF / HTML (parsed locally via JSZip + DOMParser)
export function DocxToPdf({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [error, setError] = useState('');

  const parseDocx = async (f: File) => {
    setFile(f); setError(''); setParagraphs([]);
    try {
      const zip = await JSZip.loadAsync(f);
      const docXml = await zip.file('word/document.xml')?.async('text');
      if (!docXml) throw new Error('Could not find word/document.xml inside this .docx file.');
      const xml = new DOMParser().parseFromString(docXml, 'application/xml');
      const pNodes = Array.from(xml.getElementsByTagName('w:p'));
      const lines = pNodes.map((p) => Array.from(p.getElementsByTagName('w:t')).map((t) => t.textContent || '').join('')).filter((l) => l.trim().length > 0);
      setParagraphs(lines);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not parse .docx file.');
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" title="Drop a Word .docx file to preview & save as PDF" onFiles={(f) => parseDocx(f[0])} />
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {file && paragraphs.length > 0 && (
        <div className="space-y-3">
          <div className="no-print flex items-center justify-between">
            <span className="text-xs text-[var(--fg-muted)]">{file.name} · {paragraphs.length} paragraphs</span>
            <button type="button" onClick={() => window.print()} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Print / Save as PDF</button>
          </div>
          <div className="print-sheet ark-panel space-y-3 bg-white p-8 text-sm leading-relaxed text-slate-900">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      )}
    </div>
  );
}
