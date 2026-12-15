/** In-memory store of users. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').User} */
export function create(data) {
  const row = { id: String(next++), ...data };
  rows.set(row.id, row);
  return row;
}

/** @returns {object|null} the user holding this email, if any */
export function findByEmail(email) {
  return [...rows.values()].find((r) => r.email === email) || null;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {{items: object[], total: number}} one page of rows, in insertion order */
export function list({ limit, offset } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/** @returns {boolean} whether a row was removed */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
