import { useRef, useState } from 'react';
import { ArrowRight, ArrowUp, FileCheck2, X } from 'lucide-react';
import { inspectFile } from '../lib/fileDetect';
import { formatBytes } from '../lib/format';
import { Icon } from './Icon';
import type { DetectedFile, ToolDef } from '../types';

export function UniversalDropZone({
  tools,
  onOpenToolWithFiles,
  onOpenToolWithText,
  onOpenSearch
}: {
  tools: ToolDef[];
  onOpenToolWithFiles: (toolId: string, files: File[]) => void;
  onOpenToolWithText: (toolId: string, text: string) => void;
  onOpenSearch: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [detected, setDetected] = useState<DetectedFile[]>([]);
  const [pastedText, setPastedText] = useState('');
  const [scanning, setScanning] = useState(false);

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setScanning(true);
    setPastedText('');
    try {
      const files = Array.from(list);
      const infos = await Promise.all(files.map(inspectFile));
      setDetected(infos);
    } finally {
      setScanning(false);
    }
  };

  const handlePaste = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (txt.trim()) {
        setDetected([]);
        setPastedText(txt);
      }
    } catch {
      const txt = window.prompt('Paste text, JSON, JWT, CSV, or code:');
      if (txt && txt.trim()) {
        setDetected([]);
        setPastedText(txt);
      }
    }
  };

  const primary = detected[0];
  const matchedTools = primary
    ? tools.filter((t) => {
        if (detected.length > 1 && ['zip-creator', 'duplicate-finder', 'batch-rename'].includes(t.id)) return true;
        if (primary.kind === 'any') return t.accepts?.includes('any');
        if (t.accepts?.includes(primary.kind)) return true;
        if (primary.extension && t.acceptExts?.includes(primary.extension)) return true;
        return false;
      }).slice(0, 9)
    : [];

  const textSuggestions = pastedText
    ? (() => {
        const s = pastedText.trim();
        if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/.test(s)) return ['jwt-decoder', 'base64', 'hash-gen'];
        if (s.startsWith('{') || s.startsWith('[')) return ['json-format', 'json-minify', 'json-to-yaml', 'json-to-csv', 'jsonpath-tester'];
        if (s.startsWith('<')) return ['xml-format', 'xml-to-json', 'xml-xpath', 'html-format'];
        if (s.includes(',') && s.includes('\n')) return ['csv-to-json', 'csv-to-md', 'csv-to-sql'];
        return ['text-counter', 'case-converter', 'line-cleaner', 'markdown-editor', 'hash-gen', 'base64'];
      })()
        .map((id) => tools.find((t) => t.id === id))
        .filter((x): x is ToolDef => Boolean(x))
    : [];

  const chips = ['HEIC', 'Image', 'PDF', 'DOCX', 'CSV', 'JSON', 'LaTeX', 'ZIP', 'Audio', 'JWT'];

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
      className={`rounded-2xl border border-dashed p-5 transition-all ${
        dragging
          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
          : 'border-[var(--border-strong)] bg-[var(--surface)]'
      }`}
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

      {detected.length === 0 && !pastedText ? (
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--highlight-bg)] text-[var(--highlight-fg)] shadow-sm">
            <ArrowUp className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <p className="font-display text-base font-bold text-[var(--fg)]">
            {scanning ? 'Inspecting file signature...' : 'Drop anything or paste text'}
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            We detect your file locally and open matching free tools.
          </p>

          <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--fg-muted)]"
              >
                {c}
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="ark-btn ark-btn-primary !px-3.5 !py-1.5 !text-xs">
              Choose file
            </button>
            <button type="button" onClick={handlePaste} className="ark-btn ark-btn-secondary !px-3 !py-1.5 !text-xs">
              Paste <kbd className="rounded bg-[var(--bg-subtle)] px-1 font-mono text-[10px] text-[var(--fg-subtle)]">⌘V</kbd>
            </button>
            <button type="button" onClick={onOpenSearch} className="ark-btn ark-btn-secondary !px-3 !py-1.5 !text-xs">
              Search <kbd className="rounded bg-[var(--bg-subtle)] px-1 font-mono text-[10px] text-[var(--fg-subtle)]">⌘K</kbd>
            </button>
          </div>

          <p className="mt-3.5 flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--local)]" />
            0 bytes uploaded · runs strictly on this device
          </p>
        </div>
      ) : detected.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileCheck2 className="h-4.5 w-4.5 shrink-0 text-[var(--local)]" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--fg)]">
                  {detected.length === 1 ? detected[0].file.name : `${detected.length} files selected`}
                </p>
                <p className="text-[11px] text-[var(--fg-muted)] tabular-nums">
                  {primary.signatureLabel} · {formatBytes(detected.reduce((s, d) => s + d.file.size, 0))}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setDetected([])} className="ark-btn ark-btn-ghost !p-1">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {matchedTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenToolWithFiles(tool.id, detected.map((d) => d.file))}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-2 text-left text-xs hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon name={tool.icon} className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                  <span className="truncate font-medium text-[var(--fg)]">{tool.name}</span>
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
            <span className="text-xs font-semibold text-[var(--fg)]">Pasted Text Detected ({pastedText.length} chars)</span>
            <button type="button" onClick={() => setPastedText('')} className="ark-btn ark-btn-ghost !p-1"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {textSuggestions.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenToolWithText(tool.id, pastedText)}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-2 text-left text-xs hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon name={tool.icon} className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                  <span className="truncate font-medium text-[var(--fg)]">{tool.name}</span>
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
