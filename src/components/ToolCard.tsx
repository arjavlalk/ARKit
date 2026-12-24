import { Star } from 'lucide-react';
import { Icon } from './Icon';
import type { ToolDef } from '../types';

export function ToolCard({
  tool,
  isFavorite,
  onToggleFavorite,
  onOpen
}: {
  tool: ToolDef;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div
      onClick={() => onOpen(tool.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(tool.id);
        }
      }}
      className="group ark-panel relative flex h-full cursor-pointer flex-col p-4 text-left transition-all hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--accent-text)] transition-colors group-hover:border-[var(--accent-border)] group-hover:bg-[var(--accent-soft)]">
          <Icon name={tool.icon} className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </div>
        <div className="flex items-center gap-1">
          {tool.heavy && (
            <span
              title="Downloads an extra browser engine only when opened"
              className="rounded-md border border-[var(--warn-border)] bg-[var(--warn-soft)] px-1.5 py-0.5 text-[10px] font-semibold tracking-tight text-[var(--warn)]"
            >
              {tool.heavy}
            </span>
          )}
          <button
            type="button"
            aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(tool.id);
            }}
            className={`rounded-lg p-1.5 transition-colors ${
              isFavorite
                ? 'text-amber-500 hover:bg-[var(--surface)]'
                : 'text-[var(--fg-subtle)] opacity-0 hover:bg-[var(--surface)] hover:text-[var(--fg)] group-hover:opacity-100 focus:opacity-100'
            }`}
          >
            <Star className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <h3 className="mt-3 text-[0.94rem] font-semibold leading-snug text-[var(--fg)]">
        {tool.name}
      </h3>
      <p className="mt-1 line-clamp-2 text-[0.8rem] leading-relaxed text-[var(--fg-muted)]">
        {tool.description}
      </p>
    </div>
  );
}
