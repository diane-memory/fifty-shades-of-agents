/** In-memory store of suppliers. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Supplier} */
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

/** One page of rows, plus the total count across all pages. */
export function page({ limit, offset }) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
