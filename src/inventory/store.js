/** In-memory store of inventory. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').StockItem} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/**
 * Takes qty off the first stock row for productId.
 * @returns {{ row: object } | { error: 'not found' | 'insufficient' }}
 */
export function reserve(productId, qty) {
  const row = [...rows.values()].find((r) => r.productId === productId);
  if (!row) return { error: 'not found' };
  if (row.qty < qty) return { error: 'insufficient' };
  row.qty -= qty;
  return { row };
}

/** Puts qty back on the first stock row for productId, creating the row when there is none. */
export function restock(productId, qty) {
  const row = [...rows.values()].find((r) => r.productId === productId);
  if (!row) return create({ productId, qty });
  row.qty += qty;
  return row;
}

export function list() {
  return [...rows.values()];
}

/** @returns {boolean} whether a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
