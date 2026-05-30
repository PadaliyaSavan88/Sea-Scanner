import Trend from '@/components/ui/Trend';
import CarrierMark from '@/components/ui/CarrierMark';

const rows = [
  { c: 'Pacific Crest Lines', on: 96, rel: 92, util: 88, tr: 0.6 },
  { c: 'Trident Maritime',    on: 91, rel: 88, util: 82, tr: 0.1 },
  { c: 'Aurora Shipping',     on: 98, rel: 95, util: 91, tr: 0.8 },
  { c: 'Bluefin Freight',     on: 86, rel: 84, util: 78, tr: -0.4 },
  { c: 'Neptune Ocean',       on: 92, rel: 90, util: 84, tr: 0.2 },
];

const metrics = [
  { key: 'on',   label: 'On-time',     color: 'var(--blue)' },
  { key: 'rel',  label: 'Reliability', color: 'var(--amber)' },
  { key: 'util', label: 'Utilization', color: 'var(--orange)' },
];

export default function CarrierPerformance() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3 gap-3 flex-wrap">
        <div>
          <div className="tag mb-1">CARRIER PERFORMANCE</div>
          <div className="text-[16px] font-bold">On-time · Reliability · Utilization</div>
        </div>
        <span className="chip whitespace-nowrap">Last 90 days</span>
      </div>
      <div className="overflow-x-auto -mx-1">
        <table className="w-full text-[12px]" style={{ borderCollapse: 'separate', borderSpacing: '0 6px' }}>
          <thead>
            <tr style={{ color: 'var(--text-3)' }}>
              <th className="text-left font-semibold pl-1" style={{ minWidth: 160 }}>Carrier</th>
              {metrics.map((m) => (
                <th key={m.key} className="text-left font-semibold pl-3" style={{ minWidth: 130 }}>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-sm" style={{ background: m.color }} />
                    {m.label}
                  </span>
                </th>
              ))}
              <th className="text-right font-mono text-[10px] uppercase tracking-wider pr-1" style={{ minWidth: 50 }}>Δ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.c}>
                <td className="pl-1 pr-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <CarrierMark name={r.c} size={22} />
                    <span className="font-semibold truncate">{r.c}</span>
                  </div>
                </td>
                {metrics.map((m) => (
                  <td key={m.key} className="pl-3 pr-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full" style={{ background: 'var(--border)', minWidth: 60 }}>
                        <div className="h-full rounded-full" style={{ width: r[m.key] + '%', background: m.color, boxShadow: `0 0 8px ${m.color}` }} />
                      </div>
                      <span className="font-mono w-7 text-right shrink-0" style={{ color: 'var(--text-2)' }}>{r[m.key]}</span>
                    </div>
                  </td>
                ))}
                <td className="text-right pr-1 whitespace-nowrap">
                  <Trend value={r.tr} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
