import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { Download, Loader2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, formatBytes } from '../../lib/format';
import type { ToolProps } from '../../types';

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}

// Compress PDF to Exact Target Size (200 KB, 1 MB, 2 MB, custom)
export function PdfTargetCompress({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [targetKb, setTargetKb] = useState(1024);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const run = async () => {
    if (!file) return;
    setBusy(true); setStatus('Rendering PDF pages...');
    try {
      const pdfjs = await loadPdfJs();
      const src = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const targetBytes = targetKb * 1024;
      let bestBytes: Uint8Array | null = null;

      for (const [scale, q] of [[1.4, 0.78], [1.2, 0.62], [1.0, 0.48], [0.85, 0.35], [0.7, 0.25]] as const) {
        setStatus(`Testing ${Math.round(scale * 100)}% scale, ${Math.round(q * 100)}% quality...`);
        const out = await PDFDocument.create();
        for (let p = 1; p <= src.numPages; p++) {
          const page = await src.getPage(p);
          const vp = page.getViewport({ scale });
          const c = document.createElement('canvas');
          c.width = vp.width; c.height = vp.height;
          await page.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
          const jpgBlob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', q));
          const embedded = await out.embedJpg(await jpgBlob.arrayBuffer());
          const newPage = out.addPage([vp.width, vp.height]);
          newPage.drawImage(embedded, { x: 0, y: 0, width: vp.width, height: vp.height });
        }
        const bytes = await out.save({ useObjectStreams: true });
        bestBytes = bytes;
        if (bytes.byteLength <= targetBytes) break;
      }

      if (bestBytes) {
        downloadBlob(new Blob([bestBytes as BlobPart], { type: 'application/pdf' }), `compressed-${file.name}`);
        setStatus(`Done: ${formatBytes(file.size)} → ${formatBytes(bestBytes.byteLength)}`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" title="Drop a PDF to compress under a target KB / MB limit" onFiles={(f) => setFile(f[0])} />
      {file && (
        <div className="ark-panel space-y-4 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[var(--fg)]">{file.name} ({formatBytes(file.size)})</span>
            <div className="flex flex-wrap gap-1.5">
              {[[200, '200 KB'], [500, '500 KB'], [1024, '1 MB'], [2048, '2 MB']].map(([kb, label]) => (
                <button key={kb as number} type="button" onClick={() => setTargetKb(kb as number)} className={`ark-btn ${targetKb === kb ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-2.5 !py-1 !text-xs`}>{label as string}</button>
              ))}
              <input type="number" className="ark-input !w-24 !py-1" value={targetKb} min={50} onChange={(e) => setTargetKb(+e.target.value)} />
            </div>
          </div>
          {status && <p className="text-[var(--fg-muted)]">{status}</p>}
          <button type="button" onClick={run} disabled={busy} className="ark-btn ark-btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {busy ? 'Compressing...' : `Compress to ≤ ${targetKb} KB`}
          </button>
        </div>
      )}
    </div>
  );
}

// EPUB & Excel (.xlsx) to Printable PDF
export function OfficeEpubToPdf({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'xlsx';
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [rows, setRows] = useState<string[][]>([]);
  const [chapters, setChapters] = useState<string[]>([]);
  const [error, setError] = useState('');

  const handle = async (f: File) => {
    setFile(f); setError(''); setRows([]); setChapters([]);
    try {
      const zip = await JSZip.loadAsync(f);
      if (mode === 'epub') {
        const htmlFiles = Object.values(zip.files).filter((z) => /\.(xhtml|html|htm)$/i.test(z.name) && !z.dir);
        if (htmlFiles.length === 0) throw new Error('No readable HTML/XHTML chapters found in EPUB.');
        const texts = await Promise.all(htmlFiles.slice(0, 40).map(async (z) => {
          const doc = new DOMParser().parseFromString(await z.async('text'), 'text/html');
          return doc.body?.innerText?.trim() || '';
        }));
        setChapters(texts.filter(Boolean));
      } else {
        const sharedXml = await zip.file('xl/sharedStrings.xml')?.async('text');
        const shared: string[] = [];
        if (sharedXml) {
          const sdoc = new DOMParser().parseFromString(sharedXml, 'application/xml');
          Array.from(sdoc.getElementsByTagName('si')).forEach((si) => shared.push(si.textContent || ''));
        }
        const sheetXml = await zip.file('xl/worksheets/sheet1.xml')?.async('text');
        if (!sheetXml) throw new Error('Could not find xl/worksheets/sheet1.xml inside .xlsx');
        const doc = new DOMParser().parseFromString(sheetXml, 'application/xml');
        const parsedRows = Array.from(doc.getElementsByTagName('row')).map((r) =>
          Array.from(r.getElementsByTagName('c')).map((c) => {
            const t = c.getAttribute('t');
            const v = c.getElementsByTagName('v')[0]?.textContent || '';
            return t === 's' ? shared[Number(v)] || '' : v;
          })
        );
        setRows(parsedRows);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse file locally.');
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept={mode === 'epub' ? '.epub' : '.xlsx'} title={mode === 'epub' ? 'Drop an .epub eBook to render & save as PDF' : 'Drop an Excel .xlsx file to render & save as PDF'} onFiles={(f) => handle(f[0])} />
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {file && (rows.length > 0 || chapters.length > 0) && (
        <div className="space-y-3">
          <div className="no-print flex items-center justify-between">
            <span className="text-xs text-[var(--fg-muted)]">{file.name}</span>
            <button type="button" onClick={() => window.print()} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Print / Save as PDF</button>
          </div>
          <div className="print-sheet ark-panel overflow-x-auto bg-white p-6 text-xs text-slate-900">
            {mode === 'epub' ? (
              <div className="space-y-4 leading-relaxed">{chapters.map((c, i) => <p key={i} className="whitespace-pre-line">{c}</p>)}</div>
            ) : (
              <table className="w-full border-collapse">
                <tbody>
                  {rows.slice(0, 300).map((r, i) => (
                    <tr key={i} className={i === 0 ? 'bg-slate-100 font-semibold' : 'border-t border-slate-200'}>
                      {r.map((cell, j) => <td key={j} className="border border-slate-200 px-2.5 py-1.5">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
