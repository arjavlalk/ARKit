import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// JSONPath Tester
export function JsonPathTester() {
  const [json, setJson] = useState(`{\n  "store": {\n    "books": [\n      { "title": "Clean Code", "price": 32 },\n      { "title": "Designing Data", "price": 45 },\n      { "title": "Pragmatic Programmer", "price": 38 }\n    ]\n  }\n}`);
  const [path, setPath] = useState('$.store.books[*].title');

  const { result, error } = useMemo(() => {
    try {
      const root = JSON.parse(json);
      const tokens = path
        .replace(/^\$\.?/, '')
        .replace(/\[([^\]]+)\]/g, '.$1')
        .split('.')
        .filter(Boolean);
      let current: unknown[] = [root];
      for (const tok of tokens) {
        const next: unknown[] = [];
        for (const item of current) {
          if (tok === '*') {
            if (Array.isArray(item)) next.push(...item);
            else if (item && typeof item === 'object') next.push(...Object.values(item));
          } else if (item && typeof item === 'object' && tok in (item as Record<string, unknown>)) {
            next.push((item as Record<string, unknown>)[tok]);
          }
        }
        current = next;
      }
      return { result: JSON.stringify(current.length === 1 ? current[0] : current, null, 2), error: '' };
    } catch (e) {
      return { result: '', error: e instanceof Error ? e.message : 'Invalid JSON or path' };
    }
  }, [json, path]);

  return (
    <div className="space-y-4">
      <div>
        <label className="ark-label">JSONPath Query (e.g. $.store.books[*].title or $.store.books[0].price)</label>
        <input className="ark-input font-mono text-sm" value={path} onChange={(e) => setPath(e.target.value)} />
      </div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">JSON Data</label><textarea className="ark-input font-mono text-xs" rows={12} value={json} onChange={(e) => setJson(e.target.value)} /></div>
        <div><div className="mb-1 flex justify-between"><label className="ark-label !mb-0">Matched Output</label><CopyButton value={result} size="xs" /></div><textarea readOnly className="ark-input font-mono text-xs" rows={12} value={result} /></div>
      </div>
    </div>
  );
}

// JSON Schema Validator
export function JsonSchemaValidator() {
  const [dataStr, setDataStr] = useState(`{\n  "name": "ARKit",\n  "version": 1,\n  "email": "hello@arkit.app"\n}`);
  const [schemaStr, setSchemaStr] = useState(`{\n  "type": "object",\n  "required": ["name", "version", "email"],\n  "properties": {\n    "name": { "type": "string", "minLength": 2 },\n    "version": { "type": "number", "minimum": 1 },\n    "email": { "type": "string", "pattern": "^[^@]+@[^@]+\\\\.[^@]+$" }\n  }\n}`);

  const report = useMemo(() => {
    try {
      const data = JSON.parse(dataStr);
      const schema = JSON.parse(schemaStr);
      const errors: string[] = [];
      const check = (val: unknown, sch: Record<string, unknown>, ptr: string) => {
        if (!sch || typeof sch !== 'object') return;
        const t = sch.type as string | undefined;
        if (t) {
          const actual = Array.isArray(val) ? 'array' : val === null ? 'null' : typeof val;
          if (t === 'integer' ? typeof val !== 'number' || !Number.isInteger(val) : actual !== t) {
            errors.push(`${ptr}: expected ${t}, got ${actual}`);
            return;
          }
        }
        if (Array.isArray(sch.enum) && !sch.enum.includes(val)) errors.push(`${ptr}: must be one of ${JSON.stringify(sch.enum)}`);
        if (typeof val === 'string') {
          if (typeof sch.minLength === 'number' && val.length < sch.minLength) errors.push(`${ptr}: length < ${sch.minLength}`);
          if (typeof sch.maxLength === 'number' && val.length > sch.maxLength) errors.push(`${ptr}: length > ${sch.maxLength}`);
          if (typeof sch.pattern === 'string' && !new RegExp(sch.pattern).test(val)) errors.push(`${ptr}: does not match pattern`);
        }
        if (typeof val === 'number') {
          if (typeof sch.minimum === 'number' && val < sch.minimum) errors.push(`${ptr}: < minimum ${sch.minimum}`);
          if (typeof sch.maximum === 'number' && val > sch.maximum) errors.push(`${ptr}: > maximum ${sch.maximum}`);
        }
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          const obj = val as Record<string, unknown>;
          if (Array.isArray(sch.required)) {
            sch.required.forEach((req) => { if (!(String(req) in obj)) errors.push(`${ptr}.${String(req)}: required field missing`); });
          }
          if (sch.properties && typeof sch.properties === 'object') {
            Object.entries(sch.properties as Record<string, Record<string, unknown>>).forEach(([k, sub]) => {
              if (k in obj) check(obj[k], sub, `${ptr}.${k}`);
            });
          }
        }
      };
      check(data, schema, '$');
      return { valid: errors.length === 0, errors, parseErr: '' };
    } catch (e) {
      return { valid: false, errors: [], parseErr: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  }, [dataStr, schemaStr]);

  return (
    <div className="space-y-4">
      <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${report.parseErr ? 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]' : report.valid ? 'border-[var(--local-border)] bg-[var(--local-soft)] text-[var(--local)]' : 'border-[var(--warn-border)] bg-[var(--warn-soft)] text-[var(--warn)]'}`}>
        {report.parseErr ? `Syntax error: ${report.parseErr}` : report.valid ? 'Valid — JSON matches schema.' : `${report.errors.length} validation issue(s): ${report.errors.join(' · ')}`}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">JSON Payload</label><textarea className="ark-input font-mono text-xs" rows={12} value={dataStr} onChange={(e) => setDataStr(e.target.value)} /></div>
        <div><label className="ark-label">JSON Schema</label><textarea className="ark-input font-mono text-xs" rows={12} value={schemaStr} onChange={(e) => setSchemaStr(e.target.value)} /></div>
      </div>
    </div>
  );
}

// Structural JSON Diff
export function JsonDiffTool() {
  const [a, setA] = useState(`{\n  "name": "ARKit",\n  "version": 1,\n  "features": ["pdf", "images"]\n}`);
  const [b, setB] = useState(`{\n  "name": "ARKit",\n  "version": 2,\n  "local": true,\n  "features": ["pdf", "images", "media"]\n}`);

  const diffs = useMemo(() => {
    try {
      const oa = JSON.parse(a);
      const ob = JSON.parse(b);
      const out: Array<{ path: string; kind: 'added' | 'removed' | 'changed'; detail: string }> = [];
      const walk = (x: unknown, y: unknown, path: string) => {
        if (JSON.stringify(x) === JSON.stringify(y)) return;
        if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) {
          const rx = x as Record<string, unknown>, ry = y as Record<string, unknown>;
          const keys = new Set([...Object.keys(rx), ...Object.keys(ry)]);
          keys.forEach((k) => {
            const p = path ? `${path}.${k}` : k;
            if (!(k in rx)) out.push({ path: p, kind: 'added', detail: JSON.stringify(ry[k]) });
            else if (!(k in ry)) out.push({ path: p, kind: 'removed', detail: JSON.stringify(rx[k]) });
            else walk(rx[k], ry[k], p);
          });
        } else {
          out.push({ path: path || '$', kind: 'changed', detail: `${JSON.stringify(x)} → ${JSON.stringify(y)}` });
        }
      };
      walk(oa, ob, '');
      return { out, error: '' };
    } catch (e) {
      return { out: [], error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  }, [a, b]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Original JSON</label><textarea className="ark-input font-mono text-xs" rows={9} value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label className="ark-label">Modified JSON</label><textarea className="ark-input font-mono text-xs" rows={9} value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      {diffs.error ? (
        <p className="text-xs text-[var(--danger)]">{diffs.error}</p>
      ) : (
        <div className="ark-panel divide-y divide-[var(--border)]">
          {diffs.out.length === 0 ? (
            <p className="p-4 text-xs text-[var(--local)]">Both JSON documents are structurally identical.</p>
          ) : (
            diffs.out.map((d, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 px-4 py-2.5 font-mono text-xs">
                <span className={`rounded px-2 py-0.5 font-semibold uppercase ${d.kind === 'added' ? 'bg-[var(--local-soft)] text-[var(--local)]' : d.kind === 'removed' ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--warn-soft)] text-[var(--warn)]'}`}>{d.kind}</span>
                <span className="font-semibold text-[var(--fg)]">{d.path}</span>
                <span className="text-[var(--fg-muted)]">{d.detail}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
