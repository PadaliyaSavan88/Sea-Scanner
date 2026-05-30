/**
 * Normalizes SeaRates Logistics Explorer "rates" GraphQL response
 * into the PE_CARRIERS shape used throughout the Pricing Engine UI.
 *
 * Actual Rate type structure (confirmed from live API response):
 *   rate.general  → { totalPrice, totalCurrency, totalTransitTime,
 *                     validityFrom, validityTo, spot, spaceGuarantee,
 *                     individual, alternative, expired, indicative, queryShippingType }
 *   rate.points[] → { location, shippingType, provider, loads,
 *                     routeTariff, pointTariff, lumpsumTariff,
 *                     totalPrice, totalCurrency, transitTime }
 *
 * Note: provider & shippingType live on each POINT, not on the Rate root.
 * Note: loads[].unit returns human-readable strings like "40' High Cube"
 *       (not enum codes like HC40) — both variants are handled below.
 */

// Maps UI container codes → all equivalent unit codes/strings SeaRates may return in loads[]
// SeaRates API returns human-readable strings (e.g. "40' High Cube") in loads[].unit,
// not the GraphQL enum codes used in the request (HC40/ST20/ST40 etc.)
const CONTAINER_UNIT_MAP = {
  '20GP': ['ST20', '20GP', '20DC', '20ST', "20' STANDARD", "20' DRY", "20' GP", "20' GENERAL PURPOSE", '20 STANDARD', '20 DRY'],
  '40GP': ['ST40', '40GP', '40DC', '40ST', "40' STANDARD", "40' DRY", "40' GP", "40' GENERAL PURPOSE", '40 STANDARD', '40 DRY'],
  '40HQ': ['HC40', '40HC', '40HQ', '40HR', 'HC', "40' HIGH CUBE", "40' HC", "40 HIGH CUBE", "40'HC", "40'HIGH CUBE"],
  '45HC': ['HC45', '45HC', '45HR', '45HQ', "45' HIGH CUBE", "45' HC", "45 HIGH CUBE"],
};

// Keyword patterns to classify individual tariff line items into surcharge buckets
const SURCHARGE_PATTERNS = {
  baf:  ['BAF', 'BUNKER', 'BUC', 'FUEL SURCHARGE', 'EBS', 'LSS', 'LOW SULPHUR', 'FUEL ADJ'],
  caf:  ['CAF', 'CURRENCY ADJ', 'CUC', 'ECA', 'IMO SURCHARGE', 'CURRENCY SURCHARGE'],
  thc:  ['THC', 'TERMINAL HANDLING', 'PCS', 'OHC', 'DTHC', 'OTHC', 'PORT CHARGE', 'PORT HANDLING'],
  doc:  ['DOC', 'DOCUMENTATION', 'B/L FEE', 'BL FEE', 'BILL OF LADING', 'ADMIN FEE', 'HANDLING FEE'],
  isps: ['ISPS', 'SECURITY', 'SECU', 'AMS', 'ENS', 'AFR'],
  pss:  ['PSS', 'PEAK SEASON', 'GRI', 'GENERAL RATE INCREASE', 'EMERGENCY SURCHARGE', 'EIS'],
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function matchesSurcharge(tariff, patterns) {
  const name = (tariff.name || '').toUpperCase();
  const abbr = (tariff.abbr || '').toUpperCase();
  return patterns.some((p) => name.includes(p) || abbr.includes(p));
}

/** Collect all tariff line items across all route points */
function collectTariffs(points) {
  const all = [];
  for (const pt of (points || [])) {
    if (Array.isArray(pt.routeTariff))  all.push(...pt.routeTariff);
    if (Array.isArray(pt.pointTariff))  all.push(...pt.pointTariff);
    if (pt.lumpsumTariff?.price)        all.push(pt.lumpsumTariff);
  }
  return all;
}

/** Extract individual surcharge amounts; ocean = total − all surcharges */
function extractSurcharges(points, fallbackTotal) {
  const all = collectTariffs(points);

  const sum = (patterns) =>
    all
      .filter((t) => matchesSurcharge(t, patterns))
      .reduce((s, t) => s + (Number(t.price) || 0), 0);

  const baf  = Math.round(sum(SURCHARGE_PATTERNS.baf));
  const caf  = Math.round(sum(SURCHARGE_PATTERNS.caf));
  const thc  = Math.round(sum(SURCHARGE_PATTERNS.thc));
  const doc  = Math.round(sum(SURCHARGE_PATTERNS.doc));
  const isps = Math.round(sum(SURCHARGE_PATTERNS.isps));
  const pss  = Math.round(sum(SURCHARGE_PATTERNS.pss));

  const surchargeTotal = baf + caf + thc + doc + isps + pss;
  const allTotal       = all.reduce((s, t) => s + (Number(t.price) || 0), 0);

  // Prefer the sum of all tariff lines; fall back to API-level totalPrice
  const base  = allTotal > 0 ? allTotal : (fallbackTotal || 0);
  const ocean = Math.max(0, Math.round(base - surchargeTotal));

  return { ocean, baf, caf, thc, doc, isps, pss };
}

/** Derive a short SCAC-style code from a carrier name */
function deriveCode(provider) {
  const words = (provider || 'UNK').trim().split(/\s+/);
  if (words.length >= 3) return words.map((w) => w[0]).join('').slice(0, 3).toUpperCase();
  if (words.length === 2) return (words[0].slice(0, 2) + words[1][0]).toUpperCase();
  return (words[0] || 'UNK').slice(0, 3).toUpperCase();
}

function formatDateStr(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]}`;
}

function addDays(d, n) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

/**
 * Normalize one SeaRates Rate object (with general + points[]) → PE_CARRIERS row.
 * @param {Object} rate         Raw SeaRates rate object
 * @param {string} [toPortCode] Expected destination port code (e.g. "AEJEA") for T/S detection
 */
function normalizeRate(rate, toPortCode = null) {
  const general = rate.general || {};
  const points  = rate.points  || [];

  // provider lives on each point — use the first point that has one
  const providerPoint = points.find((p) => p.provider) || points[0] || {};
  const provider      = providerPoint.provider || 'Unknown Carrier';

  const totalPrice     = Number(general.totalPrice)     || 0;
  const totalTransit   = Number(general.totalTransitTime) || 0;
  const validityTo     = general.validityTo;
  const validityFrom   = general.validityFrom;
  const spot           = general.spot           || false;
  const spaceGuarantee = general.spaceGuarantee || false;

  const surcharges = extractSurcharges(points, totalPrice);

  // If surcharge breakdown found nothing, put the whole total into ocean freight
  if (surcharges.ocean === 0 && surcharges.baf === 0 && totalPrice > 0) {
    surcharges.ocean = Math.round(totalPrice);
  }

  // Transit: general level first, then sum from point transitTime objects.
  // Live API: transitTime.route holds the leg value; transitTime.rate is usually null.
  const transit =
    totalTransit ||
    points.reduce((s, p) => s + (p.transitTime?.route || p.transitTime?.rate || 0), 0) ||
    10;

  // ETD defaults to 2 days from today (SeaRates does not return actual sailing dates)
  const etdDate = addDays(new Date(), 2);
  const etaDate = addDays(etdDate, transit);
  const etd = `${MONTHS[etdDate.getMonth()]} ${String(etdDate.getDate()).padStart(2, '0')}`;
  const eta = `${MONTHS[etaDate.getMonth()]} ${String(etaDate.getDate()).padStart(2, '0')}`;

  // Route type detection:
  //   - Definite T/S: more than 2 points (origin → hub → destination)
  //   - 2-point: check if the last point's code matches the requested destination.
  //     If the last point is NOT the destination (e.g. Sohar for an AEJEA search),
  //     SeaRates is only showing the first leg (origin → T/S hub); the onward leg is implicit.
  //   Note: general.alternative is NOT a transshipment indicator — it means "alternative
  //         pricing option" (a different rate from the same carrier for the same lane).
  const lastPoint   = points[points.length - 1];
  const lastCode    = (lastPoint?.location?.code || '').toUpperCase();
  const destCode    = (toPortCode || '').toUpperCase();
  const isTransship = points.length > 2 || (points.length === 2 && destCode && lastCode && lastCode !== destCode);
  const tsPort      = isTransship ? (points[1]?.location?.name || '') : '';
  const route       = isTransship ? `T/S ${tsPort}`.trim() : 'Direct';

  const validityDisplay =
    formatDateStr(validityTo) ||
    formatDateStr(addDays(new Date(), 30).toISOString());

  return {
    code:     deriveCode(provider),
    name:     provider,
    ocean:    surcharges.ocean,
    baf:      surcharges.baf,
    caf:      surcharges.caf,
    thc:      surcharges.thc,
    doc:      surcharges.doc,
    isps:     surcharges.isps,
    pss:      surcharges.pss,
    transit,
    free:     14,
    validity: validityDisplay,
    etd,
    eta,
    vessel:   '—',
    voyage:   '—',
    cutoff:   '—',
    route,
    frequency:'—',
    rel:       85,
    badges:   [],
    // Internal metadata
    _spot:           spot,
    _spaceGuarantee: spaceGuarantee,
    _validityFrom:   validityFrom,
    _raw_total:      totalPrice,
  };
}

/**
 * normalizeRates — entry point.
 *
 * @param {Array}  ratesData   Raw array from SeaRates "rates" GraphQL response
 * @param {string} container   UI container code e.g. '40HQ', '20GP'
 * @param {string} [toPortCode] Destination port code for accurate T/S detection e.g. 'AEJEA'
 * @returns {Array}            PE_CARRIERS-shaped array ready for PEComparisonTable
 */
export function normalizeRates(ratesData = [], container = '40HQ', toPortCode = null) {
  const targetUnits = CONTAINER_UNIT_MAP[container] || ['HC40', '40HC', '40HQ'];

  // Filter to FCL: check shippingType on points (not on rate root)
  let fclRates = ratesData.filter((r) =>
    (r.points || []).some((p) => !p.shippingType || p.shippingType === 'FCL')
  );

  // Narrow by container type if loads data is present
  const containerFiltered = fclRates.filter((r) =>
    (r.points || []).some((p) =>
      (p.loads || []).some((l) => targetUnits.includes((l.unit || '').toUpperCase()))
    )
  );
  if (containerFiltered.length > 0) fclRates = containerFiltered;

  // Normalize and de-duplicate per carrier (keep cheapest row per provider)
  const seen = new Map();
  for (const rate of fclRates) {
    const normalized = normalizeRate(rate, toPortCode);
    const key        = normalized.name.trim().toLowerCase();
    const existing   = seen.get(key);
    if (!existing || normalized.ocean < existing.ocean) {
      seen.set(key, normalized);
    }
  }

  let carriers = [...seen.values()];
  if (carriers.length === 0) return carriers;

  // Assign badges based on price and transit
  const totals     = carriers.map((r) => r.ocean + r.baf + r.caf + r.thc + r.doc + r.isps + r.pss);
  const minTotal   = Math.min(...totals);
  const minTransit = Math.min(...carriers.map((r) => r.transit));

  carriers = carriers.map((r, i) => {
    const total  = totals[i];
    const badges = [];
    if (total === minTotal)                                  badges.push('cheapest');
    if (r.transit === minTransit && total !== minTotal)      badges.push('fastest');
    if (r.rel >= 90)                                         badges.push('reliable');
    return { ...r, badges };
  });

  // AI pick: best balanced carrier (direct + not purely cheapest)
  const aiCandidate =
    carriers.find((r) => r.route === 'Direct' && r.rel >= 88 && !r.badges.includes('cheapest')) ||
    carriers.find((r) => r.route === 'Direct') ||
    carriers[0];

  carriers = carriers.map((r) =>
    r.code === aiCandidate.code
      ? { ...r, badges: ['ai', ...r.badges.filter((b) => b !== 'ai')] }
      : r
  );

  return carriers;
}
