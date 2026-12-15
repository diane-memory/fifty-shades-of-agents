import * as store from './store.js';
import * as orders from '../orders/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/** Mounts /api/returns on the router. */
export function mountReturns(router) {
  router.get('/api/returns', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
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
    // A missing or unparseable order date makes the window NaN, which fails this check too.
    const age = Date.now() - Date.parse(order.createdAt);
    if (!(age <= RETURN_WINDOW_MS)) return send(res, 409, { error: 'return window of 30 days has passed' });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/returns/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 204, undefined);
  });
}
