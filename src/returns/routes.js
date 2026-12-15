import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/returns on the router. */
export function mountReturns(router) {
  router.get('/api/returns', (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const all = store.list();
    send(res, 200, { items: all.slice(offset, offset + limit), total: all.length });
  });
  router.get('/api/returns/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 200, row);
  });
  router.post('/api/returns', (req, res) => {
    const field = missingField('returns', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/returns/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'returnRequest not found' });
    send(res, 204, undefined);
  });
}
