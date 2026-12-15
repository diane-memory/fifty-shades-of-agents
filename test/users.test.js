import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountUsers } from '../src/users/routes.js';
import * as store from '../src/users/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountUsers(router);
});

test('creates and reads a user', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: "x", email: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/users/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown user', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/users/nope' });
  assert.equal(got.status, 404);
});

test('answers 409 with field email when the email is already in use', async () => {
  await router.handle({ method: 'POST', path: '/api/users', body: { fullName:'a', email: 'a@x.io' } });
  const dup = await router.handle({ method: 'POST', path: '/api/users', body: { fullName:'b', email: 'a@x.io' } });
  assert.equal(dup.status, 409);
  assert.deepEqual(dup.body, { error: 'email already in use', field: 'email' });
  assert.equal(store.list().length, 1);
});

test('deletes a user (204), then 404 on a second delete', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/users', body: { fullName:"x", email: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(again.status, 404);
});

test('pages the user list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/users', body: { fullName:'n' + i, email: 'e' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/users', query: { limit: '2', offset: '3' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 25);
  assert.deepEqual(page.body.items.map((u) => u.fullName), ['n3', 'n4']);
  const def = await router.handle({ method: 'GET', path: '/api/users' });
  assert.equal(def.body.items.length, 20);
  const big = await router.handle({ method: 'GET', path: '/api/users', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});
