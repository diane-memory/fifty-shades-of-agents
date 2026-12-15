import * as store from './store.js';
import * as orders from '../orders/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Why a return cannot be opened for an order, or null when it can:
 * the order must be delivered and placed within the last 30 days.
 */
function returnBlocker(order, now = Date.now()) {
  if (order.status !== 'delivered') return 'order is not delivered';
  const placed = Date.parse(order.createdAt);
  if (Number.isNaN(placed) || now - placed > RETURN_WINDOW_MS) return 'order is outside the 30-day return window';
  return null;
}

/** Mounts /api/returns on the router. */
export function mountReturns(router) {
  router.get('/api/returns', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/returns/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 200, row);
  });
  router.post('/api/returns', (req, res) => {
    const field = missingField('returns', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    const order = orders.get(req.body.orderId);
    if (!order) return send(res, 404, { error: 'order not found' });
    const blocker = returnBlocker(order);
    if (blocker) return send(res, 409, { error: blocker });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/returns/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 204, null);
  });
}
