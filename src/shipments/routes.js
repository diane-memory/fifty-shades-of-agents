import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/shipments on the router. */
export function mountShipments(router) {
  router.get('/api/shipments', (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit ?? '20', 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset ?? '0', 10) || 0, 0);
    send(res, 200, store.page(limit, offset));
  });
  router.get('/api/shipments/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'shipment not found' });
    send(res, 200, row);
  });
  router.post('/api/shipments', (req, res) => {
    const field = missingField('shipments', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/shipments/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'shipment not found' });
    send(res, 204, null);
  });
}
