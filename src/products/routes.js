import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/products on the router. */
export function mountProducts(router) {
  router.get('/api/products', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = req.query.q ? store.search(req.query.q) : store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/products/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'product not found' });
    send(res, 200, row);
  });
  router.post('/api/products', (req, res) => {
    const field = missingField('products', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/products/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'product not found' });
    send(res, 204, undefined);
  });
}
