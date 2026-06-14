'use client';

import { useState, useEffect } from 'react';
import Icon      from '@/components/ui/Icon';
import RFQTable  from './RFQTable';
import RFQDrawer from './RFQDrawer';
import RFQDetailPanel from './RFQDetailPanel';

export default function RFQsPage({ prefill, onPrefillConsumed }) {
  const [rfqs,         setRfqs]         = useState([]);
  const [clients,      setClients]      = useState([]);
  const [agents,       setAgents]       = useState([]);
  const [shippingLines,setShippingLines] = useState([]);
  const [drawerOpen,   setDrawerOpen]   = useState(false);
  const [detailRFQ,    setDetailRFQ]    = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [error,        setError]        = useState(null);

  useEffect(() => { fetchAll(); }, []);

  // Open drawer when pre-filled from LeadsPage
  useEffect(() => {
    if (prefill) { setDrawerOpen(true); }
  }, [prefill]);

  async function fetchAll() {
    setLoading(true); setError(null);
    try {
      const [rfqRes, cRes, aRes, lRes] = await Promise.all([
        fetch('/api/rfqs'),
        fetch('/api/clients'),
        fetch('/api/carrier-agents'),
        fetch('/api/carriers'),
      ]);
      const [rfqData, cData, aData, lData] = await Promise.all([
        rfqRes.json(), cRes.json(), aRes.json(), lRes.json(),
      ]);
      if (!rfqRes.ok) throw new Error(rfqData.error || 'Failed to load RFQs.');
      setRfqs(rfqData.rfqs        || []);
      setClients(cData.clients    || []);
      setAgents(aData.agents      || []);
      setShippingLines(lData.carriers || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function handleCreate(formData) {
    setSaving(true); setError(null);
    try {
      const res  = await fetch('/api/rfqs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create RFQ.');
      setRfqs((prev) => [...prev, data.rfq]);
      setDrawerOpen(false);
      if (onPrefillConsumed) onPrefillConsumed();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleClose(rfqId) {
    try {
      const res  = await fetch(`/api/rfqs/${rfqId}/close`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to close RFQ.');
      setRfqs((prev) => prev.map((r) => r.id === rfqId ? data.rfq : r));
      setDetailRFQ((prev) => prev?.id === rfqId ? data.rfq : prev);
    } catch (err) { setError(err.message); }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/rfqs/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete RFQ.');
      }
      setRfqs((prev) => prev.filter((r) => r.id !== id));
      if (detailRFQ?.id === id) setDetailRFQ(null);
    } catch (err) { setError(err.message); }
  }

  const openCount   = rfqs.filter((r) => r.status === 'open').length;
  const closedCount = rfqs.filter((r) => r.status === 'closed').length;

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="tag">CRM · RFQS</div>
            <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 8px' }}>
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              {openCount} open
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">RFQs</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Create rate requests from leads and run reverse auctions with your carrier agents.
          </p>
        </div>
        <button onClick={() => setDrawerOpen(true)} className="btn btn-primary whitespace-nowrap shrink-0">
          <Icon name="plus" size={13} /> Create RFQ
        </button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Total RFQs',  value: rfqs.length,  icon: 'file-text',  color: 'var(--text)'  },
          { label: 'Open',        value: openCount,    icon: 'circle-dot', color: 'var(--blue)'  },
          { label: 'Closed',      value: closedCount,  icon: 'check-circle', color: 'var(--green)' },
        ].map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}>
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
        <div className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]"
          style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)' }}>
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}><Icon name="x" size={13} /></button>
        </div>
      )}

      <RFQTable
        rfqs={rfqs}
        clients={clients}
        agents={agents}
        onView={(rfq) => setDetailRFQ(rfq)}
        onDelete={handleDelete}
        loading={loading}
      />

      <RFQDrawer
        open={drawerOpen}
        prefillLeadId={prefill?.id}
        agents={agents}
        shippingLines={shippingLines}
        onClose={() => { setDrawerOpen(false); if (onPrefillConsumed) onPrefillConsumed(); }}
        onSave={handleCreate}
        saving={saving}
      />

      <RFQDetailPanel
        rfq={detailRFQ}
        clients={clients}
        agents={agents}
        shippingLines={shippingLines}
        onClose={() => setDetailRFQ(null)}
        onCloseRFQ={handleClose}
      />
    </div>
  );
}
