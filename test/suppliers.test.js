import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountSuppliers } from '../src/suppliers/routes.js';
import * as store from '../src/suppliers/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountSuppliers(router);
});

test('creates and reads a supplier', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope' });
  assert.equal(got.status, 404);
});
