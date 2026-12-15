import * as store from './store.js';
import { send, sendError } from '../shared/http.js';
import { SHAPES, badField } from '../shared/types.js';

/** A country is a two-letter upper-case code, e.g. "US". */
const COUNTRY = /^[A-Z]{2}$/;

/** Mounts /api/addresses and /api/users/:id/addresses on the router. */
export function mountAddresses(router) {
  router.get('/api/addresses', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    send(res, 200, store.list({ limit, offset }));
  });
  router.get('/api/addresses/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'address not found' });
    send(res, 200, row);
  });
  router.get('/api/users/:id/addresses', (req, res) => send(res, 200, store.listForUser(req.params.id)));
  router.post('/api/addresses', (req, res) => {
    const field = badField('addresses', req.body);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    if (!COUNTRY.test(req.body.country)) return sendError(res, 400, 'country must be a two-letter upper-case code', 'country');
    send(res, 201, store.create(req.body));
  });
  router.patch('/api/addresses/:id', (req, res) => {
    const existing = store.get(req.params.id);
    if (!existing) return send(res, 404, { error: 'address not found' });
    const patch = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => k in SHAPES.addresses));
    const merged = { ...existing, ...patch };
    const field = badField('addresses', merged);
    if (field) return sendError(res, 400, 'invalid ' + field, field);
    if (!COUNTRY.test(merged.country)) return sendError(res, 400, 'country must be a two-letter upper-case code', 'country');
    send(res, 200, store.update(req.params.id, patch));
  });
  router.delete('/api/addresses/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'address not found' });
    send(res, 204, null);
  });
}
