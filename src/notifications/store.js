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

/** One page of notifications, with the total count. */
export function list({ limit = 20, offset = 0 } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/** Notifications addressed to one user; `unread` keeps only those not yet read. */
export function listForUser(userId, { unread = false } = {}) {
  return [...rows.values()].filter((row) => row.userId === userId && (!unread || !row.read));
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
