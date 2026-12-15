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
  assert.equal(store.list().total, 0);
});

test('pages the address list, 20 by default and at most 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: 'x', line1: 'a' + i, city: 'x', country: 'US' } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/addresses' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const page = await router.handle({ method: 'GET', path: '/api/addresses', query: { limit: '5', offset: '23' } });
  assert.deepEqual(page.body.items.map((a) => a.line1), ['a23', 'a24']);
  const capped = await router.handle({ method: 'GET', path: '/api/addresses', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const base = { userId: 'x', line1: 'x', city: 'x', country: 'US' };
  const missing = await router.handle({ method: 'POST', path: '/api/addresses', body: { ...base, city: undefined } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'city');
  const wrong = await router.handle({ method: 'POST', path: '/api/addresses', body: { ...base, line1: 42 } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'line1');
  const bad = await router.handle({ method: 'POST', path: '/api/addresses', body: { ...base, country: 'usa' } });
  assert.equal(bad.body.field, 'country');
  assert.equal(store.list().total, 0);
});

test('patches only the known fields of an address, validating the result', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/addresses', body: { userId: 'x', line1: 'a', city: 'x', country: 'US' } });
  const id = made.body.id;
  const ok = await router.handle({ method: 'PATCH', path: '/api/addresses/' + id, body: { city: 'Lyon', country: 'FR', id: '999', userId: 'y' } });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { id, userId: 'y', line1: 'a', city: 'Lyon', country: 'FR' });
  const bad = await router.handle({ method: 'PATCH', path: '/api/addresses/' + id, body: { country: 'fr' } });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.field, 'country');
  const wrong = await router.handle({ method: 'PATCH', path: '/api/addresses/' + id, body: { line1: null } });
  assert.equal(wrong.body.field, 'line1');
  assert.equal(store.get(id).country, 'FR');
  const missing = await router.handle({ method: 'PATCH', path: '/api/addresses/nope', body: { city: 'x' } });
  assert.equal(missing.status, 404);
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
