/** In-memory store of wishlists. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Wishlist} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function remove(id) {
  return rows.delete(id);
}

/** Empties a wishlist's products without removing the wishlist. */
export function empty(id) {
  rows.get(id).productIds = [];
}

export function list() {
  return [...rows.values()];
}

export function reset() {
  rows.clear();
  next = 1;
}
