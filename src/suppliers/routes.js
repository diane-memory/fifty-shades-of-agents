import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/suppliers on the router. */
export function mountSuppliers(router) {
  router.get('/api/suppliers', (req, res) => send(res, 200, store.list()));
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
