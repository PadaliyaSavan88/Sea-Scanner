'use client';

import { useState, useMemo } from 'react';
import Icon        from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';

const TYPE_BADGE = {
  api:    { label: 'API',    cls: 'chip-blue'  },
  manual: { label: 'Manual', cls: 'chip-amber' },
};

const STATUS_BADGE = {
  active:   { label: 'Active',   cls: 'chip-green' },
  inactive: { label: 'Inactive', cls: 'chip-red'   },
};

export default function CarrierTable({ carriers, onEdit, onDelete, loading }) {
  const [query,        setQuery]        = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmId,    setConfirmId]    = useState(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return carriers.filter((c) => {
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchQuery  = !q || c.name.toLowerCase().includes(q) || (c.scac || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [carriers, query, statusFilter]);

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[13px] font-bold">
            {filtered.length} carrier{filtered.length !== 1 ? 's' : ''}
          </span>
          {statusFilter !== 'all' && (
            <span className={`chip ${STATUS_BADGE[statusFilter]?.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
              {STATUS_BADGE[statusFilter]?.label}
            </span>
          )}
        </div>
        {/* Search */}
        <div className="relative" style={{ width: 220 }}>
          <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
          <input
            className="input"
            placeholder="Search carriers or SCAC…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 32, fontSize: 12 }}
          />
        </div>
        {/* Status filter */}
        <div className="flex gap-1">
          {['all', 'active', 'inactive'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={'btn btn-ghost ' + (statusFilter === s ? 'active' : '')}
              style={{
                padding: '5px 10px',
                fontSize: 11,
                background: statusFilter === s ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined,
                color: statusFilter === s ? 'var(--blue)' : undefined,
              }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Loading bar */}
      {loading && (
        <div className="h-0.5 w-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div className="h-full" style={{ width: '40%', background: 'var(--blue)', animation: 'progressBar 1.4s ease-in-out infinite' }} />
        </div>
      )}

      <div className="overflow-x-auto" style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 0.2s' }}>
        <table className="tbl" style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th style={{ width: 48 }}></th>
              <th>Carrier</th>
              <th>Type</th>
              <th>Status</th>
              <th>Services</th>
              <th>Trade Lanes</th>
              <th style={{ minWidth: 120 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}>
                  {query || statusFilter !== 'all' ? 'No carriers match your filter.' : 'No carriers yet. Click "Add carrier" to get started.'}
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const typeBadge   = TYPE_BADGE[c.type]   || TYPE_BADGE.manual;
                const statusBadge = STATUS_BADGE[c.status] || STATUS_BADGE.inactive;
                const isConfirm   = confirmId === c.id;

                return (
                  <tr key={c.id}>
                    {/* Logo */}
                    <td style={{ padding: '10px 12px' }}>
                      <CarrierMark name={c.name} size={32} />
                    </td>

                    {/* Name + SCAC */}
                    <td>
                      <div className="font-semibold text-[13px]">{c.name}</div>
                      {c.scac && (
                        <div className="tag mt-0.5" style={{ fontSize: 9 }}>SCAC {c.scac}</div>
                      )}
                    </td>

                    {/* Type */}
                    <td>
                      <span className={`chip ${typeBadge.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {c.type === 'api' && <Icon name="zap" size={9} />}
                        {c.type === 'manual' && <Icon name="mail" size={9} />}
                        {' '}{typeBadge.label}
                        {c.type === 'api' && c.apiSource && (
                          <span style={{ opacity: 0.7, marginLeft: 4 }}>· {c.apiSource}</span>
                        )}
                      </span>
                    </td>

                    {/* Status */}
                    <td>
                      <span className={`chip ${statusBadge.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {c.status === 'active' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                        {statusBadge.label}
                      </span>
                    </td>

                    {/* Services */}
                    <td>
                      <div className="flex gap-1 flex-wrap">
                        {(c.services || []).map((s) => (
                          <span key={s} className="chip" style={{ fontSize: 9, padding: '1px 6px' }}>{s}</span>
                        ))}
                      </div>
                    </td>

                    {/* Trade Lanes */}
                    <td>
                      <div className="flex gap-1 flex-wrap">
                        {(c.tradelanes || []).map((t) => (
                          <span key={t} className="chip" style={{ fontSize: 9, padding: '1px 6px' }}>{t}</span>
                        ))}
                      </div>
                    </td>

                    {/* Actions */}
                    <td>
                      {isConfirm ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
                          <button
                            onClick={() => { onDelete(c.id); setConfirmId(null); }}
                            className="btn"
                            style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmId(null)}
                            className="btn btn-ghost"
                            style={{ padding: '4px 8px', fontSize: 11 }}
                          >
                            Cancel
                          </button>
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

      {/* Footer */}
      <div className="px-4 py-2.5 text-[11.5px] border-t" style={{ color: 'var(--text-3)', borderColor: 'var(--border)' }}>
        {filtered.length} of {carriers.length} carrier{carriers.length !== 1 ? 's' : ''} · stored locally
      </div>
    </div>
  );
}
