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

test('paginates the supplier list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 's' + i, email: 's' + i + '@x.test' } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/suppliers' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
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

test('deletes a supplier, then 404s on the same id', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 404);
});
