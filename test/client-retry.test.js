import { test } from 'node:test';
import assert from 'node:assert/strict';
import { request } from '../src/client/retry.js';

/** A fake fetch that answers each call from `script`: a status number, or an Error to reject with. */
function fakeFetch(script) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    const next = script[Math.min(calls.length - 1, script.length - 1)];
    if (next instanceof Error) throw next;
    return { status: next };
  };
  return { fetchImpl, calls };
}

const sleeps = () => {
  const waited = [];
  return { waited, sleep: async (ms) => { waited.push(ms); } };
};

test('GET retries a 5xx answer with 100, 200, 400 ms backoff', async () => {
  const { fetchImpl, calls } = fakeFetch([500, 503, 502, 200]);
  const { waited, sleep } = sleeps();
  const res = await request('/api/users', {}, fetchImpl, sleep);
  assert.equal(res.status, 200);
  assert.equal(calls.length, 4);
  assert.deepEqual(waited, [100, 200, 400]);
});

test('GET retries network errors and gives up after 3 retries', async () => {
  const error = new TypeError('fetch failed');
  const { fetchImpl, calls } = fakeFetch([error]);
  const { waited, sleep } = sleeps();
  await assert.rejects(request('/api/users', { method: 'GET' }, fetchImpl, sleep), error);
  assert.equal(calls.length, 4);
  assert.deepEqual(waited, [100, 200, 400]);
});

test('GET returns the last 5xx answer once retries are used up', async () => {
  const { fetchImpl, calls } = fakeFetch([500]);
  const { sleep } = sleeps();
  const res = await request('/api/users', {}, fetchImpl, sleep);
  assert.equal(res.status, 500);
  assert.equal(calls.length, 4);
});

test('GET is not retried on 4xx answers', async () => {
  const { fetchImpl, calls } = fakeFetch([404]);
  const { waited, sleep } = sleeps();
  const res = await request('/api/users/9', {}, fetchImpl, sleep);
  assert.equal(res.status, 404);
  assert.equal(calls.length, 1);
  assert.deepEqual(waited, []);
});

for (const method of ['POST', 'PATCH', 'DELETE']) {
  test(`${method} is sent once, even on a 5xx answer or network error`, async () => {
    const { fetchImpl, calls } = fakeFetch([500]);
    const { waited, sleep } = sleeps();
    const res = await request('/api/users', { method }, fetchImpl, sleep);
    assert.equal(res.status, 500);
    assert.equal(calls.length, 1);
    assert.deepEqual(waited, []);

    const error = new TypeError('fetch failed');
    const failing = fakeFetch([error]);
    await assert.rejects(request('/api/users', { method }, failing.fetchImpl, sleep), error);
    assert.equal(failing.calls.length, 1);
  });
}
