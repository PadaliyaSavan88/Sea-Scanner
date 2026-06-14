'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import { PE_PORTS } from '@/lib/data/ports';

const VISIBILITY_OPTIONS = [
  { value: 'sealed',     label: 'Sealed Bids',  desc: 'Agents see only their own bid.' },
  { value: 'rank',       label: 'Rank Only',    desc: 'Agents see their bid ranking.'  },
  { value: 'best_price', label: 'Best Price',   desc: 'Agents see top bid price.'      },
  { value: 'open',       label: 'Open Auction', desc: 'All bids visible with names.'   },
];

const BLANK = {
  leadId:          '',
  originCode:      '',
  destinationCode: '',
  shipmentType:    'FCL',
  containerType:   '40HQ',
  quantity:        1,
  incoterms:       'FOB',
  commodity:       '',
  cargoWeight:     '',
  visibilityMode:  'sealed',
  invitedAgentIds: [],
  deadline:        '',
  notes:           '',
};

export default function RFQDrawer({ open, prefillLeadId, agents, shippingLines, onClose, onSave, saving }) {
  const [form,   setForm]   = useState({ ...BLANK });
  const [leads,  setLeads]  = useState([]);

  // Build shipping line lookup for agent display
  const lineMap = {};
  (shippingLines || []).forEach((l) => { lineMap[l.id] = l; });

  useEffect(() => {
    if (!open) return;
    // Load leads for the dropdown
    fetch('/api/leads')
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .catch(() => {});
  }, [open]);

  // Pre-fill from lead when drawer opens with a prefillLeadId
  useEffect(() => {
    if (!prefillLeadId || leads.length === 0) return;
    const lead = leads.find((l) => l.id === prefillLeadId);
    if (!lead) return;
    setForm((f) => ({
      ...f,
      leadId:          lead.id,
      originCode:      lead.originCode      || '',
      destinationCode: lead.destinationCode || '',
      shipmentType:    lead.shipmentType    || 'FCL',
      containerType:   lead.containerType   || '40HQ',
      quantity:        lead.quantity        || 1,
      incoterms:       lead.incoterms       || 'FOB',
      commodity:       lead.commodity       || '',
      cargoWeight:     lead.cargoWeight     || '',
    }));
  }, [prefillLeadId, leads]);

  // When lead dropdown changes, copy freight fields
  function handleLeadChange(leadId) {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) { setForm((f) => ({ ...f, leadId })); return; }
    setForm((f) => ({
      ...f,
      leadId,
      originCode:      lead.originCode      || '',
      destinationCode: lead.destinationCode || '',
      shipmentType:    lead.shipmentType    || 'FCL',
      containerType:   lead.containerType   || '40HQ',
      quantity:        lead.quantity        || 1,
      incoterms:       lead.incoterms       || 'FOB',
      commodity:       lead.commodity       || '',
      cargoWeight:     lead.cargoWeight     || '',
    }));
  }

  function toggleAgent(id) {
    setForm((f) => ({
      ...f,
      invitedAgentIds: f.invitedAgentIds.includes(id)
        ? f.invitedAgentIds.filter((a) => a !== id)
        : [...f.invitedAgentIds, id],
    }));
  }

  function set(field, val) { setForm((f) => ({ ...f, [field]: val })); }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.leadId) return;
    onSave({
      leadId:          form.leadId,
      visibilityMode:  form.visibilityMode,
      invitedAgentIds: form.invitedAgentIds,
      deadline:        form.deadline ? new Date(form.deadline).toISOString() : null,
      notes:           form.notes,
    });
  }

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 flex flex-col"
        style={{ width: 480, background: 'var(--card)', borderLeft: '1px solid var(--border)' }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <div className="font-bold text-[15px]">Create RFQ</div>
            <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--text-3)' }}>Request for Quotation from a Lead</div>
          </div>
          <button onClick={onClose} className="ml-auto btn btn-ghost" style={{ padding: 6 }}>
            <Icon name="x" size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          {/* Lead select */}
          <div>
            <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Lead *</label>
            <select className="input w-full" value={form.leadId} onChange={(e) => handleLeadChange(e.target.value)} required>
              <option value="">— Select a lead —</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>{l.title || `${l.originCode} → ${l.destinationCode} · ${l.containerType}`}</option>
              ))}
            </select>
          </div>

          {/* Freight summary (read-only once lead selected) */}
          {form.leadId && (
            <div className="rounded-lg p-3 border text-[12px]"
              style={{ background: 'var(--card-2)', borderColor: 'var(--border)' }}>
              <div className="text-[10.5px] font-semibold mb-2" style={{ color: 'var(--text-3)' }}>FREIGHT DETAILS (from lead)</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <div><span style={{ color: 'var(--text-3)' }}>Route </span><span className="font-mono font-semibold">{form.originCode} → {form.destinationCode}</span></div>
                <div><span style={{ color: 'var(--text-3)' }}>Container </span><span className="font-mono font-semibold">{form.quantity}× {form.containerType}</span></div>
                <div><span style={{ color: 'var(--text-3)' }}>Type </span><span className="font-semibold">{form.shipmentType}</span></div>
                <div><span style={{ color: 'var(--text-3)' }}>Incoterms </span><span className="font-semibold">{form.incoterms}</span></div>
              </div>
            </div>
          )}

          {/* Visibility mode */}
          <div>
            <label className="text-[11.5px] font-semibold mb-2 block" style={{ color: 'var(--text-2)' }}>Visibility Mode</label>
            <div className="flex flex-col gap-2">
              {VISIBILITY_OPTIONS.map((opt) => (
                <label key={opt.value} className="flex items-start gap-3 cursor-pointer rounded-lg p-2.5 border"
                  style={{
                    borderColor: form.visibilityMode === opt.value ? 'var(--blue)' : 'var(--border)',
                    background:  form.visibilityMode === opt.value ? 'color-mix(in oklab, var(--blue) 7%, transparent)' : 'var(--card-2)',
                  }}>
                  <input type="radio" name="visibilityMode" value={opt.value} checked={form.visibilityMode === opt.value}
                    onChange={() => set('visibilityMode', opt.value)} className="mt-0.5" />
                  <div>
                    <div className="text-[12.5px] font-semibold">{opt.label}</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>{opt.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Invite agents */}
          <div>
            <label className="text-[11.5px] font-semibold mb-2 block" style={{ color: 'var(--text-2)' }}>
              Invite Agents
              {form.invitedAgentIds.length > 0 && (
                <span className="chip chip-blue ml-2" style={{ fontSize: 9, padding: '1px 6px' }}>{form.invitedAgentIds.length} selected</span>
              )}
            </label>
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
              {(agents || []).length === 0 ? (
                <p className="text-[12px]" style={{ color: 'var(--text-3)' }}>No carrier agents found. Add agents in the Manage section.</p>
              ) : (agents || []).map((a) => {
                const line = lineMap[a.carrierId];
                const sel  = form.invitedAgentIds.includes(a.id);
                return (
                  <label key={a.id} className="flex items-center gap-2.5 cursor-pointer rounded-lg p-2 border"
                    style={{
                      borderColor: sel ? 'var(--blue)' : 'var(--border)',
                      background:  sel ? 'color-mix(in oklab, var(--blue) 7%, transparent)' : 'var(--card-2)',
                    }}>
                    <input type="checkbox" checked={sel} onChange={() => toggleAgent(a.id)} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-semibold truncate">{a.name}</div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--text-3)' }}>
                        {line?.name || '—'} · {a.email || 'no email'}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Bid Deadline</label>
            <input className="input w-full" type="datetime-local"
              value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
          </div>

          {/* Notes */}
          <div>
            <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Notes</label>
            <textarea className="input w-full" rows={2} placeholder="Additional context for agents…"
              value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
        </form>

        {/* Footer */}
        <div className="px-5 py-4 border-t flex gap-2" style={{ borderColor: 'var(--border)' }}>
          <button onClick={onClose} className="btn btn-ghost flex-1" style={{ fontSize: 12 }}>Cancel</button>
          <button onClick={handleSubmit} disabled={saving || !form.leadId} className="btn btn-primary flex-1" style={{ fontSize: 12 }}>
            {saving ? 'Creating…' : 'Create RFQ & Notify Agents'}
          </button>
        </div>
      </div>
    </>
  );
}
