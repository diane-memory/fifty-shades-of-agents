import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCheckout } from '../src/checkout/routes.js';
import * as products from '../src/products/store.js';
import * as inventory from '../src/inventory/store.js';
import * as carts from '../src/carts/store.js';
import * as coupons from '../src/coupons/store.js';
import * as orders from '../src/orders/store.js';
import * as invoices from '../src/invoices/store.js';

let router;
let product;
beforeEach(() => {
  products.reset();
  inventory.reset();
  carts.reset();
  coupons.reset();
  orders.reset();
  invoices.reset();
  router = createRouter();
  mountCheckout(router);
  product = products.create({ name: 'mug', price: 1000 });
  inventory.create({ productId: product.id, qty: 5 });
});

function cartWith(qty) {
  return carts.create({ userId: 'u1', items: [{ productId: product.id, qty }] });
}

test('turns a cart into an order and invoice, with the coupon applied and stock reserved', async () => {
  coupons.create({ code: 'SAVE10', percent: 10 });
  const cart = cartWith(2);
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cart.id, couponCode: 'SAVE10' } });
  assert.equal(res.status, 201);
  assert.equal(res.body.order.total, 1800);
  assert.equal(res.body.invoice.orderId, res.body.order.id);
  assert.equal(res.body.invoice.amount, 1800);
  assert.equal(res.body.invoice.paid, false);
  assert.equal(inventory.list()[0].qty, 3);
});

test('checks out without a coupon at the product price', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cartWith(1).id } });
  assert.equal(res.status, 201);
  assert.equal(res.body.order.total, 1000);
});

test('answers 404 for an unknown cart', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: 'nope' } });
  assert.equal(res.status, 404);
});

test('answers 404 for an unknown coupon and creates nothing', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cartWith(1).id, couponCode: 'NOPE' } });
  assert.equal(res.status, 404);
  assert.equal(orders.list().length, 0);
  assert.equal(invoices.list().length, 0);
});

test('answers 409 when stock is short and reserves nothing', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/checkout', body: { cartId: cartWith(9).id } });
  assert.equal(res.status, 409);
  assert.equal(inventory.list()[0].qty, 5);
  assert.equal(orders.list().length, 0);
});
