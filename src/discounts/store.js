/** In-memory store of discounts. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Discount} */
export function create(data) {
  const row = { id: String(next++), ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function list({ limit = 20, offset = 0 } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/** @returns {import('../shared/types.js').Discount|null} the updated discount, or null when missing. */
export function update(id, patch) {
  const row = rows.get(id);
  if (!row) return null;
  Object.assign(row, patch);
  return row;
}

/** @returns {import('../shared/types.js').Discount|null} the discount with the largest percent for a product. */
export function bestForProduct(productId) {
  let best = null;
  for (const row of rows.values()) {
    if (row.productId !== productId) continue;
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
