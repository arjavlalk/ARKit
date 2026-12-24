import { useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, downloadText } from '../../lib/format';

// Pure-TS Code 128-B Barcode Generator -> SVG
const CODE128_PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
  '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
  '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
  '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
  '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
  '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
  '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
  '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
  '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
  '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
  '114131','311141','411131','211412','211214','211232','2331112'
];

export function BarcodeGenerator() {
  const [text, setText] = useState('ARKIT-2026');
  const svg = useMemo(() => {
    const clean = text.replace(/[^\x20-\x7e]/g, '') || 'ARKIT';
    const codes = [104]; // Start B
    let sum = 104;
    for (let i = 0; i < clean.length; i++) {
      const c = clean.charCodeAt(i) - 32;
      codes.push(c);
      sum += c * (i + 1);
    }
    codes.push(sum % 103);
    codes.push(106); // Stop

    const bars: Array<{ x: number; w: number }> = [];
    let x = 16;
    for (const code of codes) {
      const pat = CODE128_PATTERNS[code];
      for (let i = 0; i < pat.length; i++) {
        const w = Number(pat[i]) * 2;
        if (i % 2 === 0) bars.push({ x, w });
        x += w;
      }
    }
    const width = x + 16;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="110" viewBox="0 0 ${width} 110"><rect width="100%" height="100%" fill="#ffffff"/>${bars.map((b) => `<rect x="${b.x}" y="12" width="${b.w}" height="72" fill="#0f172a"/>`).join('')}<text x="${width / 2}" y="100" text-anchor="middle" font-family="monospace" font-size="13" fill="#0f172a">${clean}</text></svg>`;
  }, [text]);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div><label className="ark-label">Barcode Value (Code 128 ASCII)</label><input className="ark-input font-mono" value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="flex justify-center rounded-xl border border-[var(--border)] bg-white p-4">
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} alt="Barcode" className="max-w-full" />
      </div>
      <div className="flex justify-end gap-2">
        <CopyButton value={svg} label="Copy SVG" size="xs" />
        <button type="button" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'barcode.svg')} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Download SVG</button>
      </div>
    </div>
  );
}

// QR Code Reader (uses native BarcodeDetector API)
export function QrScannerTool() {
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const scan = async (files: File[]) => {
    setError(''); setResult('');
    try {
      const BD = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (img: ImageBitmap) => Promise<Array<{ rawValue: string }>> } }).BarcodeDetector;
      if (!BD) throw new Error('Your browser does not support the native BarcodeDetector API (supported in Chrome/Edge).');
      const bmp = await createImageBitmap(files[0]);
      const detector = new BD({ formats: ['qr_code', 'ean_13', 'code_128'] });
      const codes = await detector.detect(bmp);
      if (codes.length === 0) setError('No QR or barcode found in this image.');
      else setResult(codes.map((c) => c.rawValue).join('\n'));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Scan failed');
    }
  };

  return (
    <div className="max-w-xl space-y-4">
      <FileDrop accept="image/*" title="Drop a QR code or barcode image to decode locally" onFiles={scan} />
      {error && <p className="text-xs text-[var(--warn)]">{error}</p>}
      {result && (
        <div className="ark-panel space-y-2 p-4">
          <div className="flex justify-between"><span className="text-xs font-semibold text-[var(--local)]">Decoded Content</span><CopyButton value={result} size="xs" /></div>
          <pre className="break-all font-mono text-sm text-[var(--fg)]">{result}</pre>
        </div>
      )}
    </div>
  );
}

// Nearest Tailwind Color Matcher
const TW_COLORS: Array<[string, string]> = [
  ['slate-500', '#64748b'], ['slate-900', '#0f172a'], ['red-500', '#ef4444'], ['orange-500', '#f97316'],
  ['amber-500', '#f59e0b'], ['yellow-400', '#facc15'], ['lime-500', '#84cc16'], ['green-500', '#22c55e'],
  ['emerald-500', '#10b981'], ['teal-500', '#14b8a6'], ['cyan-500', '#06b6d4'], ['sky-500', '#0ea5e9'],
  ['blue-500', '#3b82f6'], ['indigo-500', '#6366f1'], ['indigo-600', '#4f46e5'], ['violet-500', '#8b5cf6'],
  ['purple-500', '#a855f7'], ['fuchsia-500', '#d946ef'], ['pink-500', '#ec4899'], ['rose-500', '#f43f5e']
];

export function TailwindColorMatcher() {
  const [hex, setHex] = useState('#4f46e5');
  const toRgb = (h: string) => {
    const v = parseInt(h.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const [r1, g1, b1] = toRgb(hex);
  const ranked = TW_COLORS
    .map(([name, h]) => {
      const [r2, g2, b2] = toRgb(h);
      return { name, hex: h, dist: Math.hypot(r1 - r2, g1 - g2, b1 - b2) };
    })
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 5);

  return (
    <div className="ark-panel max-w-lg space-y-4 p-5">
      <div className="flex items-center gap-3">
        <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-12 w-16 rounded-lg border border-[var(--border)]" />
        <input className="ark-input font-mono" value={hex} onChange={(e) => setHex(e.target.value)} />
      </div>
      <div className="divide-y divide-[var(--border)]">
        {ranked.map((c) => (
          <div key={c.name} className="flex items-center justify-between py-2.5 text-xs">
            <span className="flex items-center gap-2.5">
              <span className="h-6 w-6 rounded-md border border-black/10" style={{ background: c.hex }} />
              <span className="font-mono font-semibold">{c.name}</span>
              <span className="font-mono text-[var(--fg-muted)]">{c.hex}</span>
            </span>
            <CopyButton value={c.name} size="xs" label="" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Visual Markdown Table Builder
export function MarkdownTableBuilder() {
  const [rows, setRows] = useState([
    ['Feature', 'Local', 'Free'],
    ['Images', 'Yes', 'Yes'],
    ['PDFs', 'Yes', 'Yes']
  ]);

  const md = useMemo(() => {
    const [head, ...body] = rows;
    return [
      `| ${head.join(' | ')} |`,
      `| ${head.map(() => '---').join(' | ')} |`,
      ...body.map((r) => `| ${r.join(' | ')} |`)
    ].join('\n');
  }, [rows]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setRows((r) => [...r, Array(r[0].length).fill('Cell')])} className="ark-btn ark-btn-secondary !text-xs"><Plus className="h-3.5 w-3.5" /> Row</button>
        <button type="button" onClick={() => setRows((r) => r.map((row, i) => [...row, i === 0 ? `Col ${row.length + 1}` : 'Val']))} className="ark-btn ark-btn-secondary !text-xs"><Plus className="h-3.5 w-3.5" /> Column</button>
        <div className="ml-auto"><CopyButton value={md} size="xs" /></div>
      </div>
      <div className="ark-panel overflow-x-auto p-3">
        <table className="w-full text-xs">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="p-1">
                    <input className={`ark-input !py-1 ${r === 0 ? 'font-semibold' : ''}`} value={cell} onChange={(e) => setRows((prev) => prev.map((rw, ri) => (ri === r ? rw.map((cl, ci) => (ci === c ? e.target.value : cl)) : rw)))} />
                  </td>
                ))}
                <td className="w-8 p-1">
                  {rows.length > 2 && r > 0 && (
                    <button type="button" onClick={() => setRows((p) => p.filter((_, ri) => ri !== r))} className="ark-btn ark-btn-ghost !p-1"><Trash2 className="h-3.5 w-3.5" /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <pre className="ark-panel overflow-x-auto p-4 font-mono text-xs">{md}</pre>
    </div>
  );
}

// Loan Amortization Schedule
export function LoanAmortization() {
  const [principal, setPrincipal] = useState(250000);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(15);

  const schedule = useMemo(() => {
    const r = rate / 12 / 100;
    const n = Math.min(480, Math.max(1, years * 12));
    const pmt = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
    let bal = principal;
    const out = [];
    for (let m = 1; m <= n; m++) {
      const interest = bal * r;
      const princ = pmt - interest;
      bal = Math.max(0, bal - princ);
      out.push({ m, pmt, princ, interest, bal });
    }
    return out;
  }, [principal, rate, years]);

  const exportCsv = () => {
    const csv = ['Month,Payment,Principal,Interest,Balance', ...schedule.map((s) => `${s.m},${s.pmt.toFixed(2)},${s.princ.toFixed(2)},${s.interest.toFixed(2)},${s.bal.toFixed(2)}`)].join('\n');
    downloadText(csv, 'amortization.csv', 'text/csv');
  };

  return (
    <div className="space-y-4">
      <div className="ark-panel grid gap-3 p-4 text-xs sm:grid-cols-4">
        <div><label className="ark-label">Loan Amount</label><input type="number" className="ark-input" value={principal} onChange={(e) => setPrincipal(+e.target.value)} /></div>
        <div><label className="ark-label">Annual Rate (%)</label><input type="number" step={0.1} className="ark-input" value={rate} onChange={(e) => setRate(+e.target.value)} /></div>
        <div><label className="ark-label">Term (Years)</label><input type="number" min={1} max={40} className="ark-input" value={years} onChange={(e) => setYears(+e.target.value)} /></div>
        <div className="flex items-end"><button type="button" onClick={exportCsv} className="ark-btn ark-btn-primary w-full !text-xs"><Download className="h-3.5 w-3.5" /> Export CSV</button></div>
      </div>
      <div className="ark-panel max-h-96 overflow-auto">
        <table className="w-full text-left text-xs tabular-nums">
          <thead className="sticky top-0 border-b border-[var(--border)] bg-[var(--bg-subtle)]">
            <tr><th className="px-3 py-2">Month</th><th className="px-3 py-2">Payment</th><th className="px-3 py-2">Principal</th><th className="px-3 py-2">Interest</th><th className="px-3 py-2">Balance</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] font-mono">
            {schedule.slice(0, 120).map((s) => (
              <tr key={s.m}><td className="px-3 py-1.5">{s.m}</td><td className="px-3 py-1.5">{s.pmt.toFixed(2)}</td><td className="px-3 py-1.5 text-[var(--local)]">{s.princ.toFixed(2)}</td><td className="px-3 py-1.5 text-[var(--warn)]">{s.interest.toFixed(2)}</td><td className="px-3 py-1.5">{s.bal.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Social Thread Splitter (280-char posts)
export function ThreadSplitter() {
  const [text, setText] = useState('Write or paste a long post, newsletter, or essay here. ARKit will automatically break it into clean numbered 280-character posts ready for X, Threads, or Bluesky without cutting words in half.');
  const [limit, setLimit] = useState(280);

  const posts = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const chunks: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length + 7 > limit && cur) {
        chunks.push(cur);
        cur = w;
      } else cur = next;
    }
    if (cur) chunks.push(cur);
    return chunks.map((c, i) => `${i + 1}/${chunks.length} ${c}`);
  }, [text, limit]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <label className="flex items-center gap-2 text-[var(--fg-muted)]">Max chars/post <input type="number" className="ark-input !w-20 !py-1" value={limit} min={100} max={500} onChange={(e) => setLimit(+e.target.value)} /></label>
        <span className="font-semibold text-[var(--fg)]">{posts.length} post(s)</span>
      </div>
      <textarea className="ark-input text-sm" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="space-y-2.5">
        {posts.map((p, i) => (
          <div key={i} className="ark-panel flex items-start justify-between gap-3 p-3.5 text-sm">
            <p className="flex-1">{p}</p>
            <CopyButton value={p} size="xs" />
          </div>
        ))}
      </div>
    </div>
  );
}
