/**
 * Carrier data store — reads and writes /data/carriers.json
 *
 * Mirrors lib/searates/cache.js in structure.
 * If the file doesn't exist on first run, it is auto-created with SEED_CARRIERS
 * so the module works immediately after a fresh clone.
 */

import fs   from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'carriers.json');

const SEED_CARRIERS = [
  {
    id: 'c1a2b3c4-0001-0000-0000-000000000001',
    name: 'Maersk', scac: 'MAEU', type: 'api', apiSource: 'searates', status: 'active',
    services: ['FCL', 'LCL'], tradelanes: ['Asia-Middle East', 'Asia-Europe'],
    notes: 'Primary carrier for INNSA-AEJEA. Auto-rate via SeaRates API.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'c1a2b3c4-0002-0000-0000-000000000002',
    name: 'MSC', scac: 'MSCU', type: 'api', apiSource: 'searates', status: 'active',
    services: ['FCL'], tradelanes: ['Asia-Middle East', 'Trans-Pacific'],
    notes: 'Good T/S options via Port Klang. Weekly rate review every Tuesday.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'c1a2b3c4-0003-0000-0000-000000000003',
    name: 'HMM', scac: 'HDMU', type: 'manual', apiSource: null, status: 'active',
    services: ['FCL'], tradelanes: ['Asia-Middle East', 'Asia-Europe'],
    notes: 'RFQ only. Send rate request 72h before sailing cut-off.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'c1a2b3c4-0004-0000-0000-000000000004',
    name: 'CMA CGM', scac: 'CMDU', type: 'api', apiSource: 'searates', status: 'active',
    services: ['FCL', 'LCL'], tradelanes: ['Asia-Middle East', 'Asia-Europe', 'Trans-Atlantic'],
    notes: 'Strong on Asia-Europe. Ask about COSCO Alliance slots.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'c1a2b3c4-0005-0000-0000-000000000005',
    name: 'Evergreen', scac: 'EGLV', type: 'manual', apiSource: null, status: 'inactive',
    services: ['FCL'], tradelanes: ['Trans-Pacific', 'Asia-Middle East'],
    notes: 'Contract under renewal. Do not quote until status updated to Active.',
    createdAt: '2025-01-10T08:00:00.000Z', updatedAt: '2025-01-10T08:00:00.000Z',
  },
];

/** Ensure /data/carriers.json exists; create with seed data if not. */
function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_CARRIERS, null, 2), 'utf8');
  }
}

/**
 * Read all carriers from disk.
 * @returns {Array} Parsed carrier array, or [] on error.
 */
export function readAll() {
  try {
    ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.warn('[carriers/store] readAll failed:', err.message);
    return [];
  }
}

/**
 * Write the full carrier array back to disk.
 * @param {Array} arr Updated carrier array.
 */
export function writeAll(arr) {
  try {
    ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (err) {
    console.warn('[carriers/store] writeAll failed:', err.message);
  }
}
