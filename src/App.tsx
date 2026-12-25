import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Grid2x2,
  Home,
  Layers,
  Loader2,
  Menu,
  PanelLeftClose,
  Search,
  ShieldCheck,
  Star,
  X
} from 'lucide-react';
import { CATEGORIES } from './registry/categories';
import { TOOL_MAP, TOOLS } from './registry/tools';
import { Icon } from './components/Icon';
import { ToolCard } from './components/ToolCard';
import { CommandPalette } from './components/CommandPalette';
import { UniversalDropZone } from './components/UniversalDropZone';
import { PipelineStudio } from './components/PipelineStudio';
import { GithubStarToast } from './components/GithubStarToast';
import { getFavorites, getRecent, getStoredTheme, pushRecent, setFavorites as saveFavs, setStoredTheme } from './lib/storage';
import { getLangStrings, getStoredLang, LANGUAGES, setStoredLang } from './lib/i18n';
import type { CategoryId, ToolDef } from './types';

type View =
  | { type: 'home' }
  | { type: 'all' }
  | { type: 'category'; id: CategoryId }
  | { type: 'favorites' }
  | { type: 'recent' }
  | { type: 'pipeline' }
  | { type: 'privacy' }
  | { type: 'about' }
  | { type: 'changelog' }
  | { type: 'settings' }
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

const QUICK_ACTIONS: Array<{ id: string; label: string; dot: string }> = [
  { id: 'img-filters', label: 'Photo Editor', dot: '#3b82f6' },
  { id: 'pdf-reorder', label: 'PDF Editor', dot: '#ef4444' },
  { id: 'pdf-target-kb', label: 'PDF to 2 MB', dot: '#ef4444' },
  { id: 'pdf-merge', label: 'Merge PDF', dot: '#ef4444' },
  { id: 'passport-grid', label: 'Passport 4×6 Grid', dot: '#3b82f6' },
  { id: 'mcp-validator', label: 'MCP Validator', dot: '#818cf8' },
  { id: 'img-compress', label: 'Image Compress', dot: '#3b82f6' },
  { id: 'heic-converter', label: 'HEIC to JPG', dot: '#3b82f6' },
  { id: 'safe-zone', label: 'Shorts Safe Zone', dot: '#f43f5e' },
  { id: 'xlsx-to-pdf', label: 'Excel to PDF', dot: '#ef4444' },
  { id: 'epub-to-pdf', label: 'EPUB to PDF', dot: '#ef4444' },
  { id: 'markdown-editor', label: 'LaTeX Editor', dot: '#eab308' },
  { id: 'qr-generator', label: 'QR Code', dot: '#f97316' },
  { id: 'json-format', label: 'JSON Format', dot: '#84cc16' }
];

const COMMON_TASKS: Array<{ id: string; label: string }> = [
  { id: 'jpg-to-png', label: 'JPG to PNG' },
  { id: 'png-to-jpg', label: 'PNG to JPG' },
  { id: 'webp-to-jpg', label: 'WebP to JPG' },
  { id: 'webp-to-png', label: 'WebP to PNG' },
  { id: 'ai-bg-remover', label: 'Remove Background' },
  { id: 'passport-grid', label: 'USCIS 2×2 Passport Grid' },
  { id: 'pdf-target-kb', label: 'Compress PDF to 2 MB' },
  { id: 'pdf-to-images', label: 'PDF to JPG' },
  { id: 'pdf-to-text', label: 'PDF to Text' },
  { id: 'svg-to-png', label: 'SVG to PNG' },
  { id: 'mcp-validator', label: 'Validate mcp.json' },
  { id: 'safe-zone', label: 'Shorts / TikTok Safe Zone' },
  { id: 'discord-emote', label: 'Discord Emote <256 KB' },
  { id: 'sticker-pack', label: 'LINE 370×320 Stickers' },
  { id: 'subtitle-tool', label: 'Shift SRT Subtitles' }
];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const stored = (() => { try { return localStorage.getItem('arkit:theme'); } catch { return null; } })();
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  });
  const [lang, setLang] = useState<string>(() => getStoredLang());
  const t = getLangStrings(lang);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());
  const [recent, setRecent] = useState<string[]>(() => getRecent());
  const [toolsOpenedCount, setToolsOpenedCount] = useState(0);
  const [filterText, setFilterText] = useState('');

  const [view, setView] = useState<View>(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash === 'pipeline') return { type: 'pipeline' };
    if (hash === 'favorites') return { type: 'favorites' };
    if (hash === 'recent') return { type: 'recent' };
    if (hash === 'all') return { type: 'all' };
    if (hash === 'privacy') return { type: 'privacy' };
    if (hash === 'about') return { type: 'about' };
    if (hash === 'changelog') return { type: 'changelog' };
    if (hash === 'settings') return { type: 'settings' };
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
      else if (h === 'recent') setView({ type: 'recent' });
      else if (h === 'all') setView({ type: 'all' });
      else if (h === 'privacy') setView({ type: 'privacy' });
      else if (h === 'about') setView({ type: 'about' });
      else if (h === 'changelog') setView({ type: 'changelog' });
      else if (h === 'settings') setView({ type: 'settings' });
      else if (h.startsWith('cat/')) setView({ type: 'category', id: h.slice(4) as CategoryId });
      else if (h.startsWith('tool/') && TOOL_MAP.has(h.slice(5))) setView({ type: 'tool', id: h.slice(5) });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openTool = (id: string, payload?: { files?: File[]; text?: string }) => {
    if (!TOOL_MAP.has(id)) return;
    setRecent(pushRecent(id));
    setToolsOpenedCount((c) => c + 1);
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
    else if (next.type === 'all') window.location.hash = '#/all';
    else if (next.type === 'pipeline') window.location.hash = '#/pipeline';
    else if (next.type === 'favorites') window.location.hash = '#/favorites';
    else if (next.type === 'recent') window.location.hash = '#/recent';
    else if (next.type === 'privacy') window.location.hash = '#/privacy';
    else if (next.type === 'about') window.location.hash = '#/about';
    else if (next.type === 'changelog') window.location.hash = '#/changelog';
    else if (next.type === 'settings') window.location.hash = '#/settings';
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

  const filteredAllTools = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const list = q
      ? TOOLS.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            (item.keywords || []).some((k) => k.toLowerCase().includes(q))
        )
      : TOOLS;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [filterText]);

  const favTools = favorites.map((id) => TOOL_MAP.get(id)).filter((x): x is ToolDef => Boolean(x));
  const recentTools = recent.slice(0, 8).map((id) => TOOL_MAP.get(id)).filter((x): x is ToolDef => Boolean(x));
  const newTools = [
    'passport-grid', 'pdf-target-kb', 'mcp-validator', 'agents-md-gen', 'sticker-pack', 'ats-resume'
  ].map((id) => TOOL_MAP.get(id)).filter((x): x is ToolDef => Boolean(x));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--sidebar)]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-3.5 py-3.5">
        <button type="button" onClick={() => navigate({ type: 'home' })} className="flex items-center gap-2 text-left">
          <span className="grid h-6 w-6 grid-cols-2 gap-1 p-0.5">
            <span className="rounded-[3px] bg-[#3b82f6]" />
            <span className="rounded-[3px] bg-[#fde047]" />
            <span className="rounded-[3px] bg-[#34d399]" />
            <span className="rounded-[3px] bg-[#ec4899]" />
          </span>
          <span className="font-display text-[15px] font-bold tracking-tight text-[var(--fg)]">ARKit</span>
        </button>
        <button
          type="button"
          onClick={() => (sidebarOpen ? setSidebarOpen(false) : setSidebarCollapsed(true))}
          className="rounded-md p-1 text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          title="Collapse sidebar"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Sidebar search box */}
      <div className="px-3 pb-2.5">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--fg-subtle)] hover:border-[var(--border-strong)]"
        >
          <span className="truncate">Search {TOOLS.length} tools...</span>
          <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1 py-0.5 font-mono text-[10px]">⌘K</kbd>
        </button>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 pb-4">
        <div className="space-y-0.5">
          {[
            { active: view.type === 'home', label: 'Home', icon: Home, onClick: () => navigate({ type: 'home' }) },
            { active: view.type === 'pipeline', label: 'Pipelines', icon: Layers, count: 2, onClick: () => navigate({ type: 'pipeline' }) },
            { active: view.type === 'all', label: t.allTools, icon: Grid2x2, count: TOOLS.length, onClick: () => navigate({ type: 'all' }) },
            { active: view.type === 'recent', label: 'Recent', icon: Clock, count: recent.length || undefined, onClick: () => navigate({ type: 'recent' }) },
            { active: view.type === 'favorites', label: t.favorites, icon: Star, count: favorites.length || undefined, onClick: () => navigate({ type: 'favorites' }) }
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                item.active
                  ? 'bg-[var(--fg)] text-[var(--bg)] font-semibold'
                  : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
              }`}
            >
              <span className="truncate">{item.label}</span>
              {item.count !== undefined && (
                <span className={`text-[11px] tabular-nums ${item.active ? 'opacity-80' : 'text-[var(--fg-subtle)]'}`}>
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div>
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-[var(--fg-subtle)] uppercase">
            Categories
          </p>
          <div className="space-y-0.5">
            {CATEGORIES.map((cat) => {
              const active = view.type === 'category' ? view.id === cat.id : activeTool?.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate({ type: 'category', id: cat.id })}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] transition-colors ${
                    active
                      ? 'bg-[var(--surface-hover)] font-semibold text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ backgroundColor: cat.accent }} />
                    <span className="truncate">{cat.shortName}</span>
                  </span>
                  <span className="text-[11px] text-[var(--fg-subtle)] tabular-nums">{catCounts.get(cat.id) || 0}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="space-y-0.5 border-t border-[var(--border)] px-3 py-2.5 text-xs text-[var(--fg-muted)]">
        <button type="button" onClick={() => navigate({ type: 'about' })} className="block w-full rounded px-1.5 py-1 text-left hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">About ARKit</button>
        <button type="button" onClick={() => navigate({ type: 'changelog' })} className="block w-full rounded px-1.5 py-1 text-left hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Changelog</button>
        <button type="button" onClick={() => navigate({ type: 'privacy' })} className="block w-full rounded px-1.5 py-1 text-left hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Privacy Center</button>
        <button type="button" onClick={() => navigate({ type: 'settings' })} className="block w-full rounded px-1.5 py-1 text-left hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Settings</button>
      </div>
    </div>
  );

  const ToolComponent = activeTool ? getLazyTool(activeTool) : null;

  return (
    <div className="flex h-full min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {/* Desktop Sidebar */}
      {!sidebarCollapsed && (
        <aside className="no-print hidden w-56 shrink-0 border-r border-[var(--border)] lg:block">
          <div className="sticky top-0 h-screen">{sidebarContent}</div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] border-r border-[var(--border)] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg)]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--fg-muted)]">
            <button
              type="button"
              onClick={() => (window.innerWidth < 1024 ? setSidebarOpen(true) : setSidebarCollapsed((v) => !v))}
              aria-label="Toggle sidebar"
              className="rounded-md p-1 text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => navigate({ type: 'home' })} className="font-semibold text-[var(--fg)]">
              ARKit
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-semibold text-[var(--local)] sm:inline">
              100% Local · 0 Uploads
            </span>
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                setStoredLang(e.target.value);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'))}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              Theme
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 sm:py-9">
          {view.type === 'home' && (
            <div className="space-y-9">
              {/* 2-Column Hero */}
              <section className="grid items-start gap-7 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-medium text-[var(--fg)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--local)]" />
                      {TOOLS.length} Tools · Free Forever
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--fg-muted)]">
                      0 Bytes Uploaded · Visual PDF Editor · 1-Click Pipelines
                    </span>
                  </div>

                  <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--fg)] sm:text-[2.65rem]">
                    {lang === 'en' ? (
                      <>
                        ARKit:{' '}
                        <span className="inline-block rounded-md bg-[var(--highlight-bg)] px-2 py-0.5 text-[var(--highlight-fg)]">
                          {TOOLS.length} Free Local Tools
                        </span>{' '}
                        in Your Browser.
                      </>
                    ) : (
                      t.heroTitle
                    )}
                  </h1>

                  <p className="max-w-xl text-sm leading-relaxed text-[var(--fg-muted)]">
                    {t.heroSub}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button type="button" onClick={() => navigate({ type: 'all' })} className="ark-btn ark-btn-primary !text-xs">
                      Browse all {TOOLS.length} tools
                    </button>
                    <button type="button" onClick={() => navigate({ type: 'pipeline' })} className="ark-btn ark-btn-secondary !text-xs">
                      1-Click Pipelines →
                    </button>
                    <button type="button" onClick={() => navigate({ type: 'privacy' })} className="ark-btn ark-btn-secondary !text-xs">
                      Verify zero-upload safety
                    </button>
                  </div>
                </div>

                <UniversalDropZone
                  tools={TOOLS}
                  onOpenToolWithFiles={(id, files) => openTool(id, { files })}
                  onOpenToolWithText={(id, text) => openTool(id, { text })}
                  onOpenSearch={() => setPaletteOpen(true)}
                />
              </section>

              {/* Quick Actions */}
              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--fg)]">Quick actions</h2>
                  <span className="text-[11px] text-[var(--fg-subtle)]">100% Free · Instant Launch · Zero Uploads</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_ACTIONS.map((qa) => (
                    <button
                      key={qa.id}
                      type="button"
                      onClick={() => openTool(qa.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                    >
                      <span className="h-2 w-2 rounded-[3px]" style={{ backgroundColor: qa.dot }} />
                      {qa.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => navigate({ type: 'pipeline' })}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                  >
                    <span className="h-2 w-2 rounded-[3px] bg-[var(--accent)]" />
                    1-Click Pipelines →
                  </button>
                </div>
              </section>

              {/* Common Tasks */}
              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--fg)]">Common tasks</h2>
                  <span className="text-[11px] text-[var(--fg-subtle)]">Jump straight to exact format, media &amp; creator presets</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {COMMON_TASKS.map((ct) => (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => openTool(ct.id)}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                    >
                      {ct.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Specialized / New Local Utilities */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--fg)]">Featured local utilities (100% zero-upload)</h2>
                  <button type="button" onClick={() => navigate({ type: 'all' })} className="text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]">
                    View full A–Z catalog →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {newTools.map((tool) => {
                    const cat = CATEGORIES.find((c) => c.id === tool.category);
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => openTool(tool.id)}
                        className="ark-panel flex flex-col p-4 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                      >
                        <span className="inline-block w-fit rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--fg-muted)]">
                          {cat?.shortName}
                        </span>
                        <h3 className="mt-2.5 text-sm font-bold text-[var(--fg)]">{tool.name}</h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">{tool.description}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Recently Used & Your Favorites 2-Column Row */}
              <section className="grid gap-4 lg:grid-cols-2">
                <div className="ark-panel p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-[var(--fg)]">Recently used</h2>
                    <button type="button" onClick={() => navigate({ type: 'recent' })} className="text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]">
                      All →
                    </button>
                  </div>
                  {recentTools.length === 0 ? (
                    <p className="mt-3 text-xs text-[var(--fg-muted)]">Tools you open appear here automatically for quick 1-click access.</p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {recentTools.map((rt) => (
                        <button key={rt.id} type="button" onClick={() => openTool(rt.id)} className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]">
                          {rt.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ark-panel p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-[var(--fg)]">Your favorites</h2>
                    <button type="button" onClick={() => navigate({ type: 'favorites' })} className="text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]">
                      Manage →
                    </button>
                  </div>
                  {favTools.length === 0 ? (
                    <p className="mt-3 text-xs text-[var(--fg-muted)]">Star any tool from its header bar to pin it here and to your sidebar for one-click access.</p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {favTools.map((ft) => (
                        <button key={ft.id} type="button" onClick={() => openTool(ft.id)} className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]">
                          ★ {ft.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Browse All Categories 3-Column Colored-Top Grid */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold tracking-tight text-[var(--fg)]">
                    Browse all {CATEGORIES.length} categories ({TOOLS.length} free tools)
                  </h2>
                  <button type="button" onClick={() => navigate({ type: 'all' })} className="text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]">
                    View full A–Z catalog →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigate({ type: 'category', id: cat.id })}
                      className="group relative flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                    >
                      <span className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: cat.accent }} />
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <h3 className="text-sm font-bold text-[var(--fg)]">
                          {cat.id === 'utils' ? 'Utilities' : cat.id === 'images' ? 'Image tools' : cat.id === 'files' ? 'File tools' : `${cat.shortName} tools`}
                        </h3>
                        <span className="text-xs font-semibold text-[var(--fg)] tabular-nums">{catCounts.get(cat.id) || 0} tools</span>
                      </div>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--fg-muted)]">{cat.description}</p>
                      <span className="mt-3 text-xs font-medium text-[var(--fg-muted)] group-hover:text-[var(--fg)]">
                        Open {cat.shortName} hub →
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {view.type === 'all' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[var(--fg)]">All {TOOLS.length} Tools (A–Z)</h1>
                  <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Every tool runs locally inside your browser.</p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-subtle)]" />
                  <input value={filterText} onChange={(e) => setFilterText(e.target.value)} placeholder="Filter tools..." className="ark-input !py-1.5 !pl-8 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAllTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} isFavorite={favorites.includes(tool.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                ))}
              </div>
            </div>
          )}

          {view.type === 'category' && activeCat && (
            <div className="space-y-6">
              <div>
                <button type="button" onClick={() => navigate({ type: 'home' })} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Home
                </button>
                <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--fg)]">
                  <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: activeCat.accent }} />
                  {activeCat.name}
                </h1>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">{activeCat.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {TOOLS.filter((tool) => tool.category === activeCat.id).map((tool) => (
                  <ToolCard key={tool.id} tool={tool} isFavorite={favorites.includes(tool.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                ))}
              </div>
            </div>
          )}

          {view.type === 'favorites' && (
            <div className="space-y-5">
              <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Your Favorites</h1>
              {favTools.length === 0 ? (
                <div className="ark-panel p-10 text-center text-sm text-[var(--fg-muted)]">No favorites yet. Click the star icon on any tool to pin it here.</div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {favTools.map((tool) => <ToolCard key={tool.id} tool={tool} isFavorite onToggleFavorite={toggleFav} onOpen={openTool} />)}
                </div>
              )}
            </div>
          )}

          {view.type === 'recent' && (
            <div className="space-y-5">
              <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Recently Used</h1>
              {recentTools.length === 0 ? (
                <div className="ark-panel p-10 text-center text-sm text-[var(--fg-muted)]">No tools opened yet.</div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {recentTools.map((tool) => <ToolCard key={tool.id} tool={tool} isFavorite={favorites.includes(tool.id)} onToggleFavorite={toggleFav} onOpen={openTool} />)}
                </div>
              )}
            </div>
          )}

          {view.type === 'privacy' && (
            <div className="ark-panel max-w-2xl space-y-4 p-6">
              <div className="flex items-center gap-2.5 text-[var(--local)]">
                <ShieldCheck className="h-6 w-6" />
                <h1 className="font-display text-xl font-bold text-[var(--fg)]">Zero-Upload Privacy Architecture</h1>
              </div>
              <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                ARKit has no backend database, no file upload endpoints, and no user tracking. Every tool runs inside your browser tab using HTML5 Canvas, Web Crypto API, Web Audio API, pdf-lib, pdf.js, JSZip, and optional on-demand WASM engines.
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-xs text-[var(--fg-muted)]">
                <li>Open your browser DevTools → Network tab while using any image, PDF, or encryption tool to verify 0 bytes are uploaded.</li>
                <li>Favorites and recent history are stored only in your local <code className="font-mono">localStorage</code>.</li>
                <li>Image exports via Canvas automatically strip hidden EXIF/GPS camera metadata.</li>
              </ul>
            </div>
          )}

          {view.type === 'about' && (
            <div className="ark-panel max-w-2xl space-y-4 p-6">
              <h1 className="font-display text-xl font-bold text-[var(--fg)]">About ARKit</h1>
              <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                ARKit is an open, 100% client-side browser toolbox with {TOOLS.length} free utilities across {CATEGORIES.length} categories. Zero logins, zero paywalls, zero server uploads.
              </p>
              <a href="https://github.com/arjavlalk/ARKit" target="_blank" rel="noreferrer" className="ark-btn ark-btn-secondary !text-xs">View Source on GitHub ↗</a>
            </div>
          )}

          {view.type === 'changelog' && (
            <div className="ark-panel max-w-2xl space-y-4 p-6">
              <h1 className="font-display text-xl font-bold text-[var(--fg)]">Changelog</h1>
              <div className="space-y-3 text-xs text-[var(--fg-muted)]">
                <div className="border-b border-[var(--border)] pb-3">
                  <p className="font-semibold text-[var(--fg)]">v1.2 — Full 13-Category Suite ({TOOLS.length} tools)</p>
                  <p className="mt-1">Added Passport 4×6 Grid Maker, Target-KB PDF Compressor, EPUB &amp; Excel to PDF, MCP Config Validator &amp; Secret Scanner, AGENTS.md/CLAUDE.md Generator, LINE/Telegram/WhatsApp Sticker Pack Maker, Career/ATS Resume Hub, About, Changelog, and Settings.</p>
                </div>
                <div>
                  <p className="font-semibold text-[var(--fg)]">v1.0 — Initial Launch</p>
                  <p className="mt-1">Universal Drop Zone, ⌘K Command Palette, Pipeline Studio, Offline PWA, 22 languages, HEIC, FFmpeg, and ONNX Background Removal.</p>
                </div>
              </div>
            </div>
          )}

          {view.type === 'settings' && (
            <div className="ark-panel max-w-xl space-y-4 p-6 text-xs">
              <h1 className="font-display text-xl font-bold text-[var(--fg)]">Settings</h1>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <span>Theme</span>
                <button type="button" onClick={() => setTheme((c) => (c === 'dark' ? 'light' : 'dark'))} className="ark-btn ark-btn-secondary !text-xs">
                  Current: {theme === 'dark' ? 'Dark' : 'Light'} (Switch)
                </button>
              </div>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <span>Language</span>
                <select value={lang} onChange={(e) => { setLang(e.target.value); setStoredLang(e.target.value); }} className="ark-input !w-auto text-xs">
                  {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Clear local Favorites &amp; Recent history</span>
                <button type="button" onClick={() => { setFavorites([]); saveFavs([]); localStorage.removeItem('arkit:recent'); setRecent([]); }} className="ark-btn ark-btn-danger !text-xs">
                  Clear Local Data
                </button>
              </div>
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
                <button
                  type="button"
                  onClick={() => toggleFav(activeTool.id)}
                  className="ark-btn ark-btn-secondary !px-3 !py-1.5 !text-xs"
                >
                  <Star className={`h-3.5 w-3.5 ${favorites.includes(activeTool.id) ? 'text-amber-500' : ''}`} fill={favorites.includes(activeTool.id) ? 'currentColor' : 'none'} />
                  {favorites.includes(activeTool.id) ? 'Starred' : 'Favorite'}
                </button>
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

              <div className="no-print space-y-3 border-t border-[var(--border)] pt-6">
                <h2 className="text-sm font-semibold text-[var(--fg)]">More in {activeCat?.name}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {TOOLS.filter((tool) => tool.category === activeTool.category && tool.id !== activeTool.id)
                    .slice(0, 6)
                    .map((tool) => (
                      <ToolCard key={tool.id} tool={tool} isFavorite={favorites.includes(tool.id)} onToggleFavorite={toggleFav} onOpen={openTool} />
                    ))}
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="no-print border-t border-[var(--border)] px-4 py-4 text-center text-xs text-[var(--fg-subtle)] sm:px-6">
          ARKit · {TOOLS.length} client-side tools · 100% local in your browser · No accounts, no uploads.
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
      <GithubStarToast toolsOpened={toolsOpenedCount} />
    </div>
  );
}
