import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountSessions } from '../src/sessions/routes.js';
import * as store from '../src/sessions/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountSessions(router);
});

test('creates and reads a session', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/sessions/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown session', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/sessions/nope' });
  assert.equal(got.status, 404);
});

test('generates a 32-hex-character token on create', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'x' } });
  assert.match(made.body.token, /^[0-9a-f]{32}$/);
  const other = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'y' } });
  assert.notEqual(made.body.token, other.body.token);
});

test('finds a session by its token', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'x' } });
  const got = await router.handle({ method: 'GET', path: '/api/sessions/by-token/' + made.body.token });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown token', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/sessions/by-token/deadbeef' });
  assert.equal(got.status, 404);
});
