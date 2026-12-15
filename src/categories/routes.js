import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/categories on the router. */
export function mountCategories(router) {
  router.get('/api/categories', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/categories/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'category not found' });
    send(res, 200, row);
  });
  router.get('/api/categories/:id/path', (req, res) => {
    if (!store.get(req.params.id)) return send(res, 404, { error: 'category not found' });
    send(res, 200, store.pathNames(req.params.id));
  });
  router.post('/api/categories', (req, res) => {
    const field = missingField('categories', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    if (store.wouldCycle(req.body.id, req.body.parentId)) {
      return send(res, 409, { error: 'parentId would create a cycle' });
    }
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/categories/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'category not found' });
    send(res, 204, null);
  });
}
