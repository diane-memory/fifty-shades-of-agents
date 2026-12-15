import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/coupons on the router. */
export function mountCoupons(router) {
  router.get('/api/coupons', (req, res) => {
    const query = req.query || {};
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(query.offset, 10) || 0, 0);
    send(res, 200, store.page(limit, offset));
  });
  router.get('/api/coupons/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'coupon not found' });
    send(res, 200, row);
  });
  router.post('/api/coupons', (req, res) => {
    const field = missingField('coupons', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/coupons/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'coupon not found' });
    send(res, 204, null);
  });
}
