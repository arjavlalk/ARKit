import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { inspectFile } from '../../lib/fileDetect';
import { digestBytes, md5 } from '../../lib/hash';
import { downloadBlob, formatBytes } from '../../lib/format';
import type { DetectedFile, ToolProps } from '../../types';

// ZIP Creator
export function ZipCreator({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [zipName, setZipName] = useState('arkit-archive.zip');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    try {
      const zip = new JSZip();
      files.forEach((f) => zip.file(f.name, f));
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      downloadBlob(blob, zipName.endsWith('.zip') ? zipName : `${zipName}.zip`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop multiple title="Drop files to compress into a ZIP archive" onFiles={(f) => setFiles((p) => [...p, ...f])} />
      {files.length > 0 && (
        <div className="ark-panel space-y-3 p-4">
          <div className="max-h-60 divide-y divide-[var(--border)] overflow-y-auto">
            {files.map((f, i) => (
              <div key={i} className="flex justify-between py-2 text-xs">
                <span className="truncate font-medium text-[var(--fg)]">{f.name}</span>
                <span className="text-[var(--fg-muted)] tabular-nums">{formatBytes(f.size)}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <input className="ark-input !w-56 text-xs" value={zipName} onChange={(e) => setZipName(e.target.value)} />
            <div className="flex gap-2">
              <button type="button" onClick={() => setFiles([])} className="ark-btn ark-btn-secondary !text-xs">Clear</button>
              <button type="button" onClick={create} disabled={busy} className="ark-btn ark-btn-primary"><Download className="h-4 w-4" /> {busy ? 'Zipping...' : `Download ZIP (${files.length})`}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ZIP Extractor / Inspector
export function ZipExtractor({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [entries, setEntries] = useState<Array<{ name: string; dir: boolean; obj: JSZip.JSZipObject }>>([]);

  useEffect(() => {
    if (!file) return;
    JSZip.loadAsync(file).then((zip) => {
      const list = Object.values(zip.files).map((obj) => ({ name: obj.name, dir: obj.dir, obj }));
      setEntries(list);
    });
  }, [file]);

  return (
    <div className="space-y-4">
      <FileDrop accept=".zip,.docx,.xlsx,.pptx,.epub,.jar" title="Drop a ZIP archive to inspect & extract files" onFiles={(f) => setFile(f[0])} />
      {entries.length > 0 && (
        <div className="ark-panel divide-y divide-[var(--border)]">
          {entries.map((e) => (
            <div key={e.name} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
              <span className={`truncate font-mono ${e.dir ? 'font-semibold text-[var(--accent-text)]' : 'text-[var(--fg)]'}`}>{e.name}</span>
              {!e.dir && (
                <button type="button" onClick={async () => downloadBlob(await e.obj.async('blob'), e.name.split('/').pop() || 'file')} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">
                  <Download className="h-3 w-3" /> Extract
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Magic-Byte Detector + Windowed Hex Viewer
export function HexAndMagicTool({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'hex';
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [detected, setDetected] = useState<DetectedFile | null>(null);
  const [offset, setOffset] = useState(0);
  const [hexDump, setHexDump] = useState('');
  const windowSize = 512;

  useEffect(() => {
    if (!file) return;
    inspectFile(file).then(setDetected);
    file.slice(offset, offset + windowSize).arrayBuffer().then((ab) => {
      const b = new Uint8Array(ab);
      const lines: string[] = [];
      for (let i = 0; i < b.length; i += 16) {
        const chunk = b.slice(i, i + 16);
        const addr = (offset + i).toString(16).padStart(8, '0');
        const hex = Array.from(chunk, (v) => v.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
        const ascii = Array.from(chunk, (v) => (v >= 32 && v <= 126 ? String.fromCharCode(v) : '.')).join('');
        lines.push(`${addr}  ${hex}  |${ascii}|`);
      }
      setHexDump(lines.join('\n'));
    });
  }, [file, offset]);

  return (
    <div className="space-y-4">
      <FileDrop title="Drop any file to inspect binary magic bytes & hex dump" onFiles={(f) => { setFile(f[0]); setOffset(0); }} />
      {detected && file && (
        <div className="ark-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div>
              <p className="font-semibold text-[var(--fg)]">{detected.signatureLabel}</p>
              <p className="text-xs text-[var(--fg-muted)] font-mono">{file.name} · {detected.detectedMime} · {formatBytes(file.size)}</p>
            </div>
            {mode === 'hex' && (
              <div className="flex items-center gap-2 text-xs">
                <button type="button" onClick={() => setOffset((o) => Math.max(0, o - windowSize))} disabled={offset === 0} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">Prev 512B</button>
                <span className="font-mono text-[var(--fg-muted)] tabular-nums">0x{offset.toString(16)}</span>
                <button type="button" onClick={() => setOffset((o) => (o + windowSize < file.size ? o + windowSize : o))} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">Next 512B</button>
              </div>
            )}
          </div>
          <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-4 font-mono text-[11px] leading-relaxed text-[var(--fg)]">{hexDump}</pre>
        </div>
      )}
    </div>
  );
}

// File Checksum & Duplicate Finder
export function FileChecksumTool({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'checksum';
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [rows, setRows] = useState<Array<{ name: string; size: number; sha256: string; md5: string }>>([]);

  useEffect(() => {
    if (files.length === 0) return;
    Promise.all(files.map(async (f) => {
      const b = new Uint8Array(await f.arrayBuffer());
      return { name: f.name, size: f.size, sha256: await digestBytes('SHA-256', b), md5: md5(b) };
    })).then(setRows);
  }, [files]);

  const counts = rows.reduce((m, r) => m.set(r.sha256, (m.get(r.sha256) || 0) + 1), new Map<string, number>());

  return (
    <div className="space-y-4">
      <FileDrop multiple={mode === 'dupes'} title={mode === 'dupes' ? 'Drop multiple files to detect exact SHA-256 duplicates' : 'Drop a file to compute MD5 & SHA-256 checksums'} onFiles={setFiles} />
      {rows.length > 0 && (
        <div className="ark-panel divide-y divide-[var(--border)]">
          {rows.map((r, i) => {
            const isDupe = (counts.get(r.sha256) || 0) > 1;
            return (
              <div key={i} className="space-y-1.5 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--fg)]">{r.name} ({formatBytes(r.size)})</span>
                  {isDupe && <span className="rounded bg-[var(--warn-soft)] px-2 py-0.5 font-semibold text-[var(--warn)]">Duplicate</span>}
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-[var(--fg-muted)]"><span className="truncate">SHA-256: {r.sha256}</span><CopyButton value={r.sha256} size="xs" label="" /></div>
                <div className="flex items-center justify-between gap-2 font-mono text-[var(--fg-muted)]"><span className="truncate">MD5: {r.md5}</span><CopyButton value={r.md5} size="xs" label="" /></div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Batch File Renamer (exports renamed files as ZIP)
export function BatchRenamer({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles || []);
  const [prefix, setPrefix] = useState('asset-');
  const [suffix, setSuffix] = useState('');
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');
  const [numbered, setNumbered] = useState(true);

  const rename = (name: string, idx: number) => {
    const dot = name.lastIndexOf('.');
    const ext = dot > 0 ? name.slice(dot) : '';
    let base = dot > 0 ? name.slice(0, dot) : name;
    if (find) base = base.split(find).join(replace);
    return `${prefix}${base}${numbered ? `-${String(idx + 1).padStart(3, '0')}` : ''}${suffix}${ext}`;
  };

  const downloadZip = async () => {
    const z = new JSZip();
    files.forEach((f, i) => z.file(rename(f.name, i), f));
    downloadBlob(await z.generateAsync({ type: 'blob' }), 'renamed-files.zip');
  };

  return (
    <div className="space-y-4">
      <FileDrop multiple compact title="Drop files to batch rename" onFiles={setFiles} />
      {files.length > 0 && (
        <div className="ark-panel space-y-4 p-4">
          <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
            <input placeholder="Prefix" className="ark-input" value={prefix} onChange={(e) => setPrefix(e.target.value)} />
            <input placeholder="Suffix" className="ark-input" value={suffix} onChange={(e) => setSuffix(e.target.value)} />
            <input placeholder="Find text" className="ark-input" value={find} onChange={(e) => setFind(e.target.value)} />
            <input placeholder="Replace with" className="ark-input" value={replace} onChange={(e) => setReplace(e.target.value)} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><input type="checkbox" checked={numbered} onChange={(e) => setNumbered(e.target.checked)} /> Append sequence numbers (001, 002...)</label>
            <button type="button" onClick={downloadZip} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Download Renamed ZIP</button>
          </div>
          <div className="divide-y divide-[var(--border)] font-mono text-xs">
            {files.slice(0, 20).map((f, i) => (
              <div key={i} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="text-[var(--fg-muted)]">{f.name}</span>
                <span className="text-[var(--local)]">→ {rename(f.name, i)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
