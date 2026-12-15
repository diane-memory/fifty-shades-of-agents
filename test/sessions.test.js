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
});

test('finds a session by its token', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'x' } });
  const got = await router.handle({ method: 'GET', path: '/api/sessions/by-token/' + made.body.token });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown token', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/sessions/by-token/' + '0'.repeat(32) });
  assert.equal(got.status, 404);
});

test('pages GET /api/sessions with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'u' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/sessions', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((s) => s.userId), ['u2', 'u3']);
});

test('answers 400 with the field when userId is missing', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/sessions', body: { token: 'x' } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'userId');
  assert.ok(res.body.error);
});

test('deletes a session, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'u1' } });
  const del = await router.handle({ method: 'DELETE', path: '/api/sessions/' + made.body.id });
  assert.equal(del.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/sessions/' + made.body.id });
  assert.equal(again.status, 404);
});

test('answers 400 with the field when userId has the wrong type', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 7 } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'userId');
});
