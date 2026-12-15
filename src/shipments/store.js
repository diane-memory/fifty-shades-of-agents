/** In-memory store of shipments. */
const rows = new Map();
const trackingNumbers = new Set();
let next = 1;

/**
 * Builds a tracking number: the carrier's first three letters (upper case)
 * followed by eight digits. Retries until the number is unused.
 */
function newTrackingNumber(carrier) {
  const prefix = String(carrier ?? '').replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase();
  let number;
  do {
    number = prefix + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
  } while (trackingNumbers.has(number));
  trackingNumbers.add(number);
  return number;
}

/** @returns {import('../shared/types.js').Shipment} */
export function create(data) {
  const row = { id: String(next++), ...data, trackingNumber: newTrackingNumber(data.carrier) };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

/** One page of shipments: { items, total }. */
export function list({ limit = 20, offset = 0 } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

export function reset() {
  rows.clear();
  trackingNumbers.clear();
  next = 1;
}
