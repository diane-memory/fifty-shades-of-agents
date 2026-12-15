import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountNotifications } from '../src/notifications/routes.js';
import * as store from '../src/notifications/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountNotifications(router);
});

test('creates and reads a notification', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: "x", text: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/notifications/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the notification list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'x', text: 'x' } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/notifications', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('rejects a create with a missing or wrong-typed field, naming it', async () => {
  const noUser = await router.handle({ method: 'POST', path: '/api/notifications', body: { text: 'x' } });
  assert.equal(noUser.status, 400);
  assert.equal(noUser.body.field, 'userId');
  const badText = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'x', text: 5 } });
  assert.equal(badText.status, 400);
  assert.equal(badText.body.field, 'text');
});

test('answers 404 for an unknown notification', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/notifications/nope' });
  assert.equal(got.status, 404);
});

test('marks a notification read and answers 404 for an unknown one', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'x', text: 'x' } });
  const read = await router.handle({ method: 'POST', path: '/api/notifications/' + made.body.id + '/read' });
  assert.equal(read.status, 200);
  assert.equal(read.body.read, true);
  const missing = await router.handle({ method: 'POST', path: '/api/notifications/nope/read' });
  assert.equal(missing.status, 404);
});

test('lists a user notifications, optionally only the unread ones', async () => {
  const a = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u1', text: 'a' } });
  await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u1', text: 'b' } });
  await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u2', text: 'c' } });
  await router.handle({ method: 'POST', path: '/api/notifications/' + a.body.id + '/read' });
  const all = await router.handle({ method: 'GET', path: '/api/users/u1/notifications' });
  assert.equal(all.body.total, 2);
  const unread = await router.handle({ method: 'GET', path: '/api/users/u1/notifications', query: { unread: '1' } });
  assert.equal(unread.body.total, 1);
  assert.equal(unread.body.items[0].text, 'b');
});

test('deletes a notification and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: "x", text: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/notifications/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/notifications/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/notifications/' + made.body.id });
  assert.equal(again.status, 404);
});
