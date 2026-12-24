import { useRef, useState } from 'react';
import { Download, Loader2, Video } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { downloadBlob, formatBytes, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

// Lazy-loaded FFmpeg WASM Video Converter & Compressor
export function FfmpegConverter({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [target, setTarget] = useState<'mp4' | 'webm' | 'gif' | 'mp3' | 'wav'>('mp4');
  const [crf, setCrf] = useState(28);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState('');
  const ffmpegRef = useRef<import('@ffmpeg/ffmpeg').FFmpeg | null>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true); setError(''); setProgress(0); setOutBlob(null);
    try {
      const [{ FFmpeg }, { fetchFile, toBlobURL }] = await Promise.all([
        import('@ffmpeg/ffmpeg'),
        import('@ffmpeg/util')
      ]);

      let ff = ffmpegRef.current;
      if (!ff) {
        setStatus('Downloading FFmpeg WASM engine (~30 MB, cached locally)...');
        ff = new FFmpeg();
        ff.on('progress', ({ progress: p }) => setProgress(Math.round(Math.max(0, Math.min(1, p)) * 100)));
        const base = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
        await ff.load({
          coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm')
        });
        ffmpegRef.current = ff;
      }

      const inExt = file.name.includes('.') ? file.name.split('.').pop()! : 'mp4';
      const inName = `input.${inExt}`;
      const outName = `output.${target}`;
      setStatus('Loading file into browser memory...');
      await ff.writeFile(inName, await fetchFile(file));

      setStatus(`Converting to ${target.toUpperCase()}...`);
      const args: string[] = ['-i', inName];
      if (target === 'mp4') args.push('-c:v', 'libx264', '-crf', String(crf), '-preset', 'veryfast', '-c:a', 'aac', outName);
      else if (target === 'webm') args.push('-c:v', 'libvpx', '-crf', String(crf), '-b:v', '1M', outName);
      else if (target === 'gif') args.push('-vf', 'fps=12,scale=480:-1:flags=lanczos', outName);
      else if (target === 'mp3') args.push('-vn', '-q:a', '2', outName);
      else args.push('-vn', outName);

      await ff.exec(args);
      const data = await ff.readFile(outName);
      const mimeMap: Record<string, string> = {
        mp4: 'video/mp4',
        webm: 'video/webm',
        gif: 'image/gif',
        mp3: 'audio/mpeg',
        wav: 'audio/wav'
      };
      const blob = new Blob([data as BlobPart], { type: mimeMap[target] });
      setOutBlob(blob);
      setOutUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(blob); });
      setStatus('Done — 100% converted on your device.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'FFmpeg conversion failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-soft)] px-3.5 py-2.5 text-xs text-[var(--warn)]">
        On-demand FFmpeg WASM engine: downloads ~30 MB the first time you click Convert (cached by browser). Zero server uploads.
      </div>
      <FileDrop accept="video/*,audio/*" title="Drop a video or audio file to convert / compress" onFiles={(f) => { setFile(f[0]); setOutBlob(null); setOutUrl(''); }} />
      {file && (
        <div className="ark-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="text-sm"><span className="font-medium text-[var(--fg)]">{file.name}</span> <span className="text-xs text-[var(--fg-muted)] tabular-nums">{formatBytes(file.size)}</span></div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select className="ark-input !w-auto !py-1.5" value={target} onChange={(e) => setTarget(e.target.value as typeof target)}>
              <option value="mp4">MP4 (H.264)</option>
              <option value="webm">WebM</option>
              <option value="gif">GIF (12fps)</option>
              <option value="mp3">Extract MP3</option>
              <option value="wav">Extract WAV</option>
            </select>
            {(target === 'mp4' || target === 'webm') && (
              <label className="flex items-center gap-1.5 text-[var(--fg-muted)]">CRF {crf} <input type="range" min={18} max={40} value={crf} onChange={(e) => setCrf(+e.target.value)} className="w-20 accent-[var(--accent)]" /></label>
            )}
            <button type="button" onClick={run} disabled={busy} className="ark-btn ark-btn-primary">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
              {busy ? 'Converting...' : 'Convert'}
            </button>
          </div>
        </div>
      )}
      {(busy || status) && !error && (
        <div className="ark-panel space-y-2 p-4">
          <p className="text-xs text-[var(--fg-muted)]">{status}</p>
          {busy && (
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${Math.max(4, progress)}%` }} />
            </div>
          )}
        </div>
      )}
      {error && <p className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]">{error}</p>}
      {outBlob && outUrl && file && (
        <div className="ark-panel space-y-3 p-4">
          {target === 'gif' && <img src={outUrl} alt="Converted GIF" className="mx-auto max-h-80 rounded-xl" />}
          {(target === 'mp4' || target === 'webm') && <video src={outUrl} controls className="mx-auto max-h-80 w-full rounded-xl bg-black" />}
          {(target === 'mp3' || target === 'wav') && <audio src={outUrl} controls className="w-full" />}
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-[var(--fg-muted)]">{formatBytes(file.size)} → <span className="font-semibold text-[var(--local)]">{formatBytes(outBlob.size)}</span></span>
            <button type="button" onClick={() => downloadBlob(outBlob, replaceExt(file.name, target))} className="ark-btn ark-btn-primary !text-xs">
              <Download className="h-3.5 w-3.5" /> Download {target.toUpperCase()}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
