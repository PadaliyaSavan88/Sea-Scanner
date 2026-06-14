'use client';

import { useState, useEffect } from 'react';
import Icon         from '@/components/ui/Icon';
import CarrierTable from './CarrierTable';
import CarrierDrawer from './CarrierDrawer';

export default function CarriersPage() {
  const [carriers,        setCarriers]        = useState([]);
  const [drawerMode,      setDrawerMode]      = useState(null);   // 'add' | 'edit' | null
  const [selectedCarrier, setSelectedCarrier] = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [saving,          setSaving]          = useState(false);
  const [error,           setError]           = useState(null);

  // ── Fetch on mount ───────────────────────────────────────────────────────────
  useEffect(() => {
    fetchCarriers();
  }, []);

  async function fetchCarriers() {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch('/api/carriers');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load carriers.');
      setCarriers(data.carriers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ── CRUD handlers ────────────────────────────────────────────────────────────
  function openAdd() {
    setSelectedCarrier(null);
    setDrawerMode('add');
  }

  function openEdit(carrier) {
    setSelectedCarrier(carrier);
    setDrawerMode('edit');
  }

  function closeDrawer() {
    setDrawerMode(null);
    setSelectedCarrier(null);
  }

  async function handleSave(formData) {
    setSaving(true);
    setError(null);
    try {
      if (drawerMode === 'add') {
        const res  = await fetch('/api/carriers', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create carrier.');
        setCarriers((prev) => [...prev, data.carrier]);
      } else if (drawerMode === 'edit' && selectedCarrier) {
        const res  = await fetch(`/api/carriers/${selectedCarrier.id}`, {
          method:  'PUT',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update carrier.');
        setCarriers((prev) => prev.map((c) => (c.id === selectedCarrier.id ? data.carrier : c)));
      }
      closeDrawer();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/carriers/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete carrier.');
      }
      setCarriers((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  // ── Stats ────────────────────────────────────────────────────────────────────
  const activeCount = carriers.filter((c) => c.status === 'active').length;
  const apiCount    = carriers.filter((c) => c.type === 'api').length;
  const manualCount = carriers.filter((c) => c.type === 'manual').length;

  return (
    <div>
      {/* Page heading */}
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="tag">SHIPPING LINES</div>
            <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 8px' }}>
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              {activeCount} active
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Shipping Lines</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Manage shipping line profiles and API integration settings.
          </p>
        </div>
        <button onClick={openAdd} className="btn btn-primary whitespace-nowrap shrink-0">
          <Icon name="plus" size={13} /> Add carrier
        </button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Total Carriers', value: carriers.length, icon: 'building-2', color: 'var(--text)' },
          { label: 'API Integrated', value: apiCount, icon: 'zap', color: 'var(--blue)' },
          { label: 'Manual / RFQ',   value: manualCount, icon: 'mail', color: 'var(--amber)' },
        ].map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}
            >
              <Icon name={k.icon} size={16} style={{ color: k.color }} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold font-mono leading-none">{k.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-2)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Error banner */}
      {error && (
        <div
          className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]"
          style={{
            background: 'color-mix(in oklab, var(--red) 10%, transparent)',
            border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)',
          }}
        >
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}>
            <Icon name="x" size={13} />
          </button>
        </div>
      )}

      {/* Table */}
      <CarrierTable
        carriers={carriers}
        onEdit={openEdit}
        onDelete={handleDelete}
        loading={loading}
      />

      {/* Add / Edit drawer */}
      <CarrierDrawer
        mode={drawerMode}
        carrier={selectedCarrier}
        onClose={closeDrawer}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
