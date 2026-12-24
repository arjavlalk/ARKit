import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export function FileDrop({
  accept,
  multiple = false,
  onFiles,
  title = 'Drop file here or click to browse',
  subtitle = 'Processed 100% locally in your browser',
  compact = false
}: {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const emit = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(multiple ? Array.from(list) : [list[0]]);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        emit(e.dataTransfer.files);
      }}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-all ${
        compact ? 'px-5 py-6' : 'px-6 py-10'
      } ${
        dragging
          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] hover:bg-[var(--surface-hover)]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          emit(e.target.files);
          e.target.value = '';
        }}
      />
      <div
        className={`mb-2.5 flex items-center justify-center rounded-xl border transition-colors ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        } ${
          dragging
            ? 'border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] group-hover:text-[var(--accent)]'
        }`}
      >
        <UploadCloud className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
      <p className="text-sm font-medium text-[var(--fg)]">{title}</p>
      <p className="mt-1 text-xs text-[var(--fg-subtle)]">{subtitle}</p>
    </div>
  );
}
