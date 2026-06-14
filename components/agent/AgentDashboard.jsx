'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import AgentRFQCard      from './AgentRFQCard';
import BidDrawer         from './BidDrawer';
import AgentProfileDrawer from './AgentProfileDrawer';

export default function AgentDashboard() {
  const router = useRouter();
  const [rfqs,        setRfqs]        = useState([]);
  const [bids,        setBids]        = useState([]);
  const [me,          setMe]          = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [activeRFQ,   setActiveRFQ]   = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => { if (d.email) setMe(d); }).catch(() => {});
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true); setError(null);
    try {
      const [rfqRes, bidRes] = await Promise.all([fetch('/api/rfqs'), fetch('/api/bids')]);
      const [rfqData, bidData] = await Promise.all([rfqRes.json(), bidRes.json()]);
      if (!rfqRes.ok) throw new Error(rfqData.error || 'Failed to load RFQs.');
      setRfqs(rfqData.rfqs || []);
      setBids(bidData.bids || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  async function handleBidSaved(bid) {
    setBids((prev) => {
      const idx = prev.findIndex((b) => b.rfqId === bid.rfqId);
      if (idx !== -1) { const n = [...prev]; n[idx] = bid; return n; }
      return [...prev, bid];
    });
    setActiveRFQ(null);
    fetchData();
  }

  const openCount = rfqs.filter((r) => r.status === 'open').length;
  const bidCount  = bids.length;

  const initials = me?.email ? me.email[0].toUpperCase() : '?';

  return (
    <div className="page-bg min-h-screen">
      {/* Topbar */}
      <header className="card-glass sticky top-0 z-40 flex items-center gap-4 px-5 py-3"
        style={{ borderRadius: 0, borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="brand-mark" style={{ width: 28, height: 28, borderRadius: 7 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
              <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,1)" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,5)" stroke="white" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-[13px] font-bold">Susea</span>
          <div className="chip chip-blue" style={{ fontSize: 9, padding: '2px 6px' }}>Agent Portal</div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className="chip chip-green" style={{ fontSize: 9, padding: '2px 8px' }}>
            <span className="pulse-dot" style={{ width: 5, height: 5 }} /> Active
          </span>

          {/* Avatar — click to open profile */}
          <button
            onClick={() => setProfileOpen(true)}
            className="flex items-center gap-2 rounded-lg px-2 py-1 transition-colors"
            style={{ cursor: 'pointer', border: '1px solid transparent' }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
            title="My Profile"
          >
            <div className="w-7 h-7 rounded-full grid place-items-center text-[10px] font-bold shrink-0"
              style={{ background: 'var(--blue)', color: 'white' }}>
              {initials}
            </div>
            {me && <span className="text-[12px] font-medium" style={{ color: 'var(--text-2)' }}>{me.email}</span>}
            <Icon name="chevron-down" size={11} style={{ color: 'var(--text-3)' }} />
          </button>

          <button onClick={handleLogout} className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: 11 }}>
            <Icon name="log-out" size={12} /> Sign out
          </button>
        </div>
      </header>

      <div className="p-5 max-w-4xl mx-auto">
        {/* Page heading */}
        <div className="mb-5">
          <div className="tag mb-1">AGENT PORTAL · RFQ BIDDING</div>
          <h1 className="text-[24px] font-extrabold tracking-tight">Your RFQs</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Click any RFQ to view details, competitive intel, and submit your bid.
          </p>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            { label: 'Open RFQs',   value: openCount,   icon: 'file-text', color: 'var(--blue)'  },
            { label: 'Bids Placed', value: bidCount,    icon: 'send',      color: 'var(--green)' },
            { label: 'Total RFQs',  value: rfqs.length, icon: 'inbox',     color: 'var(--text)'  },
          ].map((k) => (
            <div key={k.label} className="card p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
                style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}>
                <Icon name={k.icon} size={16} style={{ color: k.color }} />
              </div>
              <div>
                <div className="text-[22px] font-extrabold font-mono leading-none">{k.value}</div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-2)' }}>{k.label}</div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]"
            style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)' }}>
            <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="card p-8 text-center text-[13px]" style={{ color: 'var(--text-3)' }}>Loading your RFQs…</div>
        ) : rfqs.length === 0 ? (
          <div className="card p-10 text-center">
            <Icon name="inbox" size={32} style={{ color: 'var(--text-3)', margin: '0 auto 12px' }} />
            <div className="text-[14px] font-semibold mb-1">No RFQs assigned yet</div>
            <p className="text-[12.5px]" style={{ color: 'var(--text-3)' }}>
              You'll receive an email when you're invited to bid on a shipment.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {rfqs.map((rfq) => (
              <AgentRFQCard
                key={rfq.id}
                rfq={rfq}
                myBid={bids.find((b) => b.rfqId === rfq.id)}
                onOpen={() => setActiveRFQ(rfq)}
              />
            ))}
          </div>
        )}
      </div>

      <BidDrawer
        rfq={activeRFQ}
        myBid={bids.find((b) => b.rfqId === activeRFQ?.id)}
        onClose={() => setActiveRFQ(null)}
        onSaved={handleBidSaved}
      />

      <AgentProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onUpdated={(updated) => setMe((prev) => ({ ...prev, ...updated }))}
      />
    </div>
  );
}
