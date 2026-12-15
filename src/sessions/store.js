import { randomBytes } from 'node:crypto';

/** In-memory store of sessions. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Session} */
export function create(data) {
  const row = { id: String(next++), ...data, token: randomBytes(16).toString('hex') };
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

export function findByToken(token) {
  return [...rows.values()].find((row) => row.token === token) || null;
}

export function list({ limit, offset } = {}) {
  const all = [...rows.values()];
  if (limit === undefined) return all;
  return { items: all.slice(offset, offset + limit), total: all.length };
}

export function reset() {
  rows.clear();
  next = 1;
}
