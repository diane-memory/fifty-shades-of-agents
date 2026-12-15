import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountDiscounts } from '../src/discounts/routes.js';
import * as store from '../src/discounts/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountDiscounts(router);
});

test('creates and reads a discount', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: "x", percent: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/discounts/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown discount', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/discounts/nope' });
  assert.equal(got.status, 404);
});

test('deletes a discount with 204, then 404 when it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: "x", percent: 1 } });
  const first = await router.handle({ method: 'DELETE', path: '/api/discounts/' + made.body.id });
  assert.equal(first.status, 204);
  const second = await router.handle({ method: 'DELETE', path: '/api/discounts/' + made.body.id });
  assert.equal(second.status, 404);
});
