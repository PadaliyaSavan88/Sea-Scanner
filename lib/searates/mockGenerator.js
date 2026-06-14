/**
 * Seeded deterministic mock rate generator.
 *
 * Rules agreed:
 *  - Same from/to/container always → same rates (seeded PRNG, consistent per session)
 *  - Lane-aware base pricing (short-haul Gulf vs long-haul Europe vs trans-Pacific)
 *  - 5–8 carriers per lane (realistic subset, not all 8 every time)
 *  - Realistic transit bands per route distance
 *  - Mix: ~1–2 lumpsum carriers, rest itemised (OF + BAF + CAF + THC + ISPS + DOC)
 */

// ── Seeded PRNG (Mulberry32) ────────────────────────────────────────────────
function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// FNV-1a hash → seed
function hashCode(str) {
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  }
  return h;
}

// ── Port registry (mirrors PE_PORTS) ────────────────────────────────────────
const PORT_DATA = {
  INNSA: { name: 'Nhava Sheva', country: 'India',       lat: 18.94, lng:  72.95 },
  INMUN: { name: 'Mundra',      country: 'India',       lat: 22.83, lng:  69.71 },
  INMAA: { name: 'Chennai',     country: 'India',       lat: 13.08, lng:  80.30 },
  INPAV: { name: 'Pipavav',     country: 'India',       lat: 20.91, lng:  71.51 },
  AEJEA: { name: 'Jebel Ali',   country: 'UAE',         lat: 24.98, lng:  55.06 },
  NLRTM: { name: 'Rotterdam',   country: 'Netherlands', lat: 51.95, lng:   4.48 },
  SGSIN: { name: 'Singapore',   country: 'Singapore',   lat:  1.29, lng: 103.85 },
  USNYC: { name: 'New York',    country: 'USA',         lat: 40.71, lng: -74.07 },
  CNSHA: { name: 'Shanghai',    country: 'China',       lat: 31.23, lng: 121.50 },
  DEHAM: { name: 'Hamburg',     country: 'Germany',     lat: 53.55, lng:   9.94 },
};

// ── Haversine distance ───────────────────────────────────────────────────────
function haversineKm(lat1, lng1, lat2, lng2) {
  const R    = 6371;
  const toR  = (x) => (x * Math.PI) / 180;
  const dLat = toR(lat2 - lat1);
  const dLng = toR(lng2 - lng1);
  const a    =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toR(lat1)) * Math.cos(toR(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── Lane config: OF base range (USD, per 40HQ) + transit days ───────────────
function getLaneConfig(km) {
  if (km <  2500) return { ofRange: [ 700, 1300], transitRange: [ 5, 10] }; // Gulf / intra-India
  if (km <  5000) return { ofRange: [1100, 1800], transitRange: [ 9, 16] }; // India–Singapore, India–China
  if (km < 11000) return { ofRange: [1700, 2700], transitRange: [18, 28] }; // India/SEA–Europe
  return              { ofRange: [2500, 4200], transitRange: [22, 35] }; // Trans-Pacific / India–US
}

// ── Carrier pool with personality ────────────────────────────────────────────
// speedBias  > 0 → tends faster;  priceBias  > 0 → tends pricier
const CARRIERS = [
  { name: 'MSC Mediterranean',         speedBias:  0.00, priceBias:  0.00, spaceGuar: 0.10 },
  { name: 'Maersk Line',               speedBias:  0.18, priceBias:  0.10, spaceGuar: 0.60 },
  { name: 'COSCO Shipping',            speedBias: -0.15, priceBias: -0.08, spaceGuar: 0.05 },
  { name: 'Evergreen Line',            speedBias: -0.10, priceBias: -0.04, spaceGuar: 0.05 },
  { name: 'ONE Ocean Network Express', speedBias:  0.05, priceBias:  0.02, spaceGuar: 0.10 },
  { name: 'ZIM Integrated Shipping',   speedBias:  0.15, priceBias:  0.12, spaceGuar: 0.20 },
  { name: 'HMM Hyundai',              speedBias: -0.12, priceBias: -0.06, spaceGuar: 0.05 },
  { name: 'Yang Ming Marine',          speedBias: -0.05, priceBias: -0.02, spaceGuar: 0.08 },
];

// ── Container multipliers (base = 40HQ = 1.0) ────────────────────────────────
const CONTAINER_MULT = { '20GP': 0.65, '40GP': 0.85, '40HQ': 1.00, '45HC': 1.12 };

// SeaRates unit codes used in loads[].unit (must match CONTAINER_UNIT_MAP in normalize.js)
const CONTAINER_UNIT = { '20GP': 'ST20', '40GP': 'ST40', '40HQ': 'HC40', '45HC': 'HC45' };

// ── Port-level THC baselines ─────────────────────────────────────────────────
const ORIGIN_THC_BASE = {
  INNSA: 155, INMUN: 140, INMAA: 148, INPAV: 130,
  AEJEA: 165, NLRTM: 205, SGSIN: 178, USNYC: 265, CNSHA: 172, DEHAM: 198,
};
const DEST_THC_BASE = {
  INNSA: 150, INMUN: 135, INMAA: 145, INPAV: 128,
  AEJEA: 148, NLRTM: 200, SGSIN: 175, USNYC: 258, CNSHA: 168, DEHAM: 193,
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function rInt(rng, min, max) {
  return Math.round(min + rng() * (max - min));
}

function validityDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

// ── Main generator ────────────────────────────────────────────────────────────
export function generateMockRates(from = 'INNSA', to = 'AEJEA', container = '40HQ') {
  const seed = hashCode(`${from}::${to}::${container}`);
  const rng  = mulberry32(seed);

  const fromPort = PORT_DATA[from] ?? PORT_DATA['INNSA'];
  const toPort   = PORT_DATA[to]   ?? PORT_DATA['AEJEA'];
  const km       = haversineKm(fromPort.lat, fromPort.lng, toPort.lat, toPort.lng);
  const lane     = getLaneConfig(km);
  const unit     = CONTAINER_UNIT[container]  ?? 'HC40';
  const cMult    = CONTAINER_MULT[container]  ?? 1.0;
  const today    = new Date().toISOString().slice(0, 10);

  // Shuffle carriers deterministically, pick 5–8
  const count    = rInt(rng, 5, 8);
  const shuffled = [...CARRIERS].sort(() => rng() - 0.5).slice(0, count);

  // First 1–2 of the shuffled set show as lumpsum
  const lumpsumCount = rInt(rng, 1, 2);
  const lumpsumSet   = new Set(shuffled.slice(0, lumpsumCount).map((c) => c.name));

  return shuffled.map((carrier) => {
    const isLumpsum = lumpsumSet.has(carrier.name);

    // ── Ocean freight ──────────────────────────────────────────────────────
    const [ofMin, ofMax] = lane.ofRange;
    const ofBase = rInt(rng, ofMin, ofMax);
    // Apply container multiplier, carrier price bias, and ±8% random noise
    const of = Math.round(ofBase * cMult * (1 + carrier.priceBias) * (0.92 + rng() * 0.16));

    // ── Surcharges ─────────────────────────────────────────────────────────
    const baf  = Math.round(of * (0.10 + rng() * 0.05));        // 10–15% of OF
    const caf  = Math.round(of * (0.030 + rng() * 0.025));      // 3–5.5%
    const isps = rInt(rng, 12, 16);
    const doc  = rInt(rng, 60, 90);
    const oTHC = Math.round((ORIGIN_THC_BASE[from] ?? 155) * (0.90 + rng() * 0.20));
    const dTHC = Math.round((DEST_THC_BASE[to]     ?? 145) * (0.90 + rng() * 0.20));

    // ── Transit time ───────────────────────────────────────────────────────
    const [tMin, tMax] = lane.transitRange;
    // Faster carriers shorten transit; slower carriers extend it
    const tBase   = rInt(rng, tMin, tMax);
    const transit = Math.max(3, Math.round(tBase * (1 - carrier.speedBias * 0.12)));

    // ── Validity ───────────────────────────────────────────────────────────
    const validityTo = validityDate(rInt(rng, 10, 35));

    // ── Space guarantee (carrier-personality weighted) ─────────────────────
    const spaceGuarantee = rng() < carrier.spaceGuar;

    // ── Build leg stubs ────────────────────────────────────────────────────
    const fromLeg = {
      location:     { name: fromPort.name, code: from, country: fromPort.country, lat: fromPort.lat, lng: fromPort.lng },
      shippingType: 'FCL',
      provider:     carrier.name,
      loads:        [{ unit, amount: 1, type: 'FCL' }],
      transitTime:  { rate: transit, port: 0, route: transit },
    };

    const toLeg = {
      location:     { name: toPort.name, code: to, country: toPort.country, lat: toPort.lat, lng: toPort.lng },
      shippingType: 'FCL',
      provider:     carrier.name,
      loads:        [{ unit, amount: 1, type: 'FCL' }],
      routeTariff:  [],
      pointTariff:  [],
      lumpsumTariff: null,
      totalPrice:   0,
      totalCurrency: 'USD',
      transitTime:  null,
    };

    // ── Lumpsum: single all-in charge, no breakdown ────────────────────────
    if (isLumpsum) {
      const allin = of + baf + caf + isps + doc + oTHC + dTHC;
      return {
        general: {
          shipmentId: null, validityFrom: today, validityTo,
          individual: false, totalPrice: allin, totalCurrency: 'USD',
          totalTransitTime: transit, alternative: false, expired: false,
          spaceGuarantee, spot: true, indicative: true, queryShippingType: 'FCL',
        },
        points: [
          {
            ...fromLeg,
            routeTariff:   [],
            pointTariff:   [{ name: 'All-in Rate (lumpsum)', abbr: 'AIR', price: allin, currency: 'USD' }],
            lumpsumTariff: null,
            totalPrice:    allin,
            totalCurrency: 'USD',
          },
          toLeg,
        ],
      };
    }

    // ── Itemised: full surcharge breakdown ─────────────────────────────────
    const originTotal = of + oTHC + isps + doc;
    const destTotal   = baf + caf + dTHC;
    const totalPrice  = originTotal + destTotal;

    return {
      general: {
        shipmentId: null, validityFrom: today, validityTo,
        individual: false, totalPrice, totalCurrency: 'USD',
        totalTransitTime: transit, alternative: false, expired: false,
        spaceGuarantee, spot: rng() > 0.08, indicative: false, queryShippingType: 'FCL',
      },
      points: [
        {
          ...fromLeg,
          routeTariff:   [{ name: 'Ocean Freight', abbr: 'OF', price: of, currency: 'USD' }],
          pointTariff:   [
            { name: 'Terminal Handling Charge', abbr: 'THC',  price: oTHC, currency: 'USD' },
            { name: 'ISPS Security',            abbr: 'ISPS', price: isps, currency: 'USD' },
            { name: 'Documentation Fee',        abbr: 'DOC',  price: doc,  currency: 'USD' },
          ],
          lumpsumTariff: null,
          totalPrice:    originTotal,
          totalCurrency: 'USD',
        },
        {
          ...toLeg,
          routeTariff: [
            { name: 'Bunker Adjustment Factor',   abbr: 'BAF', price: baf, currency: 'USD' },
            { name: 'Currency Adjustment Factor', abbr: 'CAF', price: caf, currency: 'USD' },
          ],
          pointTariff:  [{ name: 'Destination THC', abbr: 'DTHC', price: dTHC, currency: 'USD' }],
          totalPrice:   destTotal,
          totalCurrency: 'USD',
        },
      ],
    };
  });
}
