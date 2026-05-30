import Donut from '@/components/ui/Donut';

export default function MarginDonut() {
  return (
    <div className="card p-5">
      <div className="tag mb-1">MARGIN MIX · 30D</div>
      <div className="text-[16px] font-bold mb-3">Quote margin distribution</div>
      <div className="flex items-center gap-5 flex-wrap">
        <Donut
          segments={[
            { value: 42, color: 'var(--blue)' },
            { value: 31, color: 'var(--orange)' },
            { value: 18, color: 'var(--amber)' },
            { value: 9,  color: 'var(--text-3)' },
          ]}
          size={130}
          thickness={14}
          center={
            <div>
              <div className="text-[22px] font-bold leading-none font-mono">14.6%</div>
              <div className="text-[10px]" style={{ color: 'var(--text-3)' }}>avg margin</div>
            </div>
          }
        />
        <div className="flex-1 min-w-[180px] space-y-2.5">
          {[
            { c: 'var(--blue)',   l: 'Premium (>18%)',    v: '42%', a: '$1.42M' },
            { c: 'var(--orange)', l: 'Standard (10–18%)', v: '31%', a: '$1.04M' },
            { c: 'var(--amber)',  l: 'Lean (5–10%)',      v: '18%', a: '$612K' },
            { c: 'var(--text-3)', l: 'Strategic (<5%)',   v: '9%',  a: '$304K' },
          ].map((r) => (
            <div key={r.l} className="flex items-center gap-2 text-[12px]">
              <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: r.c }} />
              <span className="flex-1 truncate" style={{ color: 'var(--text-2)' }}>{r.l}</span>
              <span className="font-mono font-semibold shrink-0">{r.v}</span>
              <span className="font-mono w-14 text-right shrink-0" style={{ color: 'var(--text-3)' }}>{r.a}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
