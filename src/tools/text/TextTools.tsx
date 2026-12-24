import { useMemo, useState } from 'react';
import { marked } from 'marked';
import katex from 'katex';
import { diffLines } from 'diff';
import { CopyButton } from '../../components/CopyButton';
import { downloadText } from '../../lib/format';
import { Download } from 'lucide-react';
import type { ToolProps } from '../../types';

// Word / Character / Reading Time Counter & Readability
export function TextCounter() {
  const [text, setText] = useState('ARKit is a fast, private browser toolbox. Every tool runs right on your device — zero uploads, zero accounts, instant results.');

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[.!?]+(\s|$)/g) || []).length || 1 : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(Boolean).length : 0;
    const syllables = (trimmed.toLowerCase().match(/[aeiouy]{1,2}/g) || []).length;
    const flesch = words && sentences ? Math.max(0, Math.min(100, 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words))) : 0;
    return [
      ['Words', words],
      ['Characters', chars],
      ['No Spaces', charsNoSpace],
      ['Sentences', sentences],
      ['Paragraphs', paragraphs],
      ['Read Time', `${Math.max(1, Math.ceil(words / 225))} min`],
      ['Speak Time', `${Math.max(1, Math.ceil(words / 145))} min`],
      ['Readability', words ? `${flesch.toFixed(0)}/100` : '-']
    ];
  }, [text]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k as string} className="ark-panel p-3">
            <div className="text-xs text-[var(--fg-muted)]">{k}</div>
            <div className="mt-0.5 font-display text-xl font-bold text-[var(--fg)] tabular-nums">{v}</div>
          </div>
        ))}
      </div>
      <textarea className="ark-input text-sm" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text..." />
    </div>
  );
}

// Case Converter & Slug Generator
export function CaseConverter({ params }: ToolProps) {
  const [text, setText] = useState('Hello World from ARKit local toolbox');
  const words = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-./]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  const w = words(text);
  const variants = [
    ['UPPERCASE', text.toUpperCase()],
    ['lowercase', text.toLowerCase()],
    ['Title Case', w.map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join(' ')],
    ['camelCase', w.map((x, i) => (i === 0 ? x.toLowerCase() : x[0].toUpperCase() + x.slice(1).toLowerCase())).join('')],
    ['PascalCase', w.map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join('')],
    ['snake_case', w.map((x) => x.toLowerCase()).join('_')],
    ['kebab-case / slug', w.map((x) => x.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean).join('-')],
    ['CONSTANT_CASE', w.map((x) => x.toUpperCase()).join('_')],
    ['dot.case', w.map((x) => x.toLowerCase()).join('.')]
  ];
  void params;

  return (
    <div className="space-y-4">
      <textarea className="ark-input text-sm" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="ark-panel divide-y divide-[var(--border)]">
        {variants.map(([label, val]) => (
          <div key={label} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <div>
              <span className="text-[11px] font-medium text-[var(--fg-subtle)]">{label}</span>
              <p className="font-mono text-sm text-[var(--fg)]">{val}</p>
            </div>
            <CopyButton value={val} size="xs" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Line Cleaner / Sorter / Deduper / Regex Find & Replace / Extractors
export function LineCleaner() {
  const [text, setText] = useState('banana\napple\n\ncherry\napple\n  date  ');
  const [find, setFind] = useState('');
  const [rep, setRep] = useState('');
  const [regex, setRegex] = useState(false);

  const apply = (op: string) => {
    const lines = text.split(/\r?\n/);
    if (op === 'trim') setText(lines.map((l) => l.trim()).join('\n'));
    if (op === 'blank') setText(lines.filter((l) => l.trim()).join('\n'));
    if (op === 'dedupe') setText([...new Set(lines)].join('\n'));
    if (op === 'sort') setText([...lines].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join('\n'));
    if (op === 'rev') setText([...lines].reverse().join('\n'));
    if (op === 'num') setText(lines.map((l, i) => `${i + 1}. ${l}`).join('\n'));
    if (op === 'shuffle') setText([...lines].sort(() => Math.random() - 0.5).join('\n'));
    if (op === 'emails') setText((text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).join('\n'));
    if (op === 'urls') setText((text.match(/https?:\/\/[^\s"'<>]+/g) || []).join('\n'));
    if (op === 'replace' && find) {
      try {
        setText(regex ? text.replace(new RegExp(find, 'g'), rep) : text.split(find).join(rep));
      } catch {}
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {[
          ['trim', 'Trim'], ['blank', 'Remove Blank'], ['dedupe', 'Deduplicate'], ['sort', 'Sort A–Z'],
          ['rev', 'Reverse'], ['shuffle', 'Shuffle'], ['num', 'Number Lines'], ['emails', 'Extract Emails'], ['urls', 'Extract URLs']
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => apply(id)} className="ark-btn ark-btn-secondary !px-2.5 !py-1.5 !text-xs">{label}</button>
        ))}
        <div className="ml-auto"><CopyButton value={text} size="xs" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input placeholder="Find..." className="ark-input !w-44 !py-1.5 text-xs" value={find} onChange={(e) => setFind(e.target.value)} />
        <input placeholder="Replace with..." className="ark-input !w-44 !py-1.5 text-xs" value={rep} onChange={(e) => setRep(e.target.value)} />
        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-muted)]"><input type="checkbox" checked={regex} onChange={(e) => setRegex(e.target.checked)} /> Regex</label>
        <button type="button" onClick={() => apply('replace')} className="ark-btn ark-btn-primary !py-1.5 !text-xs">Replace All</button>
      </div>
      <textarea className="ark-input font-mono text-xs" rows={13} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

// Text Diff Checker
export function TextDiffTool() {
  const [a, setA] = useState('Hello world\nARKit runs locally\nZero ads');
  const [b, setB] = useState('Hello world\nARKit runs 100% locally\nZero ads\nZero uploads');
  const chunks = useMemo(() => diffLines(a, b), [a, b]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Original Text</label><textarea className="ark-input font-mono text-xs" rows={8} value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label className="ark-label">Modified Text</label><textarea className="ark-input font-mono text-xs" rows={8} value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      <div className="ark-panel overflow-x-auto p-3 font-mono text-xs">
        {chunks.map((c, i) => (
          <pre
            key={i}
            className={`whitespace-pre-wrap rounded px-2 py-0.5 ${
              c.added ? 'bg-[var(--local-soft)] text-[var(--local)]' : c.removed ? 'bg-[var(--danger-soft)] text-[var(--danger)] line-through' : 'text-[var(--fg-muted)]'
            }`}
          >
            {c.value}
          </pre>
        ))}
      </div>
    </div>
  );
}

// Offline Markdown Editor with KaTeX Math
export function MarkdownEditor() {
  const [md, setMd] = useState(`# ARKit Markdown Studio\n\nWrite notes offline with **live preview** and inline/block LaTeX math.\n\nInline formula: $E = mc^2$\n\n$$\n\\int_0^1 x^2\\,dx = \\frac{1}{3}\n$$\n\n- Zero cloud sync\n- Export to HTML or Print to PDF`);

  const html = useMemo(() => {
    let src = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
      try { return katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false }); } catch { return expr; }
    });
    src = src.replace(/\$([^$\n]+)\$/g, (_, expr) => {
      try { return katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false }); } catch { return expr; }
    });
    return marked.parse(src, { async: false }) as string;
  }, [md]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-end gap-2">
        <CopyButton value={md} label="Copy MD" size="xs" />
        <button type="button" onClick={() => downloadText(html, 'document.html', 'text/html')} className="ark-btn ark-btn-secondary !py-1 !text-xs"><Download className="h-3.5 w-3.5" /> HTML</button>
        <button type="button" onClick={() => window.print()} className="ark-btn ark-btn-primary !py-1 !text-xs">Print / PDF</button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea className="no-print ark-input font-mono text-xs" rows={18} value={md} onChange={(e) => setMd(e.target.value)} />
        <div className="print-sheet ark-panel ark-prose min-h-[380px] overflow-y-auto p-6" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}

// Lorem Ipsum & Ciphers (ROT13 / Caesar / Morse)
export function TextCipherTool({ params }: ToolProps) {
  const mode = params?.mode || 'rot13';
  const [input, setInput] = useState('Hello ARKit');
  const [shift, setShift] = useState(3);
  const [paras, setParas] = useState(3);

  const morseMap: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.' };

  const out = useMemo(() => {
    if (mode === 'lorem') {
      const sentence = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.';
      return Array.from({ length: Math.min(20, Math.max(1, paras)) }, () => sentence).join('\n\n');
    }
    if (mode === 'morse') {
      return input.toUpperCase().split('').map((c) => (c === ' ' ? '/' : morseMap[c] || c)).join(' ');
    }
    const s = mode === 'rot13' ? 13 : shift;
    return input.replace(/[a-zA-Z]/g, (ch) => {
      const base = ch <= 'Z' ? 65 : 97;
      return String.fromCharCode(((ch.charCodeAt(0) - base + s + 26) % 26) + base);
    });
  }, [input, shift, paras, mode]);

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      {mode === 'lorem' ? (
        <label className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">Paragraphs <input type="number" min={1} max={20} className="ark-input !w-20" value={paras} onChange={(e) => setParas(+e.target.value)} /></label>
      ) : (
        <div className="space-y-3">
          {mode === 'caesar' && (
            <label className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">Shift: {shift} <input type="range" min={1} max={25} value={shift} onChange={(e) => setShift(+e.target.value)} className="accent-[var(--accent)]" /></label>
          )}
          <textarea className="ark-input font-mono text-sm" rows={4} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
      )}
      <div className="flex justify-end"><CopyButton value={out} size="xs" /></div>
      <textarea readOnly className="ark-input font-mono text-sm" rows={6} value={out} />
    </div>
  );
}
