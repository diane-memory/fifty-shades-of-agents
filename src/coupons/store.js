/** In-memory store of coupons. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Coupon} */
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

/** @returns {object|null} the coupon with this code, if any */
export function findByCode(code) {
  return [...rows.values()].find((row) => row.code === code) || null;
}

/** @returns {boolean} whether a coupon was removed */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
