/**
 * Mock SeaRates "rates" GraphQL response.
 * Matches the ACTUAL Rate type shape confirmed from live schema:
 *   rate.general  → summary fields (totalPrice, transitTime, validity, flags…)
 *   rate.points[] → per-leg data including provider, shippingType, tariffs, loads
 *
 * Used when SEARATES_MOCK=true in .env.local
 */

function makeRate({ provider, totalPrice, transitTime, validityTo, spot = true, spaceGuarantee = false, legs }) {
  return {
    general: {
      shipmentId:       null,
      validityFrom:     '2026-05-29',
      validityTo,
      individual:       false,
      totalPrice,
      totalCurrency:    'USD',
      totalTransitTime: transitTime,
      alternative:      false,
      expired:          false,
      spaceGuarantee,
      spot,
      indicative:       false,
      queryShippingType:'FCL',
    },
    points: legs,
  };
}

export function getMockRates() {
  return [
    makeRate({
      provider: 'MSC Mediterranean', totalPrice: 2154, transitTime: 9,
      validityTo: '2026-06-30',
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'MSC Mediterranean',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1550, currency: 'USD' }],
          pointTariff: [
            { name: 'Terminal Handling Charge', abbr: 'THC',  price: 155, currency: 'USD' },
            { name: 'ISPS Security',            abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'Documentation Fee',        abbr: 'DOC',  price: 80,  currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1799, totalCurrency: 'USD',
          transitTime: { rate: 9, port: 0, route: 9 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'MSC Mediterranean',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'Bunker Adjustment Factor',   abbr: 'BAF', price: 235, currency: 'USD' },
            { name: 'Currency Adjustment Factor', abbr: 'CAF', price: 60,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'Destination THC', abbr: 'DTHC', price: 145, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 440, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'Maersk Line', totalPrice: 2290, transitTime: 8,
      validityTo: '2026-06-28', spaceGuarantee: true,
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'Maersk Line',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1700, currency: 'USD' }],
          pointTariff: [
            { name: 'Terminal Handling Charge', abbr: 'THC',  price: 160, currency: 'USD' },
            { name: 'ISPS Security',            abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'Documentation',            abbr: 'DOC',  price: 75,  currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1949, totalCurrency: 'USD',
          transitTime: { rate: 8, port: 0, route: 8 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'Maersk Line',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'BAF', abbr: 'BAF', price: 220, currency: 'USD' },
            { name: 'CAF', abbr: 'CAF', price: 65,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'THC Destination', abbr: 'THC', price: 145, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 430, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'COSCO Shipping', totalPrice: 2015, transitTime: 11,
      validityTo: '2026-07-05',
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'COSCO Shipping',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1430, currency: 'USD' }],
          pointTariff: [
            { name: 'Terminal Handling Charge', abbr: 'THC',  price: 150, currency: 'USD' },
            { name: 'ISPS',                     abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'B/L Fee',                  abbr: 'BL FEE', price: 70, currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1664, totalCurrency: 'USD',
          transitTime: { rate: 9, port: 0, route: 9 },
        },
        {
          location: { name: 'Colombo', code: 'LKCMB', country: 'Sri Lanka', lat: 6.93, lng: 79.85 },
          shippingType: 'FCL', provider: 'COSCO Shipping',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [], pointTariff: [], lumpsumTariff: null,
          totalPrice: 0, totalCurrency: 'USD',
          transitTime: { rate: 2, port: 1, route: 2 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'COSCO Shipping',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'Bunker Surcharge',       abbr: 'BAF', price: 210, currency: 'USD' },
            { name: 'Currency Adj Factor',    abbr: 'CAF', price: 55,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'DTHC', abbr: 'DTHC', price: 140, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 405, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'Evergreen Line', totalPrice: 2088, transitTime: 10,
      validityTo: '2026-07-10',
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'Evergreen Line',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1490, currency: 'USD' }],
          pointTariff: [
            { name: 'Origin THC',   abbr: 'OTHC', price: 150, currency: 'USD' },
            { name: 'ISPS Security',abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'Documentation Fee', abbr: 'DOC', price: 80, currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1734, totalCurrency: 'USD',
          transitTime: { rate: 10, port: 0, route: 10 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'Evergreen Line',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'BAF', abbr: 'BAF', price: 230, currency: 'USD' },
            { name: 'CAF', abbr: 'CAF', price: 60,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'Destination THC', abbr: 'DTHC', price: 140, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 430, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'ONE Ocean Network Express', totalPrice: 2195, transitTime: 9,
      validityTo: '2026-06-20',
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'ONE Ocean Network Express',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1590, currency: 'USD' }],
          pointTariff: [
            { name: 'Terminal Handling Charge', abbr: 'THC',  price: 160, currency: 'USD' },
            { name: 'ISPS',                     abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'Documentation',            abbr: 'DOC',  price: 75,  currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1839, totalCurrency: 'USD',
          transitTime: { rate: 9, port: 0, route: 9 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'ONE Ocean Network Express',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'Bunker Adjustment Factor',   abbr: 'BAF', price: 225, currency: 'USD' },
            { name: 'Currency Adjustment Factor', abbr: 'CAF', price: 62,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'Destination THC', abbr: 'DTHC', price: 145, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 432, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'ZIM Integrated Shipping', totalPrice: 2320, transitTime: 8,
      validityTo: '2026-06-25',
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'ZIM Integrated Shipping',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1710, currency: 'USD' }],
          pointTariff: [
            { name: 'THC Origin',   abbr: 'THC',  price: 165, currency: 'USD' },
            { name: 'ISPS',         abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'B/L Handling', abbr: 'DOC',  price: 80,  currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1969, totalCurrency: 'USD',
          transitTime: { rate: 8, port: 0, route: 8 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'ZIM Integrated Shipping',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'BAF', abbr: 'BAF', price: 240, currency: 'USD' },
            { name: 'CAF', abbr: 'CAF', price: 65,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'Destination THC', abbr: 'DTHC', price: 150, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 455, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'HMM Hyundai', totalPrice: 2060, transitTime: 10,
      validityTo: '2026-07-15',
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'HMM Hyundai',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1460, currency: 'USD' }],
          pointTariff: [
            { name: 'Terminal Handling Charge', abbr: 'THC',  price: 150, currency: 'USD' },
            { name: 'ISPS Security',            abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'Documentation Fee',        abbr: 'DOC',  price: 75,  currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1699, totalCurrency: 'USD',
          transitTime: { rate: 10, port: 0, route: 10 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'HMM Hyundai',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'Bunker Adjustment Factor',   abbr: 'BAF', price: 215, currency: 'USD' },
            { name: 'Currency Adjustment Factor', abbr: 'CAF', price: 58,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'THC Destination', abbr: 'THC', price: 135, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 408, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),

    makeRate({
      provider: 'Yang Ming Marine', totalPrice: 2140, transitTime: 9,
      validityTo: '2026-07-01', spot: false,
      legs: [
        {
          location: { name: 'Nhava Sheva', code: 'INNSA', country: 'India', lat: 18.94, lng: 72.95 },
          shippingType: 'FCL', provider: 'Yang Ming Marine',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [{ name: 'Ocean Freight', abbr: 'OF', price: 1530, currency: 'USD' }],
          pointTariff: [
            { name: 'Origin THC',    abbr: 'OTHC', price: 150, currency: 'USD' },
            { name: 'ISPS',          abbr: 'ISPS', price: 14,  currency: 'USD' },
            { name: 'Documentation', abbr: 'DOC',  price: 75,  currency: 'USD' },
          ],
          lumpsumTariff: null, totalPrice: 1769, totalCurrency: 'USD',
          transitTime: { rate: 9, port: 0, route: 9 },
        },
        {
          location: { name: 'Jebel Ali', code: 'AEJEA', country: 'UAE', lat: 24.98, lng: 55.06 },
          shippingType: 'FCL', provider: 'Yang Ming Marine',
          loads: [{ unit: 'HC40', amount: 1, type: 'FCL' }],
          routeTariff: [
            { name: 'BAF', abbr: 'BAF', price: 228, currency: 'USD' },
            { name: 'CAF', abbr: 'CAF', price: 58,  currency: 'USD' },
          ],
          pointTariff: [{ name: 'Destination THC', abbr: 'DTHC', price: 140, currency: 'USD' }],
          lumpsumTariff: null, totalPrice: 426, totalCurrency: 'USD',
          transitTime: null,
        },
      ],
    }),
  ];
}
