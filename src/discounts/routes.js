import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { badField } from '../shared/types.js';
import { formatPrice } from '../shared/money.js';
import * as products from '../products/store.js';

/** Mounts /api/discounts and /api/products/:id/price on the router. */
export function mountDiscounts(router) {
  router.get('/api/products/:id/price', (req, res) => {
    const product = products.get(req.params.id);
    if (!product) return send(res, 404, { error: 'product not found' });
    const best = store.bestForProduct(product.id);
    const cents = best ? Math.round((product.price * (100 - best.percent)) / 100) : product.price;
    send(res, 200, { cents, price: formatPrice(cents) });
  });
  router.get('/api/discounts', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/discounts/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'discount not found' });
    send(res, 200, row);
  });
  router.post('/api/discounts', (req, res) => {
    const field = badField('discounts', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 201, store.create(req.body));
  });
  router.patch('/api/discounts/:id', (req, res) => {
    const current = store.get(req.params.id);
    if (!current) return send(res, 404, { error: 'discount not found' });
    const patch = {};
    for (const field of ['productId', 'percent', 'until']) {
      if (req.body?.[field] !== undefined) patch[field] = req.body[field];
    }
    const field = badField('discounts', { ...current, ...patch });
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 200, store.update(current.id, patch));
  });
  router.delete('/api/discounts/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'discount not found' });
    send(res, 204, null);
  });
}
