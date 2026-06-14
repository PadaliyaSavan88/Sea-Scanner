'use client';

import { useState, useEffect } from 'react';
import Icon        from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';

const SERVICES   = ['FCL', 'LCL', 'AIR', 'RO-RO', 'Breakbulk'];
const TRADELANES = ['Asia-Middle East', 'Asia-Europe', 'Trans-Pacific', 'Trans-Atlantic', 'Intra-Asia', 'Asia-Africa'];
const API_SOURCES = [
  { value: 'searates', label: 'SeaRates' },
  { value: 'maersk',   label: 'Maersk Offers API' },
  { value: 'freightify', label: 'Freightify' },
];

const BLANK = {
  name: '', scac: '', type: 'api', apiSource: 'searates', status: 'active',
  services: ['FCL'], tradelanes: [], notes: '',
};

function ToggleChip({ label, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={'chip ' + (selected ? 'chip-blue' : '')}
      style={{ cursor: 'pointer', fontSize: 11, padding: '3px 10px' }}
    >
      {label}
    </button>
  );
}

function PillToggle({ options, value, onChange }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={'chip ' + (value === opt.value ? 'chip-blue' : '')}
          style={{ cursor: 'pointer', fontSize: 11, padding: '4px 12px' }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function CarrierDrawer({ mode, carrier, onClose, onSave, saving }) {
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (mode === 'edit' && carrier) {
      setForm({
        name:       carrier.name       || '',
        scac:       carrier.scac       || '',
        type:       carrier.type       || 'api',
        apiSource:  carrier.apiSource  || 'searates',
        status:     carrier.status     || 'active',
        services:   carrier.services   || ['FCL'],
        tradelanes: carrier.tradelanes || [],
        notes:      carrier.notes      || '',
      });
    } else if (mode === 'add') {
      setForm(BLANK);
    }
  }, [mode, carrier]);

  if (!mode) return null;

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  function toggleArray(key, item) {
    setForm((f) => {
      const arr = f[key] || [];
      return { ...f, [key]: arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item] };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  const isEdit = mode === 'edit';

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="flex-1 backdrop-blur-sm"
        style={{ background: 'rgba(8,10,18,0.45)' }}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        className="w-[500px] max-w-full flex flex-col"
        style={{
          background: 'var(--card)',
          borderLeft: '1px solid var(--border-strong)',
          boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="tag">{isEdit ? 'EDIT CARRIER' : 'ADD CARRIER'}</div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: '6px 8px' }}>
              <Icon name="x" size={14} />
            </button>
          </div>
          {/* Live logo preview */}
          <div className="flex items-center gap-3">
            <CarrierMark name={form.name || 'New'} size={40} />
            <div>
              <div className="font-bold text-[16px] leading-tight">
                {form.name || <span style={{ color: 'var(--text-3)' }}>Carrier name</span>}
              </div>
              {form.scac && (
                <div className="tag mt-0.5" style={{ fontSize: 9 }}>SCAC {form.scac}</div>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Basic info */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
              Carrier Info
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  Carrier Name <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  className="input"
                  placeholder="e.g. Maersk"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>SCAC Code</label>
                <input
                  className="input font-mono uppercase"
                  placeholder="MAEU"
                  maxLength={4}
                  value={form.scac}
                  onChange={(e) => set('scac', e.target.value.toUpperCase())}
                  style={{ letterSpacing: '0.1em' }}
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Status</label>
                <PillToggle
                  options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]}
                  value={form.status}
                  onChange={(v) => set('status', v)}
                />
              </div>
            </div>
          </div>

          {/* Integration type */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
              Integration
            </div>
            <div>
              <label className="text-[11px] font-semibold mb-1.5 block" style={{ color: 'var(--text-2)' }}>Pricing Type</label>
              <PillToggle
                options={[
                  { value: 'api',    label: 'API (live rates)' },
                  { value: 'manual', label: 'Manual / RFQ' },
                ]}
                value={form.type}
                onChange={(v) => set('type', v)}
              />
            </div>
            {form.type === 'api' && (
              <div>
                <label className="text-[11px] font-semibold mb-1.5 block" style={{ color: 'var(--text-2)' }}>API Source</label>
                <PillToggle
                  options={API_SOURCES}
                  value={form.apiSource}
                  onChange={(v) => set('apiSource', v)}
                />
              </div>
            )}
          </div>

          {/* Services */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Services</div>
            <div className="flex gap-1.5 flex-wrap">
              {SERVICES.map((s) => (
                <ToggleChip key={s} label={s} selected={form.services.includes(s)} onClick={() => toggleArray('services', s)} />
              ))}
            </div>
          </div>

          {/* Tradelanes */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Trade Lanes</div>
            <div className="flex gap-1.5 flex-wrap">
              {TRADELANES.map((t) => (
                <ToggleChip key={t} label={t} selected={form.tradelanes.includes(t)} onClick={() => toggleArray('tradelanes', t)} />
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Notes</div>
            <textarea
              className="input"
              rows={3}
              placeholder="Internal notes about this carrier…"
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </form>

        {/* Footer */}
        <div className="p-4 border-t flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving || !form.name.trim()}
            className="btn btn-primary ml-auto"
          >
            {saving
              ? <><Icon name="loader" size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
              : <><Icon name="check" size={13} /> {isEdit ? 'Update carrier' : 'Save carrier'}</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
