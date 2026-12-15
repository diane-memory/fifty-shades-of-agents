import * as store from './store.js';
import * as products from '../products/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';
import { formatPrice } from '../shared/money.js';

/** Mounts /api/discounts and /api/products/:id/price on the router. */
export function mountDiscounts(router) {
  router.get('/api/products/:id/price', (req, res) => {
    const product = products.get(req.params.id);
    if (!product) return send(res, 404, { error: 'product not found' });
    const discount = store.bestActive(product.id);
    const cents = discount ? Math.round(product.price * (100 - discount.percent) / 100) : product.price;
    send(res, 200, { productId: product.id, price: formatPrice(cents) });
  });
  router.get('/api/discounts', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/discounts/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'discount not found' });
    send(res, 200, row);
  });
  router.post('/api/discounts', (req, res) => {
    const field = missingField('discounts', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/discounts/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'discount not found' });
    send(res, 204, null);
  });
}
