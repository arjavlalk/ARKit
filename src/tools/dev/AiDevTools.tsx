import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// MCP Config Validator & Secret Scanner
export function McpConfigValidator() {
  const [raw, setRaw] = useState(`{\n  "mcpServers": {\n    "filesystem": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/workspace"]\n    },\n    "github": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-github"],\n      "env": {\n        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_ExampleSecretTokenValue1234567890"\n      }\n    }\n  }\n}`);

  const report = useMemo(() => {
    const issues: Array<{ level: 'error' | 'warn'; msg: string }> = [];
    const secretRe = [
      ['OpenAI/Anthropic Key', /sk-[A-Za-z0-9_-]{16,}/g],
      ['GitHub Token', /gh[pousr]_[A-Za-z0-9]{16,}/g],
      ['Google API Key', /AIza[0-9A-Za-z-_]{20,}/g],
      ['AWS Access Key', /AKIA[0-9A-Z]{16}/g],
      ['Slack Token', /xox[baprs]-[0-9A-Za-z-]{10,}/g]
    ] as const;

    for (const [label, re] of secretRe) {
      if (re.test(raw)) issues.push({ level: 'error', msg: `Possible hardcoded ${label} detected! Replace with an env placeholder.` });
    }

    let servers = 0;
    try {
      const obj = JSON.parse(raw);
      const map = obj.mcpServers || obj.servers;
      if (!map || typeof map !== 'object') {
        issues.push({ level: 'error', msg: 'Missing top-level "mcpServers" (or "servers") object.' });
      } else {
        const entries = Object.entries(map as Record<string, Record<string, unknown>>);
        servers = entries.length;
        entries.forEach(([name, cfg]) => {
          if (!cfg.command && !cfg.url && !cfg.httpUrl) {
            issues.push({ level: 'error', msg: `Server "${name}" needs either "command" (stdio) or "url" (HTTP/SSE).` });
          }
          if (cfg.command && cfg.args && !Array.isArray(cfg.args)) {
            issues.push({ level: 'error', msg: `Server "${name}": "args" must be an array of strings.` });
          }
        });
      }
    } catch (e) {
      issues.push({ level: 'error', msg: `Invalid JSON: ${e instanceof Error ? e.message : 'Syntax error'}` });
    }

    return { servers, issues };
  }, [raw]);

  return (
    <div className="space-y-4">
      <div className={`rounded-xl border px-4 py-3 text-xs font-medium ${report.issues.length === 0 ? 'border-[var(--local-border)] bg-[var(--local-soft)] text-[var(--local)]' : 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'}`}>
        {report.issues.length === 0
          ? `Valid MCP configuration (${report.servers} server(s)) — no hardcoded secrets detected.`
          : `${report.issues.length} issue(s) found across ${report.servers} server(s):`}
        {report.issues.map((it, i) => <div key={i} className="mt-1">• {it.msg}</div>)}
      </div>
      <textarea className="ark-input font-mono text-xs" rows={14} value={raw} onChange={(e) => setRaw(e.target.value)} spellCheck={false} />
    </div>
  );
}

// AGENTS.md, CLAUDE.md & Cursor Rules Generator
export function AgentsMdGenerator() {
  const [project, setProject] = useState('ARKit');
  const [stack, setStack] = useState('TypeScript, React, Vite, Tailwind CSS');
  const [commands, setCommands] = useState('npm install\nnpm run build\nnpm run dev');
  const [rules, setRules] = useState('Keep components small and typed.\nNever commit .env or secret tokens.\nRun npm run build before pushing.');
  const [target, setTarget] = useState<'AGENTS.md' | 'CLAUDE.md' | 'GEMINI.md' | '.cursorrules'>('AGENTS.md');

  const out = target === '.cursorrules'
    ? `# ${project} Cursor Rules\n\nTech Stack: ${stack}\n\n## Rules\n${rules.split('\n').filter(Boolean).map((r) => `- ${r}`).join('\n')}`
    : `# ${target} — ${project}\n\n## Stack\n${stack}\n\n## Commands\n\`\`\`bash\n${commands}\n\`\`\`\n\n## Guidelines\n${rules.split('\n').filter(Boolean).map((r) => `- ${r}`).join('\n')}\n`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="ark-panel space-y-3 p-4 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.cursorrules'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTarget(t)} className={`ark-btn ${target === t ? 'ark-btn-primary' : 'ark-btn-secondary'} !px-2.5 !py-1 !text-xs`}>{t}</button>
          ))}
        </div>
        <div><label className="ark-label">Project Name</label><input className="ark-input" value={project} onChange={(e) => setProject(e.target.value)} /></div>
        <div><label className="ark-label">Tech Stack</label><input className="ark-input" value={stack} onChange={(e) => setStack(e.target.value)} /></div>
        <div><label className="ark-label">Key Commands</label><textarea className="ark-input font-mono" rows={3} value={commands} onChange={(e) => setCommands(e.target.value)} /></div>
        <div><label className="ark-label">Agent Rules (one per line)</label><textarea className="ark-input" rows={4} value={rules} onChange={(e) => setRules(e.target.value)} /></div>
      </div>
      <div className="ark-panel space-y-2 p-4">
        <div className="flex items-center justify-between"><span className="font-mono text-xs font-semibold">{target}</span><CopyButton value={out} size="xs" /></div>
        <textarea readOnly className="ark-input font-mono text-xs" rows={16} value={out} />
      </div>
    </div>
  );
}
