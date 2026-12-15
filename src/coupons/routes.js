import * as store from './store.js';
import * as carts from '../carts/store.js';
import { send, sendError } from '../shared/http.js';
import { SHAPES, badField } from '../shared/types.js';

/** Cart total in integer cents: sum of item price * qty (missing qty counts as 1). */
function cartTotal(cart) {
  return cart.items.reduce((sum, item) => sum + item.price * (item.qty ?? 1), 0);
}

/** Mounts /api/coupons and /api/carts/:id/apply-coupon on the router. */
export function mountCoupons(router) {
  router.post('/api/carts/:id/apply-coupon', (req, res) => {
    const cart = carts.get(req.params.id);
    if (!cart) return send(res, 404, { error: 'cart not found' });
    if (!req.body?.code) return send(res, 400, { error: 'missing code' });
    const coupon = store.findByCode(req.body.code);
    if (!coupon) return send(res, 404, { error: 'coupon not found' });
    const total = cartTotal(cart);
    const discount = Math.round((total * coupon.percent) / 100);
    send(res, 200, { cartId: cart.id, total, discount, totalAfter: total - discount });
  });
  router.get('/api/coupons', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/coupons/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'coupon not found' });
    send(res, 200, row);
  });
  router.post('/api/coupons', (req, res) => {
    const field = badField('coupons', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 201, store.create(req.body));
  });
  router.patch('/api/coupons/:id', (req, res) => {
    const existing = store.get(req.params.id);
    if (!existing) return send(res, 404, { error: 'coupon not found' });
    const patch = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => k in SHAPES.coupons));
    const field = badField('coupons', { ...existing, ...patch });
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 200, store.update(req.params.id, patch));
  });
  router.delete('/api/coupons/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'coupon not found' });
    send(res, 204, null);
  });
}
