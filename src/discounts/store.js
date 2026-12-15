/** In-memory store of discounts. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Discount} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data };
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

export function list() {
  return [...rows.values()];
}

/**
 * The active discount for a product with the highest percent, or null.
 * A discount is active when it has no `until` or `until` is after `now`.
 * @returns {import('../shared/types.js').Discount | null}
 */
export function bestActive(productId, now = new Date()) {
  let best = null;
  for (const row of rows.values()) {
    if (row.productId !== productId) continue;
    if (row.until && new Date(row.until) <= now) continue;
    if (!best || row.percent > best.percent) best = row;
  }
  return best;
}

export function reset() {
  rows.clear();
  next = 1;
}
