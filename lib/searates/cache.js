/**
 * SeaRates response cache — reads and writes raw API responses to JSON files
 * under /cache/searates/{FROM}-{TO}-{CONTAINER}.json
 *
 * Files are committed to the repo so they survive trial expiry and can be used
 * for demos. Each file stores the raw SeaRates rates array (before normalisation)
 * so the full normalisation code path is exercised on every load.
 *
 * Usage:
 *   SEARATES_USE_CACHE=true   → serve from cache files, skip live API call
 *   SEARATES_USE_CACHE=false  → live call; response is always saved to cache automatically
 */

import fs   from 'fs';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), 'cache', 'searates');

/** Ensure the cache directory exists (safe to call on every write). */
function ensureDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

/** Canonical filename for a given set of search params. */
function fileName(from, to, container) {
  return `${from}-${to}-${container}`.toUpperCase() + '.json';
}

function filePath(from, to, container) {
  return path.join(CACHE_DIR, fileName(from, to, container));
}

/**
 * Read a cached response.
 * Returns the parsed object (shape: { cachedAt, params, rates }) or null if
 * the file doesn't exist or is unreadable.
 */
export function readCache(from, to, container) {
  const fp = filePath(from, to, container);
  if (!fs.existsSync(fp)) return null;
  try {
    const raw = fs.readFileSync(fp, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[searates/cache] Failed to read ${fileName(from, to, container)}:`, err.message);
    return null;
  }
}

/**
 * Write a live API response to cache.
 * `rates` should be the raw array returned by SeaRates (before normalisation).
 */
export function writeCache(from, to, container, rates) {
  ensureDir();
  const fp   = filePath(from, to, container);
  const data = {
    cachedAt: new Date().toISOString(),
    params:   { from, to, container },
    rates,
  };
  try {
    fs.writeFileSync(fp, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[searates/cache] Saved → ${fileName(from, to, container)}`);
  } catch (err) {
    // Non-fatal — cache write failure should never break the live response
    console.warn(`[searates/cache] Failed to write ${fileName(from, to, container)}:`, err.message);
  }
}

/** Returns true if a cache file exists for these params. */
export function cacheExists(from, to, container) {
  return fs.existsSync(filePath(from, to, container));
}
