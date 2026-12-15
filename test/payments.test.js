import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountPayments } from '../src/payments/routes.js';
import * as store from '../src/payments/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountPayments(router);
});

test('deletes a payment and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: 'x', amount: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/payments/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/payments/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/payments/' + made.body.id });
  assert.equal(again.status, 404);
});

test('creates and reads a payment', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/payments/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown payment', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/payments/nope' });
  assert.equal(got.status, 404);
});

test('paginates the payment list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: 'x', amount: i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/payments', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.deepEqual(page.body.items.map((r) => r.amount), [1, 2]);
});
