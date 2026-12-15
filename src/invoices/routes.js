import * as store from './store.js';
import * as orders from '../orders/store.js';
import { send, sendError } from '../shared/http.js';
import { badField } from '../shared/types.js';

/** Mounts /api/invoices on the router. */
export function mountInvoices(router) {
  router.get('/api/invoices', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/invoices/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'invoice not found' });
    send(res, 200, row);
  });
  router.post('/api/invoices', (req, res) => {
    const field = badField('invoices', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 201, store.create(req.body));
  });
  // Invoice amount is the order's total (integer cents).
  router.post('/api/invoices/from-order', (req, res) => {
    const orderId = req.body?.orderId;
    if (orderId === undefined) return send(res, 400, { error: 'missing orderId' });
    const order = orders.get(String(orderId));
    if (!order) return send(res, 404, { error: 'order not found' });
    send(res, 201, store.create({ orderId: order.id, amount: order.total }));
  });
  router.delete('/api/invoices/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'invoice not found' });
    send(res, 204, null);
  });
}
