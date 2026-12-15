import * as store from './store.js';
import * as carts from '../carts/store.js';
import * as wishlists from '../wishlists/store.js';
import * as addresses from '../addresses/store.js';
import * as sessions from '../sessions/store.js';
import * as notifications from '../notifications/store.js';
import { send, sendError } from '../shared/http.js';
import { missingField, wrongTypeField } from '../shared/types.js';

/** Removes the user's carts, wishlists, addresses, sessions and notifications. Orders are kept. */
function removeOwnedRows(userId) {
  for (const owned of [carts, wishlists, addresses, sessions, notifications]) {
    for (const row of owned.list()) {
      if (row.userId === userId) owned.remove(row.id);
    }
  }
}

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
    if (field) return sendError(res, 400, 'missing ' + field, field);
    const badType = wrongTypeField('users', req.body);
    if (badType) return sendError(res, 400, 'wrong type for ' + badType, badType);
    if (store.findByEmail(req.body.email)) {
      return sendError(res, 409, 'email already in use', 'email');
    }
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/users/:id', (req, res) => {
    if (!store.get(req.params.id)) return send(res, 404, { error: 'user not found' });
    removeOwnedRows(req.params.id);
    store.remove(req.params.id);
    send(res, 204, undefined);
  });
}
