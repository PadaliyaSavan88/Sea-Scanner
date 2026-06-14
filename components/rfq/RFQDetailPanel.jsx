'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import { clientInitials, clientColor } from '@/components/crm/ClientDrawer';

const VISIBILITY_LABELS = {
  sealed:     'Sealed Bids',
  rank:       'Rank Only',
  best_price: 'Best Price',
  open:       'Open Auction',
};

export default function RFQDetailPanel({ rfq, clients, agents, shippingLines, onClose, onCloseRFQ }) {
  const [bids,         setBids]         = useState([]);
  const [portalAgents, setPortalAgents] = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [confirm,      setConfirm]      = useState(false);

  // Build lookup maps
  const clientMap = {};
  (clients || []).forEach((c) => { clientMap[c.id] = c; });
  const agentMap = {};
  (agents || []).forEach((a) => { agentMap[a.id] = a; });
  const lineMap = {};
  (shippingLines || []).forEach((l) => { lineMap[l.id] = l; });

  // carrierAgentId → portal agent id (for bid matching)
  const portalAgentByCarrierId = {};
  portalAgents.forEach((pa) => {
    if (pa.carrierAgentId) portalAgentByCarrierId[pa.carrierAgentId] = pa;
  });

  useEffect(() => {
    // Load portal agent accounts once for bid resolution
    fetch('/api/agent-accounts')
      .then((r) => r.json())
      .then((d) => setPortalAgents(d.accounts || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!rfq) { setBids([]); return; }
    setLoading(true);
    fetch(`/api/bids?rfqId=${rfq.id}`)
      .then((r) => r.json())
      .then((d) => setBids(d.bids || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [rfq]);

  if (!rfq) return null;

  const client   = clientMap[rfq.clientId];
  const sorted   = [...bids].sort((a, b) => a.totalPrice - b.totalPrice);
  const isClosed = rfq.status !== 'open';

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 flex flex-col"
        style={{ width: 560, background: 'var(--card)', borderLeft: '1px solid var(--border)' }}>
        {/* Header */}
        <div className="flex items-start gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className={`chip ${rfq.status === 'open' ? 'chip-green' : 'chip-red'}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                {rfq.status === 'open' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                {rfq.status.charAt(0).toUpperCase() + rfq.status.slice(1)}
              </span>
              <span className="chip chip-blue" style={{ fontSize: 10, padding: '2px 8px' }}>
                {VISIBILITY_LABELS[rfq.visibilityMode] || rfq.visibilityMode}
              </span>
            </div>
            <div className="font-bold text-[15px] truncate">{rfq.title}</div>
            {client && (
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-4 h-4 rounded grid place-items-center text-[8px] font-bold"
                  style={{ background: clientColor(client.name), color: 'white' }}>
                  {clientInitials(client.name)}
                </div>
                <span className="text-[11.5px]" style={{ color: 'var(--text-2)' }}>{client.name}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!isClosed && (
              confirm ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Close RFQ?</span>
                  <button onClick={() => { onCloseRFQ(rfq.id); setConfirm(false); }} className="btn"
                    style={{ padding: '4px 10px', fontSize: 11, background: 'var(--amber)', color: 'white', border: 'none' }}>Confirm</button>
                  <button onClick={() => setConfirm(false)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
                </div>
              ) : (
                <button onClick={() => setConfirm(true)} className="btn btn-ghost"
                  style={{ padding: '5px 10px', fontSize: 11, color: 'var(--amber)' }}>
                  <Icon name="lock" size={12} /> Close RFQ
                </button>
              )
            )}
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: 6 }}>
              <Icon name="x" size={15} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
          {/* Freight details */}
          <section>
            <div className="text-[10.5px] font-semibold mb-2" style={{ color: 'var(--text-3)' }}>FREIGHT DETAILS</div>
            <div className="card p-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
              <div><span style={{ color: 'var(--text-3)' }}>Route </span><span className="font-mono font-semibold">{rfq.originCode} → {rfq.destinationCode}</span></div>
              <div><span style={{ color: 'var(--text-3)' }}>Container </span><span className="font-mono font-semibold">{rfq.quantity}× {rfq.containerType}</span></div>
              <div><span style={{ color: 'var(--text-3)' }}>Ship Type </span><span className="font-semibold">{rfq.shipmentType}</span></div>
              <div><span style={{ color: 'var(--text-3)' }}>Incoterms </span><span className="font-semibold">{rfq.incoterms}</span></div>
              {rfq.commodity && <div className="col-span-2"><span style={{ color: 'var(--text-3)' }}>Commodity </span><span>{rfq.commodity}</span></div>}
              {rfq.deadline && (
                <div className="col-span-2">
                  <span style={{ color: 'var(--text-3)' }}>Deadline </span>
                  <span className="font-mono">{new Date(rfq.deadline).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
              )}
            </div>
          </section>

          {/* Invited agents */}
          <section>
            <div className="text-[10.5px] font-semibold mb-2" style={{ color: 'var(--text-3)' }}>
              INVITED AGENTS ({(rfq.invitedAgentIds || []).length})
            </div>
            <div className="flex gap-2 flex-wrap">
              {(rfq.invitedAgentIds || []).map((aId) => {
                const agent       = agentMap[aId];
                const line        = agent ? lineMap[agent.carrierId] : null;
                const portalAgent = portalAgentByCarrierId[aId];
                const hasBid      = portalAgent ? bids.some((b) => b.agentId === portalAgent.id) : false;
                return (
                  <div key={aId} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border text-[11.5px]"
                    style={{ borderColor: hasBid ? 'var(--green)' : 'var(--border)', background: hasBid ? 'color-mix(in oklab, var(--green) 7%, transparent)' : 'var(--card-2)' }}>
                    {hasBid && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                    <span className="font-semibold">{agent?.name || aId}</span>
                    {line && <span style={{ color: 'var(--text-3)' }}>· {line.name}</span>}
                    {hasBid && <span className="chip chip-green" style={{ fontSize: 9, padding: '1px 5px' }}>Bid ✓</span>}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bids table */}
          <section>
            <div className="text-[10.5px] font-semibold mb-2" style={{ color: 'var(--text-3)' }}>
              BIDS ({bids.length})
            </div>
            {loading ? (
              <p className="text-[12px]" style={{ color: 'var(--text-3)' }}>Loading bids…</p>
            ) : sorted.length === 0 ? (
              <div className="card p-6 text-center text-[12.5px]" style={{ color: 'var(--text-3)' }}>
                No bids yet. Agents will be notified to submit their rates.
              </div>
            ) : (
              <div className="card overflow-hidden">
                <table className="tbl" style={{ minWidth: 0 }}>
                  <thead>
                    <tr>
                      <th style={{ width: 32 }}>#</th>
                      <th>Agent</th>
                      <th>Total</th>
                      <th>Transit</th>
                      <th>Valid Until</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((b, i) => {
                      const pa    = portalAgents.find((p) => p.id === b.agentId);
                      const agent = pa ? agentMap[pa.carrierAgentId] : null;
                      const line  = agent ? lineMap[agent.carrierId] : null;
                      return (
                        <tr key={b.id}>
                          <td>
                            <span className={`chip ${i === 0 ? 'chip-green' : i === 1 ? 'chip-blue' : ''}`}
                              style={{ fontSize: 10, padding: '1px 7px', minWidth: 22, textAlign: 'center' }}>
                              {i + 1}
                            </span>
                          </td>
                          <td>
                            <div className="text-[12.5px] font-semibold">{agent?.name || '—'}</div>
                            {line && <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>{line.name}</div>}
                          </td>
                          <td>
                            <div className="font-mono font-bold text-[13px]">{b.currency} {b.totalPrice?.toLocaleString()}</div>
                            {b.breakdown && (
                              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                                Ocean: {b.breakdown.oceanFreight || 0} · BAF: {b.breakdown.baf || 0} · THC: {b.breakdown.thc || 0}
                              </div>
                            )}
                          </td>
                          <td>
                            {b.transitDays ? <span className="font-semibold text-[12px]">{b.transitDays}d</span> : '—'}
                          </td>
                          <td>
                            {b.validUntil ? (
                              <span className="text-[11px] font-mono">{new Date(b.validUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                            ) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {rfq.notes && (
            <section>
              <div className="text-[10.5px] font-semibold mb-1" style={{ color: 'var(--text-3)' }}>NOTES</div>
              <p className="text-[12.5px]" style={{ color: 'var(--text-2)' }}>{rfq.notes}</p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
