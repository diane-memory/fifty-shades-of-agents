import * as inventory from '../inventory/store.js';

/** In-memory store of warehouses. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Warehouse} */
export function create(data) {
  const row = { id: String(next++), ...data };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {{items: object[], total: number}} one page of rows, in insertion order */
export function list({ limit, offset } = {}) {
  const all = [...rows.values()];
  return { items: all.slice(offset, offset + limit), total: all.length };
}

/** @returns {boolean} true when a row was removed. */
export function remove(id) {
  return rows.delete(id);
}

/**
 * Stock held in a warehouse (inventory items with a matching warehouseId)
 * compared with its capacity. Null when the warehouse does not exist.
 */
export function usage(id) {
  const row = rows.get(id);
  if (!row) return null;
  const stored = inventory.list()
    .filter((item) => item.warehouseId === id)
    .reduce((sum, item) => sum + item.qty, 0);
  return {
    warehouseId: id,
    capacity: row.capacity,
    stored,
    remaining: row.capacity - stored,
    utilization: row.capacity > 0 ? stored / row.capacity : 0,
  };
}

export function reset() {
  rows.clear();
  next = 1;
}
