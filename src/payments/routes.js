import * as store from './store.js';
import * as invoices from '../invoices/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/payments on the router. */
export function mountPayments(router) {
  router.get('/api/payments', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit ?? '20', 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset ?? '0', 10) || 0, 0);
    send(res, 200, store.page(limit, offset));
  });
  router.get('/api/payments/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'payment not found' });
    send(res, 200, row);
  });
  router.post('/api/payments', (req, res) => {
    const field = missingField('payments', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    const row = store.create(req.body);
    // A payment for the full invoice amount settles the invoice; a partial one does not.
    const invoice = invoices.get(row.invoiceId);
    if (invoice && row.amount >= invoice.amount) invoice.paid = true;
    send(res, 201, row);
  });
  router.delete('/api/payments/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'payment not found' });
    send(res, 204, null);
  });
}
