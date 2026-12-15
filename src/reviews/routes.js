import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/reviews on the router. */
export function mountReviews(router) {
  router.get('/api/reviews', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/reviews/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'review not found' });
    send(res, 200, row);
  });
  router.post('/api/reviews', (req, res) => {
    const field = missingField('reviews', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/reviews/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'review not found' });
    send(res, 204, null);
  });
}
