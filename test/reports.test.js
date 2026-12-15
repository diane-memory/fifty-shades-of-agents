import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountReports } from '../src/reports/routes.js';
import * as invoices from '../src/invoices/store.js';

let router;
beforeEach(() => {
  invoices.reset();
  router = createRouter();
  mountReports(router);
});

/** Creates an invoice and pins its createdAt day, since the store stamps the current time. */
function invoiceOn(day, amount, paid) {
  const row = invoices.create({ orderId: 'o', amount, paid });
  row.createdAt = day + 'T12:00:00.000Z';
  return row;
}

test('totals paid invoices per day in cents, in ascending day order', async () => {
  invoiceOn('2026-12-02', 1250, true);
  invoiceOn('2026-12-01', 300, true);
  invoiceOn('2026-12-02', 500, true);
  const got = await router.handle({ method: 'GET', path: '/api/reports/sales' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, [
    { date: '2026-12-01', total: 300 },
    { date: '2026-12-02', total: 1750 },
  ]);
});

test('leaves out invoices that are not paid', async () => {
  invoiceOn('2026-12-01', 1000, false);
  const got = await router.handle({ method: 'GET', path: '/api/reports/sales' });
  assert.deepEqual(got.body, []);
});

test('filters by from and to, inclusive', async () => {
  invoiceOn('2026-12-01', 100, true);
  invoiceOn('2026-12-02', 200, true);
  invoiceOn('2026-12-03', 400, true);
  const got = await router.handle({ method: 'GET', path: '/api/reports/sales', query: { from: '2026-12-02', to: '2026-12-03' } });
  assert.deepEqual(got.body, [
    { date: '2026-12-02', total: 200 },
    { date: '2026-12-03', total: 400 },
  ]);
});

test('answers 400 for a malformed date', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/reports/sales', query: { from: '12/01/2026' } });
  assert.equal(got.status, 400);
  assert.equal(got.body.field, 'from');
});
