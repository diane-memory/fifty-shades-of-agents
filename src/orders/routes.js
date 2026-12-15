import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { badField } from '../shared/types.js';

/** Mounts /api/orders on the router. */
export function mountOrders(router) {
  router.get('/api/orders', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/orders/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'order not found' });
    send(res, 200, row);
  });
  router.delete('/api/orders/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'order not found' });
    send(res, 204, null);
  });
  router.post('/api/orders', (req, res) => {
    const field = badField('orders', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 201, store.create(req.body));
  });
}
