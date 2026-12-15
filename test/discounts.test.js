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

test('paginates the discount list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'p' + i, percent: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/discounts', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 2);
  assert.equal(page.body.items[0].productId, 'p1');
});

test('answers 404 for an unknown discount', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/discounts/nope' });
  assert.equal(got.status, 404);
});

test('deletes a discount and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'p', percent: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/discounts/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/discounts/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/discounts/' + made.body.id });
  assert.equal(got.status, 404);
});
