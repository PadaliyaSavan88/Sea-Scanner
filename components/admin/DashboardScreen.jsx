'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

const STATUS_CHIP = { trial: 'chip-amber', active: 'chip-green', suspended: 'chip-red' };
const PLAN_CHIP   = { trial: 'chip-amber', starter: 'chip-blue', pro: 'chip', enterprise: 'chip-green' };

export default function DashboardScreen({ onNav }) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card p-8 text-center text-[13px]" style={{ color: 'var(--text-3)' }}>Loading…</div>;
  if (!data)   return null;

  const { orgs, agents, rfqs, recentOrgs } = data;

  const kpis = [
    { label: 'Total Orgs',       value: orgs.total,           icon: 'building-2',      color: 'var(--blue)'   },
    { label: 'Active',           value: orgs.byStatus?.active || 0, icon: 'check-circle', color: 'var(--green)' },
    { label: 'Trial',            value: orgs.byStatus?.trial  || 0, icon: 'clock',        color: 'var(--amber)' },
    { label: 'Suspended',        value: orgs.byStatus?.suspended || 0, icon: 'ban',       color: 'var(--red)'   },
    { label: 'Active Agents',    value: agents.active,        icon: 'users',           color: 'var(--blue)'   },
    { label: 'RFQs This Month',  value: rfqs.thisMonth,       icon: 'file-text',       color: 'var(--orange)' },
  ];

  return (
    <div>
      <div className="mb-5">
        <div className="tag mb-1">ADMIN CONSOLE</div>
        <h1 className="text-[24px] font-extrabold tracking-tight">Platform Dashboard</h1>
        <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>Live health and usage across all organisations.</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {kpis.map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}>
              <Icon name={k.icon} size={16} style={{ color: k.color }} />
            </div>
            <div>
              <div className="text-[26px] font-extrabold font-mono leading-none">{k.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-2)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Plan distribution */}
        <div className="card p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-3)' }}>
            Plan Distribution
          </div>
          <div className="flex flex-col gap-2">
            {['trial', 'starter', 'pro', 'enterprise'].map((plan) => {
              const count = orgs.byPlan?.[plan] || 0;
              const pct   = orgs.total > 0 ? Math.round((count / orgs.total) * 100) : 0;
              return (
                <div key={plan}>
                  <div className="flex justify-between text-[11.5px] mb-1">
                    <span className={`chip ${PLAN_CHIP[plan]}`} style={{ fontSize: 9, padding: '1px 6px' }}>
                      {plan.toUpperCase()}
                    </span>
                    <span className="font-mono font-semibold">{count}</span>
                  </div>
                  <div className="rounded-full overflow-hidden" style={{ height: 4, background: 'var(--border)' }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--blue)', transition: 'width .4s' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent orgs */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Recent Organisations
            </div>
            <button onClick={() => onNav('Organisations')} className="btn btn-ghost" style={{ fontSize: 10, padding: '2px 8px' }}>
              View all <Icon name="arrow-right" size={10} />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {recentOrgs?.map((org) => (
              <div key={org.id} className="flex items-center justify-between text-[12px]">
                <div>
                  <div className="font-semibold">{org.name}</div>
                  {org.domain && <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>{org.domain}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`chip ${PLAN_CHIP[org.plan] || 'chip'}`} style={{ fontSize: 9, padding: '1px 6px' }}>{org.plan}</span>
                  <span className={`chip ${STATUS_CHIP[org.status] || 'chip'}`} style={{ fontSize: 9, padding: '1px 6px' }}>{org.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
