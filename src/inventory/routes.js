import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { badField } from '../shared/types.js';

/** Mounts /api/inventory on the router. */
export function mountInventory(router) {
  router.get('/api/inventory', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.page({ limit, offset }));
  });
  router.get('/api/inventory/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'stockItem not found' });
    send(res, 200, row);
  });
  router.post('/api/inventory', (req, res) => {
    const field = badField('inventory', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/inventory/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'stockItem not found' });
    send(res, 204);
  });
}
