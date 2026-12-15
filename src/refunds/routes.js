import * as store from './store.js';
import * as payments from '../payments/store.js';
import { send, sendError } from '../shared/http.js';
import { missingField, wrongTypeField } from '../shared/types.js';

/** Mounts /api/refunds on the router. */
export function mountRefunds(router) {
  router.get('/api/refunds', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/refunds/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'refund not found' });
    send(res, 200, row);
  });
  router.post('/api/refunds', (req, res) => {
    const field = missingField('refunds', req.body);
    if (field) return sendError(res, 400, 'missing ' + field, field);
    const badType = wrongTypeField('refunds', req.body);
    if (badType) return sendError(res, 400, 'wrong type for ' + badType, badType);
    const payment = payments.get(req.body.paymentId);
    if (payment) {
      const refunded = store.list()
        .filter(r => r.paymentId === req.body.paymentId)
        .reduce((sum, r) => sum + r.amount, 0);
      if (refunded + req.body.amount > payment.amount) {
        return send(res, 409, { error: 'refund exceeds what is left of the payment' });
      }
    }
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/refunds/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'refund not found' });
    send(res, 204, null);
  });
}
