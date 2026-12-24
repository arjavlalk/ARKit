import { useRef, useState } from 'react';
import { ArrowRight, FileCheck2, UploadCloud, X } from 'lucide-react';
import { inspectFile } from '../lib/fileDetect';
import { formatBytes } from '../lib/format';
import { Icon } from './Icon';
import type { DetectedFile, ToolDef } from '../types';

export function UniversalDropZone({
  tools,
  onOpenToolWithFiles
}: {
  tools: ToolDef[];
  onOpenToolWithFiles: (toolId: string, files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [detected, setDetected] = useState<DetectedFile[]>([]);
  const [scanning, setScanning] = useState(false);

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setScanning(true);
    try {
      const files = Array.from(list);
      const infos = await Promise.all(files.map(inspectFile));
      setDetected(infos);
    } finally {
      setScanning(false);
    }
  };

  const primary = detected[0];
  const matchedTools = primary
    ? tools.filter((t) => {
        if (detected.length > 1 && t.id === 'zip-creator') return true;
        if (detected.length > 1 && t.id === 'duplicate-finder') return true;
        if (detected.length > 1 && t.id === 'batch-rename') return true;
        if (primary.kind === 'any') return t.accepts?.includes('any');
        if (t.accepts?.includes(primary.kind)) return true;
        if (primary.extension && t.acceptExts?.includes(primary.extension)) return true;
        return false;
      }).slice(0, 14)
    : [];

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`rounded-2xl border transition-all ${
        dragging
          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
          : 'border-[var(--border)] bg-[var(--surface)]'
      }`}
      style={{ boxShadow: 'var(--shadow-sm)' }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {detected.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-transparent px-6 py-8 text-center transition-colors hover:bg-[var(--surface-hover)] sm:flex-row sm:justify-between sm:px-7 sm:py-6 sm:text-left"
        >
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <UploadCloud className="h-5.5 w-5.5" />
            </div>
            <div>
              <p className="text-[0.98rem] font-semibold text-[var(--fg)]">
                {scanning ? 'Inspecting file signature...' : 'Drop any file to see matching tools'}
              </p>
              <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                Images, HEIC, SVG, PDF, JSON, CSV, XML, Audio, Video, ZIP, Fonts, Subtitles — stays on your device
              </p>
            </div>
          </div>
          <span className="ark-btn ark-btn-primary shrink-0 !text-xs">
            Choose File
          </span>
        </button>
      ) : (
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--local-border)] bg-[var(--local-soft)] text-[var(--local)]">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--fg)]">
                  {detected.length === 1
                    ? detected[0].file.name
                    : `${detected.length} files selected (${detected[0].file.name}${detected.length > 1 ? ', ...' : ''})`}
                </p>
                <p className="text-xs text-[var(--fg-muted)] tabular-nums">
                  Detected: <span className="font-medium text-[var(--fg)]">{primary.signatureLabel}</span>
                  {' · '}
                  {formatBytes(detected.reduce((sum, d) => sum + d.file.size, 0))}
                  {' · '}
                  Local only
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => inputRef.current?.click()} className="ark-btn ark-btn-secondary !px-3 !py-1.5 !text-xs">
                Replace
              </button>
              <button
                type="button"
                aria-label="Clear selected files"
                onClick={() => setDetected([])}
                className="ark-btn ark-btn-ghost !p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <p className="mt-4 text-xs font-medium text-[var(--fg-muted)]">
            Jump straight into a tool with your {detected.length > 1 ? 'files' : 'file'} loaded:
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {matchedTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenToolWithFiles(tool.id, detected.map((d) => d.file))}
                className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2.5 text-left transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon name={tool.icon} className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                  <span className="truncate text-sm font-medium text-[var(--fg)]">{tool.name}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
