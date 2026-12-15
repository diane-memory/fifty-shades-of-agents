/** In-memory store of categories. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Category} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {boolean} whether a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

export function list() {
  return [...rows.values()];
}

export function reset() {
  rows.clear();
  next = 1;
}

/**
 * The category and its ancestors, nearest first: the walk up through parentId.
 * Stops at a repeated id, so a cycle in stored data cannot loop forever.
 * @returns {import('../shared/types.js').Category[]}
 */
function chain(id) {
  const out = [];
  const seen = new Set();
  for (let row = get(id); row && !seen.has(row.id); row = row.parentId ? get(row.parentId) : null) {
    seen.add(row.id);
    out.push(row);
  }
  return out;
}

/**
 * The names from the root category down to this one, or null if the category is unknown.
 * @returns {string[]|null}
 */
export function pathOf(id) {
  if (!get(id)) return null;
  return chain(id).map((row) => row.name).reverse();
}

/** True if setting `id`'s parent to `parentId` would make a category its own ancestor. */
export function wouldCycle(id, parentId) {
  return chain(parentId).some((row) => row.id === id);
}
