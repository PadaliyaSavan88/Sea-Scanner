import Icon from '@/components/ui/Icon';
import Trend from '@/components/ui/Trend';

const items = [
  { k: 'BAF',  d: 'Bunker Adjustment Factor', v: 225, tr: -6.1 },
  { k: 'CAF',  d: 'Currency Adjustment',       v: 62,  tr: 2.1 },
  { k: 'THC',  d: 'Terminal Handling',         v: 148, tr: 0.0 },
  { k: 'DOC',  d: 'Documentation',             v: 78,  tr: 0.0 },
  { k: 'ISPS', d: 'Security · ISPS',           v: 14,  tr: 0.0 },
  { k: 'PSS',  d: 'Peak Season Surcharge',     v: 180, tr: 28.4 },
];

export default function SurchargeStrip() {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-3 mb-2.5 flex-wrap">
        <div className="text-[14px] font-bold truncate">Surcharge tracker · Nhava Sheva → Jebel Ali</div>
        <span className="chip whitespace-nowrap"><Icon name="calendar-clock" size={11} /> Updated 09:14</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
        {items.map((s) => (
          <div key={s.k} className="rounded-lg p-2.5" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[11px]" style={{ color: 'var(--text-2)' }}>{s.k}</span>
              {s.tr !== 0 && <Trend value={s.tr} />}
            </div>
            <div className="text-[18px] font-bold font-mono leading-tight mt-0.5">${s.v}</div>
            <div className="text-[10px] truncate" style={{ color: 'var(--text-3)' }}>{s.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
