'use client';

import { useState } from 'react';
import Trend from '@/components/ui/Trend';
import LineAreaChart from '@/components/ui/LineAreaChart';

const lanes = [
  { name: 'Nhava Sheva → Jebel Ali',  color: 'var(--blue)',   data: [1850,1810,1790,1740,1700,1680,1650,1620,1595,1580,1605,1620], pct: -12.4 },
  { name: 'Mundra → Rotterdam',        color: 'var(--orange)', data: [3950,3990,4050,4180,4220,4150,4040,3960,3880,3820,3760,3690], pct: -6.6 },
  { name: 'Chennai → Singapore',       color: 'var(--amber)',  data: [780, 760, 745, 760, 790, 810, 840, 855, 870, 880, 900, 920],  pct: 17.9 },
];
const months = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

export default function PricingTrends() {
  const [active, setActive] = useState('12M');
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
        <div className="min-w-0">
          <div className="tag mb-1">PRICING TRENDS · 40HQ FOB</div>
          <div className="text-[16px] font-bold">Top trade lanes</div>
        </div>
        <div className="flex items-center gap-1 rounded-lg p-1 shrink-0" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
          {['30D','90D','6M','12M','YTD'].map((r) => (
            <button key={r} onClick={() => setActive(r)} className="px-2.5 py-1 text-[11px] font-semibold rounded-md" style={{
              background: active === r ? 'color-mix(in oklab, var(--blue) 18%, transparent)' : 'transparent',
              color: active === r ? 'var(--blue-bright)' : 'var(--text-2)',
            }}>{r}</button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-2">
        {lanes.map((l) => (
          <div key={l.name} className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: l.color, boxShadow: `0 0 8px ${l.color}` }} />
            <span className="text-[12px] font-medium truncate">{l.name}</span>
            <Trend value={l.pct} />
          </div>
        ))}
      </div>

      <LineAreaChart series={lanes} xLabels={months} height={240} width={700} />
    </div>
  );
}
