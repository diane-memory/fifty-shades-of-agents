import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountInvoices } from '../src/invoices/routes.js';
import * as store from '../src/invoices/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountInvoices(router);
});

test('deletes an invoice and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'x', amount: 1 } });
  const removed = await router.handle({ method: 'DELETE', path: '/api/invoices/' + made.body.id });
  assert.equal(removed.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/invoices/' + made.body.id });
  assert.equal(again.status, 404);
});

test('creates and reads a invoice', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/invoices/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the invoice list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: "x", amount: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/invoices', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('answers 404 for an unknown invoice', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/invoices/nope' });
  assert.equal(got.status, 404);
});
