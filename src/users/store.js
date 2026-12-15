/** In-memory store of users. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').User} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function list() {
  return [...rows.values()];
}

/** @returns {import('../shared/types.js').User|null} the user holding this email, if any. */
export function findByEmail(email) {
  return [...rows.values()].find((row) => row.email === email) || null;
}

/** @returns {boolean} whether a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
