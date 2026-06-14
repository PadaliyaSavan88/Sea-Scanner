'use client';

import { useState, useEffect, useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import { downloadQuotePDF } from '@/lib/quotePdf';

const STATUS_CHIP = {
  draft:    { label: 'Draft',    cls: 'chip'       },
  sent:     { label: 'Sent',     cls: 'chip-blue'  },
  accepted: { label: 'Accepted', cls: 'chip-green' },
  rejected: { label: 'Rejected', cls: 'chip-red'   },
};

const STATUS_OPTIONS = ['draft', 'sent', 'accepted', 'rejected'];

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [query,      setQuery]      = useState('');
  const [filter,     setFilter]     = useState('all');
  const [confirmId,  setConfirmId]  = useState(null);
  const [statusEdit, setStatusEdit] = useState(null); // { id, current }

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true); setError(null);
    try {
      const res  = await fetch('/api/quotations');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load quotations.');
      setQuotations(data.quotations || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function handleStatusChange(id, status) {
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      setQuotations((prev) => prev.map((q) => q.id === id ? { ...q, status } : q));
      setStatusEdit(null);
    } catch (err) { setError(err.message); }
  }

  async function handleDelete(id) {
    try {
      await fetch(`/api/quotations/${id}`, { method: 'DELETE' });
      setQuotations((prev) => prev.filter((q) => q.id !== id));
      setConfirmId(null);
    } catch (err) { setError(err.message); }
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return quotations.filter((qt) => {
      const matchStatus = filter === 'all' || qt.status === filter;
      const matchQuery  = !q
        || (qt.quoteNumber || '').toLowerCase().includes(q)
        || (qt.client?.name || '').toLowerCase().includes(q)
        || (qt.origin || '').toLowerCase().includes(q)
        || (qt.destination || '').toLowerCase().includes(q)
        || (qt.carrierName || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [quotations, query, filter]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight leading-tight">Quotations</h1>
          <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-2)' }}>
            Saved freight quotations — track status, download PDFs, and manage the lifecycle.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg px-4 py-2.5 text-[12.5px]"
          style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
          {error}
        </div>
      )}

      {/* KPI strip */}
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { label: 'Total',    value: quotations.length,                                              color: 'var(--blue)',   icon: 'file-text'   },
          { label: 'Draft',    value: quotations.filter((q) => q.status === 'draft').length,    color: 'var(--text-2)', icon: 'pencil'      },
          { label: 'Sent',     value: quotations.filter((q) => q.status === 'sent').length,     color: 'var(--blue)',   icon: 'send'        },
          { label: 'Accepted', value: quotations.filter((q) => q.status === 'accepted').length, color: 'var(--green)',  icon: 'check-circle'},
        ].map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)`, color: k.color }}>
              <Icon name={k.icon} size={16} strokeWidth={1.75} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold leading-none">{k.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
          <span className="text-[13px] font-bold flex-1">{filtered.length} quote{filtered.length !== 1 ? 's' : ''}</span>
          <div className="relative" style={{ width: 240 }}>
            <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input className="input" placeholder="Search quote #, client, route…" value={query}
              onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 32, fontSize: 12 }} />
          </div>
          <div className="flex gap-1">
            {['all', ...STATUS_OPTIONS].map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={'btn btn-ghost ' + (filter === s ? 'active' : '')}
                style={{ padding: '5px 10px', fontSize: 11,
                  background: filter === s ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined,
                  color:      filter === s ? 'var(--blue)' : undefined }}>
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

        <div className="overflow-x-auto">
          <table className="tbl" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th>Quote #</th>
                <th>Client</th>
                <th>Route</th>
                <th>Carrier</th>
                <th>Total</th>
                <th>Status</th>
                <th>Valid Until</th>
                <th style={{ minWidth: 150 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}>
                    {query || filter !== 'all' ? 'No quotations match your filter.' : 'No quotations yet. Generate one from the Pricing Engine.'}
                  </td>
                </tr>
              ) : filtered.map((qt) => {
                const stsCh    = STATUS_CHIP[qt.status] || STATUS_CHIP.draft;
                const isConf   = confirmId === qt.id;
                const isEditing = statusEdit?.id === qt.id;
                const expired  = qt.validUntil && new Date(qt.validUntil) < new Date();

                return (
                  <tr key={qt.id}>
                    <td>
                      <span className="font-mono text-[12px] font-semibold" style={{ color: 'var(--blue)' }}>{qt.quoteNumber}</span>
                    </td>
                    <td>
                      <span className="text-[12.5px] font-semibold">{qt.client?.name || '—'}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 font-mono text-[11.5px]">
                        <span>{qt.origin}</span>
                        <Icon name="arrow-right" size={10} style={{ color: 'var(--text-3)' }} />
                        <span>{qt.destination}</span>
                      </div>
                      <div className="text-[10.5px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                        {qt.containerType} · {qt.incoterms}
                      </div>
                    </td>
                    <td>
                      <span className="text-[12px]">{qt.carrierName || '—'}</span>
                    </td>
                    <td>
                      <span className="font-mono font-bold text-[13px]">{qt.currency} {qt.total?.toLocaleString()}</span>
                      <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                        +{qt.margin}% margin
                      </div>
                    </td>
                    <td>
                      {isEditing ? (
                        <select
                          autoFocus
                          defaultValue={qt.status}
                          onChange={(e) => handleStatusChange(qt.id, e.target.value)}
                          onBlur={() => setStatusEdit(null)}
                          className="input"
                          style={{ fontSize: 11, padding: '4px 8px', width: 110 }}>
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`chip ${stsCh.cls}`}
                          style={{ fontSize: 10, padding: '2px 8px', cursor: 'pointer' }}
                          title="Click to change status"
                          onClick={() => setStatusEdit({ id: qt.id, current: qt.status })}>
                          {stsCh.label}
                        </span>
                      )}
                    </td>
                    <td>
                      {qt.validUntil ? (
                        <span className="text-[11.5px] font-mono" style={{ color: expired ? 'var(--red)' : 'var(--text-2)' }}>
                          {new Date(qt.validUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      ) : '—'}
                    </td>
                    <td>
                      {isConf ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
                          <button onClick={() => handleDelete(qt.id)} className="btn"
                            style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}>Confirm</button>
                          <button onClick={() => setConfirmId(null)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => downloadQuotePDF(qt)}
                            className="btn btn-ghost"
                            style={{ padding: '5px 10px', fontSize: 11 }}
                            title="Download PDF">
                            <Icon name="file-down" size={12} /> PDF
                          </button>
                          <button onClick={() => setConfirmId(qt.id)} className="btn btn-ghost"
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
          {filtered.length} of {quotations.length} quotation{quotations.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
