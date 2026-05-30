import Icon from '@/components/ui/Icon';
import Counter from '@/components/ui/Counter';

export default function PEResultsHeader({ rows }) {
  const totals = rows.map((r) => r.ocean + r.baf + r.caf + r.thc + r.doc + r.isps + r.pss);
  const avg = Math.round(totals.reduce((a, b) => a + b, 0) / totals.length);
  const min = Math.min(...totals);
  const max = Math.max(...totals);
  const fastest = rows.reduce((a, b) => (a.transit < b.transit ? a : b));
  const ai = rows.find((r) => r.badges.includes('ai'));
  const cheapest = rows.reduce((a, b) => (a.ocean + a.baf + a.caf + a.thc + a.doc < b.ocean + b.baf + b.caf + b.thc + b.doc ? a : b));

  const cards = [
    { label: 'Carriers Found',     value: rows.length,   suffix: '',  icon: 'ship',       color: 'var(--text)',   sub: '8 of 9 responded · 1 timeout' },
    { label: 'Lowest Landed Cost', value: min,           prefix: '$', icon: 'tag',        color: 'var(--orange)', sub: cheapest.name },
    { label: 'Fastest Transit',    value: fastest.transit, suffix: 'd', icon: 'rocket',   color: 'var(--amber)',  sub: `${fastest.name} · ${fastest.route}` },
    { label: 'AI Recommended',     value: 0, sentinel: ai.name,       icon: 'sparkles',   color: 'var(--blue)',   sub: 'Balanced cost · transit · reliability' },
    { label: 'Market Avg',         value: avg,           prefix: '$', icon: 'bar-chart-3', color: 'var(--text-2)', sub: `range $${min.toLocaleString()} – $${max.toLocaleString()}` },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
      {cards.map((c, i) => (
        <div key={i} className="card p-3.5 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full pointer-events-none" style={{ background: `radial-gradient(circle, ${c.color}22, transparent 70%)` }} />
          <div className="flex items-center gap-1.5 mb-2 relative">
            <span style={{ color: c.color }}><Icon name={c.icon} size={12} /></span>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>{c.label}</span>
          </div>
          <div className="text-[20px] font-extrabold font-mono leading-tight relative truncate" style={{ color: c.color === 'var(--text-2)' ? 'var(--text)' : c.color }}>
            {c.sentinel ? c.sentinel : <Counter to={c.value} prefix={c.prefix} suffix={c.suffix} />}
          </div>
          <div className="text-[10.5px] mt-1 truncate relative" style={{ color: 'var(--text-3)' }}>{c.sub}</div>
        </div>
      ))}
    </div>
  );
}
