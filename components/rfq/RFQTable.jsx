'use client';

import { useState, useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import { clientInitials, clientColor } from '@/components/crm/ClientDrawer';

const VISIBILITY_CHIP = {
  sealed:     { label: 'Sealed',       cls: 'chip'       },
  rank:       { label: 'Rank Only',    cls: 'chip-blue'  },
  best_price: { label: 'Best Price',   cls: 'chip-amber' },
  open:       { label: 'Open',         cls: 'chip-green' },
};

const STATUS_CHIP = {
  open:      { label: 'Open',      cls: 'chip-green' },
  closed:    { label: 'Closed',    cls: 'chip-red'   },
  cancelled: { label: 'Cancelled', cls: 'chip'       },
};

export default function RFQTable({ rfqs, clients, agents, onView, onDelete, loading }) {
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
    return rfqs.filter((r) => {
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchQuery  = !q
        || (r.title           || '').toLowerCase().includes(q)
        || (r.originCode      || '').toLowerCase().includes(q)
        || (r.destinationCode || '').toLowerCase().includes(q)
        || (clientMap[r.clientId]?.name || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [rfqs, query, statusFilter, clientMap]);

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <span className="text-[13px] font-bold flex-1">{filtered.length} RFQ{filtered.length !== 1 ? 's' : ''}</span>
        <div className="relative" style={{ width: 240 }}>
          <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
          <input className="input" placeholder="Search route, client…" value={query} onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 32, fontSize: 12 }} />
        </div>
        <div className="flex gap-1">
          {['all', 'open', 'closed'].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={'btn btn-ghost ' + (statusFilter === s ? 'active' : '')}
              style={{ padding: '5px 10px', fontSize: 11,
                background: statusFilter === s ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined,
                color:      statusFilter === s ? 'var(--blue)' : undefined }}>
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
        <table className="tbl" style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th style={{ width: 48 }}></th>
              <th>Route</th>
              <th>Client</th>
              <th>Visibility</th>
              <th>Agents</th>
              <th>Deadline</th>
              <th>Status</th>
              <th style={{ minWidth: 130 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}>
                  {query || statusFilter !== 'all' ? 'No RFQs match your filter.' : 'No RFQs yet. Click "Create RFQ" to get started.'}
                </td>
              </tr>
            ) : filtered.map((r) => {
              const client    = clientMap[r.clientId];
              const visCh     = VISIBILITY_CHIP[r.visibilityMode] || VISIBILITY_CHIP.sealed;
              const stsCh     = STATUS_CHIP[r.status]             || STATUS_CHIP.open;
              const isConfirm = confirmId === r.id;
              const deadlineDt = r.deadline ? new Date(r.deadline) : null;
              const isExpired  = deadlineDt && deadlineDt < new Date() && r.status === 'open';

              return (
                <tr key={r.id}>
                  <td style={{ padding: '10px 12px' }}>
                    <div className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                      style={{ background: 'color-mix(in oklab, var(--blue) 15%, transparent)', color: 'var(--blue)' }}>
                      <Icon name="file-text" size={14} />
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 font-mono text-[12px] font-semibold">
                      <span>{r.originCode}</span>
                      <Icon name="arrow-right" size={11} style={{ color: 'var(--text-3)' }} />
                      <span>{r.destinationCode}</span>
                    </div>
                    <div className="text-[10.5px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                      {r.quantity}× {r.containerType} · {r.incoterms}
                    </div>
                  </td>
                  <td>
                    {client ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md grid place-items-center text-[9px] font-bold shrink-0"
                          style={{ background: clientColor(client.name), color: 'white' }}>
                          {clientInitials(client.name)}
                        </div>
                        <span className="text-[12px] font-semibold">{client.name}</span>
                      </div>
                    ) : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                  </td>
                  <td>
                    <span className={`chip ${visCh.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>{visCh.label}</span>
                  </td>
                  <td>
                    <span className="chip chip-blue" style={{ fontSize: 10, padding: '2px 8px' }}>
                      {(r.invitedAgentIds || []).length} invited
                    </span>
                  </td>
                  <td>
                    {deadlineDt ? (
                      <span className="text-[11.5px] font-mono" style={{ color: isExpired ? 'var(--red)' : 'var(--text-2)' }}>
                        {deadlineDt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    ) : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                  </td>
                  <td>
                    <span className={`chip ${stsCh.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                      {r.status === 'open' && !isExpired && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                      {stsCh.label}
                    </span>
                  </td>
                  <td>
                    {isConfirm ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
                        <button onClick={() => { onDelete(r.id); setConfirmId(null); }} className="btn"
                          style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}>Confirm</button>
                        <button onClick={() => setConfirmId(null)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => onView(r)} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 11 }}>
                          <Icon name="eye" size={12} /> View
                        </button>
                        <button onClick={() => setConfirmId(r.id)} className="btn btn-ghost"
                          style={{ padding: '6px 10px', fontSize: 11, color: 'var(--red)' }}>
                          <Icon name="trash-2" size={12} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2.5 text-[11.5px] border-t" style={{ color: 'var(--text-3)', borderColor: 'var(--border)' }}>
        {filtered.length} of {rfqs.length} RFQ{rfqs.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
