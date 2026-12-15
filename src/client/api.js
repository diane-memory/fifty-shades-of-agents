/** The client the web app uses. `base` is the API's origin. */
import { request } from './retry.js';

const base = '';

/** @returns {Promise<import('../shared/types.js').User[]>} */
/** @returns {Promise<{items: import('../shared/types.js').User[], total: number}>} */
export async function listUsers({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/users?limit=' + limit + '&offset=' + offset)).json();
}

export async function getUser(id) {
  return (await request(base + '/api/users/' + id)).json();
}

export async function createUser(data) {
  return (await request(base + '/api/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteUser(id) {
  return (await request(base + '/api/users/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Product[]>} */
export async function listProducts({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/products?limit=' + limit + '&offset=' + offset)).json();
}

export async function getProduct(id) {
  return (await request(base + '/api/products/' + id)).json();
}

export async function createProduct(data) {
  return (await request(base + '/api/products', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Order[]>} */
export async function listOrders({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/orders?limit=' + limit + '&offset=' + offset)).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteOrder(id) {
  return (await request(base + '/api/orders/' + id, { method: 'DELETE' })).status;
}

export async function getOrder(id) {
  return (await request(base + '/api/orders/' + id)).json();
}

export async function createOrder(data) {
  return (await request(base + '/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Cart[]>} */
export async function listCarts({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/carts?limit=' + limit + '&offset=' + offset)).json();
}

export async function getCart(id) {
  return (await request(base + '/api/carts/' + id)).json();
}

export async function createCart(data) {
  return (await request(base + '/api/carts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteCart(id) {
  return (await request(base + '/api/carts/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Review[]>} */
export async function listReviews({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/reviews?limit=' + limit + '&offset=' + offset)).json();
}

export async function getReview(id) {
  return (await request(base + '/api/reviews/' + id)).json();
}

export async function createReview(data) {
  return (await request(base + '/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteReview(id) {
  return (await request(base + '/api/reviews/' + id, { method: 'DELETE' })).status;
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteReturnRequest(id) {
  return (await request(base + '/api/returns/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Invoice[], total: number}>} */
export async function listInvoices({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/invoices?limit=' + limit + '&offset=' + offset)).json();
}

export async function getInvoice(id) {
  return (await request(base + '/api/invoices/' + id)).json();
}

export async function createInvoice(data) {
  return (await request(base + '/api/invoices', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteInvoice(id) {
  return (await request(base + '/api/invoices/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Shipment[], total: number}>} */
export async function listShipments({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/shipments?limit=' + limit + '&offset=' + offset)).json();
}

export async function getShipment(id) {
  return (await request(base + '/api/shipments/' + id)).json();
}

export async function createShipment(data) {
  return (await request(base + '/api/shipments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 on success, 404 when missing. */
export async function deleteShipment(id) {
  return (await request(base + '/api/shipments/' + id, { method: 'DELETE' })).status;
}

/** Resolves to the HTTP status: 204 on success, 404 when missing. */
export async function deleteProduct(id) {
  return (await request(base + '/api/products/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Coupon[], total: number}>} */
export async function listCoupons({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/coupons?limit=' + limit + '&offset=' + offset)).json();
}

export async function getCoupon(id) {
  return (await request(base + '/api/coupons/' + id)).json();
}

export async function createCoupon(data) {
  return (await request(base + '/api/coupons', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the raw Response: 204 when deleted, 404 when missing. */
export function deleteCoupon(id) {
  return request(base + '/api/coupons/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').StockItem[]>} */
export async function listInventory({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/inventory?limit=' + limit + '&offset=' + offset)).json();
}

export async function getStockItem(id) {
  return (await request(base + '/api/inventory/' + id)).json();
}

export async function createStockItem(data) {
  return (await request(base + '/api/inventory', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 on success, 404 when missing. */
export async function deleteStockItem(id) {
  return (await request(base + '/api/inventory/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Payment[]>} */
export async function listPayments({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/payments?limit=' + limit + '&offset=' + offset)).json();
}

export async function getPayment(id) {
  return (await request(base + '/api/payments/' + id)).json();
}

export async function createPayment(data) {
  return (await request(base + '/api/payments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 on success, 404 when missing. */
export async function deletePayment(id) {
  return (await request(base + '/api/payments/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Category[]>} */
export async function listCategories({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/categories?limit=' + limit + '&offset=' + offset)).json();
}

export async function getCategory(id) {
  return (await request(base + '/api/categories/' + id)).json();
}

export async function createCategory(data) {
  return (await request(base + '/api/categories', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the raw Response: 204 when deleted, 404 when missing. */
export function deleteCategory(id) {
  return request(base + '/api/categories/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').Address[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Address[], total: number}>} */
export async function listAddresses({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/addresses?limit=' + limit + '&offset=' + offset)).json();
}

export async function getAddress(id) {
  return (await request(base + '/api/addresses/' + id)).json();
}

export async function createAddress(data) {
  return (await request(base + '/api/addresses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteAddress(id) {
  return (await request(base + '/api/addresses/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Wishlist[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Wishlist[], total: number}>} */
export async function listWishlists({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/wishlists?limit=' + limit + '&offset=' + offset)).json();
}

export async function getWishlist(id) {
  return (await request(base + '/api/wishlists/' + id)).json();
}

export async function createWishlist(data) {
  return (await request(base + '/api/wishlists', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteWishlist(id) {
  return (await request(base + '/api/wishlists/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').ReturnRequest[]>} */
export async function listReturns({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/returns?limit=' + limit + '&offset=' + offset)).json();
}

export async function getReturnRequest(id) {
  return (await request(base + '/api/returns/' + id)).json();
}

export async function createReturnRequest(data) {
  return (await request(base + '/api/returns', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Supplier[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Supplier[], total: number}>} */
export async function listSuppliers({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/suppliers?limit=' + limit + '&offset=' + offset)).json();
}

export async function getSupplier(id) {
  return (await request(base + '/api/suppliers/' + id)).json();
}

export async function createSupplier(data) {
  return (await request(base + '/api/suppliers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteSupplier(id) {
  return (await request(base + '/api/suppliers/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Warehouse[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Warehouse[], total: number}>} */
export async function listWarehouses({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/warehouses?limit=' + limit + '&offset=' + offset)).json();
}

export async function deleteWarehouse(id) {
  return (await request(base + '/api/warehouses/' + id, { method: 'DELETE' })).status;
}

export async function getWarehouse(id) {
  return (await request(base + '/api/warehouses/' + id)).json();
}

export async function createWarehouse(data) {
  return (await request(base + '/api/warehouses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Notification[]>} */
export async function listNotifications({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/notifications?limit=' + limit + '&offset=' + offset)).json();
}

export async function getNotification(id) {
  return (await request(base + '/api/notifications/' + id)).json();
}

export async function createNotification(data) {
  return (await request(base + '/api/notifications', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<number>} HTTP status */
export async function deleteNotification(id) {
  return (await request(base + '/api/notifications/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Refund[]>} */
export async function listRefunds({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/refunds?limit=' + limit + '&offset=' + offset)).json();
}

export async function getRefund(id) {
  return (await request(base + '/api/refunds/' + id)).json();
}

export async function createRefund(data) {
  return (await request(base + '/api/refunds', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteRefund(id) {
  return (await request(base + '/api/refunds/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Discount[]>} */
export async function listDiscounts({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/discounts?limit=' + limit + '&offset=' + offset)).json();
}

export async function getDiscount(id) {
  return (await request(base + '/api/discounts/' + id)).json();
}

export async function createDiscount(data) {
  return (await request(base + '/api/discounts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the raw Response: 204 when deleted, 404 when missing. */
export function deleteDiscount(id) {
  return request(base + '/api/discounts/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').Session[]>} */
export async function listSessions({ limit = 20, offset = 0 } = {}) {
  return (await request(base + '/api/sessions?limit=' + limit + '&offset=' + offset)).json();
}

export async function getSession(id) {
  return (await request(base + '/api/sessions/' + id)).json();
}

/** Resolves to the HTTP status: 204 on success, 404 when missing. */
export async function deleteSession(id) {
  return (await request(base + '/api/sessions/' + id, { method: 'DELETE' })).status;
}

export async function createSession(data) {
  return (await request(base + '/api/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}
