import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountWarehouses } from '../src/warehouses/routes.js';
import * as store from '../src/warehouses/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountWarehouses(router);
});

test('creates and reads a warehouse', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: "x", city: "x", capacity: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the warehouse list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'x', city: 'x', capacity: 1 } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/warehouses' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/warehouses', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/warehouses', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('deletes a warehouse and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'x', city: 'x', capacity: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/warehouses/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/warehouses/' + made.body.id });
  assert.equal(again.status, 404);
});

test('answers 404 for an unknown warehouse', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/nope' });
  assert.equal(got.status, 404);
});
