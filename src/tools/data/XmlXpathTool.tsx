import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

// XML XPath Tester (browser DOMParser + document.evaluate)
export function XmlXpathTester() {
  const [xmlStr, setXmlStr] = useState(`<catalog>\n  <book id="1"><title>Clean Code</title><price>32</price></book>\n  <book id="2"><title>Refactoring</title><price>44</price></book>\n</catalog>`);
  const [xpath, setXpath] = useState('//book/title/text()');

  const { matches, error } = useMemo(() => {
    try {
      const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
      const errNode = doc.querySelector('parsererror');
      if (errNode) throw new Error('Invalid XML syntax');
      const res = doc.evaluate(xpath, doc, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      const out: string[] = [];
      for (let i = 0; i < res.snapshotLength; i++) {
        const node = res.snapshotItem(i);
        if (node) out.push(node.textContent || new XMLSerializer().serializeToString(node));
      }
      return { matches: out, error: '' };
    } catch (e) {
      return { matches: [], error: e instanceof Error ? e.message : 'XPath error' };
    }
  }, [xmlStr, xpath]);

  const joined = matches.join('\n');
  return (
    <div className="space-y-4">
      <div><label className="ark-label">XPath Expression</label><input className="ark-input font-mono text-sm" value={xpath} onChange={(e) => setXpath(e.target.value)} /></div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div><label className="ark-label">XML Input</label><textarea className="ark-input font-mono text-xs" rows={11} value={xmlStr} onChange={(e) => setXmlStr(e.target.value)} /></div>
        <div><div className="mb-1 flex justify-between"><label className="ark-label !mb-0">Matches ({matches.length})</label><CopyButton value={joined} size="xs" /></div><textarea readOnly className="ark-input font-mono text-xs" rows={11} value={joined} /></div>
      </div>
    </div>
  );
}
