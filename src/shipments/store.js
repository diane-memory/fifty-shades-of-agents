/** In-memory store of shipments. */
const rows = new Map();
const trackingNumbers = new Set();
let next = 1;

/** Carrier prefix (first 3 letters, upper case) plus 8 digits, unique across shipments. */
function trackingNumber(carrier) {
  const prefix = String(carrier || '').replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase();
  let number;
  do {
    number = prefix + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
  } while (trackingNumbers.has(number));
  trackingNumbers.add(number);
  return number;
}

/** @returns {import('../shared/types.js').Shipment} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data, trackingNumber: trackingNumber(data.carrier) };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function list() {
  return [...rows.values()];
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  trackingNumbers.clear();
  next = 1;
}
