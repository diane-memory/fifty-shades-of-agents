import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountUsers } from '../src/users/routes.js';
import * as store from '../src/users/store.js';
import * as carts from '../src/carts/store.js';
import * as wishlists from '../src/wishlists/store.js';
import * as addresses from '../src/addresses/store.js';
import * as sessions from '../src/sessions/store.js';
import * as notifications from '../src/notifications/store.js';
import * as orders from '../src/orders/store.js';

let router;
beforeEach(() => {
  store.reset();
  for (const s of [carts, wishlists, addresses, sessions, notifications, orders]) s.reset();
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

test('paginates the user list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/users', body: { fullName: 'u' + i, email: 'u' + i + '@x.test' } });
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

test('deleting a user removes their carts, wishlists, addresses, sessions and notifications but keeps orders', async () => {
  const mine = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: 'd', email: 'd@x.test' } });
  const theirs = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: 'o', email: 'o@x.test' } });
  const id = mine.body.id;
  const otherId = theirs.body.id;
  for (const s of [carts, wishlists, addresses, sessions, notifications]) {
    s.create({ userId: id });
    s.create({ userId: otherId });
  }
  orders.create({ userId: id, items: [], total: 0 });
  const gone = await router.handle({ method: 'DELETE', path: '/api/users/' + id });
  assert.equal(gone.status, 204);
  assert.equal(store.get(id), null);
  for (const s of [carts, wishlists, addresses, sessions, notifications]) {
    assert.deepEqual(s.list().map((row) => row.userId), [otherId]);
  }
  assert.equal(orders.list().filter((o) => o.userId === id).length, 1);
});

test('deletes a user, then 404s on the same id', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: "x", email: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/users/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/users/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 409 when the email is already in use', async () => {
  const first = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: 'a', email: 'dup@x.test' } });
  assert.equal(first.status, 201);
  const second = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: 'b', email: 'dup@x.test' } });
  assert.equal(second.status, 409);
  assert.deepEqual(second.body, { error: 'email already in use', field: 'email' });
  assert.equal(store.list().length, 1);
});

test('answers 400 with the field when a required user field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/users', body: { email: 'm@x.test' } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'fullName');
  const wrong = await router.handle({ method: 'POST', path: '/api/users', body: { fullName: 42, email: 'w@x.test' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'fullName');
  assert.equal(store.list().length, 0);
});
