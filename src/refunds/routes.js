import * as store from './store.js';
import * as payments from '../payments/store.js';
import { send } from '../shared/http.js';
import { badField } from '../shared/types.js';

/** Mounts /api/refunds on the router. */
export function mountRefunds(router) {
  router.get('/api/refunds', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/refunds/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'refund not found' });
    send(res, 200, row);
  });
  router.post('/api/refunds', (req, res) => {
    const field = badField('refunds', req.body);
    if (field) return send(res, 400, { error: 'invalid ' + field, field });
    const payment = payments.get(req.body.paymentId);
    if (payment) {
      const refunded = store.all()
        .filter((r) => r.paymentId === req.body.paymentId)
        .reduce((sum, r) => sum + r.amount, 0);
      if (req.body.amount > payment.amount - refunded) {
        return send(res, 409, { error: 'refund exceeds remaining payment amount' });
      }
    }
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/refunds/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'refund not found' });
    send(res, 204, null);
  });
}
