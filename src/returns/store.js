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

export function list() {
  return [...rows.values()];
}

export function reset() {
  rows.clear();
  next = 1;
}
