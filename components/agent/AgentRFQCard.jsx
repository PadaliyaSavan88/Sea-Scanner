'use client';

import Icon from '@/components/ui/Icon';

const VISIBILITY_LABELS = {
  sealed:     { label: 'Sealed Bids',  cls: 'chip',       desc: 'Only you can see your own bid.' },
  rank:       { label: 'Rank Only',    cls: 'chip-blue',  desc: 'You can see your bid ranking.' },
  best_price: { label: 'Best Price',   cls: 'chip-amber', desc: 'Best price is visible to all.' },
  open:       { label: 'Open Auction', cls: 'chip-green', desc: 'All bids and names are visible.' },
};

const STATUS_CHIP = {
  open:      { label: 'Open',      cls: 'chip-green' },
  closed:    { label: 'Closed',    cls: 'chip-red'   },
  cancelled: { label: 'Cancelled', cls: 'chip'       },
};

export default function AgentRFQCard({ rfq, myBid, onOpen }) {
  const vis = VISIBILITY_LABELS[rfq.visibilityMode] || VISIBILITY_LABELS.sealed;
  const sts = STATUS_CHIP[rfq.status] || STATUS_CHIP.open;

  const isClosed   = rfq.status !== 'open';
  const deadlineDt = rfq.deadline ? new Date(rfq.deadline) : null;
  const isExpired  = deadlineDt && deadlineDt < new Date();
  const canBid     = !isClosed && !isExpired;

  function formatDeadline(dt) {
    if (!dt) return null;
    return dt.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div
      className="card p-4 cursor-pointer hover-glow transition-all"
      style={{ opacity: isClosed ? 0.75 : 1 }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen?.()}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`chip ${sts.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
              {rfq.status === 'open' && !isExpired && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
              {sts.label}
            </span>
            <span className={`chip ${vis.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>{vis.label}</span>
            {myBid && canBid && (
              <span className="chip chip-blue" style={{ fontSize: 10, padding: '2px 8px' }}>Bid placed</span>
            )}
          </div>
          <h3 className="font-bold text-[15px] truncate">{rfq.title}</h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {myBid && (isClosed || isExpired) && (
            <span className="chip chip-green" style={{ fontSize: 10, padding: '2px 8px' }}>Bid submitted</span>
          )}
          <span className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: 11, pointerEvents: 'none' }}>
            <Icon name="chevron-right" size={13} style={{ color: 'var(--text-3)' }} />
          </span>
        </div>
      </div>

      {/* Freight details */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[12px] mb-3">
        <div className="flex gap-2">
          <span style={{ color: 'var(--text-3)' }}>Route</span>
          <span className="font-mono font-semibold">{rfq.originCode} → {rfq.destinationCode}</span>
        </div>
        <div className="flex gap-2">
          <span style={{ color: 'var(--text-3)' }}>Container</span>
          <span className="font-mono font-semibold">{rfq.quantity}× {rfq.containerType}</span>
        </div>
        <div className="flex gap-2">
          <span style={{ color: 'var(--text-3)' }}>Type</span>
          <span className="font-semibold">{rfq.shipmentType}</span>
        </div>
        <div className="flex gap-2">
          <span style={{ color: 'var(--text-3)' }}>Incoterms</span>
          <span className="font-semibold">{rfq.incoterms}</span>
        </div>
        {rfq.commodity && (
          <div className="flex gap-2 col-span-2">
            <span style={{ color: 'var(--text-3)' }}>Commodity</span>
            <span>{rfq.commodity}</span>
          </div>
        )}
      </div>

      {/* Deadline */}
      {deadlineDt && (
        <div className="flex items-center gap-1.5 text-[11.5px] mb-2"
          style={{ color: isExpired ? 'var(--red)' : 'var(--text-2)' }}>
          <Icon name="clock" size={12} />
          {isExpired ? 'Deadline passed' : 'Deadline'}: {formatDeadline(deadlineDt)}
        </div>
      )}

      {/* My bid summary strip */}
      {myBid && (
        <div className="rounded-lg px-3 py-2 flex items-center gap-4 flex-wrap"
          style={{ background: 'color-mix(in oklab, var(--blue) 5%, transparent)', border: '1px solid color-mix(in oklab, var(--blue) 20%, transparent)' }}>
          <div className="text-[11px] font-semibold" style={{ color: 'var(--blue)' }}>Your bid</div>
          <span className="font-mono font-bold text-[13px]">{myBid.currency} {myBid.totalPrice?.toLocaleString()}</span>
          {myBid.transitDays && (
            <span className="text-[11.5px]" style={{ color: 'var(--text-3)' }}>{myBid.transitDays}d transit</span>
          )}
          {canBid && (
            <span className="text-[10.5px] ml-auto" style={{ color: 'var(--blue)' }}>Click to update →</span>
          )}
        </div>
      )}
    </div>
  );
}
