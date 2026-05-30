'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';

const messages = [
  {
    role: 'ai',
    title: 'Why did Nhava Sheva → Jebel Ali drop 12% this week?',
    body: 'Three factors drove the decline:',
    bullets: [
      { tag: 'Capacity', txt: 'MSC and CMA added two extra IGX1 sailings (+1,800 TEU/wk).', tone: 'blue' },
      { tag: 'Fuel',     txt: 'VLSFO spot price softened 6.1% — BAF adjusted on 4 carriers.', tone: 'amber' },
      { tag: 'Demand',   txt: 'Pre-Eid front-loading wrapped two weeks ago; bookings down 18%.', tone: 'orange' },
    ],
    followups: ['Forecast next 4 weeks', 'Lock 30-day rate with Pacific Crest', 'Show similar lanes'],
  },
];

export default function AiAssistant() {
  const [input, setInput] = useState('');

  return (
    <div className="card p-5 relative overflow-hidden" style={{ minHeight: 420 }}>
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(245,160,0,0.12), transparent 70%)' }} />
      <div className="flex items-start justify-between mb-3 relative">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg grid place-items-center" style={{ background: 'linear-gradient(135deg, #F5A000, #C97400)', color: 'white', boxShadow: '0 0 16px -4px rgba(245,160,0,0.6)' }}>
            <Icon name="sparkles" size={16} />
          </div>
          <div>
            <div className="text-[14px] font-bold flex items-center gap-2">Susea AI <span className="chip chip-amber" style={{ fontSize: 9 }}>v3.2</span></div>
            <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>Trained on 41M lane-rate observations</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10.5px] font-mono" style={{ color: 'var(--text-3)' }}>
          <span className="pulse-dot" /> READY
        </div>
      </div>

      <div className="space-y-3 mb-4 relative">
        {messages.map((m, i) => (
          <div key={i} className="rounded-xl p-3.5" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
            <div className="flex items-start gap-2 mb-2">
              <Icon name="user" size={14} className="mt-0.5" style={{ color: 'var(--text-3)' }} />
              <div className="text-[12.5px] font-semibold">{m.title}</div>
            </div>
            <div className="text-[12.5px] mb-2" style={{ color: 'var(--text-2)' }}>{m.body}</div>
            <div className="space-y-1.5">
              {m.bullets.map((b, j) => (
                <div key={j} className="flex items-start gap-2 text-[12px]">
                  <span className={'chip chip-' + b.tone} style={{ fontSize: 9, padding: '1px 6px' }}>{b.tag}</span>
                  <span style={{ color: 'var(--text)' }}>{b.txt}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t" style={{ borderColor: 'var(--border)' }}>
              {m.followups.map((f) => (
                <button key={f} className="text-[11px] px-2.5 py-1 rounded-md font-medium" style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>{f}</button>
              ))}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--text-3)' }}>
          <Icon name="brain-circuit" size={13} />
          <span>Analyzing 12-week rate window…</span>
          <span className="flex gap-1 ml-1"><span className="dot" /><span className="dot" /><span className="dot" /></span>
        </div>
      </div>

      <div className="relative">
        <Icon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
        <input value={input} onChange={(e) => setInput(e.target.value)} className="input pl-9 pr-28" placeholder="Ask anything about your freight…" />
        <button className="absolute right-1.5 top-1/2 -translate-y-1/2 btn btn-primary" style={{ padding: '6px 10px', fontSize: 11 }}>
          <Icon name="send" size={12} /> Ask
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5 mt-2.5">
        {['Explain BAF spike', 'Top 5 risky lanes', 'Carriers losing reliability', 'Surcharge anomalies'].map((s) => (
          <button key={s} className="text-[10.5px] px-2 py-1 rounded-md font-medium" style={{ background: 'var(--card-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>{s}</button>
        ))}
      </div>
    </div>
  );
}
