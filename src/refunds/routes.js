import * as store from './store.js';
import * as payments from '../payments/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/refunds on the router. */
export function mountRefunds(router) {
  router.get('/api/refunds', (req, res) => {
    const all = store.list();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/refunds/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'refund not found' });
    send(res, 200, row);
  });
  router.post('/api/refunds', (req, res) => {
    const field = missingField('refunds', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    const payment = payments.get(req.body.paymentId);
    if (payment) {
      const left = payment.amount - store.refundedFor(req.body.paymentId);
      if (req.body.amount > left) return send(res, 409, { error: 'refund exceeds remaining payment amount of ' + left });
    }
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/refunds/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'refund not found' });
    send(res, 204, null);
  });
}
