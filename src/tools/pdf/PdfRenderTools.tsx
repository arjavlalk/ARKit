import { useState } from 'react';
import JSZip from 'jszip';
import { Download, Loader2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { downloadBlob, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}

// PDF to Images & PDF to Text (powered by pdfjs-dist)
export function PdfRenderTool({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'images';
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [scale, setScale] = useState(1.6);
  const [fmt, setFmt] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState<Array<{ page: number; url: string; blob: Blob }>>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const run = async (target: File) => {
    setBusy(true); setError(''); setText('');
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImages([]);
    try {
      const pdfjs = await loadPdfJs();
      const doc = await pdfjs.getDocument({ data: await target.arrayBuffer() }).promise;
      if (mode === 'text') {
        const parts: string[] = [];
        for (let p = 1; p <= doc.numPages; p++) {
          const page = await doc.getPage(p);
          const tc = await page.getTextContent();
          parts.push(`--- Page ${p} ---\n${tc.items.map((it) => ('str' in it ? it.str : '')).join(' ')}`);
        }
        setText(parts.join('\n\n'));
      } else {
        const out = [];
        for (let p = 1; p <= doc.numPages; p++) {
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale });
          const c = document.createElement('canvas');
          c.width = vp.width; c.height = vp.height;
          await page.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
          const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), fmt, 0.92));
          out.push({ page: p, url: URL.createObjectURL(blob), blob });
        }
        setImages(out);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read PDF');
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    if (!file || images.length === 0) return;
    const ext = fmt === 'image/png' ? 'png' : 'jpg';
    const zip = new JSZip();
    images.forEach((im) => zip.file(`${replaceExt(file.name, ext).replace(/\.[^.]+$/, '')}-p${im.page}.${ext}`, im.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'pdf-images.zip');
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept="application/pdf,.pdf"
        title={mode === 'text' ? 'Drop a PDF to extract plain text' : 'Drop a PDF to render every page as PNG/JPG'}
        onFiles={(f) => {
          setFile(f[0]);
          run(f[0]);
        }}
      />
      {mode === 'images' && file && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs">
          <div className="flex items-center gap-3">
            <select className="ark-input !w-auto !py-1" value={fmt} onChange={(e) => setFmt(e.target.value as typeof fmt)}>
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
            </select>
            <label className="flex items-center gap-2">Scale: {scale}× <input type="range" min={1} max={3} step={0.2} value={scale} onChange={(e) => setScale(+e.target.value)} className="w-24 accent-[var(--accent)]" /></label>
            <button type="button" onClick={() => run(file)} disabled={busy} className="ark-btn ark-btn-secondary !py-1 !text-xs">Re-render</button>
          </div>
          {images.length > 0 && (
            <button type="button" onClick={downloadZip} className="ark-btn ark-btn-primary !text-xs">
              <Download className="h-3.5 w-3.5" /> Download All ({images.length}) ZIP
            </button>
          )}
        </div>
      )}
      {busy && (
        <div className="flex items-center gap-2 text-sm text-[var(--fg-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" /> Rendering PDF locally...
        </div>
      )}
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {mode === 'text' && text && (
        <div className="ark-panel space-y-2 p-4">
          <div className="flex justify-between"><span className="text-xs font-semibold">Extracted Text</span><CopyButton value={text} size="xs" /></div>
          <textarea readOnly rows={14} className="ark-input font-mono text-xs" value={text} />
        </div>
      )}
      {mode === 'images' && images.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((im) => (
            <div key={im.page} className="ark-panel overflow-hidden p-2">
              <img src={im.url} alt={`Page ${im.page}`} className="w-full rounded-lg border border-[var(--border)]" />
              <div className="mt-2 flex items-center justify-between px-1 text-xs">
                <span className="text-[var(--fg-muted)]">Page {im.page}</span>
                <button type="button" onClick={() => downloadBlob(im.blob, `page-${im.page}.${fmt === 'image/png' ? 'png' : 'jpg'}`)} className="ark-btn ark-btn-ghost !px-2 !py-1 !text-xs"><Download className="h-3 w-3" /> Save</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
