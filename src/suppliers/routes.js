import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/suppliers on the router. */
export function mountSuppliers(router) {
  router.get('/api/suppliers', (req, res) => {
    const all = store.list();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/suppliers/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'supplier not found' });
    send(res, 200, row);
  });
  router.post('/api/suppliers', (req, res) => {
    const field = missingField('suppliers', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
}
