import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/notifications on the router. */
export function mountNotifications(router) {
  router.get('/api/notifications', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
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
  router.post('/api/notifications/:id/read', (req, res) => {
    const row = store.markRead(req.params.id);
    if (!row) return send(res, 404, { error: 'notification not found' });
    send(res, 200, row);
  });
  router.get('/api/users/:id/notifications', (req, res) => {
    const unread = req.query.unread === '1';
    send(res, 200, store.listForUser(req.params.id, { unread }));
  });
  router.delete('/api/notifications/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'notification not found' });
    send(res, 204, null);
  });
}
