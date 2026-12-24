import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// Social Media Character Limit Checker
export function SocialCharCounter() {
  const [text, setText] = useState('Building ARKit — a 100% local browser toolbox with 150+ utilities and zero uploads.');
  const limits = [
    ['X / Twitter Post', 280],
    ['Instagram Bio', 150],
    ['Instagram Caption', 2200],
    ['YouTube Title', 100],
    ['YouTube Description', 5000],
    ['LinkedIn Post', 3000],
    ['TikTok Caption', 4000]
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold tabular-nums">{text.length} characters</span>
        <CopyButton value={text} size="xs" />
      </div>
      <textarea className="ark-input text-sm" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {limits.map(([name, max]) => {
          const pct = Math.min(100, (text.length / max) * 100);
          const over = text.length > max;
          return (
            <div key={name} className="ark-panel p-3.5 text-xs">
              <div className="flex justify-between font-medium">
                <span>{name}</span>
                <span className={`tabular-nums ${over ? 'font-bold text-[var(--danger)]' : 'text-[var(--fg-muted)]'}`}>{text.length} / {max}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div className={`h-full ${over ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Freelance Rate & Project Estimator
export function FreelanceRateCalc() {
  const [goal, setGoal] = useState(80000);
  const [expenses, setExpenses] = useState(8000);
  const [weeksOff, setWeeksOff] = useState(4);
  const [billableHrs, setBillableHrs] = useState(25);
  const [taxBuffer, setTaxBuffer] = useState(25);

  const grossNeeded = (goal + expenses) / Math.max(0.1, 1 - taxBuffer / 100);
  const workingWeeks = Math.max(1, 52 - weeksOff);
  const totalHours = workingWeeks * Math.max(1, billableHrs);
  const hourly = grossNeeded / totalHours;

  return (
    <div className="ark-panel max-w-2xl space-y-5 p-5">
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div><label className="ark-label">Target Net Income ($)</label><input type="number" className="ark-input" value={goal} onChange={(e) => setGoal(+e.target.value)} /></div>
        <div><label className="ark-label">Annual Expenses ($)</label><input type="number" className="ark-input" value={expenses} onChange={(e) => setExpenses(+e.target.value)} /></div>
        <div><label className="ark-label">Tax Buffer (%)</label><input type="number" className="ark-input" value={taxBuffer} onChange={(e) => setTaxBuffer(+e.target.value)} /></div>
        <div><label className="ark-label">Billable Hrs / Week</label><input type="number" className="ark-input" value={billableHrs} onChange={(e) => setBillableHrs(+e.target.value)} /></div>
        <div><label className="ark-label">Weeks Off / Year</label><input type="number" className="ark-input" value={weeksOff} onChange={(e) => setWeeksOff(+e.target.value)} /></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-[var(--accent-soft)] p-4"><div className="text-xs text-[var(--accent-text)]">Minimum Hourly</div><div className="mt-1 font-display text-2xl font-bold tabular-nums">${hourly.toFixed(0)}/hr</div></div>
        <div className="rounded-xl bg-[var(--bg-subtle)] p-4"><div className="text-xs text-[var(--fg-muted)]">Day Rate (8h)</div><div className="mt-1 font-display text-2xl font-bold tabular-nums">${(hourly * 8).toFixed(0)}</div></div>
        <div className="rounded-xl bg-[var(--bg-subtle)] p-4"><div className="text-xs text-[var(--fg-muted)]">Gross Revenue Goal</div><div className="mt-1 font-display text-2xl font-bold tabular-nums">${Math.round(grossNeeded).toLocaleString()}</div></div>
      </div>
    </div>
  );
}
