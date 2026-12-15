import * as store from './store.js';
import { send } from '../shared/http.js';
import { missingField } from '../shared/types.js';

/** Mounts /api/invoices on the router. */
export function mountInvoices(router) {
  router.get('/api/invoices', (req, res) => send(res, 200, store.list()));
  router.get('/api/invoices/:id', (req, res) => {
    const row = store.get(req.params.id);
    if (!row) return send(res, 404, { error: 'invoice not found' });
    send(res, 200, row);
  });
  router.post('/api/invoices', (req, res) => {
    const field = missingField('invoices', req.body);
    if (field) return send(res, 400, { error: 'missing ' + field });
    send(res, 201, store.create(req.body));
  });
  router.delete('/api/invoices/:id', (req, res) => {
    if (!store.remove(req.params.id)) return send(res, 404, { error: 'invoice not found' });
    send(res, 204, undefined);
  });
}
