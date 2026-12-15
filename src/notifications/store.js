/** In-memory store of notifications. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Notification} */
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

/** Notifications of one user; `unreadOnly` keeps the ones not yet marked read. */
export function listForUser(userId, { unreadOnly = false } = {}) {
  return list().filter((n) => n.userId === userId && (!unreadOnly || !n.read));
}

/** Marks a notification read and returns it, or null when it does not exist. */
export function markRead(id) {
  const row = rows.get(id);
  if (!row) return null;
  row.read = true;
  return row;
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
