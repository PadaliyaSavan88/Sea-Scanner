/**
 * POST /api/searates/rates
 *
 * Calls the SeaRates Logistics Explorer GraphQL endpoint and returns
 * normalised FCL carrier rows in the PE_CARRIERS shape.
 *
 * Request body:
 *   { from: "INNSA", to: "AEJEA", container: "40HQ" }
 *
 * Response:
 *   { carriers: PE_CARRIERS[], source: "live" | "cache" | "mock", count, cachedAt? }
 *
 * ─── Env vars (.env.local) ────────────────────────────────────────────────────
 *   SEARATES_BEARER_TOKEN    Bearer JWT from SeaRates (used directly, no exchange)
 *   SEARATES_MOCK=true       Return built-in mock data — skips API and cache
 *   SEARATES_USE_CACHE=true  Serve from /cache/searates/*.json — skips live API
 *                            (auto-falls back to cache if live call fails)
 *
 * ─── Cache behaviour ──────────────────────────────────────────────────────────
 *   Every successful live API response is automatically saved to
 *   /cache/searates/{FROM}-{TO}-{CONTAINER}.json so it can be replayed later.
 */

import { NextResponse } from 'next/server';
import { getToken }       from '@/lib/searates/auth';
import { normalizeRates } from '@/lib/searates/normalize';
import { PE_PORTS }       from '@/lib/data/ports';
import { readCache, writeCache, cacheExists } from '@/lib/searates/cache';
import { requireSession, ORG_ROLES } from '../../lib/session';
import { backendFetchAs } from '@/lib/backend';

async function trackSearch(orgToken) {
  if (!orgToken) return;
  try {
    await backendFetchAs('/usage/track', orgToken, {
      method: 'POST',
      body: JSON.stringify({ event: 'api_search' }),
    });
  } catch { /* non-critical */ }
}

const GQL_ENDPOINT = 'https://rates.searates.com/graphql';

// SeaRates container enum codes → mapped from our UI codes
const CONTAINER_CODE_MAP = {
  '20GP': 'ST20',
  '40GP': 'ST40',
  '40HQ': 'HC40',
  '45HC': 'HC45',
};

// Schema notes (confirmed from live errors):
//   - field:     "rates" (not getRates)
//   - container: ContainerTypes (plural)
//   - ShippingType is NOT an input type → must be inline enum literal (FCL)
//   - currency:  String e.g. "USD" (not Boolean)
//   - Rate type has a "general" sub-object for summary fields; "provider" and
//     "shippingType" live on each point in the points[] array, not on Rate itself
const GQL_QUERY = `
  query GetRates(
    $container: ContainerTypes
    $coordinatesFrom: [Float]
    $coordinatesTo: [Float]
    $date: Date
    $currency: String
  ) {
    rates(
      shippingType: FCL
      container: $container
      coordinatesFrom: $coordinatesFrom
      coordinatesTo: $coordinatesTo
      date: $date
      currency: $currency
    ) {
      general {
        shipmentId
        validityFrom
        validityTo
        individual
        totalPrice
        totalCurrency
        totalTransitTime
        alternative
        expired
        spaceGuarantee
        spot
        indicative
        queryShippingType
      }
      points {
        location { name code country lat lng }
        shippingType
        provider
        loads { unit amount type }
        routeTariff { name abbr price currency }
        pointTariff { name abbr price currency }
        lumpsumTariff { name abbr price currency }
        totalPrice
        totalCurrency
        transitTime { rate port route }
      }
    }
  }
`;

export async function POST(request) {
  try {
    const session = await requireSession(ORG_ROLES);
    const body = await request.json();
    const { from, to, container = '40HQ' } = body;

    if (!from || !to) {
      return NextResponse.json({ error: 'from and to port codes are required' }, { status: 400 });
    }

    // ── 1. Built-in mock (dev shortcut, ignores cache entirely) ───────────────
    if (process.env.SEARATES_MOCK === 'true') {
      const { getMockRates } = await import('@/lib/searates/mock');
      const carriers = normalizeRates(getMockRates(from, to, container), container, to);
      trackSearch(session.backendToken);
      return NextResponse.json({ carriers, source: 'mock', count: carriers.length });
    }

    // ── 2. Cache-only mode (trial expired / demo) ─────────────────────────────
    if (process.env.SEARATES_USE_CACHE === 'true') {
      const cached = readCache(from, to, container);
      if (cached) {
        const carriers = normalizeRates(cached.rates, container, to);
        trackSearch(session.backendToken);
        return NextResponse.json({
          carriers,
          source:   'cache',
          count:    carriers.length,
          cachedAt: cached.cachedAt,
        });
      }
      // No cache file found — tell the client clearly
      return NextResponse.json(
        {
          error:   'No cached response found for this lane.',
          hint:    `Make one live search first (SEARATES_USE_CACHE=false) to save: cache/searates/${from}-${to}-${container}.json`.toUpperCase(),
          carriers: [],
          source:  'cache',
          count:   0,
        },
        { status: 404 }
      );
    }

    // ── 3. Live API call ───────────────────────────────────────────────────────
    const fromPort = PE_PORTS.find((p) => p.code === from);
    const toPort   = PE_PORTS.find((p) => p.code === to);

    if (!fromPort || !toPort) {
      return NextResponse.json(
        { error: `Unknown port code: ${!fromPort ? from : to}` },
        { status: 400 }
      );
    }

    const searatesContainer = CONTAINER_CODE_MAP[container] ?? 'HC40';
    const token             = getToken();
    const searchDate        = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    let rates = null;

    try {
      const gqlRes = await fetch(GQL_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: GQL_QUERY,
          variables: {
            container:       searatesContainer,
            coordinatesFrom: [fromPort.lat, fromPort.lng],
            coordinatesTo:   [toPort.lat,   toPort.lng],
            date:            searchDate,
            currency:        'USD',
          },
        }),
        cache: 'no-store',
      });

      if (!gqlRes.ok) {
        const detail = await gqlRes.text().catch(() => '');
        throw new Error(`SeaRates returned HTTP ${gqlRes.status}: ${detail}`);
      }

      const gqlData = await gqlRes.json();

      if (gqlData.errors?.length) {
        throw new Error(`SeaRates GraphQL error: ${JSON.stringify(gqlData.errors)}`);
      }

      rates = gqlData?.data?.rates ?? [];

    } catch (liveErr) {
      console.error('[searates/rates] Live call failed:', liveErr.message);

      // ── Automatic fallback: try cache if live call fails ───────────────────
      const cached = readCache(from, to, container);
      if (cached) {
        console.warn('[searates/rates] Falling back to cache for', from, to, container);
        const carriers = normalizeRates(cached.rates, container, to);
        return NextResponse.json({
          carriers,
          source:   'cache',
          count:    carriers.length,
          cachedAt: cached.cachedAt,
          warning:  'Live API call failed — serving cached response.',
        });
      }

      // No cache and live failed — surface the error
      return NextResponse.json({ error: liveErr.message }, { status: 502 });
    }

    // ── Save to cache for future demo use ─────────────────────────────────────
    writeCache(from, to, container, rates);

    const carriers = normalizeRates(rates, container, to);
    trackSearch(session.backendToken);
    return NextResponse.json({ carriers, source: 'live', count: carriers.length });

  } catch (err) {
    console.error('[searates/rates] Unhandled error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
