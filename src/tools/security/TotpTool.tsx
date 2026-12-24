import { useEffect, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

function base32ToBytes(input: string): Uint8Array {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, val = 0;
  const out: number[] = [];
  for (const ch of clean) {
    val = (val << 5) | alpha.indexOf(ch);
    bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}

// RFC 6238 TOTP 2FA Code Generator
export function TotpGenerator() {
  const [secret, setSecret] = useState('JBSWY3DPEHPK3PXP');
  const [code, setCode] = useState('------');
  const [secsLeft, setSecsLeft] = useState(30);

  useEffect(() => {
    let active = true;
    const update = async () => {
      const now = Math.floor(Date.now() / 1000);
      setSecsLeft(30 - (now % 30));
      try {
        const keyBytes = base32ToBytes(secret);
        if (keyBytes.length === 0) { if (active) setCode('------'); return; }
        const counter = Math.floor(now / 30);
        const buf = new ArrayBuffer(8);
        new DataView(buf).setUint32(4, counter, false);
        const key = await crypto.subtle.importKey('raw', keyBytes as BufferSource, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
        const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
        const off = sig[sig.length - 1] & 0x0f;
        const bin = ((sig[off] & 0x7f) << 24) | ((sig[off + 1] & 0xff) << 16) | ((sig[off + 2] & 0xff) << 8) | (sig[off + 3] & 0xff);
        if (active) setCode(String(bin % 1000000).padStart(6, '0'));
      } catch {
        if (active) setCode('------');
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => { active = false; clearInterval(id); };
  }, [secret]);

  return (
    <div className="ark-panel max-w-md space-y-4 p-5">
      <div>
        <label className="ark-label">Base32 Secret Key</label>
        <input className="ark-input font-mono text-sm uppercase" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="JBSWY3DPEHPK3PXP" />
      </div>
      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5">
        <div>
          <p className="text-xs text-[var(--fg-muted)]">Current 6-Digit Code</p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-widest text-[var(--fg)] tabular-nums">{code}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">{secsLeft}s</span>
          <CopyButton value={code} size="xs" />
        </div>
      </div>
    </div>
  );
}
