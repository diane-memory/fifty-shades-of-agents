import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/carts on the router. */
export function mountCarts(router) {
  router.get('/api/carts', (req, res) => send(res, 200, store.list()));
  router.get('/api/carts/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'cart not found' });
    send(res, 200, row);
  });
  router.post('/api/carts', (req, res) => {
    const field = missingField('carts', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
}
