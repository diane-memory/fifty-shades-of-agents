import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { missingField, wrongTypeField, SHAPES } from '../shared/types.js';

/** Mounts /api/notifications on the router. */
export function mountNotifications(router) {
  router.get('/api/notifications', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/notifications/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'notification not found' });
    send(res, 200, row);
  });
  router.get('/api/users/:id/notifications', (req, res) => {
    const unread = req.query.unread === '1';
    const rows = store.list().filter((n) => n.userId === req.params.id && (!unread || !n.read));
    send(res, 200, { items: rows, total: rows.length });
  });
  router.post('/api/notifications/:id/read', (req, res) => {
    const row = store.markRead(req.params.id);
    if (!row) return send(res, 404, { error: 'notification not found' });
    send(res, 200, row);
  });
  router.post('/api/notifications', (req, res) => {
    const missing = missingField('notifications', req.body);
    if (missing) return sendError(res, 400, 'missing ' + missing, missing);
    const wrong = wrongTypeField('notifications', req.body);
    if (wrong) return sendError(res, 400, wrong + ' must be a ' + SHAPES.notifications[wrong].type, wrong);
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/notifications/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'notification not found' });
    send(res, 204, undefined);
  });
}
