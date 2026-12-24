import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import type { ToolProps } from '../../types';

const UNIT_GROUPS: Record<string, { label: string; units: Record<string, number> }> = {
  length: { label: 'Length', units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 } },
  weight: { label: 'Weight & Mass', units: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.45359237, oz: 0.028349523125, t: 1000 } },
  area: { label: 'Area', units: { 'm²': 1, 'km²': 1e6, 'cm²': 1e-4, 'ft²': 0.092903, 'yd²': 0.836127, acre: 4046.856, ha: 10000 } },
  volume: { label: 'Volume', units: { L: 1, mL: 0.001, 'm³': 1000, gal_US: 3.78541, qt_US: 0.946353, cup_US: 0.236588, fl_oz: 0.0295735 } },
  speed: { label: 'Speed', units: { 'm/s': 1, 'km/h': 0.277778, mph: 0.44704, knot: 0.514444, 'ft/s': 0.3048 } },
  time: { label: 'Time', units: { s: 1, ms: 0.001, min: 60, hr: 3600, day: 86400, week: 604800, year: 31557600 } },
  data: { label: 'Data Storage', units: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, PB: 1024 ** 5, bit: 0.125 } },
  angle: { label: 'Angle', units: { deg: 1, rad: 57.2957795, grad: 0.9, turn: 360 } },
  pressure: { label: 'Pressure', units: { Pa: 1, kPa: 1000, bar: 100000, psi: 6894.76, atm: 101325, mmHg: 133.322 } },
  energy: { label: 'Energy', units: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6, BTU: 1055.06 } },
  power: { label: 'Power', units: { W: 1, kW: 1000, MW: 1e6, hp: 745.7 } }
};

export function UnitConverter({ params }: ToolProps) {
  const initialGroup = params?.group || 'length';
  const [group, setGroup] = useState(initialGroup === 'temperature' ? 'temperature' : UNIT_GROUPS[initialGroup] ? initialGroup : 'length');
  const [val, setVal] = useState('10');
  const [from, setFrom] = useState(() => (initialGroup === 'temperature' ? 'C' : Object.keys(UNIT_GROUPS[group]?.units || UNIT_GROUPS.length.units)[0]));

  const isTemp = group === 'temperature';
  const num = parseFloat(val) || 0;

  const results = useMemo(() => {
    if (isTemp) {
      const c = from === 'C' ? num : from === 'F' ? ((num - 32) * 5) / 9 : num - 273.15;
      return [
        ['Celsius (°C)', c],
        ['Fahrenheit (°F)', (c * 9) / 5 + 32],
        ['Kelvin (K)', c + 273.15]
      ] as Array<[string, number]>;
    }
    const g = UNIT_GROUPS[group];
    const base = num * (g.units[from] ?? 1);
    return Object.entries(g.units).map(([u, factor]) => [u, base / factor] as [string, number]);
  }, [group, from, num, isTemp]);

  return (
    <div className="ark-panel max-w-2xl space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="ark-label">Category</label>
          <select
            className="ark-input text-xs"
            value={group}
            onChange={(e) => {
              const next = e.target.value;
              setGroup(next);
              setFrom(next === 'temperature' ? 'C' : Object.keys(UNIT_GROUPS[next].units)[0]);
            }}
          >
            <option value="temperature">Temperature</option>
            {Object.entries(UNIT_GROUPS).map(([id, g]) => <option key={id} value={id}>{g.label}</option>)}
          </select>
        </div>
        <div><label className="ark-label">Value</label><input type="number" className="ark-input font-mono" value={val} onChange={(e) => setVal(e.target.value)} /></div>
        <div>
          <label className="ark-label">From Unit</label>
          <select className="ark-input text-xs" value={from} onChange={(e) => setFrom(e.target.value)}>
            {isTemp ? ['C', 'F', 'K'].map((u) => <option key={u} value={u}>{u}</option>) : Object.keys(UNIT_GROUPS[group].units).map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>
      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]">
        {results.map(([unit, v]) => {
          const formatted = Number.isInteger(v) ? String(v) : v.toPrecision(7).replace(/\.?0+$/, '');
          return (
            <div key={unit} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="text-[var(--fg-muted)]">{unit}</span>
              <div className="flex items-center gap-2"><span className="font-mono font-semibold text-[var(--fg)] tabular-nums">{formatted}</span><CopyButton value={formatted} size="xs" label="" /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
