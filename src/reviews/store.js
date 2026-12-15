/** In-memory store of reviews. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Review} */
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

/** @returns {boolean} whether a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

/** @returns {number|null} average rating of a product's reviews, null when none. */
export function averageRating(productId) {
  const mine = list().filter((r) => r.productId === productId);
  if (mine.length === 0) return null;
  return mine.reduce((sum, r) => sum + r.rating, 0) / mine.length;
}

export function reset() {
  rows.clear();
  next = 1;
}
