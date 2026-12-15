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

test('answers 404 for an unknown warehouse', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/nope' });
  assert.equal(got.status, 404);
});
