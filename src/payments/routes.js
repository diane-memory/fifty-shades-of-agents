import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';
import * as invoices from '../invoices/store.js';

/** Marks the invoice paid once the payments recorded against it cover its amount. */
function settleInvoice(invoiceId) {
  const invoice = invoices.get(String(invoiceId));
  if (!invoice) return;
  const paid = store.list()
    .filter(p => p.invoiceId === invoice.id)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  if (paid >= Number(invoice.amount)) invoice.paid = true;
}

/** Mounts /api/payments on the router. */
export function mountPayments(router) {
  router.get('/api/payments', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/payments/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'payment not found' });
    send(res, 200, row);
  });
  router.post('/api/payments', (req, res) => {
    const field = missingField('payments', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    const made = store.create(req.body);
    settleInvoice(req.body.invoiceId);
    send(res, 201, made);
  });
  router.delete('/api/payments/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'payment not found' });
    send(res, 204, undefined);
  });
}
