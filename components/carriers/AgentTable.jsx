'use client';

import { useState, useMemo } from 'react';
import Icon        from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';

const STATUS_BADGE = {
  active:   { label: 'Active',   cls: 'chip-green' },
  inactive: { label: 'Inactive', cls: 'chip-red'   },
};

export default function AgentTable({ agents, shippingLines, agentAccounts = [], onEdit, onDelete, onInvite, loading }) {
  const [query,        setQuery]        = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmId,    setConfirmId]    = useState(null);
  const [invitingId,   setInvitingId]   = useState(null);

  const accountMap = useMemo(() => {
    const m = {};
    (agentAccounts || []).forEach((ac) => { m[ac.carrierAgentId] = ac; });
    return m;
  }, [agentAccounts]);

  /* Build a lookup map: carrierId → shipping line object */
  const lineMap = useMemo(() => {
    const m = {};
    (shippingLines || []).forEach((l) => { m[l.id] = l; });
    return m;
  }, [shippingLines]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return agents.filter((a) => {
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      const lineName    = lineMap[a.carrierId]?.name || '';
      const matchQuery  = !q
        || a.name.toLowerCase().includes(q)
        || lineName.toLowerCase().includes(q)
        || (a.email  || '').toLowerCase().includes(q)
        || (a.mobile || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [agents, query, statusFilter, lineMap]);

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[13px] font-bold">
            {filtered.length} agent{filtered.length !== 1 ? 's' : ''}
          </span>
          {statusFilter !== 'all' && (
            <span className={`chip ${STATUS_BADGE[statusFilter]?.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
              {STATUS_BADGE[statusFilter]?.label}
            </span>
          )}
        </div>

        {/* Search */}
        <div className="relative" style={{ width: 240 }}>
          <Icon
            name="search"
            size={13}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }}
          />
          <input
            className="input"
            placeholder="Search agents, carrier, email…"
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
                color:      statusFilter === s ? 'var(--blue)' : undefined,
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
        <table className="tbl" style={{ minWidth: 960 }}>
          <thead>
            <tr>
              <th style={{ width: 48 }}></th>
              <th>Carrier</th>
              <th>Agent</th>
              <th>Mobile</th>
              <th>WhatsApp</th>
              <th>Email</th>
              <th>Trade Lanes</th>
              <th>Status</th>
              <th style={{ minWidth: 120 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}
                >
                  {query || statusFilter !== 'all'
                    ? 'No agents match your filter.'
                    : 'No agents yet. Click "Add agent" to get started.'}
                </td>
              </tr>
            ) : (
              filtered.map((a) => {
                const line      = lineMap[a.carrierId];
                const statusBdg = STATUS_BADGE[a.status] || STATUS_BADGE.inactive;
                const isConfirm = confirmId === a.id;

                return (
                  <tr key={a.id}>
                    {/* Carrier logo */}
                    <td style={{ padding: '10px 12px' }}>
                      <CarrierMark name={line?.name || '?'} size={32} />
                    </td>

                    {/* Carrier name */}
                    <td>
                      <div className="font-semibold text-[13px]">{line?.name || <span style={{ color: 'var(--text-3)' }}>Unknown</span>}</div>
                      {line?.scac && (
                        <div className="tag mt-0.5" style={{ fontSize: 9 }}>SCAC {line.scac}</div>
                      )}
                    </td>

                    {/* Agent name + title */}
                    <td>
                      <div className="font-semibold text-[13px]">{a.name}</div>
                      {a.title && (
                        <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>{a.title}</div>
                      )}
                    </td>

                    {/* Mobile */}
                    <td>
                      {a.mobile ? (
                        <a
                          href={`tel:${a.mobile}`}
                          className="font-mono text-[12px]"
                          style={{ color: 'var(--text)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
                        >
                          <Icon name="phone" size={11} style={{ color: 'var(--text-3)' }} />
                          {a.mobile}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>
                      )}
                    </td>

                    {/* WhatsApp */}
                    <td>
                      {a.whatsapp ? (
                        <a
                          href={`https://wa.me/${a.whatsapp.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[12px]"
                          style={{ color: '#25D366', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
                        >
                          {/* Simple WhatsApp icon via SVG */}
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                          </svg>
                          {a.whatsapp}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>
                      )}
                    </td>

                    {/* Email */}
                    <td>
                      {a.email ? (
                        <a
                          href={`mailto:${a.email}`}
                          className="text-[12px] font-mono"
                          style={{ color: 'var(--blue)', textDecoration: 'none' }}
                        >
                          {a.email}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>
                      )}
                    </td>

                    {/* Trade Lanes */}
                    <td>
                      <div className="flex gap-1 flex-wrap">
                        {(a.tradelanes || []).map((t) => (
                          <span key={t} className="chip" style={{ fontSize: 9, padding: '1px 6px' }}>{t}</span>
                        ))}
                      </div>
                    </td>

                    {/* Status */}
                    <td>
                      <span className={`chip ${statusBdg.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {a.status === 'active' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                        {statusBdg.label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      {isConfirm ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
                          <button
                            onClick={() => { onDelete(a.id); setConfirmId(null); }}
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
                        <div className="flex items-center gap-1 justify-end flex-wrap">
                          {/* Invite / Invited button */}
                          {(() => {
                            const account = accountMap[a.id];
                            if (account) {
                              return (
                                <span className="chip chip-green" style={{ fontSize: 10, padding: '2px 8px' }}>
                                  <Icon name="check" size={10} /> Invited
                                </span>
                              );
                            }
                            if (!a.email) return null;
                            return (
                              <button
                                onClick={async () => {
                                  setInvitingId(a.id);
                                  await onInvite(a);
                                  setInvitingId(null);
                                }}
                                disabled={invitingId === a.id}
                                className="btn btn-ghost"
                                style={{ padding: '5px 9px', fontSize: 11 }}
                                title={`Send portal invite to ${a.email}`}
                              >
                                <Icon name="mail" size={11} />
                                {invitingId === a.id ? 'Sending…' : 'Invite'}
                              </button>
                            );
                          })()}
                          <button onClick={() => onEdit(a)} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 11 }}>
                            <Icon name="pencil" size={12} /> Edit
                          </button>
                          <button
                            onClick={() => setConfirmId(a.id)}
                            className="btn btn-ghost"
                            style={{ padding: '6px 10px', fontSize: 11, color: 'var(--red)' }}
                          >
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
        {filtered.length} of {agents.length} agent{agents.length !== 1 ? 's' : ''} · stored locally
      </div>
    </div>
  );
}
