import Icon from '@/components/ui/Icon';

const stages = [
  { k: 'Draft',     n: 8,  c: 'var(--text-3)', icon: 'file' },
  { k: 'AI Review', n: 5,  c: 'var(--blue)',   icon: 'sparkles' },
  { k: 'Approval',  n: 3,  c: 'var(--amber)',  icon: 'user-check' },
  { k: 'Sent',      n: 14, c: 'var(--orange)', icon: 'send' },
  { k: 'Won',       n: 9,  c: 'var(--green)',  icon: 'check-circle-2' },
];

const quotes = [
  { id: 'Q-24881', cust: 'Cardinal Apparel Co.',  lane: 'INNSA → AEJEA · 2×40HQ', amt: 4290,  margin: 17.4, stage: 'Sent',      eta: 'Replied 2h' },
  { id: 'Q-24879', cust: 'Vega Industrial',       lane: 'INMUN → NLRTM · 4×40HQ', amt: 14820, margin: 12.8, stage: 'Approval',  eta: 'Awaiting ops' },
  { id: 'Q-24878', cust: 'Maple Distilleries',    lane: 'INMAA → SGSIN · 1×20GP', amt: 980,   margin: 22.1, stage: 'AI Review', eta: 'AI · 12s' },
  { id: 'Q-24874', cust: 'Northpoint Steel',      lane: 'INPAV → USNYC · 6×40HQ', amt: 28140, margin: 9.6,  stage: 'Won',       eta: 'Booked' },
];

export default function QuotationWorkflow() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="tag mb-1">QUOTATIONS</div>
          <div className="text-[16px] font-bold">Workflow pipeline</div>
        </div>
        <button className="btn btn-accent"><Icon name="plus" size={13} /> New quote</button>
      </div>

      {/* Stage chips */}
      <div className="flex items-stretch gap-2 mb-4">
        {stages.map((s, i) => (
          <div key={s.k} className="flex-1 rounded-lg p-2.5 relative" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5" style={{ color: s.c }}>
                <Icon name={s.icon} size={12} />
                <span className="text-[10.5px] font-bold uppercase tracking-wider">{s.k}</span>
              </div>
              {i < stages.length - 1 && <Icon name="chevron-right" size={12} style={{ color: 'var(--text-3)' }} />}
            </div>
            <div className="text-[20px] font-bold font-mono leading-none">{s.n}</div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        {quotes.map((q) => {
          const stageColor = stages.find((s) => s.k === q.stage).c;
          return (
            <div key={q.id} className="grid grid-cols-12 gap-3 items-center px-3 py-2.5 rounded-lg" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              <div className="col-span-2 font-mono text-[11.5px] font-semibold" style={{ color: 'var(--text-2)' }}>{q.id}</div>
              <div className="col-span-4 min-w-0">
                <div className="text-[12.5px] font-semibold truncate">{q.cust}</div>
                <div className="text-[10.5px] truncate" style={{ color: 'var(--text-3)' }}>{q.lane}</div>
              </div>
              <div className="col-span-2 text-right">
                <div className="text-[13px] font-bold font-mono">${q.amt.toLocaleString()}</div>
                <div className="text-[10px] font-mono" style={{ color: 'var(--text-3)' }}>margin {q.margin}%</div>
              </div>
              <div className="col-span-2 text-[10.5px]" style={{ color: 'var(--text-3)' }}>{q.eta}</div>
              <div className="col-span-2 flex justify-end">
                <span className="chip" style={{ borderColor: `color-mix(in oklab, ${stageColor} 40%, transparent)`, color: stageColor, background: `color-mix(in oklab, ${stageColor} 12%, transparent)` }}>{q.stage}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
