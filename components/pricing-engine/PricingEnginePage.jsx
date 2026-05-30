'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { PE_CARRIERS } from '@/lib/data/carriers';
import { PE_PORTS } from '@/lib/data/ports';
import PESearchHero from './PESearchHero';
import PEResultsHeader from './PEResultsHeader';
import PEAIStrip from './PEAIStrip';
import PEComparisonTable from './PEComparisonTable';
import PEAnalyticsRail from './PEAnalyticsRail';
import PEQuoteDrawer from './PEQuoteDrawer';

export default function PricingEnginePage() {
  const [search, setSearch] = useState({
    origin:      PE_PORTS[0],
    destination: PE_PORTS[4],
    container:   '40HQ',
    incoterm:    'FOB',
    shipType:    'FCL',
  });
  const [quoteCarrier, setQuoteCarrier] = useState(null);

  // Live carrier data — starts with mock/static carriers, replaced on each search
  const [carriers,    setCarriers]   = useState(PE_CARRIERS);
  const [loading,     setLoading]    = useState(false);
  const [error,       setError]      = useState(null);
  const [dataSource,  setDataSource] = useState(null);  // 'live' | 'cache' | 'mock' | null
  const [cachedAt,    setCachedAt]   = useState(null);  // ISO string when served from cache

  async function handleSearch({ container, shipType }) {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/searates/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from:      search.origin.code,
          to:        search.destination.code,
          container: container || search.container,
          shipType:  shipType  || search.shipType,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || `API error ${res.status}`);
      }

      if (!data.carriers?.length) {
        setError(data.error || 'No rates found for this lane. Try a different origin, destination, or date.');
        // Keep the existing carriers visible
      } else {
        setCarriers(data.carriers);
        setDataSource(data.source || null);
        setCachedAt(data.cachedAt || null);
        if (data.warning) setError(data.warning); // non-fatal warning (e.g. cache fallback)
      }
    } catch (err) {
      console.error('[PricingEnginePage] search error:', err);
      setError(err.message || 'Failed to fetch rates. Please try again.');
    } finally {
      setLoading(false);
    }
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

      <PEResultsHeader rows={carriers} search={search} />
      <PEAIStrip />

      <div className="grid grid-cols-12 gap-4 mt-4">
        <div className="col-span-12 xl:col-span-9 min-w-0">
          <PEComparisonTable
            rows={carriers}
            search={search}
            loading={loading}
            dataSource={dataSource}
            cachedAt={cachedAt}
            onOpenBreakdown={setQuoteCarrier}
          />
        </div>
        <aside className="col-span-12 xl:col-span-3">
          <PEAnalyticsRail />
        </aside>
      </div>

      <PEQuoteDrawer carrier={quoteCarrier} onClose={() => setQuoteCarrier(null)} />
    </div>
  );
}
