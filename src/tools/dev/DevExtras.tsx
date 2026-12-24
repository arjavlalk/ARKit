import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';

// Cron Expression Explainer
export function CronExplainer() {
  const [expr, setExpr] = useState('0 9 * * 1-5');
  const desc = useMemo(() => {
    const p = expr.trim().split(/\s+/);
    if (p.length !== 5) return 'Expected 5 fields: minute hour day-of-month month day-of-week';
    const [m, h, dom, mon, dow] = p;
    const f = (v: string, unit: string) => (v === '*' ? `every ${unit}` : v.startsWith('*/') ? `every ${v.slice(2)} ${unit}s` : `${unit} ${v}`);
    return `Runs at ${f(m, 'minute')}, ${f(h, 'hour')}, ${f(dom, 'day')}, ${f(mon, 'month')}, on weekday ${dow === '*' ? 'every day' : dow}.`;
  }, [expr]);

  const presets = [
    ['Every minute', '* * * * *'],
    ['Hourly', '0 * * * *'],
    ['Daily 9am', '0 9 * * *'],
    ['Weekdays 9am', '0 9 * * 1-5'],
    ['Every 15 min', '*/15 * * * *'],
    ['Monthly 1st', '0 0 1 * *']
  ];

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div><label className="ark-label">Cron Expression (5 fields)</label><input className="ark-input font-mono text-base" value={expr} onChange={(e) => setExpr(e.target.value)} /></div>
      <p className="rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--accent-text)]">{desc}</p>
      <div className="grid grid-cols-5 gap-2 text-center font-mono text-xs text-[var(--fg-muted)]">
        {['MIN', 'HOUR', 'DOM', 'MON', 'DOW'].map((l, i) => (
          <div key={l} className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2">
            <div className="text-[10px] text-[var(--fg-subtle)]">{l}</div>
            <div className="mt-0.5 font-semibold text-[var(--fg)]">{expr.trim().split(/\s+/)[i] || '-'}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {presets.map(([label, val]) => (
          <button key={label} type="button" onClick={() => setExpr(val)} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs">{label}</button>
        ))}
      </div>
    </div>
  );
}

// IPv4 / CIDR Subnet Calculator
export function CidrCalculator() {
  const [cidr, setCidr] = useState('192.168.1.42/24');
  const info = useMemo(() => {
    const m = cidr.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
    if (!m) return null;
    const oct = [+m[1], +m[2], +m[3], +m[4]];
    const prefix = +m[5];
    if (oct.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) return null;
    const ipInt = (((oct[0] << 24) | (oct[1] << 16) | (oct[2] << 8) | oct[3]) >>> 0);
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const net = (ipInt & mask) >>> 0;
    const bcast = (net | (~mask >>> 0)) >>> 0;
    const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    return [
      ['Network Address', toIp(net)],
      ['Broadcast Address', toIp(bcast)],
      ['Subnet Mask', toIp(mask)],
      ['Wildcard Mask', toIp(~mask >>> 0)],
      ['First Usable IP', prefix >= 31 ? toIp(net) : toIp(net + 1)],
      ['Last Usable IP', prefix >= 31 ? toIp(bcast) : toIp(bcast - 1)],
      ['Total Addresses', total.toLocaleString()],
      ['Usable Hosts', usable.toLocaleString()]
    ];
  }, [cidr]);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div><label className="ark-label">IPv4 / CIDR Block</label><input className="ark-input font-mono text-base" value={cidr} onChange={(e) => setCidr(e.target.value)} /></div>
      {!info ? (
        <p className="text-xs text-[var(--danger)]">Enter a valid IPv4 CIDR like 10.0.0.0/16 or 192.168.1.42/24</p>
      ) : (
        <div className="divide-y divide-[var(--border)]">
          {info.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2 text-sm">
              <span className="text-[var(--fg-muted)]">{k}</span>
              <span className="font-mono font-medium text-[var(--fg)] tabular-nums">{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// cURL to Fetch / Axios / Python requests Converter
export function CurlConverter() {
  const [curl, setCurl] = useState(`curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -H "Authorization: Bearer token" -d '{"name":"ARKit"}'`);
  const [target, setTarget] = useState<'fetch' | 'axios' | 'python'>('fetch');

  const out = useMemo(() => {
    const urlMatch = curl.match(/https?:\/\/[^\s'"]+/);
    const url = urlMatch ? urlMatch[0] : 'https://api.example.com';
    const methodMatch = curl.match(/(?:-X|--request)\s+([A-Z]+)/i);
    const dataMatch = curl.match(/(?:-d|--data|--data-raw)\s+(['"])([\s\S]*?)\1/);
    const method = (methodMatch?.[1] || (dataMatch ? 'POST' : 'GET')).toUpperCase();
    const headers: Record<string, string> = {};
    for (const m of curl.matchAll(/(?:-H|--header)\s+(['"])([^:]+):\s*([\s\S]*?)\1/g)) {
      headers[m[2].trim()] = m[3].trim();
    }
    const body = dataMatch?.[2];

    if (target === 'fetch') {
      return `const res = await fetch('${url}', {\n  method: '${method}',${Object.keys(headers).length ? `\n  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')},` : ''}${body ? `\n  body: ${JSON.stringify(body)},` : ''}\n});\nconst data = await res.json();`;
    }
    if (target === 'axios') {
      return `const { data } = await axios({\n  url: '${url}',\n  method: '${method}',${Object.keys(headers).length ? `\n  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')},` : ''}${body ? `\n  data: ${body},` : ''}\n});`;
    }
    return `import requests\n\nres = requests.${method.toLowerCase()}(\n    '${url}',${Object.keys(headers).length ? `\n    headers=${JSON.stringify(headers, null, 4).replace(/\n/g, '\n    ')},` : ''}${body ? `\n    data=${JSON.stringify(body)},` : ''}\n)\nprint(res.json())`;
  }, [curl, target]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(['fetch', 'axios', 'python'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTarget(t)} className={`ark-btn ${target === t ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1.5 !text-xs capitalize`}>{t === 'python' ? 'Python requests' : t}</button>
          ))}
        </div>
        <CopyButton value={out} size="xs" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">cURL Command</label><textarea className="ark-input font-mono text-xs" rows={10} value={curl} onChange={(e) => setCurl(e.target.value)} /></div>
        <div><label className="ark-label">Generated Code</label><textarea readOnly className="ark-input font-mono text-xs" rows={10} value={out} /></div>
      </div>
    </div>
  );
}

// UUID / ULID / NanoID Generator
export function IdGenerator() {
  const [kind, setKind] = useState<'uuid' | 'ulid' | 'nanoid'>('uuid');
  const [count, setCount] = useState(5);
  const [seed, setSeed] = useState(0);

  const ids = useMemo(() => {
    void seed;
    const nanoChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
    const crock = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    return Array.from({ length: Math.min(200, Math.max(1, count)) }, () => {
      if (kind === 'uuid') return crypto.randomUUID();
      if (kind === 'nanoid') {
        const b = crypto.getRandomValues(new Uint8Array(21));
        return Array.from(b, (v) => nanoChars[v % nanoChars.length]).join('');
      }
      // ULID
      let t = Date.now();
      let timeStr = '';
      for (let i = 0; i < 10; i++) { timeStr = crock[t % 32] + timeStr; t = Math.floor(t / 32); }
      const r = crypto.getRandomValues(new Uint8Array(16));
      return timeStr + Array.from(r, (v) => crock[v % 32]).join('');
    });
  }, [kind, count, seed]);

  const out = ids.join('\n');
  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className="ark-input !w-auto text-xs" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          <option value="uuid">UUID v4</option>
          <option value="ulid">ULID (sortable)</option>
          <option value="nanoid">NanoID (21 chars)</option>
        </select>
        <input type="number" min={1} max={200} className="ark-input !w-24 text-xs" value={count} onChange={(e) => setCount(+e.target.value)} />
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="ark-btn ark-btn-primary !text-xs"><RefreshCw className="h-3.5 w-3.5" /> Regenerate</button>
        <CopyButton value={out} size="xs" />
      </div>
      <textarea readOnly className="ark-input font-mono text-xs" rows={Math.min(14, Math.max(5, count + 1))} value={out} />
    </div>
  );
}

// chmod Calculator
export function ChmodCalculator() {
  const [bits, setBits] = useState([true, true, true, true, false, true, true, false, true]);
  const toggle = (i: number) => setBits((p) => p.map((v, idx) => (idx === i ? !v : v)));
  const oct = (i: number) => (bits[i] ? 4 : 0) + (bits[i + 1] ? 2 : 0) + (bits[i + 2] ? 1 : 0);
  const octal = `${oct(0)}${oct(3)}${oct(6)}`;
  const sym = bits.map((v, i) => (v ? ['r', 'w', 'x'][i % 3] : '-')).join('');

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="grid grid-cols-3 gap-4">
        {['Owner', 'Group', 'Public'].map((role, g) => (
          <div key={role} className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <p className="mb-2 text-xs font-semibold text-[var(--fg)]">{role}</p>
            {['Read (4)', 'Write (2)', 'Execute (1)'].map((label, r) => (
              <label key={label} className="flex items-center gap-2 py-1 text-xs text-[var(--fg-muted)]">
                <input type="checkbox" checked={bits[g * 3 + r]} onChange={() => toggle(g * 3 + r)} className="accent-[var(--accent)]" />
                {label}
              </label>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--accent-soft)] p-4">
        <div>
          <p className="font-mono text-2xl font-bold text-[var(--fg)] tabular-nums">{octal}</p>
          <p className="font-mono text-xs text-[var(--accent-text)]">{sym} · chmod {octal} file</p>
        </div>
        <CopyButton value={`chmod ${octal} `} label="Copy cmd" />
      </div>
    </div>
  );
}

// .env Validator & Converter
export function EnvValidator() {
  const [text, setText] = useState(`PORT=3000\nDATABASE_URL=postgres://localhost/app\nPORT=8080\nEMPTY_KEY=\n# Comment line\nAPI_KEY="secret123"`);
  const parsed = useMemo(() => {
    const seen = new Map<string, number>();
    const warnings: string[] = [];
    const obj: Record<string, string> = {};
    text.split(/\r?\n/).forEach((line, idx) => {
      const t = line.trim();
      if (!t || t.startsWith('#')) return;
      const eq = t.indexOf('=');
      if (eq === -1) { warnings.push(`Line ${idx + 1}: Missing '=' separator`); return; }
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
      if (seen.has(k)) warnings.push(`Line ${idx + 1}: Duplicate key "${k}" (first seen on line ${seen.get(k)})`);
      seen.set(k, idx + 1);
      if (!v) warnings.push(`Line ${idx + 1}: Key "${k}" has an empty value`);
      obj[k] = v;
    });
    return { obj, warnings, json: JSON.stringify(obj, null, 2) };
  }, [text]);

  return (
    <div className="space-y-4">
      {parsed.warnings.length > 0 && (
        <div className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-soft)] p-3 text-xs text-[var(--warn)]">
          {parsed.warnings.map((w, i) => <div key={i}>• {w}</div>)}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">.env Content</label><textarea className="ark-input font-mono text-xs" rows={12} value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div><div className="mb-1 flex justify-between"><label className="ark-label !mb-0">Parsed JSON ({Object.keys(parsed.obj).length} keys)</label><CopyButton value={parsed.json} size="xs" /></div><textarea readOnly className="ark-input font-mono text-xs" rows={12} value={parsed.json} /></div>
      </div>
    </div>
  );
}

// HTTP Status Reference & Query String Builder
export function HttpStatusRef() {
  const [q, setQ] = useState('');
  const codes = [
    [200, 'OK', 'Standard success response'], [201, 'Created', 'Resource created'], [204, 'No Content', 'Success with empty body'],
    [301, 'Moved Permanently', 'Permanent redirect'], [302, 'Found', 'Temporary redirect'], [304, 'Not Modified', 'Use cached version'],
    [400, 'Bad Request', 'Malformed request syntax'], [401, 'Unauthorized', 'Authentication required'], [403, 'Forbidden', 'Authenticated but denied'],
    [404, 'Not Found', 'Resource does not exist'], [405, 'Method Not Allowed', 'HTTP verb unsupported'], [409, 'Conflict', 'State conflict on resource'],
    [422, 'Unprocessable Entity', 'Validation failed'], [429, 'Too Many Requests', 'Rate limit exceeded'],
    [500, 'Internal Server Error', 'Unexpected server failure'], [502, 'Bad Gateway', 'Upstream invalid response'],
    [503, 'Service Unavailable', 'Server overloaded or down'], [504, 'Gateway Timeout', 'Upstream timed out']
  ] as const;
  const filtered = codes.filter(([c, t, d]) => `${c} ${t} ${d}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      <input className="ark-input max-w-sm" placeholder="Search status code (e.g. 404, rate limit)..." value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="ark-panel divide-y divide-[var(--border)]">
        {filtered.map(([code, title, desc]) => (
          <div key={code} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
            <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${code < 300 ? 'bg-[var(--local-soft)] text-[var(--local)]' : code < 400 ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]' : code < 500 ? 'bg-[var(--warn-soft)] text-[var(--warn)]' : 'bg-[var(--danger-soft)] text-[var(--danger)]'}`}>{code}</span>
            <span className="font-semibold text-[var(--fg)]">{title}</span>
            <span className="text-xs text-[var(--fg-muted)]">{desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
