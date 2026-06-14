'use client';

import { useState, useEffect } from 'react';
import Icon        from '@/components/ui/Icon';
import LeadTable   from './LeadTable';
import LeadDrawer  from './LeadDrawer';
import RateDrawer  from '@/components/pricing-engine/RateDrawer';

export default function LeadsPage({ onCreateRFQ }) {
  const [leads,           setLeads]           = useState([]);
  const [clients,         setClients]         = useState([]);
  const [drawerMode,      setDrawerMode]      = useState(null);
  const [selectedLead,    setSelectedLead]    = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [saving,          setSaving]          = useState(false);
  const [error,           setError]           = useState(null);
  const [rateDrawerOpen,  setRateDrawerOpen]  = useState(false);
  const [rateDrawerLead,  setRateDrawerLead]  = useState(null);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true); setError(null);
    try {
      const [lRes, cRes] = await Promise.all([fetch('/api/leads'), fetch('/api/clients')]);
      const [lData, cData] = await Promise.all([lRes.json(), cRes.json()]);
      if (!lRes.ok) throw new Error(lData.error || 'Failed to load leads.');
      if (!cRes.ok) throw new Error(cData.error || 'Failed to load clients.');
      setLeads(lData.leads     || []);
      setClients(cData.clients || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  function openAdd()          { setSelectedLead(null); setDrawerMode('add'); }
  function openEdit(l)        { setSelectedLead(l);    setDrawerMode('edit'); }
  function closeDrawer()      { setDrawerMode(null); setSelectedLead(null); }

  async function handleSave(formData) {
    setSaving(true); setError(null);
    try {
      if (drawerMode === 'add') {
        const res  = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create lead.');
        setLeads((prev) => [...prev, data.lead]);
      } else if (drawerMode === 'edit' && selectedLead) {
        const res  = await fetch(`/api/leads/${selectedLead.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update lead.');
        setLeads((prev) => prev.map((l) => (l.id === selectedLead.id ? data.lead : l)));
      }
      closeDrawer();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete lead.');
      }
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (err) { setError(err.message); }
  }

  const wonLeads      = leads.filter((l) => l.status === 'won');
  const wonValue      = wonLeads.reduce((sum, l) => sum + (parseFloat(l.estimatedValue) || 0), 0);
  const openLeads     = leads.filter((l) => !['won', 'lost'].includes(l.status)).length;

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="tag">CRM · LEADS</div>
            <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 8px' }}>
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              {openLeads} open
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Leads</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Track shipment inquiries through your pipeline — from first contact to booking confirmation.
          </p>
        </div>
        <button onClick={openAdd} className="btn btn-primary whitespace-nowrap shrink-0">
          <Icon name="plus" size={13} /> Add lead
        </button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: 'Total Leads',  value: leads.length,              icon: 'target',       color: 'var(--text)' },
          { label: 'Open Leads',   value: openLeads,                 icon: 'circle-dot',   color: 'var(--blue)' },
          { label: 'Won',          value: wonLeads.length,           icon: 'trophy',       color: 'var(--green)' },
          { label: 'Won Value',    value: wonValue > 0 ? `$${wonValue.toLocaleString()}` : '—', icon: 'dollar-sign', color: 'var(--amber)' },
        ].map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0" style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}>
              <Icon name={k.icon} size={16} style={{ color: k.color }} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold font-mono leading-none">{k.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-2)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)' }}>
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}><Icon name="x" size={13} /></button>
        </div>
      )}

      <LeadTable
        leads={leads}
        clients={clients}
        onEdit={openEdit}
        onDelete={handleDelete}
        onGetRates={(lead) => { setRateDrawerLead(lead); setRateDrawerOpen(true); }}
        onCreateRFQ={onCreateRFQ}
        loading={loading}
      />
      <LeadDrawer mode={drawerMode} lead={selectedLead} clients={clients} onClose={closeDrawer} onSave={handleSave} saving={saving} />
      <RateDrawer open={rateDrawerOpen} onClose={() => setRateDrawerOpen(false)} lead={rateDrawerLead} />
    </div>
  );
}
