/**
 * Agent accounts store — reads and writes /data/agent-accounts.json
 * Mirror of lib/carriers/store.js pattern.
 */

import fs   from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'agent-accounts.json');

function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

export function readAll() {
  try {
    ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.warn('[auth/accounts-store] readAll failed:', err.message);
    return [];
  }
}

export function writeAll(arr) {
  try {
    ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (err) {
    console.warn('[auth/accounts-store] writeAll failed:', err.message);
  }
}
