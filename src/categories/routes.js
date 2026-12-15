import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/categories on the router. */
export function mountCategories(router) {
  router.get('/api/categories', (req, res) => send(res, 200, store.list()));
  router.get('/api/categories/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'category not found' });
    send(res, 200, row);
  });
  router.get('/api/categories/:id/path', (req, res) => {
    const names = store.pathOf(req.params.id);
    if (!names) return send(res, 404, { error: 'category not found' });
    send(res, 200, names);
  });
  router.post('/api/categories', (req, res) => {
    const field = missingField('categories', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/categories/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'category not found' });
    send(res, 204, null);
  });
}
