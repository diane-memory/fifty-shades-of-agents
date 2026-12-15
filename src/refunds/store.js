/** In-memory store of refunds. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Refund} */
export function create(data) {
  const row = { id: String(next++), ...data };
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

export function all() {
  return [...rows.values()];
}

export function list({ limit = 20, offset = 0 } = {}) {
  const everything = all();
  return { items: everything.slice(offset, offset + limit), total: everything.length };
}

export function reset() {
  rows.clear();
  next = 1;
}
