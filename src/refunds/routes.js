import * as store from './store.js';
import * as payments from '../payments/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/refunds on the router. */
export function mountRefunds(router) {
  router.get('/api/refunds', (req, res) => send(res, 200, store.list()));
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
      const refunded = store.list()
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
