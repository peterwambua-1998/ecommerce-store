/**
 * WooCommerce Store API service
 * Base: /wp-json/wc/store/v1
 * 
 * NATIVE HEADLESS AUTHENTICATION:
 * The Store API uses two headers to manage headless sessions without cookies:
 * 1. `Cart-Token`: Identifies the session. Returned on the first request, must be sent back on all subsequent requests.
 * 2. `Nonce`: A security token for state-changing requests (POST/PUT/DELETE). Returned in response headers, must be sent in request headers.
 */
import { decodeHtml, formatPrice } from '../lib/utils';

const STORE_BASE = '/wp-json/wc/store/v1';

let _nonce = null;
let _cartToken = typeof window !== 'undefined' ? localStorage.getItem('wc_cart_token') : null;
let _nonceFetch = null;

/**
 * Extract session headers from any Store API response.
 */
function updateSessionFromHeaders(res) {
  // Update Cart-Token if provided
  const newCartToken = res.headers.get('Cart-Token');
  if (newCartToken && newCartToken !== _cartToken) {
    _cartToken = newCartToken;
    if (typeof window !== 'undefined') {
      localStorage.setItem('wc_cart_token', newCartToken);
    }
  }

  // Update Nonce if provided
  const newNonce = res.headers.get('Nonce') || res.headers.get('X-WC-Store-API-Nonce');
  if (newNonce) {
    _nonce = newNonce;
  }
}

/**
 * Get the current nonce, or fetch a new one by making a lightweight GET request.
 */
async function getNonce() {
  if (_nonce) return _nonce;
  
  if (_nonceFetch) return _nonceFetch;
  
  _nonceFetch = (async () => {
    try {
      const headers = {};
      if (_cartToken) headers['Cart-Token'] = _cartToken;
      
      const res = await fetch(`${STORE_BASE}/cart`, { headers });
      updateSessionFromHeaders(res);
      return _nonce || '';
    } catch {
      return '';
    } finally {
      _nonceFetch = null;
    }
  })();
  
  return _nonceFetch;
}

/**
 * Force-refresh the nonce (called after a 401 response).
 */
async function refreshNonce() {
  _nonce = null;
  return getNonce();
}

/**
 * Build headers for Store API write requests.
 */
async function writeHeaders() {
  const nonce = await getNonce();
  const headers = {
    'Content-Type': 'application/json',
    'Nonce': nonce,
  };
  if (_cartToken) headers['Cart-Token'] = _cartToken;
  return headers;
}

/**
 * Perform a Store API write request. Automatically retries once
 * with a fresh nonce if we receive a 401 (nonce expired/missing).
 */
async function storePost(path, body, retried = false) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  // Always extract new tokens from the response
  updateSessionFromHeaders(res);

  // Nonce expired/missing — refresh and retry once
  if (res.status === 401 && !retried) {
    await refreshNonce();
    return storePost(path, body, true);
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Store API error ${res.status} on ${path}`);
  }
  return res.json();
}



// ─── Cart ──────────────────────────────────────────────────────────────────

/**
 * GET /wc/store/v1/cart
 * Returns the full WooCommerce cart object.
 */
export async function fetchCart() {
  const headers = {};
  if (_cartToken) headers['Cart-Token'] = _cartToken;

  const res = await fetch(`${STORE_BASE}/cart`, { headers });
  if (!res.ok) throw new Error(`Failed to fetch cart: ${res.status}`);
  
  // Extract new Cart-Token and Nonce from response
  updateSessionFromHeaders(res);
  
  return res.json();
}

/**
 * POST /wc/store/v1/cart/add-item
 * @param {number} id - WooCommerce product ID
 * @param {number} quantity
 */
export async function addItemToCart(id, quantity = 1) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/cart/add-item`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ id, quantity }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to add item: ${res.status}`);
  }
  return res.json(); // returns updated cart
}

/**
 * POST /wc/store/v1/cart/remove-item
 * @param {string} key - cart item key returned by the Store API
 */
export async function removeItemFromCart(key) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/cart/remove-item`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ key }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to remove item: ${res.status}`);
  }
  return res.json(); // returns updated cart
}

/**
 * POST /wc/store/v1/cart/update-item
 * @param {string} key - cart item key
 * @param {number} quantity
 */
export async function updateCartItem(key, quantity) {
  if (quantity <= 0) return removeItemFromCart(key);
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/cart/update-item`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ key, quantity }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to update item: ${res.status}`);
  }
  return res.json(); // returns updated cart
}

/**
 * POST /wc/store/v1/cart/apply-coupon
 * @param {string} code - coupon code
 */
export async function applyCoupon(code) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/cart/apply-coupon`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ code }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to apply coupon: ${res.status}`);
  }
  return res.json();
}

/**
 * POST /wc/store/v1/cart/remove-coupon
 * @param {string} code - coupon code
 */
export async function removeCoupon(code) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/cart/remove-coupon`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ code }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to remove coupon: ${res.status}`);
  }
  return res.json();
}

// ─── Checkout ──────────────────────────────────────────────────────────────

/**
 * POST /wc/store/v1/cart/update-customer
 * @param {object} customerData - Billing/shipping address
 */
export async function updateCustomer(customerData) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/cart/update-customer`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(customerData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to update customer: ${res.status}`);
  }
  updateSessionFromHeaders(res);
  return res.json();
}

/**
 * POST /wc/store/v1/checkout
 * @param {object} checkoutData - Checkout details including payment_method and addresses
 */
export async function processCheckout(checkoutData) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}/checkout`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(checkoutData),
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    // Store API returns 400 with a message if payment fails
    throw new Error(err.message || `Checkout failed: ${res.status}`);
  }
  
  updateSessionFromHeaders(res);
  return res.json();
}

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Normalise a Store API cart item into our UI shape.
 * Store API item shape:
 * { key, id, quantity, name, prices: { price, regular_price }, images: [{src}], ... }
 */
export function normaliseCartItem(item) {
  return {
    key: item.key,
    id: item.id,
    name: decodeHtml(item.name),
    quantity: item.quantity,
    priceFormatted: formatPrice(item.prices?.price, item.prices),
    regularPriceFormatted: formatPrice(item.prices?.regular_price, item.prices),
    image: item.images?.[0]?.src || '',
    variation: item.variation || [],
  };
}

/**
 * Normalise the full Store API cart response.
 */
export function normaliseCart(cart) {
  const minorUnit = cart.totals?.currency_minor_unit ?? 2;
  return {
    items: (cart.items || []).map(normaliseCartItem),
    itemCount: cart.items_count || 0,
    totalFormatted: formatPrice(cart.totals?.total_price, cart.totals),
    subtotalFormatted: formatPrice(cart.totals?.total_items, cart.totals),
    totalNum: parseInt(cart.totals?.total_price || '0', 10) / Math.pow(10, minorUnit),
    coupons: cart.coupons || [],
    needsPayment: cart.needs_payment || false,
    needsShipping: cart.needs_shipping || false,
  };
}
