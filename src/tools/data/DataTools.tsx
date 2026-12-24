import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { downloadText } from '../../lib/format';
import { Download } from 'lucide-react';
import type { ToolProps } from '../../types';

function parseCsvLine(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === delim && !inQ) {
      out.push(cur); cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

function parseCsv(text: string, delim = ','): Array<Record<string, string>> {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 1) return [];
  const headers = parseCsvLine(lines[0], delim).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = parseCsvLine(line, delim);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => (obj[h || `col_${i + 1}`] = vals[i] ?? ''));
    return obj;
  });
}

function toDelimited(rows: Array<Record<string, unknown>>, delim: string): string {
  if (rows.length === 0) return '';
  const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return s.includes(delim) || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(esc).join(delim), ...rows.map((r) => headers.map((h) => esc(r[h])).join(delim))].join('\n');
}

// Universal Data Workbench (CSV / TSV / JSON / Markdown Table / SQL Insert)
export function DataWorkbench({ initialFiles, params }: ToolProps) {
  const mode = params?.mode || 'csv-to-json';
  const [input, setInput] = useState(() =>
    mode.startsWith('json')
      ? `[\n  {"id": 1, "name": "Alice", "score": 92},\n  {"id": 2, "name": "Bob", "score": 85},\n  {"id": 3, "name": "Cara", "score": 97}\n]`
      : `id,name,score\n1,Alice,92\n2,Bob,85\n3,Cara,97`
  );
  const [tableName, setTableName] = useState('records');

  useEffect(() => {
    if (initialFiles?.[0]) initialFiles[0].text().then(setInput);
  }, [initialFiles]);

  const { rows, output, error } = useMemo(() => {
    try {
      const parsed: Array<Record<string, unknown>> = mode.startsWith('json')
        ? (Array.isArray(JSON.parse(input)) ? JSON.parse(input) : [JSON.parse(input)])
        : parseCsv(input, mode.startsWith('tsv') ? '\t' : ',');

      let out = '';
      if (mode.endsWith('to-json')) out = JSON.stringify(parsed, null, 2);
      else if (mode.endsWith('to-csv')) out = toDelimited(parsed, ',');
      else if (mode.endsWith('to-tsv')) out = toDelimited(parsed, '\t');
      else if (mode.endsWith('to-md')) {
        const headers = parsed.length ? [...new Set(parsed.flatMap(Object.keys))] : [];
        out = [
          `| ${headers.join(' | ')} |`,
          `| ${headers.map(() => '---').join(' | ')} |`,
          ...parsed.map((r) => `| ${headers.map((h) => String(r[h] ?? '')).join(' | ')} |`)
        ].join('\n');
      } else if (mode.endsWith('to-sql')) {
        const headers = parsed.length ? [...new Set(parsed.flatMap(Object.keys))] : [];
        out = parsed
          .map((r) => {
            const vals = headers.map((h) => {
              const v = r[h];
              if (v === null || v === undefined || v === '') return 'NULL';
              if (typeof v === 'number' || typeof v === 'boolean') return String(v);
              return `'${String(v).replace(/'/g, "''")}'`;
            });
            return `INSERT INTO ${tableName} (${headers.join(', ')}) VALUES (${vals.join(', ')});`;
          })
          .join('\n');
      } else {
        out = JSON.stringify(parsed, null, 2);
      }
      return { rows: parsed, output: out, error: '' };
    } catch (e) {
      return { rows: [], output: '', error: e instanceof Error ? e.message : 'Parse error' };
    }
  }, [input, mode, tableName]);

  const headers = rows.length ? [...new Set(rows.flatMap(Object.keys))] : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[var(--fg-muted)] tabular-nums">{rows.length} row(s) · {headers.length} column(s)</span>
          {mode.endsWith('to-sql') && <input className="ark-input !w-36 !py-1" value={tableName} onChange={(e) => setTableName(e.target.value)} placeholder="table_name" />}
        </div>
        <div className="flex gap-2">
          <CopyButton value={output} size="xs" />
          <button type="button" onClick={() => downloadText(output, `converted.${mode.endsWith('to-json') ? 'json' : mode.endsWith('to-csv') ? 'csv' : mode.endsWith('to-sql') ? 'sql' : 'txt'}`)} className="ark-btn ark-btn-secondary !py-1 !text-xs"><Download className="h-3.5 w-3.5" /> Save</button>
        </div>
      </div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Input</label><textarea className="ark-input font-mono text-xs" rows={10} value={input} onChange={(e) => setInput(e.target.value)} /></div>
        <div><label className="ark-label">Output</label><textarea readOnly className="ark-input font-mono text-xs" rows={10} value={output} /></div>
      </div>
      {rows.length > 0 && (
        <div className="ark-panel overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--bg-subtle)]">
              <tr>{headers.map((h) => <th key={h} className="px-3 py-2 font-semibold text-[var(--fg)]">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {rows.slice(0, 50).map((r, i) => (
                <tr key={i}>{headers.map((h) => <td key={h} className="px-3 py-1.5 font-mono text-[var(--fg-muted)]">{String(r[h] ?? '')}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Dataset Summary Stats
export function DatasetStats() {
  const [input, setInput] = useState('12, 18, 22, 22, 25, 31, 35, 42, 48, 55');
  const stats = useMemo(() => {
    const nums = input.split(/[\s,;]+/).map(Number).filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
    if (nums.length === 0) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const median = nums.length % 2 ? nums[(nums.length - 1) / 2] : (nums[nums.length / 2 - 1] + nums[nums.length / 2]) / 2;
    const variance = nums.reduce((s, n) => s + (n - mean) ** 2, 0) / nums.length;
    const max = nums[nums.length - 1];
    return { count: nums.length, sum, mean, median, min: nums[0], max, range: max - nums[0], std: Math.sqrt(variance), nums };
  }, [input]);

  return (
    <div className="space-y-4">
      <div><label className="ark-label">Numbers (comma, space, or newline separated)</label><textarea className="ark-input font-mono text-sm" rows={4} value={input} onChange={(e) => setInput(e.target.value)} /></div>
      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Count', stats.count],
              ['Sum', stats.sum.toFixed(2)],
              ['Mean', stats.mean.toFixed(2)],
              ['Median', stats.median.toFixed(2)],
              ['Min', stats.min],
              ['Max', stats.max],
              ['Range', stats.range.toFixed(2)],
              ['Std Dev', stats.std.toFixed(2)]
            ].map(([k, v]) => (
              <div key={k as string} className="ark-panel p-3">
                <div className="text-xs text-[var(--fg-muted)]">{k}</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-[var(--fg)] tabular-nums">{v}</div>
              </div>
            ))}
          </div>
          <div className="ark-panel p-4">
            <p className="mb-2 text-xs font-medium text-[var(--fg-muted)]">Value Distribution</p>
            <div className="flex h-28 items-end gap-1">
              {stats.nums.slice(0, 60).map((n, i) => (
                <div key={i} title={String(n)} className="flex-1 rounded-t bg-[var(--accent)]" style={{ height: `${stats.max > 0 ? Math.max(4, (n / stats.max) * 100) : 10}%` }} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Number Base Converter (BIN / OCT / DEC / HEX / Base36)
export function NumberBaseConverter() {
  const [val, setVal] = useState('255');
  const [base, setBase] = useState(10);
  const parsed = useMemo(() => {
    try {
      const n = parseInt(val.trim(), base);
      if (Number.isNaN(n)) return null;
      return [
        ['Binary (Base 2)', n.toString(2)],
        ['Octal (Base 8)', n.toString(8)],
        ['Decimal (Base 10)', n.toString(10)],
        ['Hex (Base 16)', n.toString(16).toUpperCase()],
        ['Base 36', n.toString(36).toUpperCase()]
      ];
    } catch {
      return null;
    }
  }, [val, base]);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="grid grid-cols-[1fr_140px] gap-3">
        <div><label className="ark-label">Value</label><input className="ark-input font-mono text-base" value={val} onChange={(e) => setVal(e.target.value)} /></div>
        <div>
          <label className="ark-label">Input Base</label>
          <select className="ark-input" value={base} onChange={(e) => setBase(+e.target.value)}>
            <option value={2}>Binary (2)</option><option value={8}>Octal (8)</option><option value={10}>Decimal (10)</option><option value={16}>Hex (16)</option><option value={36}>Base 36</option>
          </select>
        </div>
      </div>
      {parsed && (
        <div className="divide-y divide-[var(--border)]">
          {parsed.map(([label, out]) => (
            <div key={label} className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-xs text-[var(--fg-muted)]">{label}</span>
              <div className="flex items-center gap-2"><span className="font-mono text-sm font-semibold text-[var(--fg)]">{out}</span><CopyButton value={out} size="xs" label="" /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// JSON Flatten / Unflatten
export function JsonFlattenTool() {
  const [input, setInput] = useState(`{\n  "user": { "name": "ARKit", "prefs": { "theme": "dark" } },\n  "tags": ["local", "fast"]\n}`);
  const [mode, setMode] = useState<'flatten' | 'unflatten'>('flatten');

  const out = useMemo(() => {
    try {
      const obj = JSON.parse(input);
      if (mode === 'flatten') {
        const res: Record<string, unknown> = {};
        const walk = (cur: unknown, prefix: string) => {
          if (cur && typeof cur === 'object' && !Array.isArray(cur)) {
            Object.entries(cur as Record<string, unknown>).forEach(([k, v]) => walk(v, prefix ? `${prefix}.${k}` : k));
          } else res[prefix] = cur;
        };
        walk(obj, '');
        return JSON.stringify(res, null, 2);
      }
      const res: Record<string, unknown> = {};
      Object.entries(obj as Record<string, unknown>).forEach(([path, val]) => {
        const keys = path.split('.');
        let cur = res;
        keys.forEach((k, i) => {
          if (i === keys.length - 1) cur[k] = val;
          else { cur[k] = (cur[k] as Record<string, unknown>) || {}; cur = cur[k] as Record<string, unknown>; }
        });
      });
      return JSON.stringify(res, null, 2);
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : 'Invalid JSON'}`;
    }
  }, [input, mode]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setMode('flatten')} className={`ark-btn ${mode === 'flatten' ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1.5 !text-xs`}>Flatten</button>
          <button type="button" onClick={() => setMode('unflatten')} className={`ark-btn ${mode === 'unflatten' ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1.5 !text-xs`}>Unflatten</button>
        </div>
        <CopyButton value={out} size="xs" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea className="ark-input font-mono text-xs" rows={12} value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea readOnly className="ark-input font-mono text-xs" rows={12} value={out} />
      </div>
    </div>
  );
}

// Fake Sample Data Generator
export function FakeDataGenerator() {
  const [count, setCount] = useState(6);
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [seed, setSeed] = useState(0);
  const firsts = ['Aarav', 'Maya', 'Liam', 'Nora', 'Kiran', 'Elena', 'Rohan', 'Zoe', 'Devon', 'Priya'];
  const lasts = ['Patel', 'Chen', 'Brooks', 'Singh', 'Miller', 'Rao', 'Kim', 'Diaz', 'Shah', 'Grant'];
  const roles = ['Designer', 'Engineer', 'PM', 'Creator', 'Analyst', 'Founder'];

  const output = useMemo(() => {
    void seed;
    const rows = Array.from({ length: Math.min(100, Math.max(1, count)) }, (_, i) => {
      const f = firsts[Math.floor(Math.random() * firsts.length)];
      const l = lasts[Math.floor(Math.random() * lasts.length)];
      return {
        id: i + 1,
        name: `${f} ${l}`,
        email: `${f.toLowerCase()}.${l.toLowerCase()}@example.com`,
        role: roles[Math.floor(Math.random() * roles.length)],
        score: Math.floor(60 + Math.random() * 40)
      };
    });
    return format === 'json' ? JSON.stringify(rows, null, 2) : toDelimited(rows, ',');
  }, [count, format, seed]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input type="number" min={1} max={100} className="ark-input !w-24 text-xs" value={count} onChange={(e) => setCount(+e.target.value)} />
        <select className="ark-input !w-auto text-xs" value={format} onChange={(e) => setFormat(e.target.value as 'json' | 'csv')}>
          <option value="json">JSON</option><option value="csv">CSV</option>
        </select>
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="ark-btn ark-btn-primary !text-xs">Generate</button>
        <CopyButton value={output} size="xs" />
      </div>
      <textarea readOnly className="ark-input font-mono text-xs" rows={14} value={output} />
    </div>
  );
}
