/** In-memory store of users. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').User} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {object|null} the user holding this email, if any. */
export function findByEmail(email) {
  return list().find((row) => row.email === email) || null;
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
