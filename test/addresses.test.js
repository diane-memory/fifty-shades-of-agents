import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountAddresses } from '../src/addresses/routes.js';
import * as store from '../src/addresses/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountAddresses(router);
});

test('creates and reads a address', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: "x", line1: "x", city: "x", country: "US" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/addresses/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the address list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: "x", line1: "x", city: "x", country: "US" } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/addresses', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('rejects a country that is not a two-letter upper-case code', async () => {
  for (const country of ['us', 'USA', 'U', 'U1', '']) {
    const res = await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: 'x', line1: 'x', city: 'x', country } });
    assert.equal(res.status, 400, country);
  }
});

test('lists the addresses of one user', async () => {
  const body = (userId) => ({ userId, line1: 'x', city: 'x', country: 'US' });
  await router.handle({ method: 'POST', path: '/api/addresses', body: body('u1') });
  await router.handle({ method: 'POST', path: '/api/addresses', body: body('u2') });
  await router.handle({ method: 'POST', path: '/api/addresses', body: body('u1') });
  const res = await router.handle({ method: 'GET', path: '/api/users/u1/addresses' });
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 2);
  assert.ok(res.body.every((row) => row.userId === 'u1'));
});

test('answers 404 for an unknown address', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/addresses/nope' });
  assert.equal(got.status, 404);
});

test('deletes an address and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: "x", line1: "x", city: "x", country: "US" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/addresses/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/addresses/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/addresses/' + made.body.id });
  assert.equal(again.status, 404);
});
