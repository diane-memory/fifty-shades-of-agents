import * as store from './store.js';
import * as orders from '../orders/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/** Mounts /api/returns on the router. */
export function mountReturns(router) {
  router.get('/api/returns', (req, res) => {
    const all = store.list();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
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
    if (order.status !== 'delivered') return send(res, 409, { error: 'order is not delivered' });
    // Without a creation time the 30-day window cannot be checked, so the return is refused.
    const placed = order.createdAt ? Date.parse(order.createdAt) : NaN;
    if (!(Date.now() - placed <= RETURN_WINDOW_MS)) return send(res, 409, { error: 'order is outside the 30-day return window' });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/returns/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 204, null);
  });
}
