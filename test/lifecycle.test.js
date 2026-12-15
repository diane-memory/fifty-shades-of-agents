import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';

test('a user registers, buys, pays, and the order ships and is delivered', async () => {
  const api = app();
  const call = (method, path, body) => api.handle({ method, path, body });

  const user = await call('POST', '/api/users', { fullName: 'Ada', email: 'ada@example.com' });
  assert.equal(user.status, 201);

  const product = await call('POST', '/api/products', { name: 'Lamp', price: 1250 });
  assert.equal(product.status, 201);
  const stock = await call('POST', '/api/inventory', { productId: product.body.id, qty: 5 });
  assert.equal(stock.status, 201);

  const cart = await call('POST', '/api/carts', {
    userId: user.body.id,
    items: [{ productId: product.body.id, qty: 2 }],
  });
  assert.equal(cart.status, 201);

  const checkout = await call('POST', '/api/checkout', { cartId: cart.body.id });
  assert.equal(checkout.status, 201);
  const { order, invoice } = checkout.body;
  assert.equal(order.total, 2500);
  assert.equal(invoice.amount, 2500);
  assert.equal(invoice.paid, undefined);

  const payment = await call('POST', '/api/payments', { invoiceId: invoice.id, amount: invoice.amount });
  assert.equal(payment.status, 201);

  const paid = await call('POST', '/api/orders/' + order.id + '/status', { status: 'paid' });
  assert.equal(paid.status, 200);
  assert.equal(paid.body.status, 'paid');

  const shipment = await call('POST', '/api/shipments', { orderId: order.id, carrier: 'UPS' });
  assert.equal(shipment.status, 201);
  const shipped = await call('POST', '/api/orders/' + order.id + '/status', { status: 'shipped' });
  assert.equal(shipped.status, 200);

  const delivered = await call('POST', '/api/orders/' + order.id + '/status', { status: 'delivered' });
  assert.equal(delivered.status, 200);
  const final = await call('GET', '/api/orders/' + order.id);
  assert.equal(final.body.status, 'delivered');
});
