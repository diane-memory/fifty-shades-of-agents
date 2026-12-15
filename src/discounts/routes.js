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
    const best = store.bestActive(req.params.id, new Date().toISOString());
    const percent = best ? best.percent : 0;
    const cents = Math.round((product.price * (100 - percent)) / 100);
    send(res, 200, { productId: product.id, price: formatPrice(cents) });
  });
  router.get('/api/discounts', (req, res) => send(res, 200, store.list()));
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
