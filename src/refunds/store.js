/** In-memory store of refunds. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Refund} */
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

export function list() {
  return [...rows.values()];
}

export function reset() {
  rows.clear();
  next = 1;
}
