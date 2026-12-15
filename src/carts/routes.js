import * as store from './store.js';
import * as products from '../products/store.js';
import { send, sendError } from '../shared/http.js';
import { badField } from '../shared/types.js';
import { formatPrice, sum } from '../shared/money.js';

/** Mounts /api/carts on the router. */
export function mountCarts(router) {
  router.get('/api/carts', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/carts/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'cart not found' });
    send(res, 200, row);
  });
  router.get('/api/carts/:id/total', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'cart not found' });
    const lines = [];
    for (const item of row.items) {
      const product = products.get(item.productId);
      if (!product) return send(res, 400, { error: 'unknown product ' + item.productId });
      lines.push(product.price * item.qty);
    }
    const cents = sum(lines);
    send(res, 200, { cents, total: formatPrice(cents) });
  });
  router.post('/api/carts', (req, res) => {
    const field = badField('carts', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/carts/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'cart not found' });
    send(res, 204, null);
  });
}
