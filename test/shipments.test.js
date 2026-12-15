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

test('answers 400 with the field when orderId is missing', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/shipments', body: { carrier: 'x' } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'orderId');
  assert.ok(res.body.error);
});

test('answers 400 with the field when carrier has the wrong type', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'x', carrier: 7 } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'carrier');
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

test('pages the shipment list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'x', carrier: 'x' } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/shipments', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('defaults the shipment page size to 20 and caps it at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'x', carrier: 'x' } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/shipments' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const capped = await router.handle({ method: 'GET', path: '/api/shipments', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('generates a tracking number from the carrier prefix and eight digits', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'o1', carrier: 'dhl express' } });
  assert.equal(made.status, 201);
  assert.match(made.body.trackingNumber, /^DHL\d{8}$/);
});

test('tracking numbers are unique across shipments', async () => {
  const numbers = new Set();
  for (let i = 0; i < 200; i++) {
    const made = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'o' + i, carrier: 'ups' } });
    numbers.add(made.body.trackingNumber);
  }
  assert.equal(numbers.size, 200);
});
