import * as store from './store.js';
import * as orders from '../orders/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/invoices on the router. */
export function mountInvoices(router) {
  router.get('/api/invoices', (req, res) => {
    const all = store.list();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/invoices/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'invoice not found' });
    send(res, 200, row);
  });
  router.post('/api/invoices', (req, res) => {
    const field = missingField('invoices', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/invoices/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'invoice not found' });
    send(res, 204, null);
  });
  // The invoice amount is the order's total, so it is copied, not supplied.
  router.post('/api/invoices/from-order', (req, res) => {
    if (!req.body || req.body.orderId == null) return send(res, 400, { error: 'missing orderId' });
    const order = orders.get(String(req.body.orderId));
    if (!order) return send(res, 404, { error: 'order not found' });
    send(res, 201, store.create({ orderId: order.id, amount: order.total }));
  });
}
