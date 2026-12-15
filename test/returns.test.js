import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountReturns } from '../src/returns/routes.js';
import * as store from '../src/returns/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountReturns(router);
});

test('creates and reads a returnRequest', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: "x", reason: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/returns/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown returnRequest', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/returns/nope' });
  assert.equal(got.status, 404);
});
