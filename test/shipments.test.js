import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountShipments } from '../src/shipments/routes.js';
import * as store from '../src/shipments/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountShipments(router);
});

test('creates and reads a shipment', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: "x", carrier: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/shipments/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown shipment', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/shipments/nope' });
  assert.equal(got.status, 404);
});

test('deletes a shipment and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: "x", carrier: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/shipments/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/shipments/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/shipments/' + made.body.id });
  assert.equal(again.status, 404);
});
