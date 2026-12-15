import * as carts from '../carts/store.js';
import * as products from '../products/store.js';
import * as coupons from '../coupons/store.js';
import * as inventory from '../inventory/store.js';
import * as orders from '../orders/store.js';
import * as invoices from '../invoices/store.js';
import { send } from '../shared/http.js';
import { sum } from '../shared/money.js';

/** Mounts /api/checkout on the router. */
export function mountCheckout(router) {
  // Body { cartId, couponCode? }. Turns the cart into an order, reserves its stock and
  // creates the invoice for the order total. Nothing changes unless every check passes.
  router.post('/api/checkout', (req, res) => {
    const { cartId, couponCode } = req.body || {};
    if (cartId == null) return send(res, 400, { error: 'missing cartId' });
    const cart = carts.get(String(cartId));
    if (!cart) return send(res, 404, { error: 'cart not found' });
    if (!cart.items.length) return send(res, 400, { error: 'cart is empty' });

    const lines = [];
    for (const item of cart.items) {
      const product = products.get(String(item.productId));
      if (!product) return send(res, 400, { error: 'unknown product ' + item.productId });
      const qty = item.qty ?? 1;
      lines.push({ productId: String(item.productId), qty, price: product.price });
    }

    let coupon = null;
    if (couponCode != null) {
      coupon = coupons.findByCode(couponCode);
      if (!coupon) return send(res, 404, { error: 'coupon not found' });
    }

    // Check all the stock before taking any, so a short line leaves nothing reserved.
    for (const line of lines) {
      const stock = inventory.list().find((r) => r.productId === line.productId);
      if (!stock || stock.qty < line.qty) return send(res, 409, { error: 'insufficient stock for ' + line.productId });
    }
    for (const line of lines) inventory.reserve(line.productId, line.qty);

    const subtotal = sum(lines.map((line) => line.price * line.qty));
    const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
    const order = orders.create({
      userId: cart.userId,
      items: lines,
      couponCode: coupon ? coupon.code : null,
      subtotal,
      discount,
      total: subtotal - discount,
    });
    const invoice = invoices.create({ orderId: order.id, amount: order.total });
    send(res, 201, { order, invoice });
  });
}
