import { useMemo, useState } from 'react';
import bcrypt from 'bcryptjs';
import { CopyButton } from '../../components/CopyButton';
import type { ToolProps } from '../../types';

// TOML <-> JSON Parser & Formatter
function parseToml(src: string): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  let cur: Record<string, unknown> = root;
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const sec = line.match(/^\[([^\]]+)\]$/);
    if (sec) {
      cur = root;
      for (const key of sec[1].split('.').map((s) => s.trim())) {
        if (!cur[key] || typeof cur[key] !== 'object') cur[key] = {};
        cur = cur[key] as Record<string, unknown>;
      }
      continue;
    }
    const eq = line.indexOf('=');
    if (eq === -1) throw new Error(`Invalid TOML line: ${line}`);
    const k = line.slice(0, eq).trim().replace(/^["']|["']$/g, '');
    const vRaw = line.slice(eq + 1).trim();
    let v: unknown = vRaw;
    if (vRaw === 'true') v = true;
    else if (vRaw === 'false') v = false;
    else if (/^-?\d+(\.\d+)?$/.test(vRaw)) v = Number(vRaw);
    else if ((vRaw.startsWith('"') && vRaw.endsWith('"')) || (vRaw.startsWith("'") && vRaw.endsWith("'"))) v = vRaw.slice(1, -1);
    else if (vRaw.startsWith('[') && vRaw.endsWith(']')) {
      try { v = JSON.parse(vRaw.replace(/'/g, '"')); } catch { v = vRaw; }
    }
    cur[k] = v;
  }
  return root;
}

function toToml(obj: Record<string, unknown>, prefix = ''): string {
  const lines: string[] = [];
  const nested: Array<[string, Record<string, unknown>]> = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      nested.push([prefix ? `${prefix}.${k}` : k, v as Record<string, unknown>]);
    } else {
      lines.push(`${k} = ${JSON.stringify(v)}`);
    }
  }
  for (const [sec, sub] of nested) {
    lines.push(`\n[${sec}]`);
    lines.push(toToml(sub, sec));
  }
  return lines.join('\n').trim();
}

export function TomlTool({ params }: ToolProps) {
  const dir = params?.dir || 'toml-to-json';
  const [input, setInput] = useState(() =>
    dir === 'json-to-toml'
      ? `{\n  "title": "ARKit",\n  "server": {\n    "port": 4173,\n    "local": true\n  }\n}`
      : `title = "ARKit"\n\n[server]\nport = 4173\nlocal = true\ntags = ["fast", "private"]`
  );

  const { output, error } = useMemo(() => {
    try {
      return dir === 'json-to-toml'
        ? { output: toToml(JSON.parse(input)), error: '' }
        : { output: JSON.stringify(parseToml(input), null, 2), error: '' };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Syntax error' };
    }
  }, [input, dir]);

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><CopyButton value={output} size="xs" /></div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Input</label><textarea className="ark-input font-mono text-xs" rows={12} value={input} onChange={(e) => setInput(e.target.value)} /></div>
        <div><label className="ark-label">Output</label><textarea readOnly className="ark-input font-mono text-xs" rows={12} value={output} /></div>
      </div>
    </div>
  );
}

// Bcrypt Hash Generator & Verifier
export function BcryptTool() {
  const [plain, setPlain] = useState('my-secret-password');
  const [rounds, setRounds] = useState(10);
  const [hash, setHash] = useState('');
  const [verifyHash, setVerifyHash] = useState('');
  const [match, setMatch] = useState<boolean | null>(null);

  const generate = () => {
    const salt = bcrypt.genSaltSync(rounds);
    const h = bcrypt.hashSync(plain, salt);
    setHash(h);
    setVerifyHash(h);
    setMatch(true);
  };

  const verify = () => {
    if (!verifyHash.trim()) return;
    try { setMatch(bcrypt.compareSync(plain, verifyHash.trim())); } catch { setMatch(false); }
  };

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
        <div><label className="ark-label">Password / Text</label><input className="ark-input font-mono text-sm" value={plain} onChange={(e) => setPlain(e.target.value)} /></div>
        <div><label className="ark-label">Cost (4–12)</label><input type="number" min={4} max={12} className="ark-input" value={rounds} onChange={(e) => setRounds(Math.min(12, Math.max(4, +e.target.value)))} /></div>
      </div>
      <button type="button" onClick={generate} className="ark-btn ark-btn-primary !text-xs">Generate Bcrypt Hash</button>
      {hash && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
          <code className="flex-1 break-all font-mono text-xs">{hash}</code>
          <CopyButton value={hash} size="xs" label="" />
        </div>
      )}
      <div className="border-t border-[var(--border)] pt-4 space-y-2">
        <label className="ark-label">Verify Against Bcrypt Hash</label>
        <div className="flex gap-2">
          <input className="ark-input font-mono text-xs" placeholder="$2a$10$..." value={verifyHash} onChange={(e) => { setVerifyHash(e.target.value); setMatch(null); }} />
          <button type="button" onClick={verify} className="ark-btn ark-btn-secondary !text-xs">Verify</button>
        </div>
        {match !== null && (
          <p className={`text-xs font-semibold ${match ? 'text-[var(--local)]' : 'text-[var(--danger)]'}`}>
            {match ? 'Match — password matches the bcrypt hash.' : 'No match.'}
          </p>
        )}
      </div>
    </div>
  );
}

// .gitignore & Open-Source License Generator
export function GitignoreLicenseTool() {
  const [preset, setPreset] = useState<'node' | 'python' | 'next' | 'mit' | 'apache'>('node');
  const [author, setAuthor] = useState('arjavlalk');
  const year = new Date().getFullYear();

  const templates: Record<string, string> = {
    node: `node_modules/\ndist/\nbuild/\n.env\n.env.local\n*.log\n.DS_Store\nThumbs.db`,
    python: `__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.pytest_cache/\ndist/\n*.egg-info/`,
    next: `node_modules/\n.next/\nout/\n.env*.local\n.vercel\n*.tsbuildinfo\n.DS_Store`,
    mit: `MIT License\n\nCopyright (c) ${year} ${author}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.`,
    apache: `Copyright ${year} ${author}\n\nLicensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at\n\n    http://www.apache.org/licenses/LICENSE-2.0`
  };

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-2">
        {([['node', 'Node / Vite .gitignore'], ['next', 'Next.js .gitignore'], ['python', 'Python .gitignore'], ['mit', 'MIT License'], ['apache', 'Apache 2.0']] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setPreset(id)} className={`ark-btn ${preset === id ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-2.5 !py-1.5 !text-xs`}>{label}</button>
        ))}
      </div>
      {(preset === 'mit' || preset === 'apache') && (
        <div><label className="ark-label">Copyright Holder</label><input className="ark-input !max-w-xs text-xs" value={author} onChange={(e) => setAuthor(e.target.value)} /></div>
      )}
      <div className="flex justify-end"><CopyButton value={templates[preset]} size="xs" /></div>
      <textarea readOnly className="ark-input font-mono text-xs" rows={11} value={templates[preset]} />
    </div>
  );
}

// URL Query String Parser & Builder
export function QueryStringTool() {
  const [url, setUrl] = useState('https://arkit.app/search?q=pdf+merge&theme=dark&page=2');
  const parsed = useMemo(() => {
    try {
      const u = new URL(url.startsWith('http') ? url : `https://example.com/${url.replace(/^\?/, '?')}`);
      return { entries: Array.from(u.searchParams.entries()), json: JSON.stringify(Object.fromEntries(u.searchParams.entries()), null, 2), error: '' };
    } catch {
      return { entries: [], json: '{}', error: 'Enter a valid URL or ?query=string' };
    }
  }, [url]);

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div><label className="ark-label">URL or Query String</label><input className="ark-input font-mono text-xs" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
      {parsed.error && <p className="text-xs text-[var(--danger)]">{parsed.error}</p>}
      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]">
        {parsed.entries.map(([k, v], i) => (
          <div key={i} className="flex items-center justify-between px-4 py-2 font-mono text-xs">
            <span className="font-semibold text-[var(--accent-text)]">{k}</span>
            <span className="text-[var(--fg)]">{v}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-end"><CopyButton value={parsed.json} label="Copy JSON" size="xs" /></div>
    </div>
  );
}
