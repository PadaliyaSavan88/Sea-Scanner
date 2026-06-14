'use client';

import { useState, useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import { clientInitials, clientColor } from './ClientDrawer';

const TYPE_COLORS = {
  'Importer':          'chip-blue',
  'Exporter':          'chip-amber',
  'Freight Forwarder': 'chip',
  'NVOCC':             'chip',
  'Broker':            '',
  'Other':             '',
};

const STATUS_BADGE = {
  active:   { label: 'Active',   cls: 'chip-green' },
  inactive: { label: 'Inactive', cls: 'chip-red'   },
};

export default function ClientTable({ clients, leadCounts = {}, onEdit, onDelete, loading }) {
  const [query,        setQuery]        = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmId,    setConfirmId]    = useState(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return clients.filter((c) => {
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchQuery  = !q
        || c.name.toLowerCase().includes(q)
        || (c.country || '').toLowerCase().includes(q)
        || (c.type    || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [clients, query, statusFilter]);

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[13px] font-bold">
            {filtered.length} client{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="relative" style={{ width: 220 }}>
          <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
          <input
            className="input"
            placeholder="Search clients…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 32, fontSize: 12 }}
          />
        </div>
        <div className="flex gap-1">
          {['all', 'active', 'inactive'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={'btn btn-ghost ' + (statusFilter === s ? 'active' : '')}
              style={{
                padding: '5px 10px', fontSize: 11,
                background: statusFilter === s ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined,
                color:      statusFilter === s ? 'var(--blue)' : undefined,
              }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="h-0.5 w-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div className="h-full" style={{ width: '40%', background: 'var(--blue)', animation: 'progressBar 1.4s ease-in-out infinite' }} />
        </div>
      )}

      <div className="overflow-x-auto" style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 0.2s' }}>
        <table className="tbl" style={{ minWidth: 760 }}>
          <thead>
            <tr>
              <th style={{ width: 48 }}></th>
              <th>Client</th>
              <th>Type</th>
              <th>Country</th>
              <th>Website</th>
              <th>Leads</th>
              <th>Status</th>
              <th style={{ minWidth: 120 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}>
                  {query || statusFilter !== 'all' ? 'No clients match your filter.' : 'No clients yet. Click "Add client" to get started.'}
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const statusBdg = STATUS_BADGE[c.status] || STATUS_BADGE.inactive;
                const isConfirm = confirmId === c.id;
                const initials  = clientInitials(c.name);
                const bg        = clientColor(c.name);

                return (
                  <tr key={c.id}>
                    <td style={{ padding: '10px 12px' }}>
                      <div
                        className="w-8 h-8 rounded-lg grid place-items-center text-[11px] font-bold shrink-0"
                        style={{ background: bg, color: 'white' }}
                      >
                        {initials}
                      </div>
                    </td>
                    <td>
                      <div className="font-semibold text-[13px]">{c.name}</div>
                      {c.notes && (
                        <div className="text-[11px] truncate max-w-[200px]" style={{ color: 'var(--text-3)' }}>{c.notes}</div>
                      )}
                    </td>
                    <td>
                      <span className={`chip ${TYPE_COLORS[c.type] || ''}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {c.type}
                      </span>
                    </td>
                    <td>
                      <span className="text-[12px]">{c.country || <span style={{ color: 'var(--text-3)' }}>—</span>}</span>
                    </td>
                    <td>
                      {c.website ? (
                        <a
                          href={c.website.startsWith('http') ? c.website : `https://${c.website}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px]"
                          style={{ color: 'var(--blue)', textDecoration: 'none' }}
                        >
                          {c.website}
                        </a>
                      ) : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                    </td>
                    <td>
                      {leadCounts[c.id] > 0 ? (
                        <span className="chip chip-blue" style={{ fontSize: 10, padding: '2px 8px' }}>
                          {leadCounts[c.id]} lead{leadCounts[c.id] !== 1 ? 's' : ''}
                        </span>
                      ) : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                    </td>
                    <td>
                      <span className={`chip ${statusBdg.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {c.status === 'active' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                        {statusBdg.label}
                      </span>
                    </td>
                    <td>
                      {isConfirm ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
                          <button
                            onClick={() => { onDelete(c.id); setConfirmId(null); }}
                            className="btn"
                            style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}
                          >Confirm</button>
                          <button onClick={() => setConfirmId(null)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => onEdit(c)} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 11 }}>
                            <Icon name="pencil" size={12} /> Edit
                          </button>
                          <button onClick={() => setConfirmId(c.id)} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 11, color: 'var(--red)' }}>
                            <Icon name="trash-2" size={12} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2.5 text-[11.5px] border-t" style={{ color: 'var(--text-3)', borderColor: 'var(--border)' }}>
        {filtered.length} of {clients.length} client{clients.length !== 1 ? 's' : ''} · stored locally
      </div>
    </div>
  );
}
