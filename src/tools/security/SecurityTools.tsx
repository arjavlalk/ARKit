import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { FileDrop } from '../../components/FileDrop';
import { base64ToBytes, bytesToBase64, bytesToHex, digestBytes, hmacHex, md5 } from '../../lib/hash';
import { downloadBlob } from '../../lib/format';
import type { ToolProps } from '../../types';

// Password & Passphrase Generator
export function PasswordGenerator({ params }: ToolProps) {
  const mode = params?.mode || 'password';
  const [len, setLen] = useState(20);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [wordsCount, setWordsCount] = useState(5);
  const [seed, setSeed] = useState(0);

  const WORDS = ['amber', 'anchor', 'atlas', 'badge', 'birch', 'brave', 'breeze', 'cabin', 'canyon', 'cedar', 'cinder', 'cloud', 'cobalt', 'coral', 'crest', 'drift', 'ember', 'fable', 'falcon', 'flint', 'forest', 'forge', 'frost', 'glider', 'harbor', 'horizon', 'ivory', 'jade', 'lantern', 'linen', 'lumen', 'maple', 'marble', 'meadow', 'meteor', 'moss', 'nebula', 'north', 'oak', 'olive', 'orbit', 'otter', 'pebble', 'pilot', 'pine', 'prism', 'pulse', 'quartz', 'raven', 'ridge', 'river', 'saffron', 'shadow', 'signal', 'silver', 'slate', 'solar', 'spark', 'spruce', 'stone', 'summit', 'tempo', 'timber', 'valley', 'velvet', 'vivid', 'willow', 'zephyr'];

  const { value, entropy } = useMemo(() => {
    void seed;
    if (mode === 'passphrase') {
      const r = crypto.getRandomValues(new Uint32Array(wordsCount));
      const phrase = Array.from(r, (v) => WORDS[v % WORDS.length]).join('-');
      return { value: phrase, entropy: Math.round(wordsCount * Math.log2(WORDS.length)) };
    }
    let pool = '';
    if (lower) pool += 'abcdefghijklmnopqrstuvwxyz';
    if (upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (digits) pool += '0123456789';
    if (symbols) pool += '!@#$%^&*()-_=+[]{}';
    if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz';
    const r = crypto.getRandomValues(new Uint32Array(len));
    const pw = Array.from(r, (v) => pool[v % pool.length]).join('');
    return { value: pw, entropy: Math.round(len * Math.log2(pool.length)) };
  }, [mode, len, upper, lower, digits, symbols, wordsCount, seed]);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
        <code className="flex-1 break-all font-mono text-base font-semibold text-[var(--fg)]">{value}</code>
        <CopyButton value={value} size="xs" />
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="ark-btn ark-btn-secondary !p-2" aria-label="Regenerate"><RefreshCw className="h-4 w-4" /></button>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--fg-muted)]">Estimated Entropy</span>
        <span className={`font-semibold tabular-nums ${entropy >= 80 ? 'text-[var(--local)]' : entropy >= 56 ? 'text-[var(--warn)]' : 'text-[var(--danger)]'}`}>{entropy} bits</span>
      </div>
      {mode === 'passphrase' ? (
        <label className="block text-xs text-[var(--fg-muted)]">Words: {wordsCount}<input type="range" min={3} max={10} value={wordsCount} onChange={(e) => setWordsCount(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
      ) : (
        <>
          <label className="block text-xs text-[var(--fg-muted)]">Length: {len}<input type="range" min={8} max={64} value={len} onChange={(e) => setLen(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" /></label>
          <div className="grid grid-cols-2 gap-2 text-xs text-[var(--fg-muted)] sm:grid-cols-4">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> A–Z</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> a–z</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> 0–9</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> Symbols</label>
          </div>
        </>
      )}
    </div>
  );
}

// Hash Generator (MD5, SHA-1, SHA-256, SHA-384, SHA-512 & HMAC)
export function HashGenerator() {
  const [input, setInput] = useState('ARKit local privacy');
  const [secret, setSecret] = useState('');
  const [hashes, setHashes] = useState<Array<[string, string]>>([]);

  useEffect(() => {
    (async () => {
      const bytes = new TextEncoder().encode(input);
      const list: Array<[string, string]> = [['MD5', md5(bytes)]];
      for (const a of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const) {
        list.push([secret ? `HMAC-${a}` : a, secret ? await hmacHex(a, secret, input) : await digestBytes(a, bytes)]);
      }
      setHashes(list);
    })();
  }, [input, secret]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 lg:grid-cols-[1fr_280px]">
        <div><label className="ark-label">Input Text</label><textarea className="ark-input font-mono text-xs" rows={4} value={input} onChange={(e) => setInput(e.target.value)} /></div>
        <div><label className="ark-label">HMAC Secret Key (optional)</label><input className="ark-input font-mono text-xs" placeholder="Leave blank for plain hash" value={secret} onChange={(e) => setSecret(e.target.value)} /></div>
      </div>
      <div className="ark-panel divide-y divide-[var(--border)]">
        {hashes.map(([algo, hex]) => (
          <div key={algo} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <span className="w-28 shrink-0 text-xs font-semibold text-[var(--fg-muted)]">{algo}</span>
            <code className="min-w-0 flex-1 break-all font-mono text-xs text-[var(--fg)]">{hex}</code>
            <CopyButton value={hex} size="xs" label="" />
          </div>
        ))}
      </div>
    </div>
  );
}

// AES-GCM Text Encryptor / Decryptor
export function AesEncryptTool() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [password, setPassword] = useState('my-strong-passphrase');
  const [input, setInput] = useState('Top secret local message');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const deriveKey = async (pw: string, salt: Uint8Array) => {
    const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' }, keyMat, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  };

  const run = async () => {
    setError('');
    try {
      if (mode === 'encrypt') {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(password, salt);
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(input)));
        const pack = new Uint8Array(salt.length + iv.length + ct.length);
        pack.set(salt, 0); pack.set(iv, 16); pack.set(ct, 28);
        setOutput(bytesToBase64(pack));
      } else {
        const pack = base64ToBytes(input);
        const salt = pack.slice(0, 16);
        const iv = pack.slice(16, 28);
        const ct = pack.slice(28);
        const key = await deriveKey(password, salt);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
        setOutput(new TextDecoder().decode(plain));
      }
    } catch {
      setError(mode === 'decrypt' ? 'Decryption failed — wrong password or corrupted payload.' : 'Encryption failed.');
    }
  };

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode('encrypt')} className={`ark-btn ${mode === 'encrypt' ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}>Encrypt (AES-256-GCM)</button>
        <button type="button" onClick={() => setMode('decrypt')} className={`ark-btn ${mode === 'decrypt' ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}>Decrypt</button>
      </div>
      <div><label className="ark-label">Passphrase</label><input type="password" className="ark-input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      <div><label className="ark-label">{mode === 'encrypt' ? 'Plaintext' : 'Encrypted Base64 Bundle'}</label><textarea className="ark-input font-mono text-xs" rows={4} value={input} onChange={(e) => setInput(e.target.value)} /></div>
      <button type="button" onClick={run} className="ark-btn ark-btn-primary">{mode === 'encrypt' ? 'Encrypt Locally' : 'Decrypt Locally'}</button>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {output && (
        <div className="space-y-1.5">
          <div className="flex justify-between"><label className="ark-label !mb-0">Result</label><CopyButton value={output} size="xs" /></div>
          <textarea readOnly className="ark-input font-mono text-xs" rows={4} value={output} />
        </div>
      )}
    </div>
  );
}

// AES-GCM File Encryptor / Decryptor
export function AesFileTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const derive = async (pw: string, salt: Uint8Array) => {
    const mat = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' }, mat, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  };

  const run = async (mode: 'enc' | 'dec') => {
    if (!file || !password) return;
    setError('');
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      if (mode === 'enc') {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await derive(password, salt);
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
        const out = new Uint8Array(28 + ct.length);
        out.set(salt, 0); out.set(iv, 16); out.set(ct, 28);
        downloadBlob(new Blob([out]), `${file.name}.arkenc`);
      } else {
        const salt = data.slice(0, 16), iv = data.slice(16, 28), ct = data.slice(28);
        const key = await derive(password, salt);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
        downloadBlob(new Blob([plain]), file.name.replace(/\.arkenc$/, '') || 'decrypted-file');
      }
    } catch {
      setError('Operation failed — check your passphrase and file.');
    }
  };

  return (
    <div className="max-w-xl space-y-4">
      <FileDrop title="Drop any file to encrypt (.arkenc) or decrypt" onFiles={(f) => setFile(f[0])} />
      {file && (
        <div className="ark-panel space-y-3 p-4">
          <p className="text-sm font-medium">{file.name}</p>
          <input type="password" className="ark-input" placeholder="Enter passphrase..." value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => run('enc')} disabled={!password} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Encrypt File</button>
            <button type="button" onClick={() => run('dec')} disabled={!password} className="ark-btn ark-btn-secondary !text-xs"><Download className="h-3.5 w-3.5" /> Decrypt File</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Random Token / API Key Generator
export function TokenGenerator() {
  const [bytes, setBytes] = useState(32);
  const [prefix, setPrefix] = useState('ark_');
  const [fmt, setFmt] = useState<'hex' | 'base64url'>('base64url');
  const [seed, setSeed] = useState(0);

  const token = useMemo(() => {
    void seed;
    const raw = crypto.getRandomValues(new Uint8Array(bytes));
    const body = fmt === 'hex' ? bytesToHex(raw) : bytesToBase64(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${prefix}${body}`;
  }, [bytes, prefix, fmt, seed]);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
        <code className="flex-1 break-all font-mono text-sm text-[var(--fg)]">{token}</code>
        <CopyButton value={token} size="xs" />
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="ark-btn ark-btn-secondary !p-2"><RefreshCw className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div><label className="ark-label">Prefix</label><input className="ark-input font-mono" value={prefix} onChange={(e) => setPrefix(e.target.value)} /></div>
        <div><label className="ark-label">Bytes</label><input type="number" min={8} max={128} className="ark-input" value={bytes} onChange={(e) => setBytes(+e.target.value)} /></div>
        <div><label className="ark-label">Encoding</label><select className="ark-input" value={fmt} onChange={(e) => setFmt(e.target.value as typeof fmt)}><option value="base64url">Base64URL</option><option value="hex">Hex</option></select></div>
      </div>
    </div>
  );
}
