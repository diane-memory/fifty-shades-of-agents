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

test('pages the user list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/users', body: { name: 'n' + i, email: 'e' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/users', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
  assert.equal(page.body.items[0].name, 'n2');
});

test('answers 409 when the email is already in use', async () => {
  await router.handle({ method: 'POST', path: '/api/users', body: { name: 'a', email: 'dup@x.io' } });
  const dup = await router.handle({ method: 'POST', path: '/api/users', body: { name: 'b', email: 'dup@x.io' } });
  assert.equal(dup.status, 409);
  assert.deepEqual(dup.body, { error: 'email already in use', field: 'email' });
  const page = await router.handle({ method: 'GET', path: '/api/users' });
  assert.equal(page.body.total, 1);
});

test('answers 404 for an unknown user', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/users/nope' });
  assert.equal(got.status, 404);
});

test('deletes a user, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/users', body: { name: "x", email: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/users/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/users', body: { email: 'a@b.c' } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'name');

  const wrong = await router.handle({ method: 'POST', path: '/api/users', body: { name: 42, email: 'a@b.c' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'name');
});
