import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// Safe recursive-descent math expression evaluator (no eval/Function)
function evalMath(expr: string): number {
  const tokens = expr.replace(/\s+/g, '').match(/(\d+\.?\d*|\.\d+|[+\-*/^%()]|[a-zA-Z]+)/g);
  if (!tokens) throw new Error('Empty expression');
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  const parseExpr = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };
  const parseTerm = (): number => {
    let left = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = next();
      const right = parsePower();
      left = op === '*' ? left * right : op === '/' ? left / right : left % right;
    }
    return left;
  };
  const parsePower = (): number => {
    const left = parseUnary();
    if (peek() === '^') { next(); return Math.pow(left, parsePower()); }
    return left;
  };
  const parseUnary = (): number => {
    if (peek() === '-') { next(); return -parseUnary(); }
    if (peek() === '+') { next(); return parseUnary(); }
    return parsePrimary();
  };
  const parsePrimary = (): number => {
    const t = next();
    if (!t) throw new Error('Unexpected end');
    if (t === '(') { const v = parseExpr(); if (next() !== ')') throw new Error('Missing )'); return v; }
    if (/^[0-9.]/.test(t)) return parseFloat(t);
    const low = t.toLowerCase();
    if (low === 'pi') return Math.PI;
    if (low === 'e') return Math.E;
    if (peek() === '(') {
      next();
      const arg = parseExpr();
      if (next() !== ')') throw new Error('Missing )');
      const fns: Record<string, (x: number) => number> = {
        sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs,
        log: Math.log10, ln: Math.log, ceil: Math.ceil, floor: Math.floor, round: Math.round
      };
      if (!fns[low]) throw new Error(`Unknown function: ${t}`);
      return fns[low](arg);
    }
    throw new Error(`Unexpected token: ${t}`);
  };
  const val = parseExpr();
  if (pos < tokens.length) throw new Error(`Unexpected token: ${tokens[pos]}`);
  return val;
}

export function ScientificCalc() {
  const [expr, setExpr] = useState('sqrt(144) + sin(pi / 2) * 10');
  const out = useMemo(() => {
    try {
      const v = evalMath(expr);
      return { val: Number.isFinite(v) ? String(Number(v.toPrecision(12))) : 'Infinity', err: '' };
    } catch (e) {
      return { val: '', err: e instanceof Error ? e.message : 'Invalid expression' };
    }
  }, [expr]);

  const keys = ['(', ')', 'sqrt(', 'pi', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '^', '+'];

  return (
    <div className="ark-panel max-w-md space-y-4 p-5">
      <div>
        <label className="ark-label">Expression (sin, cos, tan, sqrt, log, ln, pi, e, ^)</label>
        <input className="ark-input font-mono text-base" value={expr} onChange={(e) => setExpr(e.target.value)} />
      </div>
      <div className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)] px-4 py-3">
        <span className="font-mono text-2xl font-bold text-[var(--fg)] tabular-nums">{out.err ? '—' : out.val}</span>
        {out.val && <CopyButton value={out.val} size="xs" />}
      </div>
      {out.err && <p className="text-xs text-[var(--danger)]">{out.err}</p>}
      <div className="grid grid-cols-4 gap-2">
        {keys.map((k) => (
          <button key={k} type="button" onClick={() => setExpr((e) => e + k)} className="ark-btn ark-btn-secondary font-mono text-sm">
            {k}
          </button>
        ))}
        <button type="button" onClick={() => setExpr('')} className="ark-btn ark-btn-danger col-span-2 text-xs">Clear</button>
        <button type="button" onClick={() => setExpr((e) => e.slice(0, -1))} className="ark-btn ark-btn-secondary col-span-2 text-xs">Backspace</button>
      </div>
    </div>
  );
}

// Percentage, Discount & Tip Split Calculator
export function PercentCalc() {
  const [a, setA] = useState(20);
  const [b, setB] = useState(250);
  const [people, setPeople] = useState(2);

  return (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
      <div className="ark-panel space-y-3 p-4">
        <h3 className="text-sm font-semibold">Percentage &amp; Discount</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div><label className="ark-label">Percent (%)</label><input type="number" className="ark-input" value={a} onChange={(e) => setA(+e.target.value)} /></div>
          <div><label className="ark-label">Base Amount</label><input type="number" className="ark-input" value={b} onChange={(e) => setB(+e.target.value)} /></div>
        </div>
        <div className="space-y-1.5 rounded-xl bg-[var(--bg-subtle)] p-3 text-xs tabular-nums">
          <div className="flex justify-between"><span className="text-[var(--fg-muted)]">{a}% of {b}</span><span className="font-semibold">{((a / 100) * b).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--fg-muted)]">{b} minus {a}%</span><span className="font-semibold">{(b * (1 - a / 100)).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--fg-muted)]">{b} plus {a}%</span><span className="font-semibold">{(b * (1 + a / 100)).toFixed(2)}</span></div>
        </div>
      </div>
      <div className="ark-panel space-y-3 p-4">
        <h3 className="text-sm font-semibold">Tip &amp; Bill Split</h3>
        <div className="text-xs"><label className="ark-label">Split Between (people)</label><input type="number" min={1} className="ark-input" value={people} onChange={(e) => setPeople(Math.max(1, +e.target.value))} /></div>
        <div className="space-y-1.5 rounded-xl bg-[var(--bg-subtle)] p-3 text-xs tabular-nums">
          <div className="flex justify-between"><span className="text-[var(--fg-muted)]">Tip ({a}%)</span><span className="font-semibold">{((a / 100) * b).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--fg-muted)]">Total with Tip</span><span className="font-semibold">{(b * (1 + a / 100)).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--fg-muted)]">Per Person</span><span className="font-bold text-[var(--accent-text)]">{((b * (1 + a / 100)) / people).toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  );
}

// Date Difference & Age Calculator
export function DateAgeCalc() {
  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState('2000-01-01');
  const [to, setTo] = useState(today);

  const info = useMemo(() => {
    const d1 = new Date(from), d2 = new Date(to);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;
    const ms = Math.abs(d2.getTime() - d1.getTime());
    const days = Math.floor(ms / 86400000);
    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let remDays = d2.getDate() - d1.getDate();
    if (remDays < 0) { months--; remDays += 30; }
    if (months < 0) { years--; months += 12; }
    return { days, weeks: (days / 7).toFixed(1), hours: days * 24, exact: `${Math.abs(years)}y ${Math.abs(months)}m ${Math.abs(remDays)}d` };
  }, [from, to]);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="ark-label">Start / Birth Date</label><input type="date" className="ark-input" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label className="ark-label">End Date</label><input type="date" className="ark-input" value={to} onChange={(e) => setTo(e.target.value)} /></div>
      </div>
      {info && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3"><div className="text-xs text-[var(--fg-muted)]">Exact</div><div className="font-display text-lg font-bold tabular-nums">{info.exact}</div></div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3"><div className="text-xs text-[var(--fg-muted)]">Total Days</div><div className="font-display text-lg font-bold tabular-nums">{info.days.toLocaleString()}</div></div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3"><div className="text-xs text-[var(--fg-muted)]">Weeks</div><div className="font-display text-lg font-bold tabular-nums">{info.weeks}</div></div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3"><div className="text-xs text-[var(--fg-muted)]">Hours</div><div className="font-display text-lg font-bold tabular-nums">{info.hours.toLocaleString()}</div></div>
        </div>
      )}
    </div>
  );
}
