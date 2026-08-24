/**
 * WooCommerce Store API service
 * Base: /wp-json/wc/store/v1
 * - No API keys needed (unauthenticated, cookie/session-based)
 * - Write operations need a Nonce token in the "Nonce" request header.
 *
 * NONCE STRATEGY (headless CORS-safe):
 *   We fetch the nonce from a custom WordPress endpoint:
 *     GET /wp-json/wc-headless/v1/nonce  →  { "nonce": "abc123" }
 *   Add the snippet in wordpress-nonce-fix.php to your theme's functions.php.
 *
 *   Fallback: if that endpoint isn't available, we try reading the
 *   X-WC-Store-API-Nonce header from a GET /cart request (requires
 *   Access-Control-Expose-Headers to be set on the WP server).
 *
 * Vite proxy: in dev, /wp-json is proxied → VITE_WC_URL (see vite.config.js)
 */

// Always use relative /wp-json — Vite proxies it in dev, Vercel rewrites it in prod.
// Both forward requests server-to-server → no browser CORS issues in any environment.
const STORE_BASE = '/wp-json/wc/store/v1';
const NONCE_ENDPOINT = '/wp-json/wc-headless/v1/nonce';

let _nonce = null;      // cached nonce string
let _nonceFetch = null; // in-flight promise to avoid duplicate requests

/**
 * Fetch a fresh nonce from WordPress.
 * Tries the custom endpoint first; falls back to cart response header.
 */
async function fetchFreshNonce() {
  // 1. Try our custom dedicated nonce endpoint
  try {
    const res = await fetch(NONCE_ENDPOINT, { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      if (json?.nonce) return json.nonce;
    }
  } catch {
    // endpoint not installed — fall through to header-based approach
  }

  // 2. Fallback: read from X-WC-Store-API-Nonce response header
  //    (only works if WP sends Access-Control-Expose-Headers for it)
  try {
    const res = await fetch(`${STORE_BASE}/cart`, { credentials: 'include' });
    const header = res.headers.get('X-WC-Store-API-Nonce');
    if (header) return header;
  } catch {
    // ignore
  }

  return '';
}

/** Return cached nonce or fetch a new one (de-duped). */
async function getNonce() {
  if (_nonce) return _nonce;
  if (_nonceFetch) return _nonceFetch; // deduplicate concurrent calls
  _nonceFetch = fetchFreshNonce().then((n) => {
    _nonce = n;
    _nonceFetch = null;
    return n;
  });
  return _nonceFetch;
}

/** Force-refresh the nonce (called after a 401 response). */
async function refreshNonce() {
  _nonce = null;
  _nonceFetch = null;
  return getNonce();
}

/** Build headers for Store API write requests. */
async function writeHeaders() {
  const nonce = await getNonce();
  return {
    'Content-Type': 'application/json',
    'Nonce': nonce,
  };
}

/**
 * Perform a Store API write request. Automatically retries once
 * with a fresh nonce if we receive a 401 (nonce expired).
 */
async function storePost(path, body, retried = false) {
  const headers = await writeHeaders();
  const res = await fetch(`${STORE_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(body),
  });

  // Nonce expired — refresh and retry once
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
  const res = await fetch(`${STORE_BASE}/cart`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to fetch cart: ${res.status}`);
  // Refresh nonce from response
  const freshNonce = res.headers.get('X-WC-Store-API-Nonce');
  if (freshNonce) _nonce = freshNonce;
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
    name: item.name,
    quantity: item.quantity,
    price: item.prices?.price
      ? (parseInt(item.prices.price, 10) / 100).toFixed(0)
      : '0',
    regularPrice: item.prices?.regular_price
      ? (parseInt(item.prices.regular_price, 10) / 100).toFixed(0)
      : null,
    image: item.images?.[0]?.src || '',
  };
}

/**
 * Normalise the full Store API cart response.
 */
export function normaliseCart(cart) {
  return {
    items: (cart.items || []).map(normaliseCartItem),
    itemCount: cart.items_count || 0,
    total: cart.totals?.total_price
      ? (parseInt(cart.totals.total_price, 10) / 100).toFixed(0)
      : '0',
    subtotal: cart.totals?.total_items
      ? (parseInt(cart.totals.total_items, 10) / 100).toFixed(0)
      : '0',
    coupons: cart.coupons || [],
    needsPayment: cart.needs_payment || false,
    needsShipping: cart.needs_shipping || false,
  };
}
