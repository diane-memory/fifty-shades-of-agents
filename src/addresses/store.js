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

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function list() {
  return [...rows.values()];
}

/** The addresses of one user. */
export function listForUser(userId) {
  return list().filter((row) => row.userId === userId);
}

export function reset() {
  rows.clear();
  next = 1;
}
