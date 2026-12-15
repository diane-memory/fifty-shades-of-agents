/** In-memory store of notifications. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Notification} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function list() {
  return [...rows.values()];
}

/** Marks a notification read; returns the row, or null when it does not exist. */
export function markRead(id) {
  const row = rows.get(id);
  if (!row) return null;
  row.read = true;
  return row;
}

export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
