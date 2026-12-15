import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/reviews on the router. */
export function mountReviews(router) {
  router.get('/api/reviews', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/reviews/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'review not found' });
    send(res, 200, row);
  });
  router.post('/api/reviews', (req, res) => {
    const field = missingField('reviews', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    const { rating } = req.body;
    if (typeof rating !== 'number' || rating < 1 || rating > 5) return send(res, 400, { error: 'rating must be between 1 and 5' });
    send(res, 201, store.create(req.body));
  });
  router.get('/api/products/:id/rating', (req, res) => {
    const ratings = store.list().filter((row) => row.productId === req.params.id).map((row) => row.rating);
    const average = ratings.length ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : null;
    send(res, 200, { productId: req.params.id, rating: average });
  });
  router.delete('/api/reviews/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'review not found' });
    send(res, 204, undefined);
  });
}
