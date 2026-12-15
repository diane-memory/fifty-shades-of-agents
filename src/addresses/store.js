/** In-memory store of addresses. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Address} */
export function create(data) {
  const row = { id: String(next++), ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** Merges the given fields into a row; null when there is no such row. */
export function update(id, patch) {
  const row = rows.get(id);
  if (!row) return null;
  Object.assign(row, patch);
  return row;
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

/** One page of addresses: { items, total }. */
export function list({ limit = 20, offset = 0 } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/** The addresses of one user. */
export function listForUser(userId) {
  return [...rows.values()].filter((row) => row.userId === userId);
}

export function reset() {
  rows.clear();
  next = 1;
}
