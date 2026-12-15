import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';
import * as orders from '../src/orders/store.js';
import * as invoices from '../src/invoices/store.js';
import * as payments from '../src/payments/store.js';
import * as refunds from '../src/refunds/store.js';
import * as inventory from '../src/inventory/store.js';
import * as returns from '../src/returns/store.js';

const DAY_MS = 24 * 60 * 60 * 1000;

let router;
beforeEach(() => {
  for (const s of [orders, invoices, payments, refunds, inventory, returns]) s.reset();
  router = app();
});

/** A delivered order with one invoice paid in two payments, and stock left after the sale. */
function paidDeliveredOrder() {
  const order = orders.create({
    userId: 'u1',
    items: [{ productId: 'p1', qty: 2 }],
    total: 5000,
    status: 'delivered',
    createdAt: new Date(Date.now() - 5 * DAY_MS).toISOString(),
  });
  const invoice = invoices.create({ orderId: order.id, amount: 5000 });
  const first = payments.create({ invoiceId: invoice.id, amount: 3000 });
  const second = payments.create({ invoiceId: invoice.id, amount: 2000 });
  const stock = inventory.create({ productId: 'p1', qty: 7 });
  return { order, invoice, payments: [first, second], stock };
}

test('approving a return refunds the payments in full and restocks the items', async () => {
  const { order, payments: paid, stock } = paidDeliveredOrder();
  const opened = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(opened.status, 201);

  const approved = await router.handle({ method: 'POST', path: `/api/returns/${opened.body.id}/approve` });
  assert.equal(approved.status, 200);
  assert.equal(approved.body.status, 'approved');

  const refunded = refunds.list().map((r) => [r.paymentId, r.amount]);
  assert.deepEqual(refunded, [[paid[0].id, 3000], [paid[1].id, 2000]]);
  assert.equal(stock.qty, 9);
});

test('approving twice does not refund or restock again', async () => {
  const { order, stock } = paidDeliveredOrder();
  const opened = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  await router.handle({ method: 'POST', path: `/api/returns/${opened.body.id}/approve` });
  const again = await router.handle({ method: 'POST', path: `/api/returns/${opened.body.id}/approve` });
  assert.equal(again.status, 409);
  assert.equal(refunds.list().length, 2);
  assert.equal(stock.qty, 9);
});

test('approving an unknown return answers 404', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/returns/nope/approve' });
  assert.equal(res.status, 404);
});
