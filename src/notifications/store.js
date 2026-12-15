/** In-memory store of notifications. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Notification} */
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

/** Notifications addressed to one user; `unread` keeps only those not yet read. */
export function listForUser(userId, { unread = false } = {}) {
  return list().filter((row) => row.userId === userId && (!unread || !row.read));
}

/** Marks a notification read; returns the row, or null when it does not exist. */
export function markRead(id) {
  const row = rows.get(id);
  if (!row) return null;
  row.read = true;
  return row;
}

export function reset() {
  rows.clear();
  next = 1;
}
