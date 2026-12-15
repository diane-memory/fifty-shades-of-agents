/** In-memory store of inventory. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').StockItem} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/**
 * Lowers the qty of the first stock item for a product.
 * @returns {{ row: object } | { error: 'not found' | 'insufficient' }}
 */
export function reserve(productId, qty) {
  const row = list().find((r) => r.productId === productId);
  if (!row) return { error: 'not found' };
  if (row.qty < qty) return { error: 'insufficient' };
  row.qty -= qty;
  return { row };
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
  next = 1;
}
