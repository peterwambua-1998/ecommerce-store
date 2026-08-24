/**
 * Cart Store — Zustand
 *
 * Holds the WooCommerce Store API cart data in memory.
 * The actual cart state lives on the WooCommerce server (session/cookie).
 * We mirror it locally so the UI is always in sync.
 *
 * Mutations (addItem, removeItem, updateQuantity) call the Store API and
 * update local state from the response, keeping server & client in sync.
 */

import { create } from 'zustand';
import {
  fetchCart,
  addItemToCart,
  removeItemFromCart,
  updateCartItem,
  applyCoupon,
  removeCoupon,
  normaliseCart,
} from '../services/storeApi';

const emptyCart = {
  items: [],
  itemCount: 0,
  total: '0',
  subtotal: '0',
  coupons: [],
  needsPayment: false,
  needsShipping: false,
};

export const useCartStore = create((set, get) => ({
  // ── UI state ──────────────────────────────────────────────────────────
  isOpen: false,
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set({ isOpen: !get().isOpen }),

  // ── Cart data (mirrored from WooCommerce) ─────────────────────────────
  ...emptyCart,
  isLoading: false,
  error: null,

  // ── Helpers ───────────────────────────────────────────────────────────
  _setCart: (rawCart) => set({ ...normaliseCart(rawCart), error: null }),
  _setError: (msg) => set({ error: msg, isLoading: false }),

  // ── Actions ───────────────────────────────────────────────────────────

  /** Hydrate cart from WooCommerce on app load */
  loadCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const cart = await fetchCart();
      get()._setCart(cart);
    } catch (e) {
      get()._setError(e.message);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Add a product to the WooCommerce cart.
   * @param {number} productId - WooCommerce product ID
   * @param {number} quantity
   */
  addItem: async (productId, quantity = 1) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCart = await addItemToCart(productId, quantity);
      get()._setCart(updatedCart);
    } catch (e) {
      get()._setError(e.message);
      throw e; // re-throw so callers can show feedback
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Remove an item from the cart using its item key.
   * @param {string} key - Store API cart item key
   */
  removeItem: async (key) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCart = await removeItemFromCart(key);
      get()._setCart(updatedCart);
    } catch (e) {
      get()._setError(e.message);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Update quantity of a cart item.
   * @param {string} key - Store API cart item key
   * @param {number} quantity - new quantity (0 = remove)
   */
  updateQuantity: async (key, quantity) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCart = await updateCartItem(key, quantity);
      get()._setCart(updatedCart);
    } catch (e) {
      get()._setError(e.message);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Apply a coupon code.
   * @param {string} code
   */
  applyCoupon: async (code) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCart = await applyCoupon(code);
      get()._setCart(updatedCart);
    } catch (e) {
      get()._setError(e.message);
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Remove a coupon code.
   * @param {string} code
   */
  removeCoupon: async (code) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCart = await removeCoupon(code);
      get()._setCart(updatedCart);
    } catch (e) {
      get()._setError(e.message);
    } finally {
      set({ isLoading: false });
    }
  },
}));
