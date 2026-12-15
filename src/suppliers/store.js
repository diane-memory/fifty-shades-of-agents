/** In-memory store of suppliers. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Supplier} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {boolean} whether a row was removed */
export function remove(id) {
  return rows.delete(id);
}

export function list() {
  return [...rows.values()];
}

export function reset() {
  rows.clear();
  next = 1;
}
