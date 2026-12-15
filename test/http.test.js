import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter, sendError } from '../src/shared/http.js';
import { app } from '../src/server.js';

test('sendError answers { error } without a field', () => {
  const res = {};
  sendError(res, 404, 'product not found');
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { error: 'product not found' });
});

test('sendError answers { error, field } when a field is named', () => {
  const res = {};
  sendError(res, 400, 'missing name', 'name');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'missing name', field: 'name' });
});

test('GET /api/routes lists every route, sorted by path then method', async () => {
  const router = createRouter();
  router.post('/b', () => {});
  router.get('/a/:id', () => {});
  router.delete('/a/:id', () => {});
  assert.deepEqual(router.list(), [
    { method: 'DELETE', path: '/a/:id' },
    { method: 'GET', path: '/a/:id' },
    { method: 'POST', path: '/b' },
  ]);
  const res = await app().handle({ method: 'GET', path: '/api/routes' });
  assert.equal(res.status, 200);
  assert.ok(res.body.some((r) => r.method === 'GET' && r.path === '/api/routes'));
  const paths = res.body.map((r) => r.path);
  assert.deepEqual(paths, [...paths].sort());
});
