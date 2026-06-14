'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

const CLIENT_TYPES = ['Importer', 'Exporter', 'Freight Forwarder', 'NVOCC', 'Broker', 'Other'];

const BLANK = {
  name: '', type: 'Importer', country: '', status: 'active', website: '', notes: '',
};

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

/* Deterministic initials avatar (shared with ClientTable) */
const AVATAR_COLORS = [
  'linear-gradient(135deg,#4A82D9,#2A5CB8)',
  'linear-gradient(135deg,#F07020,#C24F0E)',
  'linear-gradient(135deg,#2EB87A,#1A8A55)',
  'linear-gradient(135deg,#8B5CF6,#6D35D0)',
  'linear-gradient(135deg,#E85D5D,#B83535)',
];
export function clientInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}
export function clientColor(name = '') {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xfffff;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export default function ClientDrawer({ mode, client, onClose, onSave, saving }) {
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (mode === 'edit' && client) {
      setForm({
        name:    client.name    || '',
        type:    client.type    || 'Importer',
        country: client.country || '',
        status:  client.status  || 'active',
        website: client.website || '',
        notes:   client.notes   || '',
      });
    } else if (mode === 'add') {
      setForm(BLANK);
    }
  }, [mode, client]);

  if (!mode) return null;

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  const isEdit = mode === 'edit';
  const initials = clientInitials(form.name || 'New');
  const bg       = clientColor(form.name || 'New');

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="flex-1 backdrop-blur-sm"
        style={{ background: 'rgba(8,10,18,0.45)' }}
        onClick={onClose}
      />
      <div
        className="w-[480px] max-w-full flex flex-col"
        style={{
          background: 'var(--card)',
          borderLeft: '1px solid var(--border-strong)',
          boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="tag">{isEdit ? 'EDIT CLIENT' : 'ADD CLIENT'}</div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: '6px 8px' }}>
              <Icon name="x" size={14} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl grid place-items-center text-[13px] font-bold shrink-0"
              style={{ background: bg, color: 'white', boxShadow: '0 4px 12px -4px rgba(0,0,0,0.3)' }}
            >
              {initials}
            </div>
            <div>
              <div className="font-bold text-[16px] leading-tight">
                {form.name || <span style={{ color: 'var(--text-3)' }}>Client name</span>}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                {form.type}{form.country ? ` · ${form.country}` : ''}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Basic info */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Organisation</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>
                  Company Name <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  className="input"
                  placeholder="e.g. Alphachem Industries"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Type</label>
                <select
                  className="input"
                  value={form.type}
                  onChange={(e) => set('type', e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  {CLIENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Country</label>
                <input
                  className="input"
                  placeholder="e.g. India"
                  value={form.country}
                  onChange={(e) => set('country', e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Website</label>
                <input
                  className="input"
                  placeholder="alphachem.in"
                  value={form.website}
                  onChange={(e) => set('website', e.target.value)}
                />
              </div>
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
              placeholder="Internal notes about this client…"
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </form>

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
              : <><Icon name="check" size={13} /> {isEdit ? 'Update client' : 'Save client'}</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
