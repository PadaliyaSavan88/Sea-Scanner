'use client';

import { useState, useEffect } from 'react';
import Icon        from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';

const TRADELANES = ['Asia-Middle East', 'Asia-Europe', 'Trans-Pacific', 'Trans-Atlantic', 'Intra-Asia', 'Asia-Africa'];

const BLANK = {
  carrierId:  '',
  name:       '',
  title:      '',
  mobile:     '',
  whatsapp:   '',
  email:      '',
  tradelanes: [],
  status:     'active',
  notes:      '',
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

export default function AgentDrawer({ mode, agent, shippingLines, onClose, onSave, saving }) {
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (mode === 'edit' && agent) {
      setForm({
        carrierId:  agent.carrierId  || '',
        name:       agent.name       || '',
        title:      agent.title      || '',
        mobile:     agent.mobile     || '',
        whatsapp:   agent.whatsapp   || '',
        email:      agent.email      || '',
        tradelanes: agent.tradelanes || [],
        status:     agent.status     || 'active',
        notes:      agent.notes      || '',
      });
    } else if (mode === 'add') {
      setForm(BLANK);
    }
  }, [mode, agent]);

  if (!mode) return null;

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  function toggleTradelane(t) {
    setForm((f) => ({
      ...f,
      tradelanes: f.tradelanes.includes(t)
        ? f.tradelanes.filter((x) => x !== t)
        : [...f.tradelanes, t],
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  const isEdit       = mode === 'edit';
  const selectedLine = (shippingLines || []).find((l) => l.id === form.carrierId);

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
            <div className="tag">{isEdit ? 'EDIT AGENT' : 'ADD AGENT'}</div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: '6px 8px' }}>
              <Icon name="x" size={14} />
            </button>
          </div>
          {/* Live preview */}
          <div className="flex items-center gap-3">
            <CarrierMark name={selectedLine?.name || '?'} size={40} />
            <div>
              <div className="font-bold text-[16px] leading-tight">
                {form.name || <span style={{ color: 'var(--text-3)' }}>Agent name</span>}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                {selectedLine?.name || 'Select a shipping line below'}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Shipping Line selector */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
              Shipping Line
            </div>
            <div>
              <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                Carrier <span style={{ color: 'var(--red)' }}>*</span>
              </label>
              <select
                className="input"
                value={form.carrierId}
                onChange={(e) => set('carrierId', e.target.value)}
                required
                style={{ cursor: 'pointer' }}
              >
                <option value="">— Select shipping line —</option>
                {(shippingLines || []).map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}{l.scac ? ` (${l.scac})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Agent info */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
              Agent Info
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  Full Name <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  className="input"
                  placeholder="e.g. Priya Nair"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  required
                />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Title / Role</label>
                <input
                  className="input"
                  placeholder="e.g. Account Manager"
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Contact details */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
              Contact Details
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  <Icon name="phone" size={11} style={{ display: 'inline', marginRight: 4 }} />Mobile
                </label>
                <input
                  className="input"
                  type="tel"
                  placeholder="+65 9123 4567"
                  value={form.mobile}
                  onChange={(e) => set('mobile', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  <span style={{ color: '#25D366', marginRight: 4 }}>
                    <svg style={{ display: 'inline' }} width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                  </span>
                  WhatsApp
                </label>
                <input
                  className="input"
                  type="tel"
                  placeholder="+65 9123 4567"
                  value={form.whatsapp}
                  onChange={(e) => set('whatsapp', e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  <Icon name="mail" size={11} style={{ display: 'inline', marginRight: 4 }} />Email
                </label>
                <input
                  className="input"
                  type="email"
                  placeholder="name@carrier.com"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Tradelanes */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Trade Lanes</div>
            <div className="flex gap-1.5 flex-wrap">
              {TRADELANES.map((t) => (
                <ToggleChip
                  key={t}
                  label={t}
                  selected={form.tradelanes.includes(t)}
                  onClick={() => toggleTradelane(t)}
                />
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Status</div>
            <PillToggle
              options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]}
              value={form.status}
              onChange={(v) => set('status', v)}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Notes</div>
            <textarea
              className="input"
              rows={3}
              placeholder="Internal notes about this agent…"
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
            disabled={saving || !form.name.trim() || !form.carrierId}
            className="btn btn-primary ml-auto"
          >
            {saving
              ? <><Icon name="loader" size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
              : <><Icon name="check" size={13} /> {isEdit ? 'Update agent' : 'Save agent'}</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
