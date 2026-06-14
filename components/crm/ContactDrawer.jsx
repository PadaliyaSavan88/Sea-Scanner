'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import { clientInitials, clientColor } from './ClientDrawer';

const BLANK = {
  clientId: '', name: '', title: '', mobile: '', whatsapp: '', email: '', status: 'active', notes: '',
};

function PillToggle({ options, value, onChange }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map((opt) => (
        <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
          className={'chip ' + (value === opt.value ? 'chip-blue' : '')}
          style={{ cursor: 'pointer', fontSize: 11, padding: '4px 12px' }}
        >{opt.label}</button>
      ))}
    </div>
  );
}

export default function ContactDrawer({ mode, contact, clients, onClose, onSave, saving, defaultClientId }) {
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (mode === 'edit' && contact) {
      setForm({
        clientId: contact.clientId || '',
        name:     contact.name     || '',
        title:    contact.title    || '',
        mobile:   contact.mobile   || '',
        whatsapp: contact.whatsapp || '',
        email:    contact.email    || '',
        status:   contact.status   || 'active',
        notes:    contact.notes    || '',
      });
    } else if (mode === 'add') {
      setForm({ ...BLANK, clientId: defaultClientId || '' });
    }
  }, [mode, contact, defaultClientId]);

  if (!mode) return null;

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  const isEdit       = mode === 'edit';
  const selectedClient = (clients || []).find((c) => c.id === form.clientId);

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 backdrop-blur-sm" style={{ background: 'rgba(8,10,18,0.45)' }} onClick={onClose} />
      <div className="w-[480px] max-w-full flex flex-col" style={{ background: 'var(--card)', borderLeft: '1px solid var(--border-strong)', boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)' }}>
        {/* Header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="tag">{isEdit ? 'EDIT CONTACT' : 'ADD CONTACT'}</div>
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
                <Icon name="building" size={16} style={{ color: 'var(--text-3)' }} />
              </div>
            )}
            <div>
              <div className="font-bold text-[16px] leading-tight">
                {form.name || <span style={{ color: 'var(--text-3)' }}>Contact name</span>}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                {selectedClient?.name || 'Select a client below'}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Client selector */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Client</div>
            <select className="input" value={form.clientId} onChange={(e) => set('clientId', e.target.value)} required style={{ cursor: 'pointer' }}>
              <option value="">— Select client —</option>
              {(clients || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}{c.country ? ` · ${c.country}` : ''}</option>
              ))}
            </select>
          </div>

          {/* Contact info */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Contact Info</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  Full Name <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input className="input" placeholder="e.g. Arjun Mehta" value={form.name} onChange={(e) => set('name', e.target.value)} required />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Title / Role</label>
                <input className="input" placeholder="e.g. Logistics Head" value={form.title} onChange={(e) => set('title', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Contact details */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Contact Details</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  <Icon name="phone" size={11} style={{ display: 'inline', marginRight: 4 }} />Mobile
                </label>
                <input className="input" type="tel" placeholder="+91 98100 11111" value={form.mobile} onChange={(e) => set('mobile', e.target.value)} />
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
                <input className="input" type="tel" placeholder="+91 98100 11111" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  <Icon name="mail" size={11} style={{ display: 'inline', marginRight: 4 }} />Email
                </label>
                <input className="input" type="email" placeholder="name@company.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Status</div>
            <PillToggle options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} value={form.status} onChange={(v) => set('status', v)} />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Notes</div>
            <textarea className="input" rows={3} placeholder="Internal notes about this contact…" value={form.notes} onChange={(e) => set('notes', e.target.value)} style={{ resize: 'vertical' }} />
          </div>
        </form>

        <div className="p-4 border-t flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" onClick={handleSubmit} disabled={saving || !form.name.trim() || !form.clientId} className="btn btn-primary ml-auto">
            {saving
              ? <><Icon name="loader" size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
              : <><Icon name="check" size={13} /> {isEdit ? 'Update contact' : 'Save contact'}</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
