import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Home,
  Layers,
  Loader2,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Star,
  Sun,
  X
} from 'lucide-react';
import { CATEGORIES } from './registry/categories';
import { TOOL_MAP, TOOLS } from './registry/tools';
import { Icon } from './components/Icon';
import { ToolCard } from './components/ToolCard';
import { CommandPalette } from './components/CommandPalette';
import { UniversalDropZone } from './components/UniversalDropZone';
import { PipelineStudio } from './components/PipelineStudio';
import { getFavorites, getRecent, getStoredTheme, pushRecent, setFavorites as saveFavs, setStoredTheme } from './lib/storage';
import { getLangStrings, getStoredLang, LANGUAGES, setStoredLang } from './lib/i18n';
import type { CategoryId, ToolDef } from './types';

type View =
  | { type: 'home' }
  | { type: 'category'; id: CategoryId }
  | { type: 'favorites' }
  | { type: 'pipeline' }
  | { type: 'tool'; id: string; files?: File[]; text?: string };

const lazyCache = new Map<string, React.LazyExoticComponent<React.ComponentType<import('./types').ToolProps>>>();
function getLazyTool(tool: ToolDef) {
  let comp = lazyCache.get(tool.id);
  if (!comp) {
    comp = lazy(tool.load);
    lazyCache.set(tool.id, comp);
  }
  return comp;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => getStoredTheme());
  const [lang, setLang] = useState<string>(() => getStoredLang());
  const t = getLangStrings(lang);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());
  const [recent, setRecent] = useState<string[]>(() => getRecent());
  const [filterText, setFilterText] = useState('');
  const [view, setView] = useState<View>(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash === 'pipeline') return { type: 'pipeline' };
    if (hash === 'favorites') return { type: 'favorites' };
    if (hash.startsWith('cat/')) {
      const id = hash.slice(4) as CategoryId;
      if (CATEGORIES.some((c) => c.id === id)) return { type: 'category', id };
    }
    if (hash.startsWith('tool/')) {
      const id = hash.slice(5);
      if (TOOL_MAP.has(id)) return { type: 'tool', id };
    }
    return { type: 'home' };
  });

  useEffect(() => {
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace(/^#\/?/, '');
      if (!h) setView({ type: 'home' });
      else if (h === 'pipeline') setView({ type: 'pipeline' });
      else if (h === 'favorites') setView({ type: 'favorites' });
      else if (h.startsWith('cat/')) setView({ type: 'category', id: h.slice(4) as CategoryId });
      else if (h.startsWith('tool/') && TOOL_MAP.has(h.slice(5))) setView({ type: 'tool', id: h.slice(5) });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openTool = (id: string, payload?: { files?: File[]; text?: string }) => {
    if (!TOOL_MAP.has(id)) return;
    setRecent(pushRecent(id));
    setView({ type: 'tool', id, files: payload?.files, text: payload?.text });
    window.location.hash = `#/tool/${id}`;
    setSidebarOpen(false);
    window.scrollTo({ top: 0 });
  };

  const navigate = (next: View) => {
    setView(next);
    setSidebarOpen(false);
    window.scrollTo({ top: 0 });
    if (next.type === 'home') window.location.hash = '';
    else if (next.type === 'pipeline') window.location.hash = '#/pipeline';
    else if (next.type === 'favorites') window.location.hash = '#/favorites';
    else if (next.type === 'category') window.location.hash = `#/cat/${next.id}`;
  };

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      saveFavs(next);
      return next;
    });
  };

  const catCounts = useMemo(() => {
    const m = new Map<CategoryId, number>();
    TOOLS.forEach((t) => m.set(t.category, (m.get(t.category) || 0) + 1));
    return m;
  }, []);

  const activeTool = view.type === 'tool' ? TOOL_MAP.get(view.id) : undefined;
  const activeCat = activeTool
    ? CATEGORIES.find((c) => c.id === activeTool.category)
    : view.type === 'category'
    ? CATEGORIES.find((c) => c.id === view.id)
    : undefined;

  const filteredHomeTools = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.keywords || []).some((k) => k.toLowerCase().includes(q))
    );
  }, [filterText]);

  const favTools = favorites.map((id) => TOOL_MAP.get(id)).filter((x): x is ToolDef => Boolean(x));
  const recentTools = recent.slice(0, 6).map((id) => TOOL_MAP.get(id)).filter((x): x is ToolDef => Boolean(x));

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-4">
        <button type="button" onClick={() => navigate({ type: 'home' })} className="flex items-center gap-2.5 text-left">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
            <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5">
              <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M12 12L20 7.5M12 12L4 7.5M12 12V21" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" opacity="0.85" />
            </svg>
          </div>
          <div>
            <span className="font-display text-base font-extrabold tracking-tight text-[var(--fg)]">ARKit</span>
            <span className="ml-1.5 text-[10px] font-medium text-[var(--fg-subtle)]">{TOOLS.length} tools</span>
          </div>
        </button>
        <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-1 text-[var(--fg-muted)] lg:hidden">
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-5">
        <div className="space-y-0.5">
          {[
            { active: view.type === 'home', label: t.allTools, icon: Home, onClick: () => navigate({ type: 'home' }) },
            { active: view.type === 'pipeline', label: t.pipeline, icon: Layers, onClick: () => navigate({ type: 'pipeline' }) },
            { active: view.type === 'favorites', label: t.favorites, icon: Star, count: favorites.length || undefined, onClick: () => navigate({ type: 'favorites' }) }
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                item.active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.count !== undefined && <span className="text-xs tabular-nums opacity-75">{item.count}</span>}
            </button>
          ))}
        </div>

        <div>
          <p className="px-3 pb-1.5 text-[11px] font-semibold text-[var(--fg-subtle)]">Categories</p>
          <div className="space-y-0.5">
            {CATEGORIES.map((cat) => {
              const active = view.type === 'category' ? view.id === cat.id : activeTool?.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate({ type: 'category', id: cat.id })}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                    active
                      ? 'bg-[var(--surface-hover)] font-semibold text-[var(--fg)]'
                      : 'font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon name={cat.icon} className="h-4 w-4 shrink-0 opacity-85" />
                    <span className="truncate">{cat.shortName}</span>
                  </span>
                  <span className="text-[11px] text-[var(--fg-subtle)] tabular-nums">{catCounts.get(cat.id) || 0}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="border-t border-[var(--border)] p-3">
        <div className="flex items-center gap-2 rounded-xl bg-[var(--local-soft)] px-3 py-2 text-xs text-[var(--local)]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span className="font-medium">0 bytes uploaded. Runs locally.</span>
        </div>
      </div>
    </div>
  );

  const ToolComponent = activeTool ? getLazyTool(activeTool) : null;

  return (
    <div className="flex h-full min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-68 max-w-[82vw] border-r border-[var(--border)] bg-[var(--surface)] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex w-full max-w-md items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-sm text-[var(--fg-subtle)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-muted)]"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 shrink-0" />
                <span className="truncate">Search {TOOLS.length} tools...</span>
              </span>
              <kbd className="hidden rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--fg-subtle)] sm:inline">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                setStoredLang(e.target.value);
              }}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-1.5 text-xs font-medium text-[var(--fg-muted)] focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--local-border)] bg-[var(--local-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--local)] md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--local)]" />
              {t.localBadge}
            </span>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle dark mode"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2 text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {view.type === 'home' && (
            <div className="space-y-8">
              <section className="space-y-5">
                <div className="max-w-2xl">
                  <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
                    {t.heroTitle}
                  </h1>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-[var(--fg-muted)]">
                    {t.heroSub}
                  </p>
                </div>
                <UniversalDropZone tools={TOOLS} onOpenToolWithFiles={(id, files) => openTool(id, { files })} />
              </section>

              {(favTools.length > 0 || recentTools.length > 0) && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-[var(--fg)]">
                    {favTools.length > 0 ? 'Quick Favorites' : 'Recently Used'}
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(favTools.length > 0 ? favTools : recentTools).slice(0, 6).map((t) => (
                      <ToolCard key={t.id} tool={t} isFavorite={favorites.includes(t.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                    ))}
                  </div>
                </section>
              )}

              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-bold tracking-tight text-[var(--fg)]">
                    {t.browseAll}
                  </h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-subtle)]" />
                    <input
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      placeholder="Filter tools..."
                      className="ark-input !py-1.5 !pl-8 text-xs"
                    />
                  </div>
                </div>

                {/* Category pill jump links */}
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigate({ type: 'category', id: cat.id })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
                    >
                      <Icon name={cat.icon} className="h-3.5 w-3.5" />
                      {cat.shortName}
                    </button>
                  ))}
                </div>

                <div className="space-y-9 pt-2">
                  {CATEGORIES.map((cat) => {
                    const list = filteredHomeTools.filter((t) => t.category === cat.id);
                    if (list.length === 0) return null;
                    return (
                      <div key={cat.id} className="space-y-3">
                        <div className="flex items-end justify-between gap-2 border-b border-[var(--border)] pb-2">
                          <div>
                            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--fg)]">
                              <Icon name={cat.icon} className="h-4.5 w-4.5 text-[var(--accent)]" />
                              {cat.name}
                            </h3>
                            <p className="text-xs text-[var(--fg-muted)]">{cat.description}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate({ type: 'category', id: cat.id })}
                            className="shrink-0 text-xs font-medium text-[var(--accent-text)] hover:underline"
                          >
                            View {list.length} →
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {list.slice(0, filterText ? 99 : 6).map((t) => (
                            <ToolCard key={t.id} tool={t} isFavorite={favorites.includes(t.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {view.type === 'category' && activeCat && (
            <div className="space-y-6">
              <div>
                <button type="button" onClick={() => navigate({ type: 'home' })} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]">
                  <ArrowLeft className="h-3.5 w-3.5" /> All Tools
                </button>
                <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--fg)]">
                  <Icon name={activeCat.icon} className="h-6 w-6 text-[var(--accent)]" />
                  {activeCat.name}
                </h1>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">{activeCat.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {TOOLS.filter((t) => t.category === activeCat.id).map((t) => (
                  <ToolCard key={t.id} tool={t} isFavorite={favorites.includes(t.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                ))}
              </div>
            </div>
          )}

          {view.type === 'favorites' && (
            <div className="space-y-5">
              <div>
                <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--fg)]">
                  <Star className="h-6 w-6 text-amber-500" fill="currentColor" /> Favorites
                </h1>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">Your starred tools saved locally in this browser.</p>
              </div>
              {favTools.length === 0 ? (
                <div className="ark-panel p-10 text-center text-sm text-[var(--fg-muted)]">
                  No favorites yet. Hover any tool card and click the star icon to pin it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {favTools.map((t) => (
                    <ToolCard key={t.id} tool={t} isFavorite onToggleFavorite={toggleFav} onOpen={openTool} />
                  ))}
                </div>
              )}
            </div>
          )}

          {view.type === 'pipeline' && <PipelineStudio />}

          {view.type === 'tool' && activeTool && ToolComponent && (
            <div className="space-y-6">
              <div className="no-print flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs text-[var(--fg-subtle)]">
                    <button type="button" onClick={() => navigate({ type: 'home' })} className="hover:text-[var(--fg)]">Home</button>
                    <span>/</span>
                    {activeCat && (
                      <button type="button" onClick={() => navigate({ type: 'category', id: activeCat.id })} className="hover:text-[var(--fg)]">
                        {activeCat.shortName}
                      </button>
                    )}
                    <span>/</span>
                    <span className="text-[var(--fg-muted)]">{activeTool.name}</span>
                  </div>
                  <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--fg)]">
                    <Icon name={activeTool.icon} className="h-6 w-6 text-[var(--accent)]" />
                    {activeTool.name}
                    {activeTool.heavy && (
                      <span className="rounded-md border border-[var(--warn-border)] bg-[var(--warn-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--warn)]">
                        {activeTool.heavy} on-demand
                      </span>
                    )}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--fg-muted)]">{activeTool.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFav(activeTool.id)}
                    className="ark-btn ark-btn-secondary !px-3 !py-1.5 !text-xs"
                  >
                    <Star className={`h-3.5 w-3.5 ${favorites.includes(activeTool.id) ? 'text-amber-500' : ''}`} fill={favorites.includes(activeTool.id) ? 'currentColor' : 'none'} />
                    {favorites.includes(activeTool.id) ? 'Starred' : 'Favorite'}
                  </button>
                </div>
              </div>

              <Suspense
                fallback={
                  <div className="ark-panel flex items-center justify-center gap-2.5 py-16 text-sm text-[var(--fg-muted)]">
                    <Loader2 className="h-4.5 w-4.5 animate-spin text-[var(--accent)]" />
                    Loading {activeTool.name}...
                  </div>
                }
              >
                <ToolComponent
                  key={activeTool.id}
                  initialFiles={view.files}
                  initialText={view.text}
                  params={activeTool.params}
                  onOpenTool={openTool}
                />
              </Suspense>

              {/* Related tools */}
              <div className="no-print space-y-3 border-t border-[var(--border)] pt-6">
                <h2 className="text-sm font-semibold text-[var(--fg)]">More in {activeCat?.name}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {TOOLS.filter((t) => t.category === activeTool.category && t.id !== activeTool.id)
                    .slice(0, 6)
                    .map((t) => (
                      <ToolCard key={t.id} tool={t} isFavorite={favorites.includes(t.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                    ))}
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="no-print border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-center text-xs text-[var(--fg-subtle)] sm:px-6">
          ARKit · {TOOLS.length} client-side tools · 100% local in your browser · No accounts, no uploads, no tracking.
        </footer>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        tools={TOOLS}
        categories={CATEGORIES}
        favorites={favorites}
        recent={recent}
        onSelect={openTool}
      />
    </div>
  );
}
