/**
 * CRM clients store — reads and writes /data/clients.json
 * Mirrors lib/carriers/store.js exactly in structure.
 */

import fs   from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'clients.json');

const SEED_CLIENTS = [
  {
    id: 'd1e2f3a4-0001-0000-0000-000000000001',
    name: 'Alphachem Industries', type: 'Importer', country: 'India', status: 'active',
    website: 'alphachem.in', notes: 'Primary importer of industrial chemicals.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'd1e2f3a4-0002-0000-0000-000000000002',
    name: 'Transco Gulf', type: 'Exporter', country: 'UAE', status: 'active',
    website: 'transcogulf.ae', notes: 'Exports petrochemicals from Jebel Ali to Europe.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'd1e2f3a4-0003-0000-0000-000000000003',
    name: 'PrimeMover Logistics', type: 'Freight Forwarder', country: 'Singapore', status: 'active',
    website: 'primemover.sg', notes: 'Singapore-based FF. Trans-shipment via SGSIN hub.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'd1e2f3a4-0004-0000-0000-000000000004',
    name: 'BlueStar Trading', type: 'Importer', country: 'Germany', status: 'active',
    website: 'bluestar-trading.de', notes: 'Imports consumer electronics into Hamburg.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
  {
    id: 'd1e2f3a4-0005-0000-0000-000000000005',
    name: 'Nexus NVOCC', type: 'NVOCC', country: 'India', status: 'inactive',
    website: '', notes: 'Account under review — pending rate agreement renewal.',
    createdAt: '2025-02-01T08:00:00.000Z', updatedAt: '2025-02-01T08:00:00.000Z',
  },
];

function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_CLIENTS, null, 2), 'utf8');
  }
}

export function readAll() {
  try {
    ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.warn('[crm/clients-store] readAll failed:', err.message);
    return [];
  }
}

export function writeAll(arr) {
  try {
    ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (err) {
    console.warn('[crm/clients-store] writeAll failed:', err.message);
  }
}
