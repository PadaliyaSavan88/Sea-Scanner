'use client';

import { useState, useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import { clientInitials, clientColor } from './ClientDrawer';

const STATUS_BADGE = {
  new:       { label: 'New',       cls: 'chip-blue'  },
  contacted: { label: 'Contacted', cls: 'chip-amber' },
  quoted:    { label: 'Quoted',    cls: 'chip'       },
  won:       { label: 'Won',       cls: 'chip-green' },
  lost:      { label: 'Lost',      cls: 'chip-red'   },
};

const STATUS_ORDER = ['new', 'contacted', 'quoted', 'won', 'lost'];

export default function LeadTable({ leads, clients, onEdit, onDelete, onGetRates, onCreateRFQ, loading }) {
  const [query,        setQuery]        = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmId,    setConfirmId]    = useState(null);

  const clientMap = useMemo(() => {
    const m = {};
    (clients || []).forEach((c) => { m[c.id] = c; });
    return m;
  }, [clients]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return leads.filter((l) => {
      const matchStatus = statusFilter === 'all' || l.status === statusFilter;
      const clientName  = clientMap[l.clientId]?.name || '';
      const matchQuery  = !q
        || clientName.toLowerCase().includes(q)
        || (l.originCode        || '').toLowerCase().includes(q)
        || (l.destinationCode   || '').toLowerCase().includes(q)
        || (l.originName        || '').toLowerCase().includes(q)
        || (l.destinationName   || '').toLowerCase().includes(q)
        || (l.commodity         || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [leads, query, statusFilter, clientMap]);

  // KPI counts per status
  const statusCounts = useMemo(() => {
    const m = {};
    STATUS_ORDER.forEach((s) => { m[s] = leads.filter((l) => l.status === s).length; });
    return m;
  }, [leads]);

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[13px] font-bold">{filtered.length} lead{filtered.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="relative" style={{ width: 240 }}>
          <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
          <input className="input" placeholder="Search client, route, commodity…" value={query} onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 32, fontSize: 12 }} />
        </div>
        {/* Status filter pills */}
        <div className="flex gap-1 flex-wrap">
          <button onClick={() => setStatusFilter('all')} className={'btn btn-ghost ' + (statusFilter === 'all' ? 'active' : '')}
            style={{ padding: '5px 10px', fontSize: 11, background: statusFilter === 'all' ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined, color: statusFilter === 'all' ? 'var(--blue)' : undefined }}>
            All
          </button>
          {STATUS_ORDER.map((s) => {
            const badge = STATUS_BADGE[s];
            return (
              <button key={s} onClick={() => setStatusFilter(s)} className={'btn btn-ghost ' + (statusFilter === s ? 'active' : '')}
                style={{ padding: '5px 10px', fontSize: 11, background: statusFilter === s ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined, color: statusFilter === s ? 'var(--blue)' : undefined }}>
                {badge.label}
                {statusCounts[s] > 0 && <span className={`chip ${badge.cls} ml-1`} style={{ fontSize: 9, padding: '1px 5px' }}>{statusCounts[s]}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <div className="h-0.5 w-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div className="h-full" style={{ width: '40%', background: 'var(--blue)', animation: 'progressBar 1.4s ease-in-out infinite' }} />
        </div>
      )}

      <div className="overflow-x-auto" style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 0.2s' }}>
        <table className="tbl" style={{ minWidth: 1020 }}>
          <thead>
            <tr>
              <th style={{ width: 48 }}></th>
              <th>Client</th>
              <th>Route</th>
              <th>Container</th>
              <th>Type</th>
              <th>Incoterms</th>
              <th>Value</th>
              <th>Status</th>
              <th style={{ minWidth: 180 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}>
                  {query || statusFilter !== 'all' ? 'No leads match your filter.' : 'No leads yet. Click "Add lead" to get started.'}
                </td>
              </tr>
            ) : (
              filtered.map((l) => {
                const client    = clientMap[l.clientId];
                const statusBdg = STATUS_BADGE[l.status] || STATUS_BADGE.new;
                const isConfirm = confirmId === l.id;

                return (
                  <tr key={l.id}>
                    {/* Client avatar */}
                    <td style={{ padding: '10px 12px' }}>
                      <div className="w-8 h-8 rounded-lg grid place-items-center text-[11px] font-bold shrink-0"
                        style={{ background: clientColor(client?.name || '?'), color: 'white' }}>
                        {clientInitials(client?.name || '?')}
                      </div>
                    </td>

                    {/* Client name */}
                    <td>
                      <div className="font-semibold text-[13px]">{client?.name || <span style={{ color: 'var(--text-3)' }}>Unknown</span>}</div>
                      {client?.country && <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>{client.country}</div>}
                    </td>

                    {/* Route */}
                    <td>
                      <div className="flex items-center gap-1.5 font-mono text-[12px] font-semibold">
                        <span>{l.originCode}</span>
                        <Icon name="arrow-right" size={11} style={{ color: 'var(--text-3)' }} />
                        <span>{l.destinationCode}</span>
                      </div>
                      <div className="text-[10.5px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                        {l.originName} → {l.destinationName}
                      </div>
                    </td>

                    {/* Container */}
                    <td>
                      <div className="font-mono font-semibold text-[12px]">{l.containerType}</div>
                      {l.quantity > 1 && <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>×{l.quantity}</div>}
                    </td>

                    {/* Type */}
                    <td>
                      <span className="chip chip-blue" style={{ fontSize: 9, padding: '1px 6px' }}>{l.shipmentType}</span>
                    </td>

                    {/* Incoterms */}
                    <td>
                      <span className="chip" style={{ fontSize: 9, padding: '1px 6px' }}>{l.incoterms}</span>
                    </td>

                    {/* Value */}
                    <td>
                      {l.estimatedValue ? (
                        <div className="font-mono text-[12px] font-semibold">
                          {l.currency} {Number(l.estimatedValue).toLocaleString()}
                        </div>
                      ) : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                    </td>

                    {/* Status */}
                    <td>
                      <span className={`chip ${statusBdg.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {l.status === 'new' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                        {statusBdg.label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      {isConfirm ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
                          <button onClick={() => { onDelete(l.id); setConfirmId(null); }} className="btn" style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}>Confirm</button>
                          <button onClick={() => setConfirmId(null)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 justify-end flex-wrap">
                          {/* Get Rates */}
                          <button
                            onClick={() => onGetRates && onGetRates(l)}
                            className="btn btn-primary"
                            style={{ padding: '5px 9px', fontSize: 11 }}
                            title="Pre-fill Pricing Engine with this lead's details"
                          >
                            <Icon name="radar" size={11} /> Get Rates
                          </button>
                          {/* RFQ */}
                          <button
                            onClick={() => onCreateRFQ && onCreateRFQ(l)}
                            className="btn btn-ghost"
                            style={{ padding: '5px 9px', fontSize: 11 }}
                            title="Create RFQ from this lead"
                          >
                            <Icon name="file-text" size={11} /> RFQ
                          </button>
                          <button onClick={() => onEdit(l)} className="btn btn-ghost" style={{ padding: '5px 9px', fontSize: 11 }}>
                            <Icon name="pencil" size={11} />
                          </button>
                          <button onClick={() => setConfirmId(l.id)} className="btn btn-ghost" style={{ padding: '5px 9px', fontSize: 11, color: 'var(--red)' }}>
                            <Icon name="trash-2" size={11} />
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
        {filtered.length} of {leads.length} lead{leads.length !== 1 ? 's' : ''} · stored locally
      </div>
    </div>
  );
}
