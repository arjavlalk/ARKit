import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Pause, Play, RotateCcw } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { downloadBlob } from '../../lib/format';
import type { ToolProps } from '../../types';

// QR Code Generator
export function QrGenerator() {
  const [text, setText] = useState('https://arkit.app');
  const [fg, setFg] = useState('#11141c');
  const [bg, setBg] = useState('#ffffff');
  const [size, setSize] = useState(320);
  const [dataUrl, setDataUrl] = useState('');
  const [svg, setSvg] = useState('');

  useEffect(() => {
    if (!text.trim()) { setDataUrl(''); setSvg(''); return; }
    QRCode.toDataURL(text, { width: size, margin: 2, color: { dark: fg, light: bg } }).then(setDataUrl).catch(() => {});
    QRCode.toString(text, { type: 'svg', margin: 2, color: { dark: fg, light: bg } }).then(setSvg).catch(() => {});
  }, [text, fg, bg, size]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="ark-panel space-y-4 p-5">
        <div><label className="ark-label">URL, Text, or WiFi Payload</label><textarea className="ark-input font-mono text-sm" rows={4} value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div><label className="ark-label">Foreground</label><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-full rounded border border-[var(--border)]" /></div>
          <div><label className="ark-label">Background</label><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full rounded border border-[var(--border)]" /></div>
          <div><label className="ark-label">Size (px)</label><input type="number" className="ark-input" min={128} max={1024} step={32} value={size} onChange={(e) => setSize(+e.target.value)} /></div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setText('WIFI:T:WPA;S:MyNetwork;P:MyPassword;;')} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">WiFi Preset</button>
          <button type="button" onClick={() => setText('mailto:hello@example.com?subject=Hi')} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">Email Preset</button>
          <button type="button" onClick={() => setText('tel:+15551234567')} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">Phone Preset</button>
        </div>
      </div>
      <div className="ark-panel flex flex-col items-center justify-center gap-4 p-5">
        {dataUrl && <img src={dataUrl} alt="QR Code" className="h-56 w-56 rounded-xl border border-[var(--border)] bg-white p-2" />}
        <div className="flex w-full gap-2">
          <a href={dataUrl} download="qrcode.png" className="ark-btn ark-btn-primary flex-1 !text-xs"><Download className="h-3.5 w-3.5" /> PNG</a>
          <button type="button" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'qrcode.svg')} className="ark-btn ark-btn-secondary flex-1 !text-xs"><Download className="h-3.5 w-3.5" /> SVG</button>
        </div>
      </div>
    </div>
  );
}

// Finance Suite (Loan/EMI, SIP, Compound Interest, Margin/ROI, Break-Even)
export function FinanceCalculator({ params }: ToolProps) {
  const mode = params?.mode || 'emi';
  const [principal, setPrincipal] = useState(mode === 'sip' ? 10000 : 500000);
  const [rate, setRate] = useState(mode === 'sip' ? 12 : 8.5);
  const [years, setYears] = useState(10);
  const [cost, setCost] = useState(40);
  const [price, setPrice] = useState(100);
  const [fixed, setFixed] = useState(10000);

  const metrics = useMemo(() => {
    if (mode === 'emi') {
      const r = rate / 12 / 100;
      const n = years * 12;
      const emi = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
      const total = emi * n;
      return [['Monthly EMI', emi.toFixed(2)], ['Total Payment', total.toFixed(2)], ['Total Interest', (total - principal).toFixed(2)]];
    }
    if (mode === 'sip') {
      const r = rate / 12 / 100;
      const n = years * 12;
      const fv = principal * (((1 + r) ** n - 1) / r) * (1 + r);
      const invested = principal * n;
      return [['Future Value', fv.toFixed(2)], ['Total Invested', invested.toFixed(2)], ['Estimated Returns', (fv - invested).toFixed(2)]];
    }
    if (mode === 'compound') {
      const fv = principal * (1 + rate / 100) ** years;
      return [['Final Amount', fv.toFixed(2)], ['Principal', principal.toFixed(2)], ['Interest Earned', (fv - principal).toFixed(2)]];
    }
    if (mode === 'breakeven') {
      const margin = price - cost;
      const units = margin > 0 ? Math.ceil(fixed / margin) : 0;
      return [['Break-Even Units', units.toLocaleString()], ['Unit Contribution', margin.toFixed(2)], ['Break-Even Revenue', (units * price).toFixed(2)]];
    }
    const profit = price - cost;
    const marginPct = price > 0 ? (profit / price) * 100 : 0;
    const markupPct = cost > 0 ? (profit / cost) * 100 : 0;
    return [['Gross Profit', profit.toFixed(2)], ['Margin %', `${marginPct.toFixed(2)}%`], ['Markup %', `${markupPct.toFixed(2)}%`]];
  }, [mode, principal, rate, years, cost, price, fixed]);

  return (
    <div className="ark-panel max-w-2xl space-y-5 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {(mode === 'emi' || mode === 'sip' || mode === 'compound') && (
          <>
            <div><label className="ark-label">{mode === 'sip' ? 'Monthly Investment' : 'Principal Amount'}</label><input type="number" className="ark-input tabular-nums" value={principal} onChange={(e) => setPrincipal(+e.target.value)} /></div>
            <div><label className="ark-label">Annual Rate (%)</label><input type="number" step={0.1} className="ark-input tabular-nums" value={rate} onChange={(e) => setRate(+e.target.value)} /></div>
            <div><label className="ark-label">Duration (Years)</label><input type="number" min={1} max={50} className="ark-input tabular-nums" value={years} onChange={(e) => setYears(+e.target.value)} /></div>
          </>
        )}
        {(mode === 'margin' || mode === 'breakeven') && (
          <>
            <div><label className="ark-label">Unit Cost</label><input type="number" className="ark-input tabular-nums" value={cost} onChange={(e) => setCost(+e.target.value)} /></div>
            <div><label className="ark-label">Selling Price</label><input type="number" className="ark-input tabular-nums" value={price} onChange={(e) => setPrice(+e.target.value)} /></div>
            {mode === 'breakeven' && <div><label className="ark-label">Fixed Costs</label><input type="number" className="ark-input tabular-nums" value={fixed} onChange={(e) => setFixed(+e.target.value)} /></div>}
          </>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {metrics.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
            <div className="text-xs text-[var(--fg-muted)]">{k}</div>
            <div className="mt-1 font-display text-2xl font-bold text-[var(--fg)] tabular-nums">{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Date / Unix Timestamp / World Clock
export function TimestampTool() {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000));
  const [input, setInput] = useState(String(Math.floor(Date.now() / 1000)));
  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  const num = Number(input);
  const date = Number.isFinite(num) ? new Date(num > 1e12 ? num : num * 1000) : new Date(input);
  const valid = !Number.isNaN(date.getTime());

  const zones = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo'];

  return (
    <div className="space-y-4">
      <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-xs text-[var(--fg-muted)]">Current Unix Timestamp (seconds)</p>
          <p className="font-mono text-2xl font-bold text-[var(--fg)] tabular-nums">{now}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setInput(String(now))} className="ark-btn ark-btn-secondary !text-xs">Use Now</button>
          <CopyButton value={String(now)} size="xs" />
        </div>
      </div>
      <div className="ark-panel space-y-3 p-4">
        <label className="ark-label">Unix Timestamp (s or ms) or ISO Date</label>
        <input className="ark-input font-mono" value={input} onChange={(e) => setInput(e.target.value)} />
        {valid && (
          <div className="grid gap-2 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2.5"><span className="text-[var(--fg-muted)]">UTC: </span><span className="font-mono text-[var(--fg)]">{date.toUTCString()}</span></div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2.5"><span className="text-[var(--fg-muted)]">ISO: </span><span className="font-mono text-[var(--fg)]">{date.toISOString()}</span></div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2.5"><span className="text-[var(--fg-muted)]">Local: </span><span className="font-mono text-[var(--fg)]">{date.toLocaleString()}</span></div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2.5"><span className="text-[var(--fg-muted)]">Unix ms: </span><span className="font-mono text-[var(--fg)]">{date.getTime()}</span></div>
          </div>
        )}
      </div>
      <div className="ark-panel p-4">
        <p className="mb-2 text-xs font-semibold text-[var(--fg)]">World Clock</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {zones.map((z) => (
            <div key={z} className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs">
              <div className="text-[var(--fg-muted)]">{z.split('/').pop()?.replace('_', ' ')}</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[var(--fg)] tabular-nums">
                {new Date(now * 1000).toLocaleTimeString('en-US', { timeZone: z, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Pomodoro Focus Timer
export function FocusTimer() {
  const [minutes, setMinutes] = useState(25);
  const [secsLeft, setSecsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecsLeft((s) => {
        if (s <= 1) { setRunning(false); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const m = Math.floor(secsLeft / 60);
  const s = secsLeft % 60;

  return (
    <div className="ark-panel mx-auto max-w-md space-y-5 p-8 text-center">
      <div className="flex justify-center gap-2">
        {[15, 25, 45, 5].map((p) => (
          <button key={p} type="button" onClick={() => { setRunning(false); setMinutes(p); setSecsLeft(p * 60); }} className={`ark-btn ${minutes === p ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-3 !py-1 !text-xs`}>{p}m</button>
        ))}
      </div>
      <p className="font-display text-6xl font-extrabold tracking-tight text-[var(--fg)] tabular-nums">
        {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
      </p>
      <div className="flex justify-center gap-2.5">
        <button type="button" onClick={() => setRunning((r) => !r)} className="ark-btn ark-btn-primary px-6">
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? 'Pause' : 'Start'}
        </button>
        <button type="button" onClick={() => { setRunning(false); setSecsLeft(minutes * 60); }} className="ark-btn ark-btn-secondary">
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </div>
    </div>
  );
}

// BMI Calculator
export function BmiCalculator() {
  const [cm, setCm] = useState(175);
  const [kg, setKg] = useState(70);
  const bmi = cm > 0 ? kg / ((cm / 100) ** 2) : 0;
  const label = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal range' : bmi < 30 ? 'Overweight' : 'Obese range';
  return (
    <div className="ark-panel max-w-md space-y-4 p-5">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="ark-label">Height (cm)</label><input type="number" className="ark-input tabular-nums" value={cm} onChange={(e) => setCm(+e.target.value)} /></div>
        <div><label className="ark-label">Weight (kg)</label><input type="number" className="ark-input tabular-nums" value={kg} onChange={(e) => setKg(+e.target.value)} /></div>
      </div>
      <div className="rounded-xl bg-[var(--bg-subtle)] p-5 text-center">
        <p className="font-display text-4xl font-bold text-[var(--fg)] tabular-nums">{bmi.toFixed(1)}</p>
        <p className="mt-1 text-sm font-medium text-[var(--accent-text)]">{label}</p>
      </div>
    </div>
  );
}
