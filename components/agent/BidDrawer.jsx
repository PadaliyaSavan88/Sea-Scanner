'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

const BLANK_BREAKDOWN = {
  oceanFreight: '', baf: '', caf: '', thc: '', doc: '', isps: '', pss: '', other: '',
};

const BREAKDOWN_LABELS = {
  oceanFreight: 'Ocean Freight',
  baf:  'BAF',
  caf:  'CAF',
  thc:  'THC',
  doc:  'DOC',
  isps: 'ISPS',
  pss:  'PSS',
  other: 'Other',
};

const VIS_INFO = {
  sealed:     { label: 'Sealed',       cls: 'chip',       icon: 'eye-off',  desc: 'Bids are confidential. Results revealed after evaluation.' },
  rank:       { label: 'Rank Only',    cls: 'chip-blue',  icon: 'bar-chart-2', desc: 'You can see your ranking among all bidders.' },
  best_price: { label: 'Best Price',   cls: 'chip-amber', icon: 'trending-down', desc: 'The lowest bid price is visible to all participants.' },
  open:       { label: 'Open Auction', cls: 'chip-green', icon: 'eye',      desc: 'All bids and rankings are visible to participants.' },
};

const STATUS_CHIP = {
  open:      { label: 'Open',      cls: 'chip-green' },
  closed:    { label: 'Closed',    cls: 'chip-red'   },
  cancelled: { label: 'Cancelled', cls: 'chip'       },
};

function DetailRow({ label, value, mono }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex gap-2 text-[12px]">
      <span style={{ color: 'var(--text-3)', minWidth: 90 }}>{label}</span>
      <span className={mono ? 'font-mono font-semibold' : 'font-semibold'}>{value}</span>
    </div>
  );
}

export default function BidDrawer({ rfq, myBid, onClose, onSaved }) {
  const [bidMeta, setBidMeta] = useState(null);
  const [form,    setForm]    = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');

  const isClosed  = rfq?.status !== 'open';
  const deadlineDt = rfq?.deadline ? new Date(rfq.deadline) : null;
  const isExpired  = deadlineDt && deadlineDt < new Date();
  const canBid     = !isClosed && !isExpired;

  // Fetch bid meta whenever rfq or myBid changes
  useEffect(() => {
    if (!rfq) { setBidMeta(null); return; }
    if (!myBid) { setBidMeta(null); return; }
    fetch(`/api/bids?rfqId=${rfq.id}`)
      .then((r) => r.json())
      .then((d) => setBidMeta(d.meta || null))
      .catch(() => {});
  }, [rfq?.id, myBid?.id]);

  // Init bid form
  useEffect(() => {
    if (!rfq) return;
    if (myBid) {
      setForm({
        totalPrice:  myBid.totalPrice ?? '',
        currency:    myBid.currency   || 'USD',
        transitDays: myBid.transitDays ?? '',
        validUntil:  myBid.validUntil  ? myBid.validUntil.slice(0, 10) : '',
        remarks:     myBid.remarks     || '',
        breakdown:   { ...BLANK_BREAKDOWN, ...myBid.breakdown },
      });
    } else {
      setForm({ totalPrice: '', currency: 'USD', transitDays: '', validUntil: '', remarks: '', breakdown: { ...BLANK_BREAKDOWN } });
    }
    setError('');
  }, [rfq?.id, myBid?.id]);

  if (!rfq || !form) return null;

  const vis = VIS_INFO[rfq.visibilityMode] || VIS_INFO.sealed;
  const sts = STATUS_CHIP[rfq.status]      || STATUS_CHIP.open;

  function set(field, val)  { setForm((f) => ({ ...f, [field]: val })); }
  function setBD(field, val) { setForm((f) => ({ ...f, breakdown: { ...f.breakdown, [field]: val } })); }

  function syncTotal() {
    const total = Object.values(form.breakdown).reduce((s, v) => s + (parseFloat(v) || 0), 0);
    if (total > 0) set('totalPrice', total.toFixed(2));
  }

  function formatDate(dt) {
    if (!dt) return null;
    return dt.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.totalPrice) { setError('Total price is required.'); return; }
    setSaving(true); setError('');
    try {
      const breakdown = {};
      Object.keys(form.breakdown).forEach((k) => { breakdown[k] = parseFloat(form.breakdown[k]) || 0; });
      const method = myBid ? 'PUT' : 'POST';
      const url    = myBid ? `/api/bids/${myBid.id}` : '/api/bids';
      const body   = {
        rfqId:       rfq.id,
        totalPrice:  parseFloat(form.totalPrice),
        currency:    form.currency,
        breakdown,
        transitDays: form.transitDays ? parseInt(form.transitDays, 10) : null,
        validUntil:  form.validUntil  ? new Date(form.validUntil).toISOString() : null,
        remarks:     form.remarks,
      };
      const res  = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save bid.');
      onSaved(data.bid);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 flex flex-col"
        style={{ width: 500, background: 'var(--card)', borderLeft: '1px solid var(--border)' }}>

        {/* Header */}
        <div className="flex items-start gap-3 px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`chip ${sts.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>{sts.label}</span>
              <span className={`chip ${vis.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                <Icon name={vis.icon} size={9} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 3 }} />
                {vis.label}
              </span>
            </div>
            <div className="font-bold text-[15px] leading-tight">{rfq.title}</div>
          </div>
          <button onClick={onClose} className="btn btn-ghost shrink-0" style={{ padding: 6 }}>
            <Icon name="x" size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* ── Freight Details ── */}
          <section className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[10.5px] font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-3)' }}>
              Freight Details
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              <DetailRow label="Origin"     value={rfq.originCode}      mono />
              <DetailRow label="Destination" value={rfq.destinationCode} mono />
              <DetailRow label="Container"  value={rfq.containerType ? `${rfq.quantity}× ${rfq.containerType}` : null} mono />
              <DetailRow label="Type"       value={rfq.shipmentType} />
              <DetailRow label="Incoterms"  value={rfq.incoterms} />
              {rfq.commodity && <DetailRow label="Commodity" value={rfq.commodity} />}
              {rfq.weight    && <DetailRow label="Weight"    value={rfq.weight} />}
              {rfq.hsCode    && <DetailRow label="HS Code"   value={rfq.hsCode} mono />}
            </div>
            {deadlineDt && (
              <div className="flex items-center gap-1.5 mt-3 text-[11.5px]"
                style={{ color: isExpired ? 'var(--red)' : 'var(--text-2)' }}>
                <Icon name="clock" size={12} />
                {isExpired ? 'Deadline passed' : 'Deadline'}: {formatDate(deadlineDt)}
              </div>
            )}
            {rfq.notes && (
              <p className="text-[11.5px] mt-2 italic" style={{ color: 'var(--text-3)' }}>{rfq.notes}</p>
            )}
          </section>

          {/* ── Competitive Intel ── */}
          <section className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[10.5px] font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-3)' }}>
              Competitive Intelligence
            </div>

            {!myBid ? (
              <div className="rounded-lg px-4 py-3 text-[12px] flex items-center gap-2"
                style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                <Icon name="lock" size={13} style={{ color: 'var(--text-3)' }} />
                <span style={{ color: 'var(--text-3)' }}>Submit your bid to unlock competitive insights.</span>
              </div>
            ) : rfq.visibilityMode === 'sealed' ? (
              <div className="rounded-lg px-4 py-3 text-[12px] flex items-center gap-2"
                style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                <Icon name="eye-off" size={13} style={{ color: 'var(--text-3)' }} />
                <span style={{ color: 'var(--text-3)' }}>{vis.desc}</span>
              </div>
            ) : (
              <div className="rounded-lg px-4 py-3"
                style={{ background: 'color-mix(in oklab, var(--blue) 6%, transparent)', border: '1px solid color-mix(in oklab, var(--blue) 20%, transparent)' }}>
                <div className="flex flex-wrap gap-6 text-[12.5px]">
                  {bidMeta?.totalBids != null && (
                    <div>
                      <div className="text-[10px] font-semibold mb-0.5" style={{ color: 'var(--text-3)' }}>TOTAL BIDS</div>
                      <div className="font-bold text-[18px]">{bidMeta.totalBids}</div>
                    </div>
                  )}
                  {bidMeta?.ownRank != null && (rfq.visibilityMode === 'rank' || rfq.visibilityMode === 'open') && (
                    <div>
                      <div className="text-[10px] font-semibold mb-0.5" style={{ color: 'var(--text-3)' }}>YOUR RANK</div>
                      <div className="font-bold text-[18px]" style={{ color: bidMeta.ownRank === 1 ? 'var(--green)' : undefined }}>
                        #{bidMeta.ownRank}
                        {bidMeta.ownRank === 1 && <Icon name="trophy" size={14} style={{ display: 'inline', marginLeft: 4, color: 'var(--green)' }} />}
                      </div>
                    </div>
                  )}
                  {bidMeta?.bestPrice != null && (rfq.visibilityMode === 'best_price' || rfq.visibilityMode === 'open') && (
                    <div>
                      <div className="text-[10px] font-semibold mb-0.5" style={{ color: 'var(--text-3)' }}>BEST BID</div>
                      <div className="font-bold text-[18px]">{bidMeta.bestCurrency} {bidMeta.bestPrice?.toLocaleString()}</div>
                    </div>
                  )}
                </div>
                <p className="text-[10.5px] mt-2" style={{ color: 'var(--text-3)' }}>{vis.desc}</p>
              </div>
            )}
          </section>

          {/* ── Your Bid ── */}
          <section className="px-5 py-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-3)' }}>
              {myBid ? 'Your Submitted Bid' : 'Submit Your Bid'}
            </div>

            {/* Read-only bid summary when closed */}
            {myBid && !canBid ? (
              <div className="rounded-lg p-4"
                style={{ background: 'color-mix(in oklab, var(--blue) 5%, transparent)', border: '1px solid color-mix(in oklab, var(--blue) 20%, transparent)' }}>
                <div className="flex items-center gap-4 flex-wrap text-[13px]">
                  <div>
                    <div className="text-[10px] font-semibold mb-0.5" style={{ color: 'var(--text-3)' }}>TOTAL</div>
                    <div className="font-mono font-bold text-[20px]">{myBid.currency} {myBid.totalPrice?.toLocaleString()}</div>
                  </div>
                  {myBid.transitDays && (
                    <div>
                      <div className="text-[10px] font-semibold mb-0.5" style={{ color: 'var(--text-3)' }}>TRANSIT</div>
                      <div className="font-bold text-[16px]">{myBid.transitDays}d</div>
                    </div>
                  )}
                </div>
                {myBid.remarks && <p className="text-[11.5px] mt-2 italic" style={{ color: 'var(--text-3)' }}>{myBid.remarks}</p>}
              </div>
            ) : canBid ? (
              <form onSubmit={handleSave} className="flex flex-col gap-4">
                {/* Total + currency */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Total All-In Price *</label>
                    <input className="input w-full font-mono" type="number" step="0.01" min="0" placeholder="0.00"
                      value={form.totalPrice} onChange={(e) => set('totalPrice', e.target.value)} required />
                  </div>
                  <div style={{ width: 90 }}>
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Currency</label>
                    <select className="input w-full" value={form.currency} onChange={(e) => set('currency', e.target.value)}>
                      {['USD', 'EUR', 'SGD', 'INR', 'AED'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                {/* Breakdown */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11.5px] font-semibold" style={{ color: 'var(--text-2)' }}>Price Breakdown</label>
                    <button type="button" onClick={syncTotal} className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 10 }}>
                      <Icon name="calculator" size={10} /> Auto-total
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.keys(BLANK_BREAKDOWN).map((k) => (
                      <div key={k}>
                        <label className="text-[10.5px] mb-0.5 block" style={{ color: 'var(--text-3)' }}>{BREAKDOWN_LABELS[k]}</label>
                        <input className="input w-full font-mono" type="number" step="0.01" min="0" placeholder="0.00"
                          value={form.breakdown[k]} onChange={(e) => setBD(k, e.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Transit + Validity */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Transit Time (days)</label>
                    <input className="input w-full" type="number" min="1" placeholder="e.g. 14"
                      value={form.transitDays} onChange={(e) => set('transitDays', e.target.value)} />
                  </div>
                  <div className="flex-1">
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Valid Until</label>
                    <input className="input w-full" type="date"
                      value={form.validUntil} onChange={(e) => set('validUntil', e.target.value)} />
                  </div>
                </div>

                {/* Remarks */}
                <div>
                  <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Remarks / Notes</label>
                  <textarea className="input w-full" rows={3} placeholder="Routing, conditions, exceptions…"
                    value={form.remarks} onChange={(e) => set('remarks', e.target.value)} />
                </div>

                {error && (
                  <div className="rounded-lg px-3 py-2 text-[12px]"
                    style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                    {error}
                  </div>
                )}

                <div className="flex gap-2 pb-2">
                  <button type="button" onClick={onClose} className="btn btn-ghost flex-1" style={{ fontSize: 12 }}>Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary flex-1" style={{ fontSize: 12 }}>
                    {saving ? 'Saving…' : (myBid ? 'Update Bid' : 'Submit Bid')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-lg px-4 py-3 text-[12px]" style={{ color: 'var(--text-3)', background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                No bid submitted for this RFQ.
              </div>
            )}
          </section>
        </div>

        {/* Footer close for read-only state */}
        {(!canBid || (myBid && !canBid)) && (
          <div className="px-5 py-4 border-t shrink-0" style={{ borderColor: 'var(--border)' }}>
            <button onClick={onClose} className="btn btn-ghost w-full" style={{ fontSize: 12 }}>Close</button>
          </div>
        )}
      </div>
    </>
  );
}
