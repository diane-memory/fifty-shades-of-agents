import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';
import * as products from '../products/store.js';
import { formatPrice, sum } from '../shared/money.js';

/** Mounts /api/carts on the router. */
export function mountCarts(router) {
  router.get('/api/carts', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/carts/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'cart not found' });
    send(res, 200, row);
  });
  router.get('/api/carts/:id/total', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'cart not found' });
    const lines = row.items.map((item) => {
      const product = products.get(item.productId);
      if (!product) return null;
      return product.price * item.qty;
    });
    if (lines.includes(null)) return send(res, 422, { error: 'unknown product in cart' });
    send(res, 200, { cartId: row.id, total: formatPrice(sum(lines)) });
  });
  router.post('/api/carts', (req, res) => {
    const field = missingField('carts', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/carts/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'cart not found' });
    send(res, 204, undefined);
  });
}
