/**
 * CRM client-contacts store — reads and writes /data/client-contacts.json
 * Mirrors lib/carriers/store.js exactly in structure.
 */

import fs   from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'client-contacts.json');

const SEED_CONTACTS = [
  {
    id: 'e1f2a3b4-0001-0000-0000-000000000001',
    clientId: 'd1e2f3a4-0001-0000-0000-000000000001',
    name: 'Arjun Mehta', title: 'Logistics Head',
    mobile: '+91 98100 11111', whatsapp: '+91 98100 11111', email: 'arjun.mehta@alphachem.in',
    status: 'active', notes: 'Primary decision-maker. Prefers WhatsApp.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'e1f2a3b4-0002-0000-0000-000000000002',
    clientId: 'd1e2f3a4-0002-0000-0000-000000000002',
    name: 'Khalid Al-Rasheed', title: 'Export Manager',
    mobile: '+971 50 234 5678', whatsapp: '+971 50 234 5678', email: 'khalid@transcogulf.ae',
    status: 'active', notes: 'Handles all FCL bookings. Available Sun–Thu.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'e1f2a3b4-0003-0000-0000-000000000003',
    clientId: 'd1e2f3a4-0003-0000-0000-000000000003',
    name: 'Li Wei', title: 'Operations Director',
    mobile: '+65 8123 4567', whatsapp: '+65 8123 4567', email: 'li.wei@primemover.sg',
    status: 'active', notes: 'Coordinates all trans-shipment requests.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'e1f2a3b4-0004-0000-0000-000000000004',
    clientId: 'd1e2f3a4-0004-0000-0000-000000000004',
    name: 'Hans Mueller', title: 'Procurement Manager',
    mobile: '+49 30 1234 5678', whatsapp: '', email: 'h.mueller@bluestar-trading.de',
    status: 'active', notes: 'Email-only preferred. Hamburg, CET timezone.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'e1f2a3b4-0005-0000-0000-000000000005',
    clientId: 'd1e2f3a4-0005-0000-0000-000000000005',
    name: 'Vikram Patel', title: 'Managing Director',
    mobile: '+91 98200 99999', whatsapp: '+91 98200 99999', email: 'vikram@nexusnvocc.com',
    status: 'inactive', notes: 'Account on hold pending rate renewal.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
];

function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_CONTACTS, null, 2), 'utf8');
  }
}

export function readAll() {
  try {
    ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.warn('[crm/client-contacts-store] readAll failed:', err.message);
    return [];
  }
}

export function writeAll(arr) {
  try {
    ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (err) {
    console.warn('[crm/client-contacts-store] writeAll failed:', err.message);
  }
}
