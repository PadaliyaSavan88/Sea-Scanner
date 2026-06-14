'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import { PE_CARRIERS } from '@/lib/data/carriers';
import { PE_PORTS } from '@/lib/data/ports';
import PESearchHero from './PESearchHero';
import PEResultsHeader from './PEResultsHeader';
import PEAIStrip from './PEAIStrip';
import PEComparisonTable from './PEComparisonTable';
import PEQuoteDrawer from './PEQuoteDrawer';
import FreshnessChip from './FreshnessChip';
import RateHistoryPanel from './RateHistoryPanel';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export default function PricingEnginePage() {
  const [search, setSearch] = useState({
    origin:      PE_PORTS[0],
    destination: PE_PORTS[4],
    container:   '40HQ',
    incoterm:    'FOB',
    shipType:    'FCL',
  });
  const [quoteCarrier, setQuoteCarrier] = useState(null);

  const [carriers,   setCarriers]   = useState(PE_CARRIERS);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [dataSource, setDataSource] = useState(null);
  const [fetchedAt,  setFetchedAt]  = useState(null);

  // When origin/destination/container changes, check DB for a fresh cached result
  useEffect(() => {
    checkDbCache(search.origin.code, search.destination.code, search.container);
  }, [search.origin.code, search.destination.code, search.container]); // eslint-disable-line react-hooks/exhaustive-deps

  async function checkDbCache(fromCode, toCode, container) {
    try {
      const res  = await fetch(`/api/rate-searches/latest?from=${fromCode}&to=${toCode}&container=${container}`);
      const data = await res.json();
      if (!res.ok || !data.search?.results?.length) return;
      const ageMs = Date.now() - new Date(data.search.fetchedAt).getTime();
      if (ageMs < TWO_HOURS_MS) {
        setCarriers(data.search.results);
        setDataSource(data.search.source || 'cache');
        setFetchedAt(data.search.fetchedAt);
      }
    } catch { /* ignore — just show existing carriers */ }
  }

  async function handleSearch({ container, shipType }) {
    setLoading(true);
    setError(null);

    const ct = container || search.container;

    try {
      const res  = await fetch('/api/searates/rates', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          from:      search.origin.code,
          to:        search.destination.code,
          container: ct,
          shipType:  shipType || search.shipType,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) throw new Error(data.error || `API error ${res.status}`);

      if (!data.carriers?.length) {
        setError(data.error || 'No rates found for this lane. Try a different origin, destination, or date.');
      } else {
        setCarriers(data.carriers);
        setDataSource(data.source || null);
        if (data.warning) setError(data.warning);

        const now = new Date().toISOString();
        setFetchedAt(now);

        // Persist to DB (fire-and-forget)
        fetch('/api/rate-searches', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({
            fromCode:  search.origin.code,
            fromName:  search.origin.name,
            toCode:    search.destination.code,
            toName:    search.destination.name,
            container: ct,
            results:   data.carriers,
            fetchedAt: now,
            source:    data.source || null,
          }),
        }).catch(() => {});
      }
    } catch (err) {
      console.error('[PricingEnginePage] search error:', err);
      setError(err.message || 'Failed to fetch rates. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // Restore a search from the history panel
  async function handleRestoreHistory(historyItem) {
    const origin = PE_PORTS.find((p) => p.code === historyItem.fromCode);
    const dest   = PE_PORTS.find((p) => p.code === historyItem.toCode);
    if (!origin || !dest) return;
    setSearch((s) => ({ ...s, origin, destination: dest, container: historyItem.container }));
    // checkDbCache useEffect will fire automatically via the state update above
  }

  return (
    <div>
      {/* Page heading */}
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <div className="tag">PRICING ENGINE</div>
            <span className="chip chip-blue whitespace-nowrap">
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              Live across 41 carriers
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Quote any lane in seconds.</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            AI-powered search across{' '}
            <span className="font-semibold" style={{ color: 'var(--text)' }}>2,418 active lanes</span>
            {' '}· live BAF & PSS · transshipment-aware routing.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button className="btn whitespace-nowrap"><Icon name="layers" size={13} /> Compare workspaces</button>
          <button className="btn whitespace-nowrap"><Icon name="bookmark" size={13} /> Saved · 12</button>
          <button className="btn btn-accent whitespace-nowrap"><Icon name="plus" size={13} /> New rate request</button>
        </div>
      </div>

      <PESearchHero
        search={search}
        setSearch={setSearch}
        onSearch={handleSearch}
        loading={loading}
      />

      {/* Error banner */}
      {error && (
        <div className="mt-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]"
          style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)', color: 'var(--text)' }}>
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}>
            <Icon name="x" size={13} />
          </button>
        </div>
      )}

      {/* Freshness indicator */}
      {fetchedAt && !loading && (
        <div className="mt-3">
          <FreshnessChip
            fetchedAt={fetchedAt}
            source={dataSource}
            onRefresh={() => handleSearch({ container: search.container, shipType: search.shipType })}
            loading={loading}
          />
        </div>
      )}

      <PEResultsHeader rows={carriers} search={search} />
      <PEAIStrip />

      {/* Results + History side panel */}
      <div className="mt-4 flex gap-4 items-start">
        <div className="flex-1 min-w-0">
          <PEComparisonTable
            rows={carriers}
            search={search}
            loading={loading}
            dataSource={dataSource}
            cachedAt={fetchedAt}
            onOpenBreakdown={setQuoteCarrier}
          />
        </div>
        <aside className="shrink-0" style={{ width: 240 }}>
          <RateHistoryPanel onRestore={handleRestoreHistory} />
        </aside>
      </div>

      <PEQuoteDrawer carrier={quoteCarrier} search={search} onClose={() => setQuoteCarrier(null)} />
    </div>
  );
}
