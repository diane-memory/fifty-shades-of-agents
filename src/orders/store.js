/** In-memory store of orders. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Order} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, status: 'pending', createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** Moves an order to a new status; the caller checks the transition. */
export function setStatus(id, status) {
  const row = rows.get(id);
  row.status = status;
  return row;
}

export function list() {
  return [...rows.values()];
}

/** @returns {boolean} whether a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
