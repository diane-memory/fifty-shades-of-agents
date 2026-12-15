import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/warehouses on the router. */
export function mountWarehouses(router) {
  router.get('/api/warehouses', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/warehouses/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'warehouse not found' });
    send(res, 200, row);
  });
  router.get('/api/warehouses/:id/usage', (req, res) => {
    const usage = store.usage(req.params.id);
    if (!usage) return send(res, 404, { error: 'warehouse not found' });
    send(res, 200, usage);
  });
  router.post('/api/warehouses', (req, res) => {
    const field = missingField('warehouses', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/warehouses/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'warehouse not found' });
    send(res, 204, null);
  });
}
