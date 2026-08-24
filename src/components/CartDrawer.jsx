import { useState } from 'react';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag, Loader2 } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { Link } from 'react-router-dom';

export default function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    itemCount,
    total,
    subtotal,
    coupons,
    isLoading,
    error,
    removeItem,
    updateQuantity,
    applyCoupon,
    removeCoupon,
  } = useCartStore();

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const totalNum = parseFloat(total) || 0;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      await applyCoupon(couponCode.trim());
      setCouponCode('');
    } catch (err) {
      setCouponError(err.message || 'Invalid coupon code.');
    } finally {
      setCouponLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className="fixed top-0 right-0 h-full z-50 flex flex-col shadow-2xl"
        style={{
          width: 'min(420px, 100vw)',
          backgroundColor: '#FAF7F2',
          transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5 border-b flex-shrink-0"
          style={{ borderColor: '#E8DDD0' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            >
              <ShoppingBag size={17} />
            </div>
            <div>
              <h2 className="font-bold text-lg" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                Your Cart
              </h2>
              <p className="text-xs" style={{ color: '#8A7060' }}>
                {itemCount} item{itemCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isLoading && <Loader2 size={18} className="animate-spin" style={{ color: '#C0714B' }} />}
            <button
              onClick={closeCart}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-secondary"
              aria-label="Close cart"
            >
              <X size={18} style={{ color: '#5C3D2E' }} />
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-4 mt-3 px-4 py-2.5 rounded-xl text-xs font-semibold" style={{ backgroundColor: '#FBF2EE', color: '#C0392B' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {items.length === 0 && !isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-16">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#F0EBE3' }}
              >
                <ShoppingBag size={40} style={{ color: '#C0714B' }} />
              </div>
              <div>
                <p className="font-bold text-lg mb-1" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                  Your cart is empty
                </p>
                <p className="text-sm" style={{ color: '#8A7060' }}>
                  Add some adorable outfits for your little one!
                </p>
              </div>
              <Link
                to="/shop"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold text-sm"
                style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
              >
                Shop Now <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-3 bg-white rounded-2xl p-3 shadow-sm"
                style={{ border: '1px solid #E8DDD0' }}
              >
                {/* Product image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: '#F5F0E8' }}>
                      <ShoppingBag size={24} style={{ color: '#C0714B', opacity: 0.4 }} />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4
                    className="font-bold text-sm leading-tight mb-1 line-clamp-2"
                    style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
                  >
                    {item.name}
                  </h4>
                  <p className="font-bold text-sm mb-3" style={{ color: '#C0714B' }}>
                    PKR {parseInt(item.price, 10).toLocaleString()}
                    {item.regularPrice && item.regularPrice !== item.price && (
                      <span className="ml-2 font-normal line-through text-xs" style={{ color: '#A08070' }}>
                        PKR {parseInt(item.regularPrice, 10).toLocaleString()}
                      </span>
                    )}
                  </p>

                  <div className="flex items-center justify-between">
                    {/* Quantity stepper */}
                    <div
                      className="flex items-center gap-2 rounded-full px-2 py-1"
                      style={{ backgroundColor: '#F0EBE3' }}
                    >
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center transition-colors hover:bg-white"
                        aria-label="Decrease quantity"
                        disabled={isLoading}
                      >
                        <Minus size={12} style={{ color: '#5C3D2E' }} />
                      </button>
                      <span className="text-sm font-bold w-5 text-center" style={{ color: '#2C1810' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center transition-colors hover:bg-white"
                        aria-label="Increase quantity"
                        disabled={isLoading}
                      >
                        <Plus size={12} style={{ color: '#5C3D2E' }} />
                      </button>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeItem(item.key)}
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-red-50"
                      aria-label="Remove item"
                      disabled={isLoading}
                    >
                      <Trash2 size={14} style={{ color: '#C0392B' }} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-4 py-5 border-t flex-shrink-0" style={{ borderColor: '#E8DDD0' }}>
            {/* Applied Coupons */}
            {coupons.length > 0 && (
              <div className="mb-3 space-y-1.5">
                {coupons.map((c) => (
                  <div key={c.code} className="flex items-center justify-between px-3 py-2 rounded-xl" style={{ backgroundColor: '#EFF7EE' }}>
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: '#1A4A2A' }}>
                      <Tag size={13} /> {c.code.toUpperCase()}
                    </div>
                    <button
                      onClick={() => removeCoupon(c.code)}
                      className="text-xs font-bold transition-colors hover:text-red-600"
                      style={{ color: '#8FAF8A' }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Coupon input */}
            <form onSubmit={handleApplyCoupon} className="mb-4">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8A7060' }} />
                  <input
                    type="text"
                    id="coupon-input"
                    value={couponCode}
                    onChange={(e) => { setCouponCode(e.target.value); setCouponError(''); }}
                    placeholder="Coupon code"
                    className="w-full pl-8 pr-3 py-2.5 text-xs rounded-xl outline-none border"
                    style={{ borderColor: '#E8DDD0', color: '#2C1810', backgroundColor: 'white' }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={couponLoading || !couponCode.trim()}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
                >
                  {couponLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                </button>
              </div>
              {couponError && (
                <p className="mt-1.5 text-xs" style={{ color: '#C0392B' }}>{couponError}</p>
              )}
            </form>

            {/* Free shipping progress */}
            <div className="mb-4">
              <div className="flex justify-between text-xs font-semibold mb-1.5" style={{ color: '#8A7060' }}>
                <span>Free shipping at PKR 2,500</span>
                <span style={{ color: totalNum >= 2500 ? '#8FAF8A' : '#C0714B' }}>
                  {totalNum >= 2500 ? '🎉 Unlocked!' : `PKR ${(2500 - totalNum).toLocaleString()} away`}
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E8DDD0' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min((totalNum / 2500) * 100, 100)}%`,
                    background: 'linear-gradient(90deg, #C0714B, #8FAF8A)',
                  }}
                />
              </div>
            </div>

            {/* Totals */}
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold text-sm" style={{ color: '#8A7060' }}>Subtotal</span>
              <span className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                PKR {parseInt(subtotal, 10).toLocaleString()}
              </span>
            </div>

            {/* Checkout CTA */}
            <Link
              to="/checkout"
              onClick={closeCart}
              id="checkout-btn"
              className="flex items-center justify-center gap-3 w-full py-4 rounded-full text-white font-bold transition-all duration-300 hover:scale-105 shadow-lg"
              style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            >
              Proceed to Checkout
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/shop"
              onClick={closeCart}
              className="block text-center mt-3 text-sm font-semibold"
              style={{ color: '#8A7060' }}
            >
              Continue Shopping
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
