/** In-memory store of products. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Product} */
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

/** @returns {import('../shared/types.js').Product[]} products whose name contains `text`, case-insensitively. */
export function search(text) {
  const needle = text.toLowerCase();
  return list().filter((row) => String(row.name || '').toLowerCase().includes(needle));
}

export function reset() {
  rows.clear();
  next = 1;
}
