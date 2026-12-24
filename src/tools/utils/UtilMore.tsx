import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

// Random Number, Dice & Coin Flipper
export function RandomizerTool() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [num, setNum] = useState(() => Math.floor(Math.random() * 100) + 1);
  const [coin, setCoin] = useState<'Heads' | 'Tails'>('Heads');
  const [dice, setDice] = useState(6);

  return (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
      <div className="ark-panel space-y-3 p-4 text-center">
        <p className="text-xs font-semibold text-[var(--fg-muted)]">Random Number</p>
        <p className="font-display text-3xl font-bold tabular-nums">{num}</p>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <input type="number" className="ark-input !py-1" value={min} onChange={(e) => setMin(+e.target.value)} />
          <input type="number" className="ark-input !py-1" value={max} onChange={(e) => setMax(+e.target.value)} />
        </div>
        <button type="button" onClick={() => setNum(Math.floor(Math.random() * (max - min + 1)) + min)} className="ark-btn ark-btn-primary w-full !text-xs"><RefreshCw className="h-3.5 w-3.5" /> Roll</button>
      </div>
      <div className="ark-panel flex flex-col justify-between space-y-3 p-4 text-center">
        <p className="text-xs font-semibold text-[var(--fg-muted)]">Coin Flip</p>
        <p className="font-display text-3xl font-bold">{coin}</p>
        <button type="button" onClick={() => setCoin(Math.random() < 0.5 ? 'Heads' : 'Tails')} className="ark-btn ark-btn-secondary w-full !text-xs">Flip Coin</button>
      </div>
      <div className="ark-panel flex flex-col justify-between space-y-3 p-4 text-center">
        <p className="text-xs font-semibold text-[var(--fg-muted)]">D6 Dice</p>
        <p className="font-display text-3xl font-bold tabular-nums">{dice}</p>
        <button type="button" onClick={() => setDice(Math.floor(Math.random() * 6) + 1)} className="ark-btn ark-btn-secondary w-full !text-xs">Roll D6</button>
      </div>
    </div>
  );
}

// Business Days Calculator
export function BusinessDaysCalc() {
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [days, setDays] = useState(10);

  const resultDate = (() => {
    const d = new Date(start);
    if (Number.isNaN(d.getTime())) return '-';
    let rem = Math.max(0, Math.min(3650, days));
    while (rem > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) rem--;
    }
    return d.toDateString();
  })();

  return (
    <div className="ark-panel max-w-md space-y-4 p-5">
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div><label className="ark-label">Start Date</label><input type="date" className="ark-input" value={start} onChange={(e) => setStart(e.target.value)} /></div>
        <div><label className="ark-label">Add Business Days</label><input type="number" min={0} max={3650} className="ark-input" value={days} onChange={(e) => setDays(+e.target.value)} /></div>
      </div>
      <div className="rounded-xl bg-[var(--accent-soft)] p-4 text-center">
        <p className="text-xs text-[var(--accent-text)]">Target Business Date</p>
        <p className="mt-1 font-display text-xl font-bold">{resultDate}</p>
      </div>
    </div>
  );
}
