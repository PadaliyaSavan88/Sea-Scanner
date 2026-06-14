/**
 * CRM leads store — reads and writes /data/leads.json
 * Mirrors lib/carriers/store.js exactly in structure.
 */

import fs   from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'leads.json');

const SEED_LEADS = [
  {
    id: 'f1a2b3c4-0001-0000-0000-000000000001',
    clientId: 'd1e2f3a4-0001-0000-0000-000000000001',
    title: 'INNSA → AEJEA · 40HQ',
    originCode: 'INNSA', originName: 'Nhava Sheva',
    destinationCode: 'AEJEA', destinationName: 'Jebel Ali',
    shipmentType: 'FCL', containerType: '40HQ', quantity: 2,
    incoterms: 'FOB', commodity: 'Industrial Chemicals', cargoWeight: '24000',
    status: 'new', source: 'direct', estimatedValue: '4800', currency: 'USD',
    expectedCloseDate: '2026-06-20', notes: 'Recurring monthly shipment.',
    createdAt: '2026-05-28T08:00:00.000Z', updatedAt: '2026-05-28T08:00:00.000Z',
  },
  {
    id: 'f1a2b3c4-0002-0000-0000-000000000002',
    clientId: 'd1e2f3a4-0002-0000-0000-000000000002',
    title: 'AEJEA → NLRTM · 20GP',
    originCode: 'AEJEA', originName: 'Jebel Ali',
    destinationCode: 'NLRTM', destinationName: 'Rotterdam',
    shipmentType: 'FCL', containerType: '20GP', quantity: 1,
    incoterms: 'CIF', commodity: 'Petrochemicals', cargoWeight: '18000',
    status: 'contacted', source: 'referral', estimatedValue: '2200', currency: 'USD',
    expectedCloseDate: '2026-06-15', notes: 'Client requested MSC or Maersk only.',
    createdAt: '2026-05-20T08:00:00.000Z', updatedAt: '2026-05-25T08:00:00.000Z',
  },
  {
    id: 'f1a2b3c4-0003-0000-0000-000000000003',
    clientId: 'd1e2f3a4-0003-0000-0000-000000000003',
    title: 'SGSIN → USNYC · 40HQ',
    originCode: 'SGSIN', originName: 'Singapore',
    destinationCode: 'USNYC', destinationName: 'New York',
    shipmentType: 'FCL', containerType: '40HQ', quantity: 3,
    incoterms: 'CFR', commodity: 'Apparel & Textiles', cargoWeight: '15000',
    status: 'quoted', source: 'website', estimatedValue: '9600', currency: 'USD',
    expectedCloseDate: '2026-06-10', notes: 'Quote sent 30 May. Awaiting approval.',
    createdAt: '2026-05-15T08:00:00.000Z', updatedAt: '2026-05-30T08:00:00.000Z',
  },
  {
    id: 'f1a2b3c4-0004-0000-0000-000000000004',
    clientId: 'd1e2f3a4-0004-0000-0000-000000000004',
    title: 'CNSHA → DEHAM · 40GP',
    originCode: 'CNSHA', originName: 'Shanghai',
    destinationCode: 'DEHAM', destinationName: 'Hamburg',
    shipmentType: 'FCL', containerType: '40GP', quantity: 1,
    incoterms: 'EXW', commodity: 'Consumer Electronics', cargoWeight: '12000',
    status: 'won', source: 'email', estimatedValue: '3100', currency: 'USD',
    expectedCloseDate: '2026-05-30', notes: 'Booking confirmed with CMA CGM.',
    createdAt: '2026-05-10T08:00:00.000Z', updatedAt: '2026-05-29T08:00:00.000Z',
  },
  {
    id: 'f1a2b3c4-0005-0000-0000-000000000005',
    clientId: 'd1e2f3a4-0005-0000-0000-000000000005',
    title: 'INMUN → AEJEA · 20GP',
    originCode: 'INMUN', originName: 'Mundra',
    destinationCode: 'AEJEA', destinationName: 'Jebel Ali',
    shipmentType: 'FCL', containerType: '20GP', quantity: 1,
    incoterms: 'FOB', commodity: 'Textiles', cargoWeight: '9000',
    status: 'lost', source: 'other', estimatedValue: '1400', currency: 'USD',
    expectedCloseDate: '2026-05-15', notes: 'Client went with competitor.',
    createdAt: '2026-05-01T08:00:00.000Z', updatedAt: '2026-05-15T08:00:00.000Z',
  },
];

function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_LEADS, null, 2), 'utf8');
  }
}

export function readAll() {
  try {
    ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.warn('[crm/leads-store] readAll failed:', err.message);
    return [];
  }
}

export function writeAll(arr) {
  try {
    ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (err) {
    console.warn('[crm/leads-store] writeAll failed:', err.message);
  }
}
