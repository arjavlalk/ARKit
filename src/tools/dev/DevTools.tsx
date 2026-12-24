import { useEffect, useMemo, useState } from 'react';
import yaml from 'js-yaml';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';
import { CopyButton } from '../../components/CopyButton';
import type { ToolProps } from '../../types';

// Universal Formatter / Minifier / Cross-Converter (JSON, YAML, XML, SQL, CSS, HTML, JS)
export function CodeFormatter({ initialFiles, initialText, params }: ToolProps) {
  const mode = params?.mode || 'json-format';
  const [input, setInput] = useState(() => {
    if (initialText) return initialText;
    if (mode.startsWith('yaml')) return 'name: ARKit\nversion: 1.0\nlocal: true\ntags:\n  - fast\n  - private';
    if (mode.startsWith('xml')) return '<toolbox><name>ARKit</name><local>true</local></toolbox>';
    if (mode.startsWith('sql')) return 'SELECT id, name, email FROM users WHERE active = 1 ORDER BY created_at DESC LIMIT 20;';
    if (mode.startsWith('css')) return '.card{display:flex;gap:12px;padding:16px;background:#fff;border-radius:12px}';
    if (mode.startsWith('html')) return '<div class="card"><h1>ARKit</h1><p>Runs locally.</p></div>';
    return '{\n  "name": "ARKit",\n  "localOnly": true,\n  "tools": 200,\n  "tags": ["privacy", "speed"]\n}';
  });
  const [indent, setIndent] = useState(2);

  useEffect(() => {
    if (initialFiles?.[0]) initialFiles[0].text().then(setInput);
  }, [initialFiles]);

  const { output, error } = useMemo(() => {
    try {
      const sp = ' '.repeat(indent);
      if (mode === 'json-format') return { output: JSON.stringify(JSON.parse(input), null, indent), error: '' };
      if (mode === 'json-minify') return { output: JSON.stringify(JSON.parse(input)), error: '' };
      if (mode === 'json-to-yaml') return { output: yaml.dump(JSON.parse(input), { indent }), error: '' };
      if (mode === 'yaml-to-json') return { output: JSON.stringify(yaml.load(input), null, indent), error: '' };
      if (mode === 'yaml-format') return { output: yaml.dump(yaml.load(input), { indent }), error: '' };
      if (mode === 'json-to-xml') {
        const b = new XMLBuilder({ ignoreAttributes: false, format: true, indentBy: sp });
        return { output: b.build({ root: JSON.parse(input) }), error: '' };
      }
      if (mode === 'xml-to-json') {
        const p = new XMLParser({ ignoreAttributes: false });
        return { output: JSON.stringify(p.parse(input), null, indent), error: '' };
      }
      if (mode === 'xml-format') {
        const p = new XMLParser({ ignoreAttributes: false });
        const b = new XMLBuilder({ ignoreAttributes: false, format: true, indentBy: sp });
        return { output: b.build(p.parse(input)), error: '' };
      }
      if (mode === 'sql-format') {
        const kws = ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION', 'VALUES', 'SET', 'INSERT INTO', 'UPDATE', 'DELETE FROM', 'AND', 'OR'];
        let out = input.replace(/\s+/g, ' ').trim();
        kws.forEach((k) => {
          out = out.replace(new RegExp(`\\b${k}\\b`, 'gi'), `\n${k}`);
        });
        return { output: out.trim(), error: '' };
      }
      if (mode === 'css-format') {
        return {
          output: input
            .replace(/\s*{\s*/g, ' {\n' + sp)
            .replace(/;\s*/g, ';\n' + sp)
            .replace(/\s*}\s*/g, '\n}\n\n')
            .replace(new RegExp(`\\n${sp}\\}`, 'g'), '\n}')
            .trim(),
          error: ''
        };
      }
      if (mode === 'css-minify') {
        return { output: input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}').trim(), error: '' };
      }
      if (mode === 'html-format') {
        const tokens = input.replace(/>\s*</g, '><').match(/<[^>]+>|[^<]+/g) || [];
        let depth = 0;
        const voidRe = /^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr|\!|\?)/i;
        const out = tokens.map((tok) => {
          if (tok.startsWith('</')) depth = Math.max(0, depth - 1);
          const line = sp.repeat(depth) + tok.trim();
          if (tok.startsWith('<') && !tok.startsWith('</') && !tok.endsWith('/>') && !voidRe.test(tok)) depth++;
          return line;
        });
        return { output: out.join('\n'), error: '' };
      }
      if (mode === 'html-minify') {
        return { output: input.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim(), error: '' };
      }
      if (mode === 'js-minify') {
        return { output: input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/\s+/g, ' ').replace(/\s*([=+\-*/{}();,:<>])\s*/g, '$1').trim(), error: '' };
      }
      return { output: input, error: '' };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Invalid syntax' };
    }
  }, [input, mode, indent]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <label className="flex items-center gap-2 text-[var(--fg-muted)]">
          Indent
          <select className="ark-input !w-auto !py-1" value={indent} onChange={(e) => setIndent(+e.target.value)}>
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => setInput('')} className="ark-btn ark-btn-secondary !py-1 !text-xs">Clear</button>
          <CopyButton value={output} size="xs" />
        </div>
      </div>
      {error && <p className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 font-mono text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Input</label><textarea className="ark-input font-mono text-xs" rows={16} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></div>
        <div><label className="ark-label">Output</label><textarea readOnly className="ark-input font-mono text-xs" rows={16} value={output} spellCheck={false} /></div>
      </div>
    </div>
  );
}

// Universal Encoder / Decoder (Base64, URL, HTML Entities, Hex, Unicode, Binary, Escape)
export function EncoderTool({ params }: ToolProps) {
  const kind = params?.kind || 'base64';
  const [input, setInput] = useState('Hello, ARKit! 100% local.');
  const [dir, setDir] = useState<'encode' | 'decode'>('encode');

  const { output, error } = useMemo(() => {
    try {
      if (kind === 'base64') {
        if (dir === 'encode') {
          const bytes = new TextEncoder().encode(input);
          let bin = ''; bytes.forEach((b) => (bin += String.fromCharCode(b)));
          return { output: btoa(bin), error: '' };
        }
        const bin = atob(input.trim());
        return { output: new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))), error: '' };
      }
      if (kind === 'url') {
        return { output: dir === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input), error: '' };
      }
      if (kind === 'html') {
        if (dir === 'encode') {
          return { output: input.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]!)), error: '' };
        }
        const el = document.createElement('textarea'); el.innerHTML = input;
        return { output: el.value, error: '' };
      }
      if (kind === 'hex') {
        if (dir === 'encode') {
          return { output: Array.from(new TextEncoder().encode(input), (b) => b.toString(16).padStart(2, '0')).join(' '), error: '' };
        }
        const clean = input.replace(/[^0-9a-fA-F]/g, '');
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
        return { output: new TextDecoder().decode(bytes), error: '' };
      }
      if (kind === 'unicode') {
        if (dir === 'encode') {
          return { output: Array.from(input).map((c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).join(''), error: '' };
        }
        return { output: input.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), error: '' };
      }
      if (kind === 'binary') {
        if (dir === 'encode') {
          return { output: Array.from(new TextEncoder().encode(input), (b) => b.toString(2).padStart(8, '0')).join(' '), error: '' };
        }
        const parts = input.trim().split(/\s+/).filter(Boolean);
        return { output: new TextDecoder().decode(Uint8Array.from(parts, (p) => parseInt(p, 2))), error: '' };
      }
      if (kind === 'json-escape') {
        return { output: dir === 'encode' ? JSON.stringify(input) : JSON.parse(input), error: '' };
      }
      return { output: input, error: '' };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Conversion failed' };
    }
  }, [input, kind, dir]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1 text-xs">
          <button type="button" onClick={() => setDir('encode')} className={`rounded-lg px-3 py-1 font-medium ${dir === 'encode' ? 'bg-[var(--surface)] text-[var(--fg)] shadow-sm' : 'text-[var(--fg-muted)]'}`}>Encode</button>
          <button type="button" onClick={() => setDir('decode')} className={`rounded-lg px-3 py-1 font-medium ${dir === 'decode' ? 'bg-[var(--surface)] text-[var(--fg)] shadow-sm' : 'text-[var(--fg-muted)]'}`}>Decode</button>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => { setInput(output); setDir((d) => (d === 'encode' ? 'decode' : 'encode')); }} className="ark-btn ark-btn-secondary !py-1 !text-xs">Swap ⇄</button>
          <CopyButton value={output} size="xs" />
        </div>
      </div>
      {error && <p className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Input</label><textarea className="ark-input font-mono text-xs" rows={10} value={input} onChange={(e) => setInput(e.target.value)} /></div>
        <div><label className="ark-label">Output</label><textarea readOnly className="ark-input font-mono text-xs" rows={10} value={output} /></div>
      </div>
    </div>
  );
}

// JWT Decoder
export function JwtDecoder() {
  const [token, setToken] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFSS2l0IFVzZXIiLCJyb2xlIjoiYnVpbGRlciIsImlhdCI6MTczNTY4OTYwMCwiZXhwIjoxODkzNDU2MDAwfQ.signature-not-verified-locally');
  const parsed = useMemo(() => {
    try {
      const parts = token.trim().split('.');
      if (parts.length < 2) throw new Error('JWT must contain at least 2 dot-separated segments.');
      const b64 = (s: string) => {
        const pad = s.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(pad + '='.repeat((4 - (pad.length % 4)) % 4)));
      };
      const header = b64(parts[0]);
      const payload = b64(parts[1]);
      return { header, payload, sig: parts[2] || '', error: '' };
    } catch (e) {
      return { header: null, payload: null, sig: '', error: e instanceof Error ? e.message : 'Invalid JWT' };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <div><label className="ark-label">JWT Token</label><textarea className="ark-input font-mono text-xs break-all" rows={4} value={token} onChange={(e) => setToken(e.target.value)} /></div>
      {parsed.error ? (
        <p className="text-xs text-[var(--danger)]">{parsed.error}</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="ark-panel p-4">
            <div className="mb-2 flex justify-between"><span className="text-xs font-semibold">Header</span><CopyButton value={JSON.stringify(parsed.header, null, 2)} size="xs" /></div>
            <pre className="overflow-x-auto font-mono text-xs">{JSON.stringify(parsed.header, null, 2)}</pre>
          </div>
          <div className="ark-panel p-4">
            <div className="mb-2 flex justify-between"><span className="text-xs font-semibold">Payload</span><CopyButton value={JSON.stringify(parsed.payload, null, 2)} size="xs" /></div>
            <pre className="overflow-x-auto font-mono text-xs">{JSON.stringify(parsed.payload, null, 2)}</pre>
            {parsed.payload?.exp && (
              <p className="mt-3 text-xs text-[var(--fg-muted)]">
                Expires: <span className="font-mono text-[var(--fg)]">{new Date(parsed.payload.exp * 1000).toLocaleString()}</span>
                {parsed.payload.exp * 1000 < Date.now() ? <span className="ml-2 font-semibold text-[var(--danger)]">(Expired)</span> : <span className="ml-2 font-semibold text-[var(--local)]">(Valid time)</span>}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Regex Tester
export function RegexTester() {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [flags, setFlags] = useState('gi');
  const [sample, setSample] = useState('Contact hello@arkit.app or support@example.org for details. Ignore invalid@.');

  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
      const matches = Array.from(sample.matchAll(re)).map((m) => ({ match: m[0], index: m.index ?? 0, groups: m.slice(1) }));
      return { matches, error: '' };
    } catch (e) {
      return { matches: [], error: e instanceof Error ? e.message : 'Invalid regex' };
    }
  }, [pattern, flags, sample]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
        <div><label className="ark-label">Pattern</label><input className="ark-input font-mono text-sm" value={pattern} onChange={(e) => setPattern(e.target.value)} /></div>
        <div><label className="ark-label">Flags</label><input className="ark-input font-mono text-sm" value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gim" /></div>
      </div>
      {result.error && <p className="text-xs text-[var(--danger)]">{result.error}</p>}
      <div><label className="ark-label">Test Text</label><textarea className="ark-input font-mono text-xs" rows={6} value={sample} onChange={(e) => setSample(e.target.value)} /></div>
      <div className="ark-panel p-4">
        <p className="text-xs font-semibold text-[var(--fg)]">Matches ({result.matches.length})</p>
        {result.matches.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--fg-muted)]">No matches found.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {result.matches.map((m, i) => (
              <span key={i} className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs text-[var(--accent-text)]">
                {m.match} <span className="opacity-60">@{m.index}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
