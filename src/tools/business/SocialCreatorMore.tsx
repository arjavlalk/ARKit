import { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { FileDrop } from '../../components/FileDrop';
import { canvasToBlob, loadImageFile } from '../images/imageUtils';
import { downloadBlob } from '../../lib/format';
import type { ToolProps } from '../../types';

function extractYoutubeId(url: string): string {
  const m = url.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(url.trim())) return url.trim();
  return '';
}

// 1. YouTube Thumbnail Downloader
export function YouTubeThumbnailTool() {
  const [url, setUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const id = extractYoutubeId(url);
  const variants = [
    ['Max Resolution (1280×720)', 'maxresdefault.jpg'],
    ['SD Default (640×480)', 'sddefault.jpg'],
    ['HQ Default (480×360)', 'hqdefault.jpg'],
    ['MQ Default (320×180)', 'mqdefault.jpg']
  ] as const;

  return (
    <div className="space-y-4">
      <div>
        <label className="ark-label">YouTube / Shorts URL or 11-char Video ID</label>
        <input className="ark-input font-mono text-sm" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
      </div>
      {!id ? (
        <p className="text-xs text-[var(--warn)]">Enter a valid YouTube or Shorts link.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {variants.map(([label, file]) => {
            const imgUrl = `https://i.ytimg.com/vi/${id}/${file}`;
            return (
              <div key={file} className="ark-panel space-y-2.5 p-3">
                <img src={imgUrl} alt={label} className="aspect-video w-full rounded-lg bg-black object-cover" />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--fg)]">{label}</span>
                  <a href={imgUrl} target="_blank" rel="noreferrer" className="ark-btn ark-btn-primary !px-2.5 !py-1 !text-xs">
                    <Download className="h-3.5 w-3.5" /> Open / Save
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 2. YouTube Timestamp & Chapter Formatter
export function YouTubeTimestampTool() {
  const [url, setUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [mins, setMins] = useState(1);
  const [secs, setSecs] = useState(30);
  const [chapters, setChapters] = useState('0:00 Intro\n0:45 Setup\n2:15 Demo\n5:00 Wrap Up');

  const id = extractYoutubeId(url);
  const totalSec = Math.max(0, mins * 60 + secs);
  const deepLink = id ? `https://youtu.be/${id}?t=${totalSec}` : '';

  const formattedChapters = useMemo(() => {
    return chapters
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const m = l.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:]?\s*(.+)$/);
        return m ? `${m[1]} ${m[2]}` : l;
      })
      .join('\n');
  }, [chapters]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-4 p-4 text-xs">
        <h3 className="text-sm font-semibold">Timestamp Link</h3>
        <div><label className="ark-label">YouTube URL</label><input className="ark-input font-mono" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="ark-label">Minutes</label><input type="number" min={0} className="ark-input" value={mins} onChange={(e) => setMins(+e.target.value)} /></div>
          <div><label className="ark-label">Seconds</label><input type="number" min={0} max={59} className="ark-input" value={secs} onChange={(e) => setSecs(+e.target.value)} /></div>
        </div>
        {deepLink && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <code className="flex-1 break-all font-mono">{deepLink}</code>
            <CopyButton value={deepLink} size="xs" label="" />
          </div>
        )}
      </div>

      <div className="ark-panel space-y-3 p-4 text-xs">
        <div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Description Chapter Cleaner</h3><CopyButton value={formattedChapters} size="xs" /></div>
        <textarea className="ark-input font-mono" rows={7} value={chapters} onChange={(e) => setChapters(e.target.value)} />
        <p className="text-[11px] text-[var(--fg-muted)]">Ensures clean `0:00 Title` formatting for YouTube chapters.</p>
      </div>
    </div>
  );
}

// 3. YouTube Privacy-Enhanced Embed Generator
export function YouTubeEmbedGen() {
  const [url, setUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [start, setStart] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [mute, setMute] = useState(false);
  const [loop, setLoop] = useState(false);
  const [nocookie, setNocookie] = useState(true);

  const id = extractYoutubeId(url) || 'dQw4w9WgXcQ';
  const params = new URLSearchParams();
  if (start > 0) params.set('start', String(start));
  if (autoplay) params.set('autoplay', '1');
  if (mute) params.set('mute', '1');
  if (loop) { params.set('loop', '1'); params.set('playlist', id); }
  const host = nocookie ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
  const src = `${host}/embed/${id}${params.toString() ? `?${params.toString()}` : ''}`;
  const html = `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;">\n  <iframe src="${src}" title="YouTube video" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>\n</div>`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div><label className="ark-label">YouTube URL</label><input className="ark-input font-mono" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div><label className="ark-label">Start Time (seconds)</label><input type="number" min={0} className="ark-input" value={start} onChange={(e) => setStart(+e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-2 text-[var(--fg-muted)]">
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={nocookie} onChange={(e) => setNocookie(e.target.checked)} /> Privacy mode (nocookie)</label>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={autoplay} onChange={(e) => setAutoplay(e.target.checked)} /> Autoplay</label>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={mute} onChange={(e) => setMute(e.target.checked)} /> Muted</label>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop</label>
        </div>
        <div className="flex justify-between pt-2"><span className="font-semibold">Responsive Embed HTML</span><CopyButton value={html} size="xs" /></div>
        <pre className="overflow-x-auto rounded-xl bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">{html}</pre>
      </div>
      <div className="ark-panel p-4">
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <iframe src={src} title="Preview" className="h-full w-full border-0" allowFullScreen />
        </div>
      </div>
    </div>
  );
}

// 4. Instagram Grid Splitter (3x1, 3x2, 3x3)
export function InstagramGridSplitter({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [rows, setRows] = useState(3);
  const [tiles, setTiles] = useState<Array<{ name: string; url: string; blob: Blob }>>([]);

  useEffect(() => {
    if (!file) return;
    loadImageFile(file).then(async (img) => {
      const cols = 3;
      const tileSize = Math.max(300, Math.floor(img.naturalWidth / cols));
      const list: Array<{ name: string; url: string; blob: Blob }> = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const canvas = document.createElement('canvas');
          canvas.width = tileSize; canvas.height = tileSize;
          const sx = (c / cols) * img.naturalWidth;
          const sy = (r / rows) * img.naturalHeight;
          const sw = img.naturalWidth / cols;
          const sh = img.naturalHeight / rows;
          canvas.getContext('2d')!.drawImage(img, sx, sy, sw, sh, 0, 0, tileSize, tileSize);
          const blob = await canvasToBlob(canvas, 'image/png', 1);
          list.push({ name: `grid-${r + 1}-${c + 1}.png`, url: URL.createObjectURL(blob), blob });
        }
      }
      setTiles((prev) => { prev.forEach((p) => URL.revokeObjectURL(p.url)); return list; });
    });
  }, [file, rows]);

  const downloadZip = async () => {
    const z = new JSZip();
    tiles.forEach((t) => z.file(t.name, t.blob));
    downloadBlob(await z.generateAsync({ type: 'blob' }), `ig-grid-3x${rows}.zip`);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" title="Drop a photo to slice into a 3-column Instagram profile grid" onFiles={(f) => setFile(f[0])} />
      {tiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex gap-1.5">
              {[1, 2, 3].map((r) => (
                <button key={r} type="button" onClick={() => setRows(r)} className={`ark-btn ${rows === r ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-3 !py-1 !text-xs`}>3×{r} ({3 * r} posts)</button>
              ))}
            </div>
            <button type="button" onClick={downloadZip} className="ark-btn ark-btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Download ZIP</button>
          </div>
          <div className="mx-auto grid max-w-lg grid-cols-3 gap-1">
            {tiles.map((t) => <img key={t.name} src={t.url} alt={t.name} className="aspect-square w-full rounded object-cover" />)}
          </div>
        </div>
      )}
    </div>
  );
}

// 5. Social Quote Card Maker
export function SocialQuoteCard() {
  const [author, setAuthor] = useState('ARKit');
  const [handle, setHandle] = useState('@arkit_app');
  const [quote, setQuote] = useState('Build tools that respect user privacy: fast, offline-ready, and zero bytes uploaded.');
  const [bg, setBg] = useState('linear-gradient(135deg, #4f46e5, #0ea5e9)');

  const exportPng = async () => {
    const c = document.createElement('canvas');
    c.width = 1200; c.height = 675;
    const ctx = c.getContext('2d')!;
    const hexes = bg.match(/#[0-9a-fA-F]{6}/g) || ['#4f46e5', '#0ea5e9'];
    const g = ctx.createLinearGradient(0, 0, 1200, 675);
    hexes.forEach((h, i) => g.addColorStop(i / Math.max(1, hexes.length - 1), h));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 675);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.beginPath(); ctx.roundRect(120, 110, 960, 455, 24);
    ctx.fillStyle = '#0f141e'; ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#eef2f8'; ctx.font = '700 28px Inter, sans-serif';
    ctx.fillText(author, 175, 190);
    ctx.fillStyle = '#94a3b8'; ctx.font = '500 20px Inter, sans-serif';
    ctx.fillText(handle, 175, 222);

    ctx.fillStyle = '#ffffff'; ctx.font = '600 34px Inter, sans-serif';
    const words = quote.split(' ');
    let line = '', y = 305;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 840) { ctx.fillText(line, 175, y); line = w; y += 48; }
      else line = test;
    }
    if (line) ctx.fillText(line, 175, y);
    downloadBlob(await canvasToBlob(c, 'image/png', 1), 'quote-card.png');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="flex items-center justify-center rounded-2xl p-8" style={{ background: bg }}>
        <div className="w-full max-w-lg rounded-2xl bg-[#0f141e] p-7 text-white shadow-2xl">
          <div className="font-bold">{author}</div>
          <div className="text-xs text-slate-400">{handle}</div>
          <p className="mt-4 text-lg font-medium leading-snug">{quote}</p>
        </div>
      </div>
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div><label className="ark-label">Author</label><input className="ark-input" value={author} onChange={(e) => setAuthor(e.target.value)} /></div>
        <div><label className="ark-label">Handle</label><input className="ark-input" value={handle} onChange={(e) => setHandle(e.target.value)} /></div>
        <div><label className="ark-label">Quote</label><textarea className="ark-input" rows={4} value={quote} onChange={(e) => setQuote(e.target.value)} /></div>
        <div className="grid grid-cols-4 gap-2">
          {['linear-gradient(135deg, #4f46e5, #0ea5e9)', 'linear-gradient(135deg, #ec4899, #f97316)', 'linear-gradient(135deg, #059669, #14b8a6)', 'linear-gradient(135deg, #1e293b, #0f172a)'].map((g) => (
            <button key={g} type="button" onClick={() => setBg(g)} className="h-8 rounded-lg border border-black/10" style={{ background: g }} />
          ))}
        </div>
        <button type="button" onClick={exportPng} className="ark-btn ark-btn-primary w-full"><Download className="h-4 w-4" /> Export PNG (1200×675)</button>
      </div>
    </div>
  );
}

// 6. Hashtag Cleaner & Formatter
export function HashtagCleaner() {
  const [raw, setRaw] = useState('#webdev #React #webdev javascript #TypeScript #localfirst #AI #react');
  const tags = useMemo(() => {
    const clean = raw
      .split(/[\s,]+/)
      .map((t) => t.trim().replace(/^#+/, '').replace(/[^a-zA-Z0-9_]/g, ''))
      .filter(Boolean)
      .map((t) => `#${t}`);
    const seen = new Set<string>();
    return clean.filter((t) => {
      const k = t.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [raw]);

  const out = tags.join(' ');
  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div><label className="ark-label">Paste Hashtags or Keywords</label><textarea className="ark-input font-mono text-xs" rows={4} value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[var(--fg)]">{tags.length} unique hashtag(s)</span>
        <CopyButton value={out} size="xs" />
      </div>
      <textarea readOnly className="ark-input font-mono text-xs" rows={4} value={out} />
    </div>
  );
}
