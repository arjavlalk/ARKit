import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download, Plus, Trash2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { canvasToBlob, loadImageFile } from '../images/imageUtils';
import { downloadBlob, formatBytes } from '../../lib/format';
import type { ToolProps } from '../../types';

// Invoice Builder (Print / Save PDF)
export function InvoiceBuilder() {
  const [from, setFrom] = useState('ARKit Studio\nhello@arkit.app');
  const [to, setTo] = useState('Client Name\nclient@company.com');
  const [invNum, setInvNum] = useState('INV-2026-001');
  const [currency, setCurrency] = useState('$');
  const [taxPct, setTaxPct] = useState(0);
  const [items, setItems] = useState([{ desc: 'Website Design & Build', qty: 1, rate: 1200 }]);

  const subtotal = items.reduce((s, it) => s + it.qty * it.rate, 0);
  const tax = (subtotal * taxPct) / 100;
  const total = subtotal + tax;

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <div className="no-print ark-panel space-y-3 p-4 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div><label className="ark-label">Invoice #</label><input className="ark-input" value={invNum} onChange={(e) => setInvNum(e.target.value)} /></div>
          <div><label className="ark-label">Currency</label><input className="ark-input" value={currency} onChange={(e) => setCurrency(e.target.value)} /></div>
        </div>
        <div><label className="ark-label">From</label><textarea className="ark-input" rows={2} value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label className="ark-label">Bill To</label><textarea className="ark-input" rows={2} value={to} onChange={(e) => setTo(e.target.value)} /></div>
        <div className="space-y-2">
          <label className="ark-label !mb-0">Line Items</label>
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-[1fr_54px_72px_28px] gap-1.5">
              <input className="ark-input !py-1" value={it.desc} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x)))} />
              <input type="number" className="ark-input !py-1" value={it.qty} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, qty: +e.target.value } : x)))} />
              <input type="number" className="ark-input !py-1" value={it.rate} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, rate: +e.target.value } : x)))} />
              <button type="button" onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))} className="ark-btn ark-btn-ghost !p-1"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setItems((p) => [...p, { desc: 'Service', qty: 1, rate: 250 }])} className="ark-btn ark-btn-secondary !py-1 !text-xs"><Plus className="h-3 w-3" /> Add Item</button>
        </div>
        <div><label className="ark-label">Tax (%)</label><input type="number" className="ark-input" value={taxPct} onChange={(e) => setTaxPct(+e.target.value)} /></div>
        <button type="button" onClick={() => window.print()} className="ark-btn ark-btn-primary w-full"><Download className="h-4 w-4" /> Print / Save PDF</button>
      </div>

      <div className="print-sheet ark-panel space-y-6 bg-white p-8 text-slate-900">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">INVOICE</h2>
            <p className="font-mono text-xs text-slate-500">{invNum}</p>
          </div>
          <p className="text-xs text-slate-500">{new Date().toLocaleDateString()}</p>
        </div>
        <div className="grid grid-cols-2 gap-6 text-xs">
          <div><p className="font-semibold text-slate-500">FROM</p><p className="mt-1 whitespace-pre-line">{from}</p></div>
          <div><p className="font-semibold text-slate-500">BILL TO</p><p className="mt-1 whitespace-pre-line">{to}</p></div>
        </div>
        <table className="w-full text-xs">
          <thead><tr className="border-b border-slate-200 text-left text-slate-500"><th className="py-2">Description</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Rate</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((it, i) => (
              <tr key={i}><td className="py-2.5">{it.desc}</td><td className="py-2.5 text-right tabular-nums">{it.qty}</td><td className="py-2.5 text-right tabular-nums">{currency}{it.rate.toFixed(2)}</td><td className="py-2.5 text-right font-medium tabular-nums">{currency}{(it.qty * it.rate).toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="ml-auto max-w-xs space-y-1.5 text-xs">
          <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="tabular-nums">{currency}{subtotal.toFixed(2)}</span></div>
          {taxPct > 0 && <div className="flex justify-between"><span className="text-slate-500">Tax ({taxPct}%)</span><span className="tabular-nums">{currency}{tax.toFixed(2)}</span></div>}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold"><span>Total</span><span className="tabular-nums">{currency}{total.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  );
}

// Reels / Shorts / TikTok Safe-Zone Previewer
export function SafeZonePreviewer({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState<'reels' | 'shorts' | 'tiktok'>('reels');

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['reels', 'shorts', 'tiktok'] as const).map((p) => (
          <button key={p} type="button" onClick={() => setPlatform(p)} className={`ark-btn ${platform === p ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs capitalize`}>
            {p === 'reels' ? 'IG Reels' : p === 'shorts' ? 'YT Shorts' : 'TikTok'}
          </button>
        ))}
      </div>
      {!file ? (
        <FileDrop accept="image/*" title="Drop a 9:16 cover or reel screenshot" subtitle="Overlays UI danger zones so text never gets covered" onFiles={(f) => setFile(f[0])} />
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-[540px] w-[304px] overflow-hidden rounded-3xl border-2 border-[var(--border-strong)] bg-black shadow-lg">
            <img src={url} alt="Safe zone preview" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[12%] border-b border-dashed border-rose-400 bg-rose-500/20" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] border-t border-dashed border-rose-400 bg-rose-500/25" />
            <div className="pointer-events-none absolute bottom-[24%] right-0 h-[38%] w-[18%] border-l border-t border-dashed border-amber-300 bg-amber-500/20" />
            <div className="pointer-events-none absolute left-3 top-3 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white uppercase">{platform} safe zone</div>
          </div>
          <button type="button" onClick={() => setFile(null)} className="ark-btn ark-btn-secondary !text-xs">Change Image</button>
        </div>
      )}
    </div>
  );
}

// Discord Emote / Sticker Optimizer (<256 KB) & Social Crop Pack
export function SocialCropPack({ initialFiles, params }: ToolProps) {
  const isDiscord = params?.mode === 'discord';
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [busy, setBusy] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  const exportPack = async () => {
    if (!file) return;
    setBusy(true); setResultMsg('');
    try {
      const img = await loadImageFile(file);
      if (isDiscord) {
        const c = document.createElement('canvas'); c.width = 128; c.height = 128;
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        c.getContext('2d')!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 128, 128);
        let q = 0.92;
        let blob = await canvasToBlob(c, 'image/webp', q);
        while (blob.size > 256 * 1024 && q > 0.2) { q -= 0.1; blob = await canvasToBlob(c, 'image/webp', q); }
        downloadBlob(blob, 'discord-emote.webp');
        setResultMsg(`Saved 128×128 Discord emote (${formatBytes(blob.size)}, under 256 KB limit).`);
        return;
      }
      const presets = [
        ['ig-post-1080x1350.png', 1080, 1350],
        ['ig-square-1080x1080.png', 1080, 1080],
        ['reel-cover-1080x1920.png', 1080, 1920],
        ['yt-thumbnail-1280x720.png', 1280, 720],
        ['og-share-1200x630.png', 1200, 630]
      ] as const;
      const zip = new JSZip();
      for (const [name, tw, th] of presets) {
        const c = document.createElement('canvas'); c.width = tw; c.height = th;
        const ctx = c.getContext('2d')!;
        const scale = Math.max(tw / img.naturalWidth, th / img.naturalHeight);
        const sw = tw / scale, sh = th / scale;
        ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, tw, th);
        zip.file(name, await canvasToBlob(c, 'image/png', 1));
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'social-media-pack.zip');
      setResultMsg('Exported 5 platform-ready social crops as ZIP.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" title={isDiscord ? 'Drop an image to optimize for Discord (<256 KB)' : 'Drop an image to generate all social media sizes'} onFiles={(f) => setFile(f[0])} />
      {file && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <span className="text-sm font-medium">{file.name}</span>
          <button type="button" onClick={exportPack} disabled={busy} className="ark-btn ark-btn-primary">
            <Download className="h-4 w-4" /> {busy ? 'Exporting...' : isDiscord ? 'Download Emote WebP' : 'Download 5-Size ZIP'}
          </button>
        </div>
      )}
      {resultMsg && <p className="text-xs font-medium text-[var(--local)]">{resultMsg}</p>}
    </div>
  );
}

// Script-to-Duration Pacing Calculator
export function ScriptTimer() {
  const [script, setScript] = useState('Paste your video, reel, or podcast script here to estimate spoken runtime across slow, normal, and fast pacing.');
  const words = script.trim() ? script.trim().split(/\s+/).length : 0;
  const fmt = (wpm: number) => {
    const secs = Math.round((words / wpm) * 60);
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Words</div><div className="font-display text-2xl font-bold tabular-nums">{words}</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Calm (125 wpm)</div><div className="font-display text-2xl font-bold tabular-nums">{fmt(125)}</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Normal (150 wpm)</div><div className="font-display text-2xl font-bold tabular-nums text-[var(--accent-text)]">{fmt(150)}</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Reel Fast (185 wpm)</div><div className="font-display text-2xl font-bold tabular-nums">{fmt(185)}</div></div>
      </div>
      <textarea className="ark-input text-sm" rows={10} value={script} onChange={(e) => setScript(e.target.value)} />
    </div>
  );
}

// UTM Link Builder
export function UtmBuilder() {
  const [url, setUrl] = useState('https://arkit.app');
  const [source, setSource] = useState('instagram');
  const [medium, setMedium] = useState('social');
  const [campaign, setCampaign] = useState('launch');
  let built = url;
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`);
    if (source) u.searchParams.set('utm_source', source);
    if (medium) u.searchParams.set('utm_medium', medium);
    if (campaign) u.searchParams.set('utm_campaign', campaign);
    built = u.toString();
  } catch {}
  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="ark-label">Destination URL</label><input className="ark-input font-mono text-xs" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div><label className="ark-label">utm_source</label><input className="ark-input text-xs" value={source} onChange={(e) => setSource(e.target.value)} /></div>
        <div><label className="ark-label">utm_medium</label><input className="ark-input text-xs" value={medium} onChange={(e) => setMedium(e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="ark-label">utm_campaign</label><input className="ark-input text-xs" value={campaign} onChange={(e) => setCampaign(e.target.value)} /></div>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
        <code className="flex-1 break-all font-mono text-xs text-[var(--fg)]">{built}</code>
        <CopyButton value={built} size="xs" />
      </div>
    </div>
  );
}
