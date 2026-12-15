import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** The only allowed status moves; any other move answers 409. */
const NEXT_STATUS = { pending: 'paid', paid: 'shipped', shipped: 'delivered' };

/** Mounts /api/orders on the router. */
export function mountOrders(router) {
  router.get('/api/orders', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/orders/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'order not found' });
    send(res, 200, row);
  });
  router.post('/api/orders', (req, res) => {
    const field = missingField('orders', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.post('/api/orders/:id/status', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'order not found' });
    const to = req.body && req.body.status;
    if (!to) return send(res, 400, { error: 'missing status' });
    const current = row.status || 'pending';
    if (NEXT_STATUS[current] !== to) return send(res, 409, { error: 'cannot move order from ' + current + ' to ' + to });
    send(res, 200, store.update(row.id, { status: to }));
  });
  router.delete('/api/orders/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'order not found' });
    send(res, 204, undefined);
  });
}
