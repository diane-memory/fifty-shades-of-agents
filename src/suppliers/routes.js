import * as store from './store.js';
import * as products from '../products/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/suppliers on the router. */
export function mountSuppliers(router) {
  router.get('/api/suppliers', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.page({ limit, offset }));
  });
  router.get('/api/suppliers/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'supplier not found' });
    send(res, 200, row);
  });
  /** The supplier's products, read from the products store by the ids the supplier lists. */
  router.get('/api/suppliers/:id/products', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'supplier not found' });
    const ids = Array.isArray(row.productIds) ? row.productIds : [];
    send(res, 200, ids.map((id) => products.get(String(id))).filter(Boolean));
  });
  router.post('/api/suppliers', (req, res) => {
    const field = missingField('suppliers', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/suppliers/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'supplier not found' });
    send(res, 204, null);
  });
}
