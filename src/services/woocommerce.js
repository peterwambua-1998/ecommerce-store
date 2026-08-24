/**
 * WooCommerce data fetching service.
 *
 * Products & Categories → Store API (/wp-json/wc/store/v1) — no auth needed
 *   In dev, Vite proxies /wp-json → VITE_WC_URL automatically.
 *   In prod, set VITE_WC_URL and enable CORS on your WP server.
 *
 * The legacy REST API (wc/v3) with consumer keys is kept for admin use cases.
 */

const isDev = import.meta.env.DEV;

// Store API base — no auth
const STORE_BASE = isDev
  ? '/wp-json/wc/store/v1'
  : `${import.meta.env.VITE_WC_URL || ''}/wp-json/wc/store/v1`;

// ── Store API helpers ────────────────────────────────────────────────────────

async function storeGet(path, params = {}) {
  const url = new URL(`${STORE_BASE}${path}`, window.location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, v);
  });
  const res = await fetch(url.toString(), { credentials: 'include' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Store API error ${res.status} on ${path}`);
  }
  return res.json();
}

// ── Products ─────────────────────────────────────────────────────────────────

/**
 * Fetch a list of products.
 * Supports all WC Store API query params:
 *   per_page, page, orderby, order, category (slug), search, on_sale,
 *   featured, stock_status, min_price, max_price, attributes, etc.
 */
export const getProducts = (params = {}) =>
  storeGet('/products', { per_page: 12, ...params });

/** Single product by ID */
export const getProduct = (id) => storeGet(`/products/${id}`);

/** New arrivals — sorted by date desc */
export const getNewArrivals = () =>
  storeGet('/products', { orderby: 'date', order: 'desc', per_page: 8 });

/** Best sellers — sorted by popularity desc */
export const getBestSellers = () =>
  storeGet('/products', { orderby: 'popularity', order: 'desc', per_page: 8 });

/** Featured products */
export const getFeaturedProducts = () =>
  storeGet('/products', { featured: true, per_page: 8 });

/** Products on sale */
export const getSaleProducts = (params = {}) =>
  storeGet('/products', { on_sale: true, per_page: 8, ...params });

/** Products by category slug */
export const getProductsByCategory = (categorySlug, params = {}) =>
  storeGet('/products', { category: categorySlug, per_page: 12, ...params });

// ── Categories ───────────────────────────────────────────────────────────────

/** All non-empty product categories */
export const getCategories = (params = {}) =>
  storeGet('/products/categories', { per_page: 50, hide_empty: true, ...params });

/** Single category by slug */
export const getCategoryBySlug = async (slug) => {
  const cats = await storeGet('/products/categories', { slug });
  return cats?.[0] || null;
};
