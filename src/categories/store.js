/** In-memory store of categories. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Category} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), createdAt: now, updatedAt: now, ...data };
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

/** Names from the root category down to the given one; a looping parent chain stops at the repeat. */
export function pathNames(id) {
  const names = [];
  const seen = new Set();
  for (let cur = rows.get(id); cur && !seen.has(cur.id); cur = rows.get(cur.parentId)) {
    seen.add(cur.id);
    names.unshift(cur.name);
  }
  return names;
}

/** True when making parentId the parent of id would close a loop. */
export function wouldCycle(id, parentId) {
  const seen = new Set();
  for (let cur = parentId; cur && !seen.has(cur); cur = rows.get(cur)?.parentId) {
    if (cur === id) return true;
    seen.add(cur);
  }
  return false;
}

export function reset() {
  rows.clear();
  next = 1;
}
