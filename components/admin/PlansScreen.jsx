'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

const TIER_META = {
  trial:      { label: 'Trial',      cls: 'chip-amber', desc: '30-day free evaluation period.' },
  starter:    { label: 'Starter',    cls: 'chip-blue',  desc: 'Small forwarder with moderate volume.' },
  pro:        { label: 'Pro',        cls: 'chip',       desc: 'Growing NVOCC with high RFQ volume.' },
  enterprise: { label: 'Enterprise', cls: 'chip-green', desc: 'Unlimited usage, custom SLAs.' },
};

const LIMIT_ROWS = [
  { key: 'rfqsPerMonth',        label: 'RFQs / month'           },
  { key: 'quotesPerMonth',      label: 'Quotes / month'         },
  { key: 'apiSearchesPerMonth', label: 'API searches / month'   },
  { key: 'maxAgents',          label: 'Max carrier agents'      },
  { key: 'maxUsers',           label: 'Max org users'           },
];

function fmt(v) { return v === -1 ? '∞' : v?.toLocaleString(); }

export default function PlansScreen() {
  const [plans,   setPlans]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/plans')
      .then((r) => r.json())
      .then(setPlans)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card p-8 text-center text-[13px]" style={{ color: 'var(--text-3)' }}>Loading…</div>;

  return (
    <div>
      <div className="mb-5">
        <div className="tag mb-1">ADMIN CONSOLE</div>
        <h1 className="text-[24px] font-extrabold tracking-tight">Plan Templates</h1>
        <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
          Default limits per plan tier. Override per-org in the Organisations tab.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {plans && Object.entries(plans).map(([tier, limits]) => {
          const meta = TIER_META[tier] || { label: tier, cls: 'chip', desc: '' };
          return (
            <div key={tier} className="card p-5">
              <div className="flex items-center gap-2 mb-1">
                <span className={`chip ${meta.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>{meta.label}</span>
              </div>
              <p className="text-[12px] mb-4" style={{ color: 'var(--text-2)' }}>{meta.desc}</p>

              <div className="flex flex-col gap-2">
                {LIMIT_ROWS.map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between text-[12px] py-1.5 border-b"
                    style={{ borderColor: 'var(--border)' }}>
                    <span style={{ color: 'var(--text-2)' }}>{label}</span>
                    <span className="font-mono font-bold" style={{ color: limits[key] === -1 ? 'var(--green)' : 'var(--text)' }}>
                      {fmt(limits[key])}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl px-4 py-3 flex items-start gap-3 text-[12px]"
        style={{ background: 'color-mix(in oklab, var(--blue) 6%, transparent)', border: '1px solid color-mix(in oklab, var(--blue) 20%, transparent)' }}>
        <Icon name="info" size={14} style={{ color: 'var(--blue)', flexShrink: 0, marginTop: 1 }} />
        <span style={{ color: 'var(--text-2)' }}>
          These are platform-wide defaults defined in code. To override limits for a specific organisation,
          open the org in the Organisations tab and use the "Plan & Limits" section.
        </span>
      </div>
    </div>
  );
}
