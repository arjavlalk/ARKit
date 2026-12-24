import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { bytesToBase64 } from '../../lib/hash';

// LLM Token & Cost Estimator
export function LlmTokenEstimator() {
  const [text, setText] = useState('Paste your system prompt, code context, or article here to estimate tokens and API cost across major models.');
  const [outTokens, setOutTokens] = useState(500);

  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  // Standard heuristic: ~4 chars/token for English, ~3.5 for mixed code
  const estTokens = Math.max(0, Math.ceil(chars / 3.8));

  const models = [
    ['Gemini 2.5 Flash', 0.15, 0.6],
    ['GPT-4o mini', 0.15, 0.6],
    ['Claude 3.5 Haiku', 0.8, 4.0],
    ['Gemini 2.5 Pro', 1.25, 10.0],
    ['GPT-4o', 2.5, 10.0],
    ['Claude Sonnet 4', 3.0, 15.0]
  ] as const;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Est. Input Tokens</div><div className="font-display text-2xl font-bold tabular-nums text-[var(--accent-text)]">~{estTokens.toLocaleString()}</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Words</div><div className="font-display text-2xl font-bold tabular-nums">{words.toLocaleString()}</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Characters</div><div className="font-display text-2xl font-bold tabular-nums">{chars.toLocaleString()}</div></div>
      </div>
      <textarea className="ark-input font-mono text-xs" rows={7} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="ark-panel space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold">Estimated Cost per Request (USD)</span>
          <label className="flex items-center gap-2 text-[var(--fg-muted)]">Expected Output Tokens <input type="number" className="ark-input !w-24 !py-1" value={outTokens} min={0} onChange={(e) => setOutTokens(+e.target.value)} /></label>
        </div>
        <div className="divide-y divide-[var(--border)] text-xs">
          {models.map(([name, inRate, outRate]) => {
            const cost = (estTokens / 1e6) * inRate + (outTokens / 1e6) * outRate;
            return (
              <div key={name} className="flex justify-between py-2">
                <span className="font-medium text-[var(--fg)]">{name}</span>
                <span className="font-mono text-[var(--fg-muted)] tabular-nums">${cost.toFixed(6)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// JSON -> TypeScript Interface & Zod Schema Generator
export function JsonToTsZod() {
  const [input, setInput] = useState(`{\n  "id": 1,\n  "name": "ARKit",\n  "active": true,\n  "tags": ["local", "fast"],\n  "meta": { "version": "1.2", "stars": 100 }\n}`);
  const [mode, setMode] = useState<'ts' | 'zod'>('ts');
  const [rootName, setRootName] = useState('Root');

  const { out, error } = useMemo(() => {
    try {
      const data = JSON.parse(input);
      if (mode === 'ts') {
        const defs: string[] = [];
        const inferTs = (val: unknown, name: string): string => {
          if (val === null) return 'null';
          if (Array.isArray(val)) return val.length ? `${inferTs(val[0], `${name}Item`)}[]` : 'unknown[]';
          if (typeof val === 'object') {
            const iface = name.charAt(0).toUpperCase() + name.slice(1);
            const fields = Object.entries(val as Record<string, unknown>)
              .map(([k, v]) => `  ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${inferTs(v, k)};`)
              .join('\n');
            defs.push(`export interface ${iface} {\n${fields}\n}`);
            return iface;
          }
          return typeof val;
        };
        inferTs(data, rootName || 'Root');
        return { out: defs.join('\n\n'), error: '' };
      }

      const inferZod = (val: unknown): string => {
        if (val === null) return 'z.null()';
        if (Array.isArray(val)) return `z.array(${val.length ? inferZod(val[0]) : 'z.unknown()'})`;
        if (typeof val === 'object') {
          const entries = Object.entries(val as Record<string, unknown>)
            .map(([k, v]) => `  ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${inferZod(v)}`)
            .join(',\n');
          return `z.object({\n${entries}\n})`;
        }
        if (typeof val === 'string') return 'z.string()';
        if (typeof val === 'number') return 'z.number()';
        if (typeof val === 'boolean') return 'z.boolean()';
        return 'z.unknown()';
      };
      return { out: `import { z } from 'zod';\n\nexport const ${rootName || 'Root'}Schema = ${inferZod(data)};`, error: '' };
    } catch (e) {
      return { out: '', error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  }, [input, mode, rootName]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setMode('ts')} className={`ark-btn ${mode === 'ts' ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1.5 !text-xs`}>TypeScript</button>
          <button type="button" onClick={() => setMode('zod')} className={`ark-btn ${mode === 'zod' ? 'ark-btn-primary' : 'ark-btn-secondary'} !py-1.5 !text-xs`}>Zod Schema</button>
          <input className="ark-input !w-28 !py-1" value={rootName} onChange={(e) => setRootName(e.target.value)} placeholder="Root" />
        </div>
        <CopyButton value={out} size="xs" />
      </div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea className="ark-input font-mono text-xs" rows={13} value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea readOnly className="ark-input font-mono text-xs" rows={13} value={out} />
      </div>
    </div>
  );
}

// JWT HS256 Signer & Generator (Web Crypto)
export function JwtSignerTool() {
  const [payload, setPayload] = useState(`{\n  "sub": "user_123",\n  "name": "ARKit",\n  "role": "admin"\n}`);
  const [secret, setSecret] = useState('my-super-secret-key');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const sign = async () => {
    setError('');
    try {
      const obj = JSON.parse(payload);
      const b64u = (str: string) => bytesToBase64(new TextEncoder().encode(str)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const header = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
      const body = b64u(JSON.stringify({ ...obj, iat: Math.floor(Date.now() / 1000) }));
      const signingInput = `${header}.${body}`;
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput)));
      const sigB64 = bytesToBase64(sig).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      setToken(`${signingInput}.${sigB64}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON payload');
    }
  };

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div><label className="ark-label">Payload JSON</label><textarea className="ark-input font-mono text-xs" rows={5} value={payload} onChange={(e) => setPayload(e.target.value)} /></div>
      <div><label className="ark-label">HS256 Signing Secret</label><input className="ark-input font-mono text-xs" value={secret} onChange={(e) => setSecret(e.target.value)} /></div>
      <button type="button" onClick={sign} className="ark-btn ark-btn-primary !text-xs">Sign HS256 JWT Locally</button>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {token && (
        <div className="space-y-1.5">
          <div className="flex justify-between"><label className="ark-label !mb-0">Signed JWT</label><CopyButton value={token} size="xs" /></div>
          <textarea readOnly className="ark-input font-mono text-xs break-all" rows={4} value={token} />
        </div>
      )}
    </div>
  );
}

// OpenGraph & Meta Tag Previewer
export function OpenGraphPreviewer() {
  const [title, setTitle] = useState('ARKit — 200+ Free Local Browser Tools');
  const [desc, setDesc] = useState('Convert images, edit PDFs, format JSON, and run developer tools 100% locally in your browser with zero uploads.');
  const [url, setUrl] = useState('https://arkit.app');
  const [imgUrl, setImgUrl] = useState('');

  const metaTags = `<title>${title}</title>\n<meta name="description" content="${desc}" />\n<meta property="og:type" content="website" />\n<meta property="og:url" content="${url}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />${imgUrl ? `\n<meta property="og:image" content="${imgUrl}" />` : ''}\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${desc}" />`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div><label className="ark-label">Page Title ({title.length}/60)</label><input className="ark-input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div><label className="ark-label">Meta Description ({desc.length}/155)</label><textarea className="ark-input" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
        <div><label className="ark-label">Canonical URL</label><input className="ark-input font-mono" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div><label className="ark-label">OG Image URL (optional)</label><input className="ark-input font-mono" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="https://yourdomain.com/og.png" /></div>
        <div className="flex justify-between pt-2"><span className="font-semibold">HTML Meta Tags</span><CopyButton value={metaTags} size="xs" /></div>
        <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{metaTags}</pre>
      </div>
      <div className="space-y-4">
        <div className="ark-panel p-4">
          <p className="mb-2 text-[11px] font-semibold text-[var(--fg-subtle)]">Google Search Preview</p>
          <p className="text-xs text-[var(--fg-muted)]">{url}</p>
          <p className="mt-0.5 text-base font-semibold text-[var(--accent-text)]">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">{desc}</p>
        </div>
        <div className="ark-panel overflow-hidden">
          {imgUrl && <img src={imgUrl} alt="OG preview" className="h-44 w-full object-cover" />}
          <div className="p-4">
            <p className="text-[11px] uppercase text-[var(--fg-subtle)]">{url.replace(/^https?:\/\//, '').split('/')[0]}</p>
            <p className="mt-0.5 text-sm font-bold text-[var(--fg)]">{title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-[var(--fg-muted)]">{desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// robots.txt & sitemap.xml Generator
export function RobotsSitemapGen() {
  const [domain, setDomain] = useState('https://yourdomain.com');
  const [paths, setPaths] = useState('/\n/tools\n/about\n/privacy');
  const [disallow, setDisallow] = useState('/admin\n/api');

  const robots = `User-agent: *\n${disallow.split('\n').filter(Boolean).map((p) => `Disallow: ${p.trim()}`).join('\n')}\n\nSitemap: ${domain.replace(/\/$/, '')}/sitemap.xml`;
  const today = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.split('\n').filter(Boolean).map((p) => `  <url><loc>${domain.replace(/\/$/, '')}${p.trim().startsWith('/') ? p.trim() : `/${p.trim()}`}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>`;

  return (
    <div className="space-y-4">
      <div className="ark-panel grid gap-3 p-4 text-xs sm:grid-cols-3">
        <div><label className="ark-label">Site URL</label><input className="ark-input font-mono" value={domain} onChange={(e) => setDomain(e.target.value)} /></div>
        <div><label className="ark-label">Sitemap Paths</label><textarea className="ark-input font-mono" rows={3} value={paths} onChange={(e) => setPaths(e.target.value)} /></div>
        <div><label className="ark-label">Disallow Paths</label><textarea className="ark-input font-mono" rows={3} value={disallow} onChange={(e) => setDisallow(e.target.value)} /></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="ark-panel p-4"><div className="mb-2 flex justify-between"><span className="font-mono text-xs font-semibold">robots.txt</span><CopyButton value={robots} size="xs" /></div><pre className="overflow-x-auto font-mono text-xs">{robots}</pre></div>
        <div className="ark-panel p-4"><div className="mb-2 flex justify-between"><span className="font-mono text-xs font-semibold">sitemap.xml</span><CopyButton value={sitemap} size="xs" /></div><pre className="overflow-x-auto font-mono text-xs">{sitemap}</pre></div>
      </div>
    </div>
  );
}
