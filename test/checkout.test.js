import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';
import * as products from '../src/products/store.js';
import * as carts from '../src/carts/store.js';
import * as coupons from '../src/coupons/store.js';
import * as inventory from '../src/inventory/store.js';
import * as orders from '../src/orders/store.js';
import * as invoices from '../src/invoices/store.js';

let router;
let apple;
let pear;
beforeEach(() => {
  for (const s of [products, carts, coupons, inventory, orders, invoices]) s.reset();
  router = app();
  apple = products.create({ name: 'Apple', price: 150 });
  pear = products.create({ name: 'Pear', price: 275 });
  inventory.create({ productId: apple.id, qty: 10 });
  inventory.create({ productId: pear.id, qty: 2 });
});

function cartWith(items) {
  return carts.create({ userId: 'u1', items });
}

function stockOf(productId) {
  return inventory.list().find((r) => r.productId === productId).qty;
}

test('checks out a cart into an order and an invoice for the total', async () => {
  const cart = cartWith([
    { productId: apple.id, qty: 2 },
    { productId: pear.id, qty: 1 },
  ]);
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cart.id } });
  assert.equal(res.status, 201);
  assert.equal(res.body.order.total, 2 * 150 + 275);
  assert.equal(res.body.order.userId, 'u1');
  assert.equal(res.body.invoice.orderId, res.body.order.id);
  assert.equal(res.body.invoice.amount, res.body.order.total);
  assert.equal(stockOf(apple.id), 8);
  assert.equal(stockOf(pear.id), 1);
});

test('applies a coupon percent to the order total', async () => {
  coupons.create({ code: 'SAVE10', percent: 10 });
  const cart = cartWith([{ productId: apple.id, qty: 2 }]);
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cart.id, couponCode: 'SAVE10' } });
  assert.equal(res.status, 201);
  assert.equal(res.body.order.subtotal, 300);
  assert.equal(res.body.order.discount, 30);
  assert.equal(res.body.order.total, 270);
  assert.equal(res.body.invoice.amount, 270);
});

test('reserves nothing when one line lacks stock', async () => {
  const cart = cartWith([
    { productId: apple.id, qty: 3 },
    { productId: pear.id, qty: 5 },
  ]);
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cart.id } });
  assert.equal(res.status, 409);
  assert.equal(orders.list().length, 0);
  assert.equal(invoices.list().length, 0);
  assert.equal(stockOf(apple.id), 10);
});

test('answers 404 for an unknown cart and for an unknown coupon', async () => {
  const noCart = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: 'nope' } });
  assert.equal(noCart.status, 404);
  const cart = cartWith([{ productId: apple.id, qty: 1 }]);
  const noCoupon = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cart.id, couponCode: 'NOPE' } });
  assert.equal(noCoupon.status, 404);
  assert.equal(orders.list().length, 0);
});

test('refuses an empty cart', async () => {
  const cart = cartWith([]);
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cart.id } });
  assert.equal(res.status, 400);
});
