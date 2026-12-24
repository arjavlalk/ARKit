import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Loader2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { downloadBlob, downloadText, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}

// PDF Delete Blank Pages & PDF to Markdown
export function PdfExtraTool({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'blank';
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [md, setMd] = useState('');

  const run = async (f: File) => {
    setFile(f); setBusy(true); setMsg(''); setMd('');
    try {
      const buf = await f.arrayBuffer();
      const pdfjs = await loadPdfJs();
      const doc = await pdfjs.getDocument({ data: buf }).promise;

      if (mode === 'markdown') {
        const parts: string[] = [];
        for (let p = 1; p <= doc.numPages; p++) {
          const page = await doc.getPage(p);
          const tc = await page.getTextContent();
          const line = tc.items.map((it) => ('str' in it ? it.str : '')).join(' ').replace(/\s+/g, ' ').trim();
          if (line) parts.push(`## Page ${p}\n\n${line}`);
        }
        setMd(parts.join('\n\n'));
        setMsg(`Converted ${doc.numPages} page(s) to Markdown.`);
      } else {
        const keepIndices: number[] = [];
        for (let p = 1; p <= doc.numPages; p++) {
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale: 0.25 });
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(vp.width));
          c.height = Math.max(1, Math.round(vp.height));
          await page.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
          const pixels = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
          let dark = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i] < 245 || pixels[i + 1] < 245 || pixels[i + 2] < 245) dark++;
          }
          if (dark / (pixels.length / 4) > 0.002) keepIndices.push(p - 1);
        }
        const src = await PDFDocument.load(buf, { ignoreEncryption: true });
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, keepIndices.length ? keepIndices : [0]);
        copied.forEach((p) => out.addPage(p));
        const removed = doc.numPages - keepIndices.length;
        downloadBlob(new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' }), `no-blanks-${f.name}`);
        setMsg(`Removed ${removed} blank page(s); kept ${keepIndices.length} page(s).`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" title={mode === 'markdown' ? 'Drop a PDF to extract as Markdown (.md)' : 'Drop a scanned PDF to auto-remove blank pages'} onFiles={(f) => run(f[0])} />
      {busy && <div className="flex items-center gap-2 text-sm text-[var(--fg-muted)]"><Loader2 className="h-4 w-4 animate-spin" /> Analyzing pages locally...</div>}
      {msg && <p className="text-xs font-medium text-[var(--local)]">{msg}</p>}
      {md && file && (
        <div className="ark-panel space-y-2 p-4">
          <div className="flex justify-between">
            <span className="text-xs font-semibold">Markdown Output</span>
            <div className="flex gap-2">
              <CopyButton value={md} size="xs" />
              <button type="button" onClick={() => downloadText(md, replaceExt(file.name, 'md'))} className="ark-btn ark-btn-primary !py-1 !text-xs"><Download className="h-3.5 w-3.5" /> Save .md</button>
            </div>
          </div>
          <textarea readOnly className="ark-input font-mono text-xs" rows={14} value={md} />
        </div>
      )}
    </div>
  );
}
