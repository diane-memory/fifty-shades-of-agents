/** In-memory store of coupons. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Coupon} */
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

/** The coupon with this code, or null. */
export function findByCode(code) {
  return [...rows.values()].find((row) => row.code === code) || null;
}

export function list() {
  return [...rows.values()];
}

/** One page of coupons plus the total count: { items, total }. */
export function page(limit, offset) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

export function reset() {
  rows.clear();
  next = 1;
}
