import { useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, formatBytes } from '../../lib/format';
import type { ToolProps } from '../../types';

// File Splitter & Rejoiner
export function FileSplitterJoiner({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [chunkMb, setChunkMb] = useState(5);
  const [busy, setBusy] = useState(false);

  const splitToZip = async () => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    try {
      const size = Math.max(1, chunkMb) * 1024 * 1024;
      const zip = new JSZip();
      let part = 1;
      for (let off = 0; off < f.size; off += size) {
        zip.file(`${f.name}.part${String(part++).padStart(3, '0')}`, f.slice(off, off + size));
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `${f.name}.parts.zip`);
    } finally {
      setBusy(false);
    }
  };

  const joinParts = async () => {
    if (files.length < 2) return;
    const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const outName = sorted[0].name.replace(/\.part\d+$/i, '') || 'rejoined-file';
    downloadBlob(new Blob(sorted), outName);
  };

  return (
    <div className="space-y-4">
      <FileDrop multiple title="Drop 1 file to split into chunks, or multiple .part files to rejoin" onFiles={setFiles} />
      {files.length > 0 && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
          <span>{files.length === 1 ? `${files[0].name} (${formatBytes(files[0].size)})` : `${files.length} part files selected`}</span>
          {files.length === 1 ? (
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-[var(--fg-muted)]">Chunk (MB) <input type="number" min={1} max={500} className="ark-input !w-20 !py-1" value={chunkMb} onChange={(e) => setChunkMb(+e.target.value)} /></label>
              <button type="button" onClick={splitToZip} disabled={busy} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Split → ZIP</button>
            </div>
          ) : (
            <button type="button" onClick={joinParts} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Rejoin {files.length} Parts</button>
          )}
        </div>
      )}
    </div>
  );
}
