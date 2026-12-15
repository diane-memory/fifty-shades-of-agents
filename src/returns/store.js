/** In-memory store of returns. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').ReturnRequest} */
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

/** One page of returns, with the total count. */
export function list({ limit = 20, offset = 0 } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

export function reset() {
  rows.clear();
  next = 1;
}
