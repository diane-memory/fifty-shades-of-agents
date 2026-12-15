/** In-memory store of categories. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Category} */
export function create(data) {
  const row = { id: String(next++), ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

export function list({ limit = 20, offset = 0 } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/**
 * True when making `parentId` the parent of `id` would create a cycle,
 * i.e. `id` is `parentId` itself or one of its ancestors.
 */
export function wouldCycle(id, parentId) {
  const seen = new Set();
  for (let cur = parentId; cur != null; ) {
    if (cur === id) return true;
    if (seen.has(cur)) return false;
    seen.add(cur);
    cur = rows.get(cur)?.parentId;
  }
  return false;
}

/** The category names from the root down to `id`, or null when `id` is unknown. */
export function path(id) {
  if (!rows.has(id)) return null;
  const names = [];
  const seen = new Set();
  for (let cur = rows.get(id); cur && !seen.has(cur.id); cur = rows.get(cur.parentId)) {
    seen.add(cur.id);
    names.unshift(cur.name);
  }
  return names;
}

/** @returns {boolean} whether a category was removed */
export function remove(id) {
  return rows.delete(id);
}

export function reset() {
  rows.clear();
  next = 1;
}
