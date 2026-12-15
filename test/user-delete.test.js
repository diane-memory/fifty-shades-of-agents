import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';
import * as users from '../src/users/store.js';
import * as carts from '../src/carts/store.js';
import * as wishlists from '../src/wishlists/store.js';
import * as addresses from '../src/addresses/store.js';
import * as sessions from '../src/sessions/store.js';
import * as notifications from '../src/notifications/store.js';
import * as orders from '../src/orders/store.js';

test('deleting a user removes their carts, wishlists, addresses, sessions and notifications but keeps orders', async () => {
  const api = app();
  const user = users.create({ name: 'Grace', email: 'grace@example.com' });
  const other = users.create({ name: 'Linus', email: 'linus@example.com' });

  const cart = carts.create({ userId: user.id, items: [] });
  const wishlist = wishlists.create({ userId: user.id, productIds: [] });
  const address = addresses.create({ userId: user.id, line1: '1 Main', city: 'Paris', country: 'FR' });
  const session = sessions.create({ userId: user.id });
  const notice = notifications.create({ userId: user.id, text: 'hello' });
  const order = orders.create({ userId: user.id, items: [], total: 0 });

  const otherCart = carts.create({ userId: other.id, items: [] });

  const gone = await api.handle({ method: 'DELETE', path: '/api/users/' + user.id });
  assert.equal(gone.status, 204);

  assert.equal(users.get(user.id), null);
  assert.equal(carts.get(cart.id), null);
  assert.equal(wishlists.get(wishlist.id), null);
  assert.equal(addresses.get(address.id), null);
  assert.equal(sessions.get(session.id), null);
  assert.equal(notifications.get(notice.id), null);

  assert.ok(orders.get(order.id), 'orders stay after the user is deleted');
  assert.ok(carts.get(otherCart.id), 'other users keep their rows');
  assert.ok(users.get(other.id));
});

test('answers 404 when deleting an unknown user', async () => {
  const api = app();
  const res = await api.handle({ method: 'DELETE', path: '/api/users/nope' });
  assert.equal(res.status, 404);
});
