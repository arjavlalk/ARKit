import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';

// Group Expense Splitter ("Who Owes Whom")
export function ExpenseSplitter() {
  const [entries, setEntries] = useState([
    { name: 'Alice', paid: 120 },
    { name: 'Bob', paid: 30 },
    { name: 'Cara', paid: 0 }
  ]);

  const total = entries.reduce((s, e) => s + (Number(e.paid) || 0), 0);
  const share = entries.length ? total / entries.length : 0;

  const balances = entries.map((e) => ({ name: e.name || 'Person', bal: (Number(e.paid) || 0) - share }));
  const debtors = balances.filter((b) => b.bal < -0.01).map((b) => ({ ...b, bal: -b.bal })).sort((a, b) => b.bal - a.bal);
  const creditors = balances.filter((b) => b.bal > 0.01).sort((a, b) => b.bal - a.bal);

  const transfers: string[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].bal, creditors[j].bal);
    transfers.push(`${debtors[i].name} pays ${creditors[j].name} $${amt.toFixed(2)}`);
    debtors[i].bal -= amt;
    creditors[j].bal -= amt;
    if (debtors[i].bal < 0.01) i++;
    if (creditors[j].bal < 0.01) j++;
  }

  return (
    <div className="grid max-w-2xl gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-3 p-4 text-xs">
        {entries.map((e, idx) => (
          <div key={idx} className="grid grid-cols-[1fr_95px_30px] gap-2">
            <input className="ark-input" value={e.name} onChange={(ev) => setEntries((p) => p.map((x, k) => (k === idx ? { ...x, name: ev.target.value } : x)))} />
            <input type="number" className="ark-input tabular-nums" value={e.paid} onChange={(ev) => setEntries((p) => p.map((x, k) => (k === idx ? { ...x, paid: +ev.target.value } : x)))} />
            <button type="button" onClick={() => setEntries((p) => p.filter((_, k) => k !== idx))} className="ark-btn ark-btn-ghost !p-1"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setEntries((p) => [...p, { name: `Person ${p.length + 1}`, paid: 0 }])} className="ark-btn ark-btn-secondary !py-1 !text-xs"><Plus className="h-3 w-3" /> Add Person</button>
      </div>
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div className="flex justify-between border-b border-[var(--border)] pb-2">
          <span>Total: <strong className="tabular-nums">${total.toFixed(2)}</strong></span>
          <span>Each owes: <strong className="tabular-nums">${share.toFixed(2)}</strong></span>
        </div>
        {transfers.length === 0 ? (
          <p className="text-[var(--local)]">Everyone is settled up!</p>
        ) : (
          <ul className="space-y-1.5 font-medium text-[var(--fg)]">
            {transfers.map((t, k) => <li key={k} className="rounded-lg bg-[var(--bg-subtle)] px-3 py-2">{t}</li>)}
          </ul>
        )}
        <CopyButton value={transfers.join('\n')} label="Copy Summary" size="xs" />
      </div>
    </div>
  );
}

// Stopwatch & Lap Timer
export function StopwatchTool() {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = performance.now() - ms;
    const id = setInterval(() => setMs(performance.now() - start), 33);
    return () => clearInterval(id);
  }, [running]);

  const fmt = (v: number) => {
    const mins = Math.floor(v / 60000);
    const secs = Math.floor((v % 60000) / 1000);
    const cs = Math.floor((v % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  return (
    <div className="ark-panel max-w-md space-y-4 p-6 text-center">
      <p className="font-mono text-5xl font-bold tabular-nums">{fmt(ms)}</p>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => setRunning((r) => !r)} className="ark-btn ark-btn-primary">{running ? 'Pause' : 'Start'}</button>
        <button type="button" onClick={() => setLaps((l) => [ms, ...l])} disabled={!running} className="ark-btn ark-btn-secondary">Lap</button>
        <button type="button" onClick={() => { setRunning(false); setMs(0); setLaps([]); }} className="ark-btn ark-btn-secondary">Reset</button>
      </div>
      {laps.length > 0 && (
        <div className="max-h-48 divide-y divide-[var(--border)] overflow-y-auto text-left font-mono text-xs">
          {laps.map((v, i) => (
            <div key={i} className="flex justify-between py-1.5"><span>Lap {laps.length - i}</span><span>{fmt(v)}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

// Browser Privacy & Fingerprint Inspector
export function BrowserPrivacyInspector() {
  const rows: Array<[string, string]> = [
    ['User Agent', navigator.userAgent],
    ['Languages', (navigator.languages || [navigator.language]).join(', ')],
    ['Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone],
    ['Screen Resolution', `${window.screen.width} × ${window.screen.height} (${window.devicePixelRatio}x DPR)`],
    ['CPU Threads', String(navigator.hardwareConcurrency || 'Hidden')],
    ['WebCrypto API', typeof crypto?.subtle !== 'undefined' ? 'Available' : 'Unavailable'],
    ['WebAssembly', typeof WebAssembly === 'object' ? 'Supported' : 'Unsupported'],
    ['Do Not Track', navigator.doNotTrack || 'Unset'],
    ['Cookies Enabled', navigator.cookieEnabled ? 'Yes' : 'No']
  ];

  return (
    <div className="ark-panel max-w-2xl divide-y divide-[var(--border)]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-xs">
          <span className="font-medium text-[var(--fg-muted)]">{k}</span>
          <span className="max-w-md break-all text-right font-mono text-[var(--fg)]">{v}</span>
        </div>
      ))}
    </div>
  );
}
