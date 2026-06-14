'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

const PLANS    = ['trial', 'starter', 'pro', 'enterprise'];
const STATUSES = ['trial', 'active', 'suspended'];
const PLAN_CHIP   = { trial: 'chip-amber', starter: 'chip-blue', pro: 'chip', enterprise: 'chip-green' };
const STATUS_CHIP = { trial: 'chip-amber', active: 'chip-green', suspended: 'chip-red' };

const LIMIT_FIELDS = [
  { key: 'rfqsPerMonth',        label: 'RFQs / month'         },
  { key: 'quotesPerMonth',      label: 'Quotes / month'       },
  { key: 'apiSearchesPerMonth', label: 'API searches / month' },
  { key: 'maxAgents',          label: 'Max agents'           },
  { key: 'maxUsers',           label: 'Max users'            },
];

export default function OrgDetailDrawer({ orgId, planDefaults, onClose, onUpdated }) {
  const [detail,   setDetail]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState('overview');
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');
  const [tempPw,   setTempPw]   = useState(null);

  // Plan form
  const [planForm, setPlanForm] = useState({ plan: 'trial', planExpiresAt: '', useCustomLimits: false, limits: {} });
  // Org form
  const [orgForm,  setOrgForm]  = useState({ name: '', domain: '', billingEmail: '', status: 'trial' });

  useEffect(() => {
    if (!orgId) return;
    setLoading(true); setError(''); setSuccess(''); setTempPw(null);
    fetch(`/api/admin/organisations/${orgId}`)
      .then((r) => r.json())
      .then((d) => {
        setDetail(d);
        const org = d.org;
        setOrgForm({ name: org.name || '', domain: org.domain || '', billingEmail: org.billingEmail || '', status: org.status });
        const defaults = planDefaults?.[org.plan] || {};
        setPlanForm({
          plan: org.plan,
          planExpiresAt: org.planExpiresAt ? org.planExpiresAt.slice(0, 10) : '',
          useCustomLimits: !!org.planLimits,
          limits: org.planLimits || { ...defaults },
        });
      })
      .catch(() => setError('Failed to load organisation.'))
      .finally(() => setLoading(false));
  }, [orgId]);

  function setLimit(k, v) { setPlanForm((f) => ({ ...f, limits: { ...f.limits, [k]: v } })); }

  async function savePlan(e) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const res = await fetch(`/api/admin/organisations/${orgId}/plan`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: planForm.plan,
          planExpiresAt: planForm.planExpiresAt || null,
          planLimits: planForm.useCustomLimits ? planForm.limits : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setSuccess('Plan updated.');
      onUpdated?.();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function saveOrg(e) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const res = await fetch(`/api/admin/organisations/${orgId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orgForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setSuccess('Organisation updated.');
      onUpdated?.();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function resetPassword() {
    if (!confirm('Generate a new temporary password for this org\'s admin?')) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      const res  = await fetch(`/api/admin/organisations/${orgId}/reset-password`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setTempPw(data);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (!orgId) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 flex flex-col"
        style={{ width: 520, background: 'var(--card)', borderLeft: '1px solid var(--border)' }}>

        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          {detail && (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className={`chip ${STATUS_CHIP[detail.org.status] || 'chip'}`} style={{ fontSize: 10, padding: '2px 8px' }}>{detail.org.status}</span>
                <span className={`chip ${PLAN_CHIP[detail.org.plan] || 'chip'}`} style={{ fontSize: 10, padding: '2px 8px' }}>{detail.org.plan}</span>
              </div>
              <div className="font-bold text-[15px] truncate">{detail.org.name}</div>
              {detail.org.domain && <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>{detail.org.domain}</div>}
            </div>
          )}
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: 6 }}>
            <Icon name="x" size={15} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          {[['overview', 'Overview'], ['plan', 'Plan & Limits'], ['access', 'Access']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className="px-4 py-2.5 text-[12px] font-semibold border-b-2 transition-colors"
              style={{
                borderColor: tab === id ? 'var(--blue)' : 'transparent',
                color: tab === id ? 'var(--blue)' : 'var(--text-2)',
              }}>
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="text-center py-10 text-[13px]" style={{ color: 'var(--text-3)' }}>Loading…</div>
          ) : (
            <>
              {/* ── Overview tab ── */}
              {tab === 'overview' && detail && (
                <form onSubmit={saveOrg} className="flex flex-col gap-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>Details</div>

                  {[
                    { label: 'Organisation Name', key: 'name',         placeholder: 'Acme Logistics' },
                    { label: 'Domain',            key: 'domain',       placeholder: 'acme.com' },
                    { label: 'Billing Email',     key: 'billingEmail', placeholder: 'billing@acme.com' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>{label}</label>
                      <input className="input w-full" placeholder={placeholder}
                        value={orgForm[key]} onChange={(e) => setOrgForm((f) => ({ ...f, [key]: e.target.value }))} />
                    </div>
                  ))}

                  <div>
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Status</label>
                    <select className="input w-full" value={orgForm.status}
                      onChange={(e) => setOrgForm((f) => ({ ...f, status: e.target.value }))}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  {/* Stats strip */}
                  <div className="grid grid-cols-3 gap-3 mt-1">
                    {[
                      { label: 'Users',  value: detail.users?.length  || 0 },
                      { label: 'Agents', value: detail.agents?.length || 0 },
                      { label: 'RFQs this month', value: detail.usage?.rfqsCreated || 0 },
                    ].map((k) => (
                      <div key={k.label} className="card p-3 text-center">
                        <div className="text-[20px] font-extrabold font-mono">{k.value}</div>
                        <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>{k.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Users list */}
                  {detail.users?.length > 0 && (
                    <div>
                      <div className="text-[10.5px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>Admin Users</div>
                      {detail.users.map((u) => (
                        <div key={u.id} className="flex items-center justify-between text-[12px] py-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
                          <span>{u.email}</span>
                          <span className="chip" style={{ fontSize: 9, padding: '1px 6px' }}>{u.role}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {error   && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)' }}>{error}</div>}
                  {success && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--green) 10%, transparent)', color: 'var(--green)' }}>{success}</div>}

                  <button type="submit" disabled={saving} className="btn btn-primary w-full" style={{ fontSize: 12 }}>
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </form>
              )}

              {/* ── Plan tab ── */}
              {tab === 'plan' && detail && (
                <form onSubmit={savePlan} className="flex flex-col gap-4">
                  <div>
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Plan Tier</label>
                    <select className="input w-full" value={planForm.plan}
                      onChange={(e) => {
                        const p = e.target.value;
                        setPlanForm((f) => ({ ...f, plan: p, limits: planDefaults?.[p] || f.limits }));
                      }}>
                      {PLANS.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Plan Expires At</label>
                    <input className="input w-full" type="date"
                      value={planForm.planExpiresAt} onChange={(e) => setPlanForm((f) => ({ ...f, planExpiresAt: e.target.value }))} />
                    <p className="text-[10.5px] mt-1" style={{ color: 'var(--text-3)' }}>Leave empty for no expiry.</p>
                  </div>

                  {/* Custom limits toggle */}
                  <label className="flex items-center gap-2 cursor-pointer text-[12px]">
                    <input type="checkbox" checked={planForm.useCustomLimits}
                      onChange={(e) => setPlanForm((f) => ({ ...f, useCustomLimits: e.target.checked }))} />
                    <span>Override limits for this org (ignores plan defaults)</span>
                  </label>

                  {/* Limit fields */}
                  <div className="grid grid-cols-2 gap-3">
                    {LIMIT_FIELDS.map(({ key, label }) => (
                      <div key={key}>
                        <label className="text-[11px] font-semibold mb-1 block" style={{ color: planForm.useCustomLimits ? 'var(--text-2)' : 'var(--text-3)' }}>
                          {label}
                        </label>
                        <input className="input w-full font-mono" type="number" min="-1"
                          disabled={!planForm.useCustomLimits}
                          value={planForm.limits[key] ?? (planDefaults?.[planForm.plan]?.[key] ?? '')}
                          onChange={(e) => setLimit(key, Number(e.target.value))}
                          style={{ opacity: planForm.useCustomLimits ? 1 : 0.5 }} />
                      </div>
                    ))}
                  </div>
                  <p className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>-1 = unlimited</p>

                  {error   && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)' }}>{error}</div>}
                  {success && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--green) 10%, transparent)', color: 'var(--green)' }}>{success}</div>}

                  <button type="submit" disabled={saving} className="btn btn-primary w-full" style={{ fontSize: 12 }}>
                    {saving ? 'Saving…' : 'Update Plan'}
                  </button>
                </form>
              )}

              {/* ── Access tab ── */}
              {tab === 'access' && (
                <div className="flex flex-col gap-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>Reset Admin Password</div>
                    <p className="text-[12px] mb-3" style={{ color: 'var(--text-2)' }}>
                      Generate a new temporary password for this organisation's admin account. The current password is immediately invalidated.
                    </p>
                    {tempPw ? (
                      <div className="rounded-xl p-4" style={{ background: 'color-mix(in oklab, var(--green) 8%, transparent)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
                        <div className="text-[11.5px] font-semibold mb-1" style={{ color: 'var(--green)' }}>Password reset successfully</div>
                        <div className="text-[12px] mb-2">Send these credentials to the org admin:</div>
                        <div className="font-mono text-[12px] mb-1"><span style={{ color: 'var(--text-3)' }}>Email: </span>{tempPw.email}</div>
                        <div className="font-mono text-[13px] font-bold p-2 rounded-lg" style={{ background: 'var(--card-2)', letterSpacing: 2 }}>{tempPw.tempPassword}</div>
                      </div>
                    ) : (
                      <button onClick={resetPassword} disabled={saving} className="btn btn-accent" style={{ fontSize: 12 }}>
                        <Icon name="key" size={12} /> Generate Temp Password
                      </button>
                    )}
                  </div>

                  {error && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)' }}>{error}</div>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
