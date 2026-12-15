/** In-memory store of shipments. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Shipment} */
export function create(data) {
  const row = { id: String(next++), ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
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
  next = 1;
}
