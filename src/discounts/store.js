/** In-memory store of discounts. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Discount} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function list() {
  return [...rows.values()];
}

/**
 * The discount with the highest percent for a product that is still active
 * (no `until`, or `until` after `now`), null when there is none.
 * @param {string} productId
 * @param {string} now ISO timestamp
 */
export function bestActive(productId, now) {
  let best = null;
  for (const row of rows.values()) {
    if (row.productId !== productId) continue;
    if (row.until && row.until <= now) continue;
    if (!best || row.percent > best.percent) best = row;
  }
  return best;
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
