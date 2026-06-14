'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import { PE_PORTS } from '@/lib/data/ports';
import { clientInitials, clientColor } from './ClientDrawer';

const STATUSES  = ['new', 'contacted', 'quoted', 'won', 'lost'];
const SOURCES   = ['email', 'referral', 'website', 'direct', 'other'];
const INCOTERMS = ['EXW', 'FOB', 'CFR', 'CIF', 'DAP', 'DDP'];
const CURRENCIES = ['USD', 'EUR', 'SGD', 'INR', 'AED'];

const BLANK = {
  clientId: '', title: '',
  originCode: '', originName: '', destinationCode: '', destinationName: '',
  shipmentType: 'FCL', containerType: '40HQ', quantity: 1,
  incoterms: 'FOB', commodity: '', cargoWeight: '',
  status: 'new', source: 'direct', estimatedValue: '', currency: 'USD',
  expectedCloseDate: '', notes: '',
};

function PillToggle({ options, value, onChange }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map((opt) => (
        <button key={opt.value || opt} type="button" onClick={() => onChange(opt.value || opt)}
          className={'chip ' + ((opt.value || opt) === value ? 'chip-blue' : '')}
          style={{ cursor: 'pointer', fontSize: 11, padding: '4px 12px' }}>
          {opt.label || opt}
        </button>
      ))}
    </div>
  );
}

export default function LeadDrawer({ mode, lead, clients, onClose, onSave, saving }) {
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (mode === 'edit' && lead) {
      setForm({
        clientId:          lead.clientId          || '',
        title:             lead.title             || '',
        originCode:        lead.originCode        || '',
        originName:        lead.originName        || '',
        destinationCode:   lead.destinationCode   || '',
        destinationName:   lead.destinationName   || '',
        shipmentType:      lead.shipmentType      || 'FCL',
        containerType:     lead.containerType     || '40HQ',
        quantity:          lead.quantity          || 1,
        incoterms:         lead.incoterms         || 'FOB',
        commodity:         lead.commodity         || '',
        cargoWeight:       lead.cargoWeight       || '',
        status:            lead.status            || 'new',
        source:            lead.source            || 'direct',
        estimatedValue:    lead.estimatedValue    || '',
        currency:          lead.currency          || 'USD',
        expectedCloseDate: lead.expectedCloseDate || '',
        notes:             lead.notes             || '',
      });
    } else if (mode === 'add') {
      setForm(BLANK);
    }
  }, [mode, lead]);

  if (!mode) return null;

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  function handleOriginChange(code) {
    const p = PE_PORTS.find((p) => p.code === code);
    setForm((f) => ({ ...f, originCode: code, originName: p?.name || '' }));
  }
  function handleDestinationChange(code) {
    const p = PE_PORTS.find((p) => p.code === code);
    setForm((f) => ({ ...f, destinationCode: code, destinationName: p?.name || '' }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Auto-generate title if blank
    const title = form.title.trim() || (form.originCode && form.destinationCode
      ? `${form.originCode} → ${form.destinationCode} · ${form.containerType}`
      : '');
    onSave({ ...form, title });
  }

  const isEdit        = mode === 'edit';
  const selectedClient = (clients || []).find((c) => c.id === form.clientId);

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 backdrop-blur-sm" style={{ background: 'rgba(8,10,18,0.45)' }} onClick={onClose} />
      <div className="w-[520px] max-w-full flex flex-col" style={{ background: 'var(--card)', borderLeft: '1px solid var(--border-strong)', boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)' }}>
        {/* Header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="tag">{isEdit ? 'EDIT LEAD' : 'ADD LEAD'}</div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: '6px 8px' }}><Icon name="x" size={14} /></button>
          </div>
          <div className="flex items-center gap-3">
            {selectedClient ? (
              <div className="w-10 h-10 rounded-xl grid place-items-center text-[13px] font-bold shrink-0"
                style={{ background: clientColor(selectedClient.name), color: 'white' }}>
                {clientInitials(selectedClient.name)}
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                <Icon name="target" size={16} style={{ color: 'var(--text-3)' }} />
              </div>
            )}
            <div>
              <div className="font-bold text-[16px] leading-tight">
                {form.originCode && form.destinationCode
                  ? `${form.originCode} → ${form.destinationCode}`
                  : <span style={{ color: 'var(--text-3)' }}>New lead</span>}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                {selectedClient?.name || 'Select a client below'}
                {form.containerType ? ` · ${form.containerType}` : ''}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Client */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Client</div>
            <select className="input" value={form.clientId} onChange={(e) => set('clientId', e.target.value)} required style={{ cursor: 'pointer' }}>
              <option value="">— Select client —</option>
              {(clients || []).map((c) => <option key={c.id} value={c.id}>{c.name}{c.country ? ` · ${c.country}` : ''}</option>)}
            </select>
          </div>

          {/* Route */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Route</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  Origin Port <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <select className="input" value={form.originCode} onChange={(e) => handleOriginChange(e.target.value)} required style={{ cursor: 'pointer' }}>
                  <option value="">— Select port —</option>
                  {PE_PORTS.map((p) => <option key={p.code} value={p.code}>{p.name} ({p.code}) · {p.country}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  Destination Port <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <select className="input" value={form.destinationCode} onChange={(e) => handleDestinationChange(e.target.value)} required style={{ cursor: 'pointer' }}>
                  <option value="">— Select port —</option>
                  {PE_PORTS.map((p) => <option key={p.code} value={p.code}>{p.name} ({p.code}) · {p.country}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Shipment details */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Shipment</div>
            <div>
              <label className="text-[11px] font-semibold mb-1.5 block" style={{ color: 'var(--text-2)' }}>Type</label>
              <PillToggle options={['FCL', 'LCL']} value={form.shipmentType} onChange={(v) => set('shipmentType', v)} />
            </div>
            <div>
              <label className="text-[11px] font-semibold mb-1.5 block" style={{ color: 'var(--text-2)' }}>Container</label>
              <PillToggle options={['20GP', '40GP', '40HQ', '45HC']} value={form.containerType} onChange={(v) => set('containerType', v)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Quantity</label>
                <input className="input" type="number" min="1" value={form.quantity} onChange={(e) => set('quantity', parseInt(e.target.value, 10) || 1)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Cargo Weight (kg)</label>
                <input className="input" placeholder="e.g. 24000" value={form.cargoWeight} onChange={(e) => set('cargoWeight', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Commodity</label>
                <input className="input" placeholder="e.g. Industrial Chemicals" value={form.commodity} onChange={(e) => set('commodity', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Incoterms */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Incoterms</div>
            <PillToggle options={INCOTERMS} value={form.incoterms} onChange={(v) => set('incoterms', v)} />
          </div>

          {/* CRM */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>CRM</div>
            <div>
              <label className="text-[11px] font-semibold mb-1.5 block" style={{ color: 'var(--text-2)' }}>Pipeline Status</label>
              <PillToggle
                options={STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
                value={form.status}
                onChange={(v) => set('status', v)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Source</label>
                <select className="input" value={form.source} onChange={(e) => set('source', e.target.value)} style={{ cursor: 'pointer' }}>
                  {SOURCES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Expected Close</label>
                <input className="input" type="date" value={form.expectedCloseDate} onChange={(e) => set('expectedCloseDate', e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Est. Value</label>
                <input className="input" placeholder="e.g. 4800" value={form.estimatedValue} onChange={(e) => set('estimatedValue', e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Currency</label>
                <select className="input" value={form.currency} onChange={(e) => set('currency', e.target.value)} style={{ cursor: 'pointer' }}>
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Notes</div>
            <textarea className="input" rows={3} placeholder="Internal notes about this lead…" value={form.notes} onChange={(e) => set('notes', e.target.value)} style={{ resize: 'vertical' }} />
          </div>
        </form>

        <div className="p-4 border-t flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" onClick={handleSubmit}
            disabled={saving || !form.clientId || !form.originCode || !form.destinationCode}
            className="btn btn-primary ml-auto">
            {saving
              ? <><Icon name="loader" size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
              : <><Icon name="check" size={13} /> {isEdit ? 'Update lead' : 'Save lead'}</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
