/**
 * Carrier agents store — reads and writes /data/carrier-agents.json
 * Mirrors lib/carriers/store.js exactly in structure.
 */

import fs   from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'carrier-agents.json');

const SEED_AGENTS = [
  {
    id: 'a1b2c3d4-0001-0000-0000-000000000001',
    carrierId: 'c1a2b3c4-0001-0000-0000-000000000001',
    name: 'Priya Nair', title: 'Account Manager',
    mobile: '+65 9123 4567', whatsapp: '+65 9123 4567', email: 'priya.nair@maersk.com',
    tradelanes: ['Asia-Middle East', 'Asia-Europe'], status: 'active',
    notes: 'Best reached on WhatsApp for urgent queries.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0002-0000-0000-000000000002',
    carrierId: 'c1a2b3c4-0002-0000-0000-000000000002',
    name: 'Rahul Sharma', title: 'Regional Sales',
    mobile: '+91 98200 11234', whatsapp: '+91 98200 11234', email: 'rahul.sharma@msc.com',
    tradelanes: ['Asia-Middle East', 'Trans-Pacific'], status: 'active',
    notes: 'Weekly rate review call every Tuesday 10am SGT.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0003-0000-0000-000000000003',
    carrierId: 'c1a2b3c4-0003-0000-0000-000000000003',
    name: 'Ji-ho Choi', title: 'Trade Manager',
    mobile: '+82 10 5678 9012', whatsapp: '', email: 'jiho.choi@hmm21.com',
    tradelanes: ['Asia-Middle East', 'Asia-Europe'], status: 'active',
    notes: 'Send RFQ 72h before sailing cut-off. Email preferred.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0004-0000-0000-000000000004',
    carrierId: 'c1a2b3c4-0004-0000-0000-000000000004',
    name: 'Sophie Laurent', title: 'Pricing Analyst',
    mobile: '+33 6 12 34 56 78', whatsapp: '+33 6 12 34 56 78', email: 'sophie.laurent@cma-cgm.com',
    tradelanes: ['Asia-Middle East', 'Asia-Europe', 'Trans-Atlantic'], status: 'active',
    notes: 'Ask about COSCO Alliance slots for Asia-Europe.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0005-0000-0000-000000000005',
    carrierId: 'c1a2b3c4-0005-0000-0000-000000000005',
    name: 'Chen Wei', title: 'Sales Executive',
    mobile: '+886 2 2505 7688', whatsapp: '', email: 'chen.wei@evergreen-marine.com',
    tradelanes: ['Trans-Pacific', 'Asia-Middle East'], status: 'inactive',
    notes: 'Contract under renewal — hold off on rate requests.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
];

function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_AGENTS, null, 2), 'utf8');
  }
}

export function readAll() {
  try {
    ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.warn('[carriers/agents-store] readAll failed:', err.message);
    return [];
  }
}

export function writeAll(arr) {
  try {
    ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (err) {
    console.warn('[carriers/agents-store] writeAll failed:', err.message);
  }
}
