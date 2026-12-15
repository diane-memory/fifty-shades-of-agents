import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/addresses on the router. */
export function mountAddresses(router) {
  router.get('/api/addresses', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/addresses/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'address not found' });
    send(res, 200, row);
  });
  router.post('/api/addresses', (req, res) => {
    const field = missingField('addresses', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    if (!/^[A-Z]{2}$/.test(req.body.country)) return send(res, 400, { error: 'country must be a two-letter upper-case code' });
    send(res, 201, store.create(req.body));
  });
  router.get('/api/users/:id/addresses', (req, res) =>
    send(res, 200, store.list().filter((row) => row.userId === req.params.id)));
  router.delete('/api/addresses/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'address not found' });
    send(res, 204, undefined);
  });
}
