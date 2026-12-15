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
  const made = await router.handle({ method: 'POST', path: '/api/users', body: { name: "x", email: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/users/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the user list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/users', body: { name: 'u' + i, email: 'u' + i + '@x.test' } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/users' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/users', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/users', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('answers 404 for an unknown user', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/users/nope' });
  assert.equal(got.status, 404);
});

test('deletes a user, then 404s on the same id', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/users', body: { name: "x", email: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/users/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 409 when the email is already in use', async () => {
  const first = await router.handle({ method: 'POST', path: '/api/users', body: { name: 'a', email: 'dup@x.test' } });
  assert.equal(first.status, 201);
  const second = await router.handle({ method: 'POST', path: '/api/users', body: { name: 'b', email: 'dup@x.test' } });
  assert.equal(second.status, 409);
  assert.deepEqual(second.body, { error: 'email already in use', field: 'email' });
  assert.equal(store.list().length, 1);
});
