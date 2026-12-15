import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/notifications on the router. */
export function mountNotifications(router) {
  router.get('/api/notifications', (req, res) => send(res, 200, store.list()));
  router.get('/api/notifications/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'notification not found' });
    send(res, 200, row);
  });
  router.post('/api/notifications', (req, res) => {
    const field = missingField('notifications', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/notifications/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'notification not found' });
    send(res, 204, undefined);
  });
}
