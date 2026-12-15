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

test('pages the shipment list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'o' + i, carrier: 'x' } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/shipments', query: {} });
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/shipments', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/shipments', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('generates a unique tracking number from the carrier prefix on create', async () => {
  const a = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'x', carrier: 'dhl express' } });
  const b = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'y', carrier: 'dhl express' } });
  assert.match(a.body.trackingNumber, /^DHL\d{8}$/);
  assert.match(b.body.trackingNumber, /^DHL\d{8}$/);
  assert.notEqual(a.body.trackingNumber, b.body.trackingNumber);
});

test('pads a short carrier name to a three-letter prefix', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: 'x', carrier: 'x' } });
  assert.match(made.body.trackingNumber, /^XXX\d{8}$/);
});

test('answers 404 for an unknown shipment', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/shipments/nope' });
  assert.equal(got.status, 404);
});

test('deletes a shipment, then answers 404', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/shipments', body: { orderId: "x", carrier: "x" } });
  const del = await router.handle({ method: 'DELETE', path: '/api/shipments/' + made.body.id });
  assert.equal(del.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/shipments/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/shipments/' + made.body.id });
  assert.equal(again.status, 404);
});
