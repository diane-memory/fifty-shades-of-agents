/** In-memory store of refunds. */
const rows = new Map();
let next = 1;

/** @returns {import('../shared/types.js').Refund} */
export function create(data) {
  const now = new Date().toISOString();
  const row = { id: String(next++), ...data, createdAt: now, updatedAt: now };
  rows.set(row.id, row);
  return row;
}

export function get(id) {
  return rows.get(id) || null;
}

/** @returns {boolean} whether a row was removed */
export function remove(id) {
  return rows.delete(id);
}

export function list() {
  return [...rows.values()];
}

/** @returns {number} the total already refunded from a payment */
export function refundedFor(paymentId) {
  return list().filter((r) => r.paymentId === paymentId).reduce((sum, r) => sum + r.amount, 0);
}

export function reset() {
  rows.clear();
  next = 1;
}
