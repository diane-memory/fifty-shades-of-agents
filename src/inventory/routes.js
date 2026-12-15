import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { missingField, wrongTypeField } from '../shared/types.js';

/** Mounts /api/inventory on the router. */
export function mountInventory(router) {
  router.get('/api/inventory', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/inventory/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'stockItem not found' });
    send(res, 200, row);
  });
  router.post('/api/inventory/reserve', (req, res) => {
    const { productId, qty } = req.body || {};
    if (productId === undefined || productId === null) return send(res, 400, { error: 'missing productId' });
    if (!Number.isInteger(qty) || qty <= 0) return send(res, 400, { error: 'qty must be a positive integer' });
    const result = store.reserve(productId, qty);
    if (result.error === 'not found') return send(res, 404, { error: 'stockItem not found' });
    if (result.error === 'insufficient') return send(res, 409, { error: 'insufficient stock' });
    send(res, 200, result.row);
  });
  router.post('/api/inventory', (req, res) => {
    const field = missingField('inventory', req.body);
    if (field) return sendError(res, 400, 'missing ' + field, field);
    const badType = wrongTypeField('inventory', req.body);
    if (badType) return sendError(res, 400, 'wrong type for ' + badType, badType);
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/inventory/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'stockItem not found' });
    send(res, 204, undefined);
  });
}
