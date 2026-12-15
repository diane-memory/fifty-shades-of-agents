import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { badField } from '../shared/types.js';

/** Mounts /api/users on the router. */
export function mountUsers(router) {
  router.get('/api/users', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/users/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'user not found' });
    send(res, 200, row);
  });
  router.post('/api/users', (req, res) => {
    const field = badField('users', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    if (store.findByEmail(req.body.email)) return send(res, 409, { error: 'email already in use', field: 'email' });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/users/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'user not found' });
    send(res, 204, null);
  });
}
