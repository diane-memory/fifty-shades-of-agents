import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';
import * as returns from '../src/returns/store.js';
import * as orders from '../src/orders/store.js';
import * as invoices from '../src/invoices/store.js';
import * as payments from '../src/payments/store.js';
import * as refunds from '../src/refunds/store.js';
import * as inventory from '../src/inventory/store.js';

let router;
beforeEach(() => {
  for (const s of [returns, orders, invoices, payments, refunds, inventory]) s.reset();
  router = app();
});

test('approving a return refunds the payment in full and restocks the items', async () => {
  inventory.create({ productId: 'p1', qty: 0 });
  const order = orders.create({ userId: 'u1', items: [{ productId: 'p1', qty: 2 }], total: 1000, createdAt: new Date().toISOString() });
  orders.setStatus(order.id, 'delivered');
  const invoice = invoices.create({ orderId: order.id, amount: 1000 });
  const payment = payments.create({ invoiceId: invoice.id, amount: 1000 });

  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(made.status, 201);

  const approved = await router.handle({ method: 'POST', path: '/api/returns/' + made.body.id + '/approve' });
  assert.equal(approved.status, 200);
  assert.equal(approved.body.status, 'approved');
  assert.deepEqual(refunds.list().map((r) => [r.paymentId, r.amount]), [[payment.id, 1000]]);
  assert.equal(inventory.list()[0].qty, 2);

  const again = await router.handle({ method: 'POST', path: '/api/returns/' + made.body.id + '/approve' });
  assert.equal(again.status, 409);
  assert.equal(refunds.list().length, 1);
});

test('approving an unknown return answers 404', async () => {
  const got = await router.handle({ method: 'POST', path: '/api/returns/nope/approve' });
  assert.equal(got.status, 404);
});
