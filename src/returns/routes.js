import * as store from './store.js';
import * as orders from '../orders/store.js';
import * as invoices from '../invoices/store.js';
import * as payments from '../payments/store.js';
import * as refunds from '../refunds/store.js';
import * as inventory from '../inventory/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Refunds what is left of each payment for the order, then puts the items back in stock.
 * Items without a qty count as one.
 */
function approve(row) {
  const order = orders.get(row.orderId);
  const invoice = invoices.list().find((i) => i.orderId === row.orderId);
  if (invoice) {
    for (const payment of payments.list().filter((p) => p.invoiceId === invoice.id)) {
      const refunded = refunds.list()
        .filter((r) => r.paymentId === payment.id)
        .reduce((sum, r) => sum + r.amount, 0);
      const left = Number(payment.amount) - refunded;
      if (left > 0) refunds.create({ paymentId: payment.id, amount: left });
    }
  }
  for (const item of order?.items ?? []) {
    const stock = inventory.list().find((r) => r.productId === item.productId);
    if (stock) stock.qty += item.qty ?? 1;
  }
  row.status = 'approved';
}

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
  router.post('/api/returns/:id/approve', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'returnRequest not found' });
    if (row.status === 'approved') return send(res, 409, { error: 'return already approved' });
    approve(row);
    send(res, 200, row);
  });
  router.delete('/api/returns/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 204, undefined);
  });
}
