import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// ATS Resume Checker
export function AtsResumeChecker() {
  const [resume, setResume] = useState(`ALEX RIVERA\nalex@example.com | github.com/alex\n\nEXPERIENCE\nSenior Frontend Engineer — Acme Corp (2023–2026)\n- Reduced page load time by 42% using code splitting and lazy loading.\n- Built 15+ accessible UI components used by 120,000 monthly users.\n\nSKILLS\nTypeScript, React, Next.js, Tailwind CSS, Node.js`);
  const [jd, setJd] = useState('Looking for a Senior Frontend Engineer with TypeScript, React, Tailwind CSS, performance optimization, and accessibility.');

  const report = useMemo(() => {
    const low = resume.toLowerCase();
    const checks = [
      ['Email address detected', /\S+@\S+\.\S+/.test(resume)],
      ['Experience section present', /\b(experience|employment|work history)\b/i.test(resume)],
      ['Skills section present', /\b(skills|technologies|stack)\b/i.test(resume)],
      ['Quantified impact (numbers / % / $)', /(\d+%|\$\d+|\d+\+)/.test(resume)],
      ['Strong action verbs used', /\b(built|led|reduced|improved|launched|designed|shipped|automated)\b/i.test(resume)]
    ] as const;

    const jdWords = [...new Set(jd.toLowerCase().match(/[a-z]{4,}/g) || [])].filter((w) => !['with', 'that', 'this', 'looking', 'from', 'your', 'have'].includes(w));
    const matched = jdWords.filter((w) => low.includes(w));
    const kwScore = jdWords.length ? Math.round((matched.length / jdWords.length) * 100) : 100;
    const baseScore = Math.round((checks.filter(([, ok]) => ok).length / checks.length) * 70 + kwScore * 0.3);

    return { checks, matched, missing: jdWords.filter((w) => !low.includes(w)).slice(0, 10), score: Math.min(100, baseScore) };
  }, [resume, jd]);

  return (
    <div className="space-y-4">
      <div className="ark-panel flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <p className="text-xs text-[var(--fg-muted)]">Estimated ATS Readiness</p>
          <p className="font-display text-3xl font-bold text-[var(--fg)] tabular-nums">{report.score} / 100</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {report.checks.map(([label, ok]) => (
            <span key={label} className={`rounded-lg border px-2.5 py-1 ${ok ? 'border-[var(--local-border)] bg-[var(--local-soft)] text-[var(--local)]' : 'border-[var(--warn-border)] bg-[var(--warn-soft)] text-[var(--warn)]'}`}>
              {ok ? '✓' : '!'} {label}
            </span>
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">Resume Plain Text</label><textarea className="ark-input font-mono text-xs" rows={11} value={resume} onChange={(e) => setResume(e.target.value)} /></div>
        <div className="space-y-3">
          <div><label className="ark-label">Target Job Description (optional)</label><textarea className="ark-input text-xs" rows={6} value={jd} onChange={(e) => setJd(e.target.value)} /></div>
          {report.missing.length > 0 && (
            <div className="ark-panel p-3 text-xs">
              <p className="font-semibold text-[var(--fg)]">Missing JD Keywords</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {report.missing.map((w) => <span key={w} className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[var(--fg-muted)]">{w}</span>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Impact Bullet Scorer
export function ImpactBulletScorer() {
  const [bullet, setBullet] = useState('Reduced checkout latency by 38% across 50,000 daily orders by caching product queries.');
  const hasVerb = /^(led|built|reduced|increased|launched|designed|shipped|automated|cut|grew|created|engineered)/i.test(bullet.trim());
  const hasMetric = /(\d+%|\$\d+|\d+[kKmM]?|\d+x)/.test(bullet);
  const goodLen = bullet.trim().length >= 45 && bullet.trim().length <= 180;
  const score = (hasVerb ? 35 : 0) + (hasMetric ? 40 : 0) + (goodLen ? 25 : 10);

  const template = 'Action Verb + What you built/changed + Measurable Result (e.g. "Cut build times by 45% for 12 engineers by migrating to Vite.")';

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div><label className="ark-label">Resume Bullet Point</label><textarea className="ark-input text-sm" rows={3} value={bullet} onChange={(e) => setBullet(e.target.value)} /></div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-subtle)] p-4">
        <span className="font-display text-2xl font-bold tabular-nums">{score}/100</span>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className={hasVerb ? 'text-[var(--local)]' : 'text-[var(--warn)]'}>{hasVerb ? '✓ Starts with action verb' : '! Start with strong verb'}</span>
          <span className={hasMetric ? 'text-[var(--local)]' : 'text-[var(--warn)]'}>{hasMetric ? '✓ Includes metric' : '! Add a number / % / $'}</span>
          <span className={goodLen ? 'text-[var(--local)]' : 'text-[var(--warn)]'}>{goodLen ? '✓ Crisp length' : '! Aim for 1–2 lines'}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
        <span>Formula: {template}</span>
        <CopyButton value={bullet} size="xs" />
      </div>
    </div>
  );
}

// Cover Letter Audit
export function CoverLetterAudit() {
  const [text, setText] = useState('Hi Hiring Team,\n\nI noticed your team is scaling frontend performance. In my last role, I cut bundle size by 60% and shipped a local-first web toolbox used daily.\n\nI would love to bring that focus to your engineering team.\n\nBest,\nAlex');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const cliches = ['hard worker', 'team player', 'synergy', 'think outside the box', 'to whom it may concern'].filter((c) => text.toLowerCase().includes(c));

  return (
    <div className="space-y-4">
      <div className="grid max-w-2xl grid-cols-3 gap-3 text-center">
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Word Count</div><div className="font-display text-xl font-bold tabular-nums">{words}</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Target Range</div><div className="font-display text-xl font-bold">150–300</div></div>
        <div className="ark-panel p-3"><div className="text-xs text-[var(--fg-muted)]">Clichés Found</div><div className={`font-display text-xl font-bold tabular-nums ${cliches.length ? 'text-[var(--warn)]' : 'text-[var(--local)]'}`}>{cliches.length}</div></div>
      </div>
      <textarea className="ark-input text-sm" rows={10} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}
