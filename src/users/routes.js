import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/users on the router. */
export function mountUsers(router) {
  router.get('/api/users', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/users/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'user not found' });
    send(res, 200, row);
  });
  router.post('/api/users', (req, res) => {
    const field = missingField('users', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    if (store.findByEmail(req.body.email)) {
      return send(res, 409, { error: 'email already in use', field: 'email' });
    }
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/users/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'user not found' });
    send(res, 204, undefined);
  });
}
