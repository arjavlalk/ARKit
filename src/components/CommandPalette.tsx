import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, Star, X } from 'lucide-react';
import { Icon } from './Icon';
import type { CategoryMeta, ToolDef } from '../types';

function scoreTool(tool: ToolDef, q: string, catName: string): number {
  const query = q.trim().toLowerCase();
  if (!query) return tool.featured ? 10 : 1;
  const terms = query.split(/\s+/).filter(Boolean);
  const name = tool.name.toLowerCase();
  const desc = tool.description.toLowerCase();
  const kw = (tool.keywords || []).join(' ').toLowerCase();
  const cat = catName.toLowerCase();

  let score = 0;
  for (const t of terms) {
    if (name === t) score += 120;
    else if (name.startsWith(t)) score += 60;
    else if (name.includes(t)) score += 35;
    else if (kw.includes(t)) score += 22;
    else if (cat.includes(t)) score += 12;
    else if (desc.includes(t)) score += 10;
    else return 0;
  }
  return score;
}

export function CommandPalette({
  open,
  onClose,
  tools,
  categories,
  favorites,
  recent,
  onSelect
}: {
  open: boolean;
  onClose: () => void;
  tools: ToolDef[];
  categories: CategoryMeta[];
  favorites: string[];
  recent: string[];
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const results = useMemo(() => {
    if (!query.trim()) {
      const pinnedIds = [...new Set([...recent.slice(0, 5), ...favorites.slice(0, 5)])];
      const pinned = pinnedIds.map((id) => tools.find((t) => t.id === id)).filter((x): x is ToolDef => Boolean(x));
      const rest = tools.filter((t) => !pinnedIds.includes(t.id) && t.featured);
      return [...pinned, ...rest].slice(0, 24);
    }
    return tools
      .map((t) => ({ tool: t, score: scoreTool(t, query, catMap.get(t.category)?.name || '') }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 32)
      .map((x) => x.tool);
  }, [query, tools, favorites, recent, catMap]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ark-pop w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-raised)]"
        style={{ boxShadow: 'var(--shadow-md)' }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === 'Enter' && results[active]) {
            e.preventDefault();
            onSelect(results[active].id);
            onClose();
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-[var(--fg-subtle)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${tools.length} local tools (e.g. pdf merge, png to webp, jwt, qr, bmi)...`}
            className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg p-1 text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[var(--fg-muted)]">
              No tools match <span className="font-medium text-[var(--fg)]">"{query}"</span>
            </div>
          ) : (
            results.map((tool, i) => {
              const cat = catMap.get(tool.category);
              const isFav = favorites.includes(tool.id);
              return (
                <button
                  key={tool.id}
                  data-idx={i}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => {
                    onSelect(tool.id);
                    onClose();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    i === active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                      i === active
                        ? 'border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent-text)]'
                        : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                    }`}
                  >
                    <Icon name={tool.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-[var(--fg)]">{tool.name}</span>
                      {isFav && <Star className="h-3 w-3 shrink-0 text-amber-500" fill="currentColor" />}
                      {tool.heavy && (
                        <span className="rounded border border-[var(--warn-border)] bg-[var(--warn-soft)] px-1 py-px text-[9px] font-semibold text-[var(--warn)]">
                          {tool.heavy}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[var(--fg-muted)]">{tool.description}</p>
                  </div>
                  <span className="hidden shrink-0 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg-subtle)] sm:inline">
                    {cat?.shortName}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2 text-[11px] text-[var(--fg-subtle)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span className="inline-flex items-center gap-1"><CornerDownLeft className="h-3 w-3" /> Open</span>
            <span>Esc Close</span>
          </div>
          <span className="tabular-nums">{results.length} shown</span>
        </div>
      </div>
    </div>
  );
}
