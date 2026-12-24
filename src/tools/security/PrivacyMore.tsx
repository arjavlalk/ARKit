import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { bytesToBase64 } from '../../lib/hash';

// AI Prompt Cleaner & PII Redactor
export function PiiRedactor() {
  const [input, setInput] = useState(
    `Hi Claude, debug this customer log from 192.168.1.45:\nEmail: jane.doe@company.com | Phone: +1 (555) 234-5678\nCard: 4111-2222-3333-4444 | SSN: 123-45-6789\nToken: sk-proj-exampleSecretKey1234567890`
  );

  const { cleaned, counts } = useMemo(() => {
    const rules: Array<[string, RegExp, string]> = [
      ['API Keys', /\b(?:sk-[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9]{12,}|AIza[0-9A-Za-z-_]{16,}|AKIA[0-9A-Z]{16})\b/g, '[REDACTED_API_KEY]'],
      ['Emails', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]'],
      ['Cards', /\b(?:\d{4}[-\s]?){3}\d{4}\b/g, '[REDACTED_CARD]'],
      ['SSNs', /\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED_SSN]'],
      ['IPs', /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[REDACTED_IP]'],
      ['Phones', /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g, '[REDACTED_PHONE]']
    ];
    let out = input;
    const found: Array<[string, number]> = [];
    for (const [label, re, rep] of rules) {
      const m = out.match(re);
      if (m?.length) found.push([label, m.length]);
      out = out.replace(re, rep);
    }
    return { cleaned: out, counts: found };
  }, [input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {counts.length === 0 ? (
            <span className="text-[var(--local)]">No PII or secrets detected.</span>
          ) : (
            counts.map(([label, n]) => (
              <span key={label} className="rounded-md bg-[var(--warn-soft)] px-2 py-0.5 font-medium text-[var(--warn)]">
                {n} {label} masked
              </span>
            ))
          )}
        </div>
        <CopyButton value={cleaned} label="Copy Safe Prompt" size="xs" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Raw Prompt / Logs</label><textarea className="ark-input font-mono text-xs" rows={10} value={input} onChange={(e) => setInput(e.target.value)} /></div>
        <div><label className="ark-label">Redacted Safe Output</label><textarea readOnly className="ark-input font-mono text-xs" rows={10} value={cleaned} /></div>
      </div>
    </div>
  );
}

function toPem(buf: ArrayBuffer, label: string): string {
  const b64 = bytesToBase64(new Uint8Array(buf));
  const lines = b64.match(/.{1,64}/g)?.join('\n') || b64;
  return `-----BEGIN ${label}-----\n${lines}\n-----END ${label}-----`;
}

// RSA Key Pair Generator (2048 / 4096-bit Web Crypto)
export function RsaKeyGenerator() {
  const [bits, setBits] = useState<2048 | 4096>(2048);
  const [pubPem, setPubPem] = useState('');
  const [privPem, setPrivPem] = useState('');
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    try {
      const kp = await crypto.subtle.generateKey(
        { name: 'RSA-OAEP', modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        true,
        ['encrypt', 'decrypt']
      );
      setPubPem(toPem(await crypto.subtle.exportKey('spki', kp.publicKey), 'PUBLIC KEY'));
      setPrivPem(toPem(await crypto.subtle.exportKey('pkcs8', kp.privateKey), 'PRIVATE KEY'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select className="ark-input !w-auto text-xs" value={bits} onChange={(e) => setBits(+e.target.value as 2048 | 4096)}>
          <option value={2048}>2048-bit (Fast)</option>
          <option value={4096}>4096-bit (Extra Strong)</option>
        </select>
        <button type="button" onClick={generate} disabled={busy} className="ark-btn ark-btn-primary !text-xs">
          <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> {busy ? 'Generating...' : 'Generate RSA Key Pair'}
        </button>
      </div>
      {pubPem && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="ark-panel space-y-2 p-4">
            <div className="flex justify-between"><span className="text-xs font-semibold">Public Key (SPKI PEM)</span><CopyButton value={pubPem} size="xs" /></div>
            <textarea readOnly className="ark-input font-mono text-[11px]" rows={10} value={pubPem} />
          </div>
          <div className="ark-panel space-y-2 p-4">
            <div className="flex justify-between"><span className="text-xs font-semibold">Private Key (PKCS#8 PEM)</span><CopyButton value={privPem} size="xs" /></div>
            <textarea readOnly className="ark-input font-mono text-[11px]" rows={10} value={privPem} />
          </div>
        </div>
      )}
    </div>
  );
}
