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

test('answers 404 for an unknown address', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/addresses/nope' });
  assert.equal(got.status, 404);
});

test('rejects a country that is not a two-letter upper-case code', async () => {
  for (const country of ['usa', 'U', 'us', 'U1', '', 'USA']) {
    const res = await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: 'x', line1: 'x', city: 'x', country } });
    assert.equal(res.status, 400, country);
  }
  assert.equal(store.list().length, 0);
});

test('lists the addresses of one user', async () => {
  await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: '7', line1: 'a', city: 'x', country: 'FR' } });
  await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: '8', line1: 'b', city: 'x', country: 'DE' } });
  const got = await router.handle({ method: 'GET', path: '/api/users/7/addresses' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body.map((a) => a.line1), ['a']);
});

test('deletes an address, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: 'x', line1: 'x', city: 'x', country: 'US' } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/addresses/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/addresses/' + made.body.id });
  assert.equal(again.status, 404);
  assert.equal(store.get(made.body.id), null);
});
