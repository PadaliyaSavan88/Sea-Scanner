import Icon from '@/components/ui/Icon';

export default function PEBreakdownRow({ carrier: c }) {
  const items = [
    { k: 'Ocean Freight',       v: c.ocean, color: 'var(--blue)' },
    { k: 'BAF · Bunker Adj.',   v: c.baf,   color: 'var(--orange)' },
    { k: 'CAF · Currency Adj.', v: c.caf,   color: 'var(--amber)' },
    { k: 'THC · Terminal',      v: c.thc,   color: 'var(--blue-bright)' },
    { k: 'Documentation',       v: c.doc,   color: 'var(--text-2)' },
    { k: 'ISPS · Security',     v: c.isps,  color: 'var(--text-3)' },
  ];
  const total = items.reduce((s, i) => s + i.v, 0);

  return (
    <div className="p-4 grid grid-cols-12 gap-4">
      {/* Stacked bar */}
      <div className="col-span-12 lg:col-span-7">
        <div className="text-[10.5px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>Cost composition · 1×40HQ</div>
        <div className="flex h-9 rounded-lg overflow-hidden mb-2" style={{ border: '1px solid var(--border)' }}>
          {items.map((it, i) => (
            <div key={i} className="relative group flex items-center justify-center" style={{ width: (it.v / total) * 100 + '%', background: `linear-gradient(180deg, ${it.color}, color-mix(in oklab, ${it.color} 65%, transparent))` }}>
              <span className="text-[10px] font-mono font-bold opacity-90 text-white">{Math.round((it.v / total) * 100)}%</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1.5">
          {items.map((it, i) => (
            <div key={i} className="flex items-center gap-2 text-[12px]">
              <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: it.color }} />
              <span className="flex-1 min-w-0 truncate" style={{ color: 'var(--text-2)' }}>{it.k}</span>
              <span className="font-mono font-semibold">${it.v.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Vessel & schedule + AI insight */}
      <div className="col-span-12 lg:col-span-5 space-y-3">
        <div className="rounded-lg p-3" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="text-[10.5px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>Schedule</div>
          <div className="grid grid-cols-3 gap-3 text-[12px]">
            <div><div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>VESSEL</div><div className="font-semibold">{c.vessel}</div></div>
            <div><div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>VOYAGE</div><div className="font-semibold font-mono">{c.voyage}</div></div>
            <div><div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>CUTOFF</div><div className="font-semibold">{c.cutoff}</div></div>
            <div><div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>ETD</div><div className="font-semibold">{c.etd}</div></div>
            <div><div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>ETA</div><div className="font-semibold">{c.eta}</div></div>
            <div><div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>FREE DAYS</div><div className="font-semibold">{c.free} days</div></div>
          </div>
        </div>
        <div className="rounded-lg p-3 flex gap-2.5" style={{ background: 'color-mix(in oklab, var(--amber) 8%, transparent)', border: '1px solid color-mix(in oklab, var(--amber) 30%, transparent)' }}>
          <Icon name="sparkles" size={14} style={{ color: 'var(--amber)' }} />
          <div className="text-[12px] leading-snug">
            <span className="font-semibold">AI insight · </span>
            <span style={{ color: 'var(--text-2)' }}>
              {c.badges.includes('ai') && 'Best balance of cost, transit and reliability. Lock before validity expires.'}
              {c.badges.includes('cheapest') && 'Cheapest landed cost but +1 day transit vs Aurora. Free time 10d may add detention risk.'}
              {c.badges.includes('fastest') && 'Fastest direct sail — 7-day transit, 95% reliability. +5% premium vs market average.'}
              {!c.badges.length && c.route === 'Direct' && 'Mid-pack option. Consider only if Aurora and PCL are sold out.'}
              {!c.badges.length && c.route !== 'Direct' && 'Transshipment routing — adds 1–2 days uncertainty. Avoid for time-critical shipments.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
