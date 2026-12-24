import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from '../lib/format';

export function CopyButton({
  value,
  label = 'Copy',
  className = '',
  size = 'sm'
}: {
  value: string;
  label?: string;
  className?: string;
  size?: 'sm' | 'xs';
}) {
  const [copied, setCopied] = useState(false);

  const handle = async () => {
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <button
      type="button"
      onClick={handle}
      disabled={!value}
      className={`ark-btn ark-btn-secondary ${size === 'xs' ? '!px-2.5 !py-1 !text-xs' : '!px-3 !py-1.5 !text-xs'} ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[var(--local)]" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
