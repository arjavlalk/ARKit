import { useEffect, useRef, useState } from 'react';
import { Download, Mic, Monitor, Play, Square } from 'lucide-react';
import { downloadBlob } from '../../lib/format';

// Local Screen / Microphone Recorder (MediaRecorder API)
export function ScreenAudioRecorder() {
  const [mode, setMode] = useState<'screen' | 'mic'>('mic');
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stop = () => {
    recRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
  };

  const start = async () => {
    setError(''); setBlob(null);
    if (url) { URL.revokeObjectURL(url); setUrl(''); }
    try {
      const stream = mode === 'screen'
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        const b = new Blob(chunks, { type: mode === 'screen' ? 'video/webm' : 'audio/webm' });
        setBlob(b);
        setUrl(URL.createObjectURL(b));
        setRecording(false);
      };
      stream.getVideoTracks()[0]?.addEventListener('ended', stop);
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Permission denied or unsupported device.');
    }
  };

  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

  return (
    <div className="ark-panel max-w-xl space-y-4 p-5">
      <div className="flex gap-2">
        <button type="button" onClick={() => setMode('mic')} disabled={recording} className={`ark-btn ${mode === 'mic' ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}><Mic className="h-3.5 w-3.5" /> Microphone Audio</button>
        <button type="button" onClick={() => setMode('screen')} disabled={recording} className={`ark-btn ${mode === 'screen' ? 'ark-btn-primary' : 'ark-btn-secondary'} !text-xs`}><Monitor className="h-3.5 w-3.5" /> Screen Video</button>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={recording ? stop : start} className={`ark-btn ${recording ? 'ark-btn-danger' : 'ark-btn-primary'}`}>
          {recording ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {recording ? 'Stop Recording' : `Start ${mode === 'screen' ? 'Screen' : 'Voice'} Recording`}
        </button>
        {recording && <span className="text-xs font-medium text-[var(--danger)]">Recording locally...</span>}
      </div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {url && blob && (
        <div className="space-y-3 pt-2">
          {mode === 'screen' ? <video src={url} controls className="w-full rounded-xl bg-black" /> : <audio src={url} controls className="w-full" />}
          <button type="button" onClick={() => downloadBlob(blob, `arkit-${mode}.webm`)} className="ark-btn ark-btn-primary !text-xs">
            <Download className="h-3.5 w-3.5" /> Download WebM
          </button>
        </div>
      )}
    </div>
  );
}

// BPM Tapper & Metronome
export function BpmMetronomeTool() {
  const [bpm, setBpm] = useState(120);
  const [playing, setPlaying] = useState(false);
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!playing) return;
    const ctx = new AudioContext();
    const id = setInterval(() => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = 880;
      g.gain.setValueAtTime(0.25, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.06);
    }, (60 / bpm) * 1000);
    return () => { clearInterval(id); ctx.close(); };
  }, [playing, bpm]);

  const tap = () => {
    const now = performance.now();
    const recent = tapsRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapsRef.current = recent;
    if (recent.length >= 2) {
      const avg = (recent[recent.length - 1] - recent[0]) / (recent.length - 1);
      setBpm(Math.min(240, Math.max(40, Math.round(60000 / avg))));
    }
  };

  return (
    <div className="ark-panel max-w-md space-y-5 p-6 text-center">
      <p className="font-display text-5xl font-extrabold tabular-nums">{bpm} <span className="text-lg font-medium text-[var(--fg-muted)]">BPM</span></p>
      <input type="range" min={40} max={240} value={bpm} onChange={(e) => setBpm(+e.target.value)} className="w-full accent-[var(--accent)]" />
      <div className="flex justify-center gap-3">
        <button type="button" onClick={() => setPlaying((p) => !p)} className="ark-btn ark-btn-primary">{playing ? 'Stop Click' : 'Start Metronome'}</button>
        <button type="button" onClick={tap} className="ark-btn ark-btn-secondary">Tap Tempo</button>
      </div>
    </div>
  );
}
