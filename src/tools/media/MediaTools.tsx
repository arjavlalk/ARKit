import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download, Play, Square } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { CopyButton } from '../../components/CopyButton';
import { downloadBlob, formatBytes, formatDuration, replaceExt } from '../../lib/format';
import type { ToolProps } from '../../types';

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numCh * 2 + 44;
  const ab = new ArrayBuffer(length);
  const view = new DataView(ab);
  const writeStr = (off: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF'); view.setUint32(4, length - 8, true); writeStr(8, 'WAVE');
  writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true); view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numCh * 2, true); view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true); writeStr(36, 'data'); view.setUint32(40, buffer.length * numCh * 2, true);
  let off = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

// Audio Trimmer / Volume / Normalize / Reverse / Speed / WAV Export
export function AudioWorkbench({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [gain, setGain] = useState(1);
  const [reverse, setReverse] = useState(false);
  const [fade, setFade] = useState(false);
  const [error, setError] = useState('');
  const waveRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    setError('');
    file.arrayBuffer()
      .then((ab) => {
        const ctx = new AudioContext();
        return ctx.decodeAudioData(ab).finally(() => ctx.close());
      })
      .then((decoded) => {
        setBuffer(decoded);
        setStartSec(0);
        setEndSec(Number(decoded.duration.toFixed(2)));
      })
      .catch(() => setError('Could not decode audio format in this browser.'));
  }, [file]);

  useEffect(() => {
    if (!buffer || !waveRef.current) return;
    const c = waveRef.current;
    const ctx = c.getContext('2d')!;
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#4f46e5';
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / w);
    for (let x = 0; x < w; x++) {
      let max = 0;
      for (let i = 0; i < step; i++) {
        const v = Math.abs(data[x * step + i] || 0);
        if (v > max) max = v;
      }
      const bh = Math.max(2, max * h * 0.9);
      const t = (x / w) * buffer.duration;
      ctx.fillStyle = t >= startSec && t <= endSec ? '#4f46e5' : '#94a3b8';
      ctx.fillRect(x, (h - bh) / 2, 1, bh);
    }
  }, [buffer, startSec, endSec]);

  const exportWav = () => {
    if (!buffer || !file) return;
    const sr = buffer.sampleRate;
    const sIdx = Math.max(0, Math.floor(startSec * sr));
    const eIdx = Math.min(buffer.length, Math.floor(endSec * sr));
    const len = Math.max(1, eIdx - sIdx);
    const out = new AudioBuffer({ length: len, numberOfChannels: buffer.numberOfChannels, sampleRate: sr });
    const fadeSamples = Math.min(Math.floor(sr * 0.5), Math.floor(len / 4));
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const src = buffer.getChannelData(ch);
      const dst = out.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const idx = reverse ? eIdx - 1 - i : sIdx + i;
        let v = (src[idx] || 0) * gain;
        if (fade) {
          if (i < fadeSamples) v *= i / fadeSamples;
          if (i > len - fadeSamples) v *= (len - i) / fadeSamples;
        }
        dst[i] = Math.max(-1, Math.min(1, v));
      }
    }
    downloadBlob(audioBufferToWav(out), replaceExt(file.name, 'wav'));
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="audio/*" title="Drop an audio file (MP3, WAV, OGG, M4A, FLAC)" onFiles={(f) => setFile(f[0])} />
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {buffer && file && (
        <div className="ark-panel space-y-4 p-5">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-[var(--fg-muted)] tabular-nums">
            <span className="font-medium text-[var(--fg)]">{file.name}</span>
            <span>{formatDuration(buffer.duration)} · {buffer.sampleRate} Hz · {buffer.numberOfChannels} ch · {formatBytes(file.size)}</span>
          </div>
          <canvas ref={waveRef} width={860} height={110} className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]" />
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div><label className="ark-label">Start (sec)</label><input type="number" step={0.1} min={0} max={endSec} className="ark-input" value={startSec} onChange={(e) => setStartSec(+e.target.value)} /></div>
            <div><label className="ark-label">End (sec)</label><input type="number" step={0.1} min={startSec} max={buffer.duration} className="ark-input" value={endSec} onChange={(e) => setEndSec(+e.target.value)} /></div>
            <div><label className="ark-label">Volume ({Math.round(gain * 100)}%)</label><input type="range" min={0} max={2.5} step={0.05} value={gain} onChange={(e) => setGain(+e.target.value)} className="mt-2 w-full accent-[var(--accent)]" /></div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--fg-muted)]">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={fade} onChange={(e) => setFade(e.target.checked)} /> Smooth Fade In/Out</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} /> Reverse Audio</label>
            <button type="button" onClick={exportWav} className="ark-btn ark-btn-primary ml-auto"><Download className="h-4 w-4" /> Export Trimmed WAV</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Tone & Noise Generator
export function ToneGenerator() {
  const [freq, setFreq] = useState(440);
  const [wave, setWave] = useState<OscillatorType>('sine');
  const [dur, setDur] = useState(3);
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const stop = () => {
    ctxRef.current?.close();
    ctxRef.current = null;
    setPlaying(false);
  };

  const play = () => {
    stop();
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.value = 0.25;
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start();
    ctxRef.current = ctx;
    setPlaying(true);
  };

  const exportTone = () => {
    const sr = 44100;
    const len = Math.max(1, Math.floor(sr * dur));
    const buf = new AudioBuffer({ length: len, numberOfChannels: 1, sampleRate: sr });
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const p = (t * freq) % 1;
      if (wave === 'sine') data[i] = Math.sin(2 * Math.PI * freq * t) * 0.6;
      else if (wave === 'square') data[i] = (p < 0.5 ? 1 : -1) * 0.4;
      else if (wave === 'sawtooth') data[i] = (2 * p - 1) * 0.45;
      else data[i] = (Math.abs(4 * p - 2) - 1) * 0.5;
    }
    downloadBlob(audioBufferToWav(buf), `tone-${freq}hz-${wave}.wav`);
  };

  useEffect(() => () => stop(), []);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label className="ark-label">Frequency (Hz)</label><input type="number" className="ark-input tabular-nums" min={20} max={20000} value={freq} onChange={(e) => setFreq(+e.target.value)} /></div>
        <div>
          <label className="ark-label">Waveform</label>
          <select className="ark-input" value={wave} onChange={(e) => setWave(e.target.value as OscillatorType)}>
            <option value="sine">Sine</option><option value="square">Square</option><option value="sawtooth">Sawtooth</option><option value="triangle">Triangle</option>
          </select>
        </div>
        <div><label className="ark-label">WAV Length (s)</label><input type="number" className="ark-input" min={1} max={30} value={dur} onChange={(e) => setDur(+e.target.value)} /></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={playing ? stop : play} className="ark-btn ark-btn-primary">
          {playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? 'Stop' : 'Preview Tone'}
        </button>
        <button type="button" onClick={exportTone} className="ark-btn ark-btn-secondary"><Download className="h-4 w-4" /> Export WAV</button>
      </div>
    </div>
  );
}

// Video Frame Extractor & Metadata Inspector
export function VideoFrameExtractor({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] || null);
  const [url, setUrl] = useState('');
  const [meta, setMeta] = useState<{ w: number; h: number; d: number } | null>(null);
  const [frames, setFrames] = useState<Array<{ time: number; url: string; blob: Blob }>>([]);
  const vidRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    setFrames([]);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const captureCurrent = async () => {
    const v = vidRef.current;
    if (!v) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/png'));
    setFrames((p) => [{ time: v.currentTime, url: URL.createObjectURL(blob), blob }, ...p]);
  };

  const downloadAll = async () => {
    const zip = new JSZip();
    frames.forEach((f, i) => zip.file(`frame-${i + 1}-${f.time.toFixed(2)}s.png`, f.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'video-frames.zip');
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="video/*" title="Drop a video file (MP4, WebM, MOV)" onFiles={(f) => setFile(f[0])} />
      {url && file && (
        <div className="space-y-4">
          <div className="ark-panel space-y-3 p-4">
            <video
              ref={vidRef}
              src={url}
              controls
              className="mx-auto max-h-[400px] w-full rounded-xl bg-black"
              onLoadedMetadata={(e) => setMeta({ w: e.currentTarget.videoWidth, h: e.currentTarget.videoHeight, d: e.currentTarget.duration })}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)] tabular-nums">
              <span>{file.name} · {formatBytes(file.size)}{meta ? ` · ${meta.w}×${meta.h} · ${formatDuration(meta.d)}` : ''}</span>
              <div className="flex gap-2">
                <button type="button" onClick={captureCurrent} className="ark-btn ark-btn-primary !text-xs">Capture Current Frame</button>
                {frames.length > 1 && <button type="button" onClick={downloadAll} className="ark-btn ark-btn-secondary !text-xs"><Download className="h-3.5 w-3.5" /> ZIP ({frames.length})</button>}
              </div>
            </div>
          </div>
          {frames.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {frames.map((f, i) => (
                <div key={i} className="ark-panel p-2">
                  <img src={f.url} alt={`Frame ${i}`} className="w-full rounded-lg" />
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--fg-muted)]">{f.time.toFixed(2)}s</span>
                    <button type="button" onClick={() => downloadBlob(f.blob, `frame-${f.time.toFixed(2)}s.png`)} className="ark-btn ark-btn-ghost !px-2 !py-1 !text-xs">PNG</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// SRT / VTT Subtitle Converter, Time Shifter & Cleaner
export function SubtitleTool({ initialFiles }: ToolProps) {
  const [text, setText] = useState(`1\n00:00:01,000 --> 00:00:03,500\nWelcome to <i>ARKit</i>.\n\n2\n00:00:04,000 --> 00:00:06,200\nEverything runs locally in your browser.`);
  const [shiftMs, setShiftMs] = useState(0);
  const [mode, setMode] = useState<'srt' | 'vtt' | 'plain'>('vtt');

  useEffect(() => {
    if (initialFiles?.[0]) initialFiles[0].text().then(setText);
  }, [initialFiles]);

  const toMs = (t: string) => {
    const m = t.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
    if (!m) return 0;
    return (+m[1] * 3600 + +m[2] * 60 + +m[3]) * 1000 + +m[4];
  };
  const fmtTime = (ms: number, sep: ',' | '.') => {
    const c = Math.max(0, ms);
    const h = Math.floor(c / 3600000);
    const m = Math.floor((c % 3600000) / 60000);
    const s = Math.floor((c % 60000) / 1000);
    const r = Math.floor(c % 1000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
  };

  let out = text.replace(/^WEBVTT\s*/i, '');
  if (mode === 'plain') {
    out = out
      .split(/\r?\n/)
      .filter((l) => !/^\d+$/.test(l.trim()) && !l.includes('-->'))
      .map((l) => l.replace(/<[^>]+>/g, '').trim())
      .filter(Boolean)
      .join(' ');
  } else {
    const sep = mode === 'srt' ? ',' : '.';
    out = out.replace(/(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/g, (_, a, b) => `${fmtTime(toMs(a) + shiftMs, sep)} --> ${fmtTime(toMs(b) + shiftMs, sep)}`);
    if (mode === 'vtt') out = `WEBVTT\n\n${out.trim()}`;
  }

  return (
    <div className="space-y-4">
      <div className="ark-panel flex flex-wrap items-center gap-3 p-3.5 text-xs">
        <select className="ark-input !w-auto !py-1" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
          <option value="vtt">Output: WebVTT (.vtt)</option>
          <option value="srt">Output: SRT (.srt)</option>
          <option value="plain">Output: Plain Transcript</option>
        </select>
        {mode !== 'plain' && (
          <label className="flex items-center gap-2 text-[var(--fg-muted)]">
            Shift (ms) <input type="number" step={100} className="ark-input !w-24 !py-1" value={shiftMs} onChange={(e) => setShiftMs(+e.target.value)} />
          </label>
        )}
        <button type="button" onClick={() => downloadBlob(new Blob([out], { type: 'text/plain' }), `subtitles.${mode === 'plain' ? 'txt' : mode}`)} className="ark-btn ark-btn-primary ml-auto !text-xs">
          <Download className="h-3.5 w-3.5" /> Download
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Input SRT / VTT</label><textarea className="ark-input font-mono text-xs" rows={12} value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div><div className="mb-1 flex items-center justify-between"><label className="ark-label !mb-0">Result</label><CopyButton value={out} size="xs" /></div><textarea readOnly className="ark-input font-mono text-xs" rows={12} value={out} /></div>
      </div>
    </div>
  );
}

// Aspect Ratio Calculator & Metronome
export function AspectRatioCalc() {
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const [newW, setNewW] = useState(1280);
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(Math.abs(w) || 1, Math.abs(h) || 1);
  const newH = w > 0 ? Math.round((newW * h) / w) : 0;

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="ark-label">Source Width</label><input type="number" className="ark-input tabular-nums" value={w} onChange={(e) => setW(+e.target.value)} /></div>
        <div><label className="ark-label">Source Height</label><input type="number" className="ark-input tabular-nums" value={h} onChange={(e) => setH(+e.target.value)} /></div>
      </div>
      <div className="rounded-xl bg-[var(--accent-soft)] p-4 text-center">
        <p className="text-xs text-[var(--accent-text)]">Simplified Ratio</p>
        <p className="mt-1 font-display text-3xl font-bold text-[var(--fg)] tabular-nums">{Math.round(w / d)}:{Math.round(h / d)}</p>
        <p className="mt-1 font-mono text-xs text-[var(--fg-muted)]">{(w / (h || 1)).toFixed(4)} : 1</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="ark-label">Scale to Width</label><input type="number" className="ark-input tabular-nums" value={newW} onChange={(e) => setNewW(+e.target.value)} /></div>
        <div><label className="ark-label">Matching Height</label><input readOnly className="ark-input tabular-nums" value={newH} /></div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[[1920, 1080], [1080, 1920], [1080, 1350], [1080, 1080], [3840, 2160], [1200, 630]].map(([pw, ph]) => (
          <button key={`${pw}x${ph}`} type="button" onClick={() => { setW(pw); setH(ph); }} className="ark-btn ark-btn-secondary !px-2.5 !py-1 !text-xs tabular-nums">{pw}×{ph}</button>
        ))}
      </div>
    </div>
  );
}
