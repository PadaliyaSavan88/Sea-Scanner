'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import { PE_PORTS } from '@/lib/data/ports';
import PEComparisonTable from './PEComparisonTable';
import FreshnessChip from './FreshnessChip';

const CONTAINERS = ['20GP', '40GP', '40HQ', '45HC'];
const VISIBILITY_MODES = [
  { value: 'sealed',     label: 'Sealed',     desc: 'Agents see nothing'    },
  { value: 'rank',       label: 'Rank',       desc: 'Agents see their rank' },
  { value: 'best_price', label: 'Best Price', desc: 'Agents see best price' },
  { value: 'open',       label: 'Open',       desc: 'All bids visible'      },
];
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export default function RateDrawer({ open, onClose, lead }) {
  // Search form
  const [from,      setFrom]      = useState(PE_PORTS[0]);
  const [to,        setTo]        = useState(PE_PORTS[4]);
  const [container, setContainer] = useState('40HQ');

  // Results
  const [carriers,   setCarriers]   = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [dataSource, setDataSource] = useState(null);
  const [fetchedAt,  setFetchedAt]  = useState(null);

  // Tabs
  const [activeTab,       setActiveTab]       = useState('rates');
  const [selectedCarrier, setSelectedCarrier] = useState(null);

  // RFQ form
  const [agents,        setAgents]        = useState([]);
  const [rfqTitle,      setRfqTitle]      = useState('');
  const [rfqVisibility, setRfqVisibility] = useState('sealed');
  const [rfqAgentIds,   setRfqAgentIds]   = useState([]);
  const [rfqDeadline,   setRfqDeadline]   = useState('');
  const [rfqNotes,      setRfqNotes]      = useState('');
  const [rfqSaving,     setRfqSaving]     = useState(false);
  const [rfqSaved,      setRfqSaved]      = useState(null);
  const [rfqError,      setRfqError]      = useState(null);

  // On open: apply lead prefill, reset state, check DB cache
  useEffect(() => {
    if (!open) return;
    setActiveTab('rates');
    setSelectedCarrier(null);
    setRfqSaved(null);
    setRfqError(null);
    setError(null);

    const originPort = lead ? (PE_PORTS.find((p) => p.code === lead.originCode) || PE_PORTS[0]) : from;
    const destPort   = lead ? (PE_PORTS.find((p) => p.code === lead.destinationCode) || PE_PORTS[4]) : to;
    const ct         = lead?.containerType || container;

    if (lead) { setFrom(originPort); setTo(destPort); setContainer(ct); }
    loadFromDb(originPort.code, destPort.code, ct);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-check DB when lane changes (user edits form without searching)
  useEffect(() => {
    if (!open) return;
    loadFromDb(from.code, to.code, container);
  }, [from.code, to.code, container]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch agents once
  useEffect(() => {
    if (!open) return;
    fetch('/api/agent-accounts')
      .then((r) => r.json())
      .then((d) => setAgents(d.accounts || []))
      .catch(() => {});
  }, [open]);

  async function loadFromDb(fromCode, toCode, ct) {
    try {
      const res  = await fetch(`/api/rate-searches/latest?from=${fromCode}&to=${toCode}&container=${ct}`);
      const data = await res.json();
      if (!res.ok || !data.search?.results?.length) return;
      const ageMs = Date.now() - new Date(data.search.fetchedAt).getTime();
      if (ageMs < TWO_HOURS_MS) {
        setCarriers(data.search.results);
        setDataSource(data.search.source || 'cache');
        setFetchedAt(data.search.fetchedAt);
      }
    } catch { /* ignore */ }
  }

  async function handleSearch() {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch('/api/searates/rates', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ from: from.code, to: to.code, container }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `API error ${res.status}`);
      if (!data.carriers?.length) { setError('No rates found for this lane.'); return; }

      setCarriers(data.carriers);
      setDataSource(data.source || null);
      const now = new Date().toISOString();
      setFetchedAt(now);

      // Persist to DB (fire-and-forget)
      fetch('/api/rate-searches', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          fromCode: from.code, fromName: from.name,
          toCode:   to.code,   toName:   to.name,
          container,
          results:   data.carriers,
          fetchedAt: now,
          source:    data.source || null,
        }),
      }).catch(() => {});
    } catch (err) {
      setError(err.message || 'Failed to fetch rates.');
    } finally {
      setLoading(false);
    }
  }

  function handleSelectCarrier(carrier) {
    setSelectedCarrier(carrier);
    setRfqTitle(`${from.name} → ${to.name} · 1×${container}`);
    setRfqSaved(null);
    setRfqError(null);
    setActiveTab('rfq');
  }

  async function handleCreateRFQ() {
    if (!rfqTitle.trim()) { setRfqError('Title is required.'); return; }
    setRfqSaving(true);
    setRfqError(null);
    try {
      const res  = await fetch('/api/rfqs', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          title:            rfqTitle,
          originCode:       from.code,
          originName:       from.name,
          destinationCode:  to.code,
          destinationName:  to.name,
          containerType:    container,
          visibilityMode:   rfqVisibility,
          invitedAgentIds:  rfqAgentIds,
          deadline:         rfqDeadline || null,
          notes:            rfqNotes   || null,
          preferredCarrier: selectedCarrier?.name || null,
          status:           'open',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create RFQ.');
      setRfqSaved(data.rfq || data);
    } catch (err) {
      setRfqError(err.message);
    } finally {
      setRfqSaving(false);
    }
  }

  if (!open) return null;

  const tabs = [
    { id: 'rates', label: 'Rates',      icon: 'bar-chart-3' },
    ...(selectedCarrier ? [{ id: 'rfq', label: 'Create RFQ', icon: 'send', badge: selectedCarrier.name }] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 backdrop-blur-sm" style={{ background: 'rgba(8,10,18,0.45)' }} onClick={onClose} />
      <div className="flex flex-col" style={{ width: 780, maxWidth: '100vw', background: 'var(--card)', borderLeft: '1px solid var(--border-strong)', boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)' }}>

        {/* Header + search form */}
        <div className="px-5 pt-4 pb-3 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="tag">RATE SEARCH</div>
              {lead && <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 7px' }}>From lead · {lead.clientName || lead.title || ''}</span>}
            </div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="x" size={14} /></button>
          </div>

          <div className="flex items-end gap-2 flex-wrap">
            <div style={{ flex: '1 1 130px' }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>From</div>
              <select className="input w-full" style={{ fontSize: 12 }} value={from.code}
                onChange={(e) => setFrom(PE_PORTS.find((p) => p.code === e.target.value) || PE_PORTS[0])}>
                {PE_PORTS.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
            </div>

            <button
              onClick={() => { const tmp = from; setFrom(to); setTo(tmp); }}
              className="btn btn-ghost shrink-0"
              style={{ padding: '7px 8px', marginBottom: 1 }}>
              <Icon name="arrow-right-left" size={13} />
            </button>

            <div style={{ flex: '1 1 130px' }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>To</div>
              <select className="input w-full" style={{ fontSize: 12 }} value={to.code}
                onChange={(e) => setTo(PE_PORTS.find((p) => p.code === e.target.value) || PE_PORTS[4])}>
                {PE_PORTS.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
            </div>

            <div style={{ minWidth: 140 }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>Container</div>
              <div className="flex gap-0.5 rounded-lg p-0.5" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                {CONTAINERS.map((c) => (
                  <button key={c} onClick={() => setContainer(c)}
                    className="flex-1 py-1 text-[10.5px] font-semibold rounded-md transition"
                    style={{
                      background: container === c ? 'color-mix(in oklab, var(--blue) 16%, transparent)' : 'transparent',
                      color:      container === c ? 'var(--blue-bright)' : 'var(--text-2)',
                    }}>{c}</button>
                ))}
              </div>
            </div>

            <button onClick={handleSearch} disabled={loading} className="btn btn-primary shrink-0" style={{ fontSize: 12, padding: '7px 14px', marginBottom: 1 }}>
              {loading
                ? <><Icon name="loader" size={13} style={{ animation: 'spin 1s linear infinite' }} /> Searching…</>
                : <><Icon name="radar" size={13} /> Search</>}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-semibold border-b-2 transition whitespace-nowrap"
              style={{
                borderColor: activeTab === tab.id ? 'var(--blue)' : 'transparent',
                color:       activeTab === tab.id ? 'var(--blue-bright)' : 'var(--text-2)',
              }}>
              <Icon name={tab.icon} size={12} />
              {tab.label}
              {tab.badge && (
                <span className="chip chip-blue" style={{ fontSize: 9, padding: '1px 5px', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto">

          {/* ── RATES TAB ── */}
          {activeTab === 'rates' && (
            <div className="p-4">
              {fetchedAt && (
                <div className="mb-3">
                  <FreshnessChip fetchedAt={fetchedAt} source={dataSource} onRefresh={handleSearch} loading={loading} />
                </div>
              )}

              {error && (
                <div className="rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px] mb-3"
                  style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)', color: 'var(--text)' }}>
                  <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
                  {error}
                </div>
              )}

              {carriers.length > 0 ? (
                <PEComparisonTable
                  rows={carriers}
                  search={{ origin: from, destination: to, container }}
                  loading={loading}
                  dataSource={dataSource}
                  cachedAt={fetchedAt}
                  onOpenBreakdown={handleSelectCarrier}
                />
              ) : !loading && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 rounded-2xl grid place-items-center mb-4"
                    style={{ background: 'color-mix(in oklab, var(--blue) 10%, transparent)' }}>
                    <Icon name="ship" size={28} style={{ color: 'var(--blue-bright)' }} />
                  </div>
                  <div className="text-[15px] font-bold mb-1.5">Ready to search</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--text-2)', maxWidth: 260 }}>
                    Select origin, destination, and container type, then click Search.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── RFQ TAB ── */}
          {activeTab === 'rfq' && (
            <div className="p-5 space-y-4" style={{ maxWidth: 520 }}>
              {/* Lane summary chip */}
              <div className="rounded-xl p-3 flex items-center gap-3"
                style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                <Icon name="ship" size={16} style={{ color: 'var(--blue-bright)', flexShrink: 0 }} />
                <div className="text-[12px]">
                  <span className="font-semibold">{from.name}</span>
                  <span style={{ color: 'var(--text-3)' }}> → </span>
                  <span className="font-semibold">{to.name}</span>
                  <span style={{ color: 'var(--text-3)' }}> · 1×{container}</span>
                  {selectedCarrier && (
                    <span style={{ color: 'var(--text-3)' }}>
                      {' '}· preferred:{' '}
                      <span className="font-medium" style={{ color: 'var(--text)' }}>{selectedCarrier.name}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>RFQ Title *</div>
                <input className="input w-full" style={{ fontSize: 13 }}
                  value={rfqTitle}
                  onChange={(e) => setRfqTitle(e.target.value)}
                  placeholder="e.g. Nhava Sheva → Jebel Ali FCL" />
              </div>

              {/* Visibility mode */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Visibility Mode</div>
                <div className="grid grid-cols-2 gap-2">
                  {VISIBILITY_MODES.map((m) => (
                    <button key={m.value} onClick={() => setRfqVisibility(m.value)}
                      className="text-left rounded-xl p-3 transition"
                      style={{
                        border:     `1px solid ${rfqVisibility === m.value ? 'color-mix(in oklab, var(--blue) 50%, transparent)' : 'var(--border)'}`,
                        background: rfqVisibility === m.value ? 'color-mix(in oklab, var(--blue) 10%, transparent)' : 'var(--card-2)',
                      }}>
                      <div className="text-[12px] font-semibold" style={{ color: rfqVisibility === m.value ? 'var(--blue-bright)' : 'var(--text)' }}>{m.label}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Invite agents */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Invite Agents</div>
                {agents.length === 0 ? (
                  <div className="text-[12px] px-3 py-2 rounded-lg" style={{ background: 'var(--card-2)', border: '1px solid var(--border)', color: 'var(--text-3)' }}>
                    No agents yet — add them in Manage → Agent Accounts.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {agents.map((a) => (
                      <label key={a.id} className="flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition"
                        style={{
                          border:     '1px solid var(--border)',
                          background: rfqAgentIds.includes(a.id) ? 'color-mix(in oklab, var(--blue) 6%, transparent)' : 'var(--card-2)',
                        }}>
                        <input type="checkbox" checked={rfqAgentIds.includes(a.id)}
                          onChange={(e) => setRfqAgentIds((prev) =>
                            e.target.checked ? [...prev, a.id] : prev.filter((id) => id !== a.id)
                          )} />
                        <div>
                          <div className="text-[12px] font-semibold">{a.firstName} {a.lastName}</div>
                          <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>{a.companyName || a.email}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Deadline */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Bid Deadline</div>
                <input type="datetime-local" className="input" style={{ fontSize: 12 }}
                  value={rfqDeadline}
                  onChange={(e) => setRfqDeadline(e.target.value)} />
              </div>

              {/* Notes */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Notes</div>
                <textarea className="input w-full" rows={3} style={{ fontSize: 12, resize: 'vertical' }}
                  value={rfqNotes}
                  onChange={(e) => setRfqNotes(e.target.value)}
                  placeholder="Special instructions, commodity details…" />
              </div>

              {rfqError && (
                <div className="rounded-lg px-3 py-2 text-[12px]"
                  style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                  {rfqError}
                </div>
              )}

              {rfqSaved && (
                <div className="rounded-xl px-4 py-3 flex items-center gap-2 text-[12.5px]"
                  style={{ background: 'color-mix(in oklab, var(--green) 10%, transparent)', color: 'var(--green)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
                  <Icon name="check-circle" size={14} />
                  RFQ created — view it in the RFQs tab
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => setActiveTab('rates')} className="btn" style={{ padding: '10px 16px', fontSize: 13 }}>
                  <Icon name="arrow-left" size={13} /> Back to Rates
                </button>
                <button onClick={handleCreateRFQ} disabled={rfqSaving || !!rfqSaved}
                  className="btn btn-primary flex-1" style={{ padding: '10px', fontSize: 13 }}>
                  {rfqSaving ? 'Creating…' : rfqSaved
                    ? <><Icon name="check" size={14} /> Created</>
                    : <><Icon name="send" size={14} /> Create RFQ</>}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
