/** In-memory store of shipments. */
const rows = new Map();
const trackingNumbers = new Set();
let next = 1;

/**
 * Carrier prefix (first 3 letters, upper case) plus 8 random digits.
 * Retries until the number is unused.
 */
export function makeTrackingNumber(carrier) {
  const prefix = String(carrier || '').replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase().padEnd(3, 'X');
  let tracking;
  do {
    tracking = prefix + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
  } while (trackingNumbers.has(tracking));
  return tracking;
}

/** @returns {import('../shared/types.js').Shipment} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, trackingNumber: makeTrackingNumber(data.carrier), createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  trackingNumbers.add(row.trackingNumber);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {boolean} whether a row was removed */
export function remove(id) {
  return rows.delete(id);
}

export function list() {
  return [...rows.values()];
}

/** One page of shipments: { items, total }. */
export function page(limit, offset) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

export function reset() {
  rows.clear();
  trackingNumbers.clear();
  next = 1;
}
