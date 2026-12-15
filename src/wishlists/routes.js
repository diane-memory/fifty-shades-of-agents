import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/wishlists on the router. */
export function mountWishlists(router) {
  router.get('/api/wishlists', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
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
}
