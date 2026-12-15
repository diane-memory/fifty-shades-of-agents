import * as store from './store.js';
import * as carts from '../carts/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/wishlists on the router. */
export function mountWishlists(router) {
  router.get('/api/wishlists', (req, res) => {
    const all = store.list();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/wishlists/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'wishlist not found' });
    send(res, 200, row);
  });
  router.post('/api/wishlists', (req, res) => {
    const field = missingField('wishlists', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/wishlists/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'wishlist not found' });
    send(res, 204, null);
  });
  router.post('/api/wishlists/:id/move-to-cart', (req, res) => {
    const wishlist = store.get(req.params.id);
    if (!wishlist) return send(res, 404, { error: 'wishlist not found' });
    if (!req.body || !req.body.cartId) return send(res, 400, { error: 'missing cartId' });
    const cart = carts.get(String(req.body.cartId));
    if (!cart) return send(res, 404, { error: 'cart not found' });
    for (const productId of wishlist.productIds) cart.items.push({ productId, qty: 1 });
    wishlist.productIds = [];
    send(res, 200, { wishlist, cart });
  });
}
