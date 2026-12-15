import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/orders on the router. */
export function mountOrders(router) {
  router.get('/api/orders', (req, res) => send(res, 200, store.list()));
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
    const next = NEXT_STATUS[row.status];
    if (!req.body || typeof req.body.status !== 'string') {
      return send(res, 400, { error: 'missing status' });
    }
    if (req.body.status !== next) {
      return send(res, 409, { error: 'cannot move order from ' + row.status + ' to ' + req.body.status });
    }
    send(res, 200, store.setStatus(row.id, next));
  });
  router.delete('/api/orders/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'order not found' });
    send(res, 204, null);
  });
}

/** The only legal move out of each status. */
const NEXT_STATUS = { pending: 'paid', paid: 'shipped', shipped: 'delivered' };
