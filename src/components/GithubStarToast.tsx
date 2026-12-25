import { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';

const SNOOZE_KEY = 'arkit:star-prompt-until';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function GithubStarToast({ toolsOpened }: { toolsOpened: number }) {
  const [visible, setVisible] = useState(false);

  const isSnoozed = () => {
    try {
      const until = Number(localStorage.getItem(SNOOZE_KEY) || '0');
      return Number.isFinite(until) && Date.now() < until;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (isSnoozed()) return;
    if (toolsOpened >= 2) {
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
    const timer = setTimeout(() => {
      if (!isSnoozed()) setVisible(true);
    }, 45000);
    return () => clearTimeout(timer);
  }, [toolsOpened]);

  const snooze = (ms: number) => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + ms));
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Support ARKit on GitHub"
      className="no-print ark-pop fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-raised)] p-4"
      style={{ boxShadow: 'var(--shadow-md)' }}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-amber-400">
          <Star className="h-4.5 w-4.5" fill="currentColor" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-sm font-bold text-[var(--fg)]">
              Enjoying ARKit?
            </p>
            <button
              type="button"
              onClick={() => snooze(THREE_DAYS_MS)}
              aria-label="Dismiss"
              className="rounded-md p-1 text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
            ARKit is 100% free &amp; open-source. If it saved you time today, a quick star on GitHub means a lot!
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <a
              href="https://github.com/arjavlalk/ARKit"
              target="_blank"
              rel="noreferrer"
              onClick={() => snooze(THIRTY_DAYS_MS)}
              className="ark-btn ark-btn-primary !px-3 !py-1.5 !text-xs"
            >
              <Star className="h-3.5 w-3.5" /> Star on GitHub ↗
            </a>
            <button
              type="button"
              onClick={() => snooze(THREE_DAYS_MS)}
              className="ark-btn ark-btn-ghost !px-2.5 !py-1.5 !text-xs"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
