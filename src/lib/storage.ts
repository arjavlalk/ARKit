const FAV_KEY = 'arkit:favorites';
const RECENT_KEY = 'arkit:recent';
const THEME_KEY = 'arkit:theme';

function readList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function getFavorites(): string[] {
  return readList(FAV_KEY);
}

export function setFavorites(ids: string[]): void {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(ids)); } catch {}
}

export function getRecent(): string[] {
  return readList(RECENT_KEY);
}

export function pushRecent(id: string, max = 10): string[] {
  const next = [id, ...getRecent().filter((x) => x !== id)].slice(0, max);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function getStoredTheme(): 'dark' | 'light' {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'dark' || t === 'light') return t;
  } catch {}
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function setStoredTheme(theme: 'dark' | 'light'): void {
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
