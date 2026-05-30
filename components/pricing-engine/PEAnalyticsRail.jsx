import Icon from '@/components/ui/Icon';
import Sparkline from '@/components/ui/Sparkline';
import Trend from '@/components/ui/Trend';

export default function PEAnalyticsRail() {
  return (
    <div className="space-y-3">
      {/* Lane intelligence */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2 gap-2">
          <div>
            <div className="tag mb-0.5">LANE INTELLIGENCE</div>
            <div className="text-[14px] font-bold">INNSA → AEJEA</div>
          </div>
          <span className="chip chip-blue">40HQ FOB</span>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-[22px] font-extrabold font-mono">$1,805</span>
          <Trend value={-6.4} />
          <span className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>vs last week</span>
        </div>
        <Sparkline data={[1980, 1955, 1940, 1920, 1895, 1880, 1865, 1850, 1830, 1820, 1810, 1805]} width={260} height={48} color="var(--blue)" />
      </div>

      {/* AI recommendations */}
      <div className="card p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg grid place-items-center" style={{ background: 'linear-gradient(135deg, #F5A000, #C97400)', color: 'white' }}>
            <Icon name="sparkles" size={14} />
          </div>
          <div>
            <div className="text-[13.5px] font-bold">AI recommendations</div>
            <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>4 actions detected</div>
          </div>
        </div>
        <div className="space-y-2">
          {[
            { tone: 'blue',   tag: 'OPTIMIZE', t: 'Switch to Aurora — saves 2 days for +$60 vs Pacific Crest.' },
            { tone: 'orange', tag: 'URGENT',   t: 'Trident validity expires Jun 12. Lock rate before Friday.' },
            { tone: 'amber',  tag: 'WATCH',    t: 'BAF expected +4–6% next bunker review on Jun 15.' },
            { tone: 'green',  tag: 'MARGIN',   t: 'Pricing 18% above market lets you offer Cardinal a 4% discount.' },
          ].map((r, i) => (
            <div key={i} className="rounded-lg p-2.5 flex gap-2" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              <span className={'chip chip-' + r.tone} style={{ fontSize: 9, padding: '1px 6px', height: 18 }}>{r.tag}</span>
              <span className="text-[11.5px] leading-snug" style={{ color: 'var(--text-2)' }}>{r.t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Carrier reliability mini */}
      <div className="card p-4">
        <div className="text-[10.5px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>Carrier reliability · 90d</div>
        <div className="space-y-2">
          {[
            { c: 'Aurora Shipping',  v: 95 },
            { c: 'Pacific Crest',    v: 92 },
            { c: 'Neptune Ocean',    v: 90 },
            { c: 'Meridian Lines',   v: 89 },
            { c: 'Trident Maritime', v: 88 },
          ].map((r) => (
            <div key={r.c} className="flex items-center gap-2 text-[11.5px]">
              <span className="w-24 truncate">{r.c}</span>
              <div className="flex-1 h-1 rounded-full" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full" style={{ width: r.v + '%', background: 'var(--blue)' }} />
              </div>
              <span className="font-mono w-6 text-right">{r.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Port congestion */}
      <div className="card p-4">
        <div className="text-[10.5px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>Port congestion</div>
        {[
          { p: 'Nhava Sheva', v: 28, status: 'Moderate', tone: 'amber' },
          { p: 'Jebel Ali',   v: 22, status: 'Normal',   tone: 'green' },
          { p: 'Khor Fakkan', v: 14, status: 'Normal',   tone: 'green' },
        ].map((r) => (
          <div key={r.p} className="flex items-center gap-2 mb-1.5 last:mb-0 text-[11.5px]">
            <span className="flex-1 truncate font-semibold">{r.p}</span>
            <div className="w-16 h-1.5 rounded-full" style={{ background: 'var(--border)' }}>
              <div className="h-full rounded-full" style={{ width: r.v + '%', background: r.tone === 'green' ? 'var(--green)' : 'var(--amber)' }} />
            </div>
            <span className="font-mono w-7 text-right">{r.v}%</span>
            <span className={'chip chip-' + r.tone} style={{ fontSize: 9, padding: '1px 5px' }}>{r.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
