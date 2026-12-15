import * as store from './store.js';
import * as inventory from '../inventory/store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/warehouses on the router. */
export function mountWarehouses(router) {
  router.get('/api/warehouses', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/warehouses/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'warehouse not found' });
    send(res, 200, row);
  });
  router.get('/api/warehouses/:id/usage', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'warehouse not found' });
    const used = inventory.list()
      .filter((item) => item.warehouseId === row.id)
      .reduce((sum, item) => sum + item.qty, 0);
    send(res, 200, { id: row.id, capacity: row.capacity, used, free: row.capacity - used });
  });
  router.post('/api/warehouses', (req, res) => {
    const field = missingField('warehouses', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/warehouses/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'warehouse not found' });
    send(res, 204, undefined);
  });
}
