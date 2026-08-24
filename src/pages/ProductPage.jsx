import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShoppingBag, Heart, Star, ArrowLeft, Share2, ChevronRight, Loader2, Check } from 'lucide-react';
import { getProduct, getProducts } from '../services/woocommerce';
import { useCartStore } from '../store/cartStore';
import ProductCard from '../components/ProductCard';

function SkeletonDetail() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="rounded-3xl animate-shimmer aspect-square" />
        <div className="space-y-4 py-4">
          <div className="h-4 w-32 rounded-full animate-shimmer" />
          <div className="h-8 w-3/4 rounded-xl animate-shimmer" />
          <div className="h-6 w-24 rounded-full animate-shimmer" />
          <div className="h-4 w-full rounded-full animate-shimmer" />
          <div className="h-4 w-5/6 rounded-full animate-shimmer" />
          <div className="h-14 w-full rounded-2xl animate-shimmer mt-8" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [wished, setWished] = useState(false);
  const { addItem, openCart } = useCartStore();

  // The slug may be a numeric ID or a product slug
  const isId = /^\d+$/.test(slug);

  const { data: product, isLoading, isError, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => isId ? getProduct(slug) : getProduct(slug),
    enabled: !!slug,
    staleTime: 5 * 60_000,
  });

  // Related products
  const { data: related = [] } = useQuery({
    queryKey: ['related', product?.categories?.[0]?.slug],
    queryFn: () => getProducts({
      category: product.categories[0].slug,
      per_page: 4,
      exclude: [product.id],
    }),
    enabled: !!product?.categories?.[0]?.slug,
    staleTime: 5 * 60_000,
  });

  const handleAddToCart = async () => {
    if (adding || !product) return;
    setAdding(true);
    try {
      await addItem(product.id, qty);
      setAdded(true);
      openCart();
      setTimeout(() => setAdded(false), 3000);
    } catch {
      // error shown in cart drawer
    } finally {
      setAdding(false);
    }
  };

  if (isLoading) return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
      <SkeletonDetail />
    </div>
  );

  if (isError || !product) return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}
      className="flex flex-col items-center justify-center py-32 text-center px-4">
      <p className="text-5xl mb-5">😕</p>
      <h1 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
        Product not found
      </h1>
      <p className="text-sm mb-8" style={{ color: '#8A7060' }}>{error?.message}</p>
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold"
        style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
      >
        <ArrowLeft size={15} /> Back to Shop
      </Link>
    </div>
  );

  const images = product.images || [];
  const currentImage = images[selectedImage]?.src || '';
  const isOnSale = product.on_sale && product.sale_price;
  const displayPrice = isOnSale ? product.sale_price : product.price;
  const rating = parseFloat(product.average_rating || 0);
  const inStock = product.stock_status === 'instock';

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-xs mb-8 flex-wrap" style={{ color: '#8A7060' }}>
          <Link to="/" className="hover:underline" style={{ color: '#8A7060' }}>Home</Link>
          <ChevronRight size={12} />
          <Link to="/shop" className="hover:underline" style={{ color: '#8A7060' }}>Shop</Link>
          {product.categories?.[0] && (
            <>
              <ChevronRight size={12} />
              <Link
                to={`/shop/${product.categories[0].slug}`}
                className="hover:underline"
                style={{ color: '#8A7060' }}
              >
                {product.categories[0].name}
              </Link>
            </>
          )}
          <ChevronRight size={12} />
          <span className="font-semibold" style={{ color: '#2C1810' }}>{product.name}</span>
        </nav>

        {/* ── Product Layout ── */}
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16 mb-20">
          {/* Gallery */}
          <div className="space-y-4">
            {/* Main image */}
            <div
              className="relative rounded-3xl overflow-hidden aspect-square"
              style={{ backgroundColor: '#F0EBE3' }}
            >
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag size={80} style={{ color: '#C0714B', opacity: 0.2 }} />
                </div>
              )}
              {isOnSale && (
                <span className="absolute top-4 left-4 badge-sale text-sm px-4 py-1.5">Sale</span>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 flex-wrap">
                {images.map((img, i) => (
                  <button
                    key={img.id || i}
                    onClick={() => setSelectedImage(i)}
                    className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 transition-all"
                    style={{
                      border: selectedImage === i ? '2px solid #C0714B' : '2px solid transparent',
                      opacity: selectedImage === i ? 1 : 0.6,
                    }}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={img.src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="py-2">
            {/* Category */}
            {product.categories?.[0] && (
              <Link
                to={`/shop/${product.categories[0].slug}`}
                className="text-xs font-bold uppercase tracking-widest hover:underline"
                style={{ color: '#C0714B' }}
              >
                {product.categories[0].name}
              </Link>
            )}

            {/* Title */}
            <h1
              className="text-3xl sm:text-4xl font-bold mt-2 mb-4 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
            >
              {product.name}
            </h1>

            {/* Rating */}
            {rating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16}
                      fill={i < Math.round(rating) ? '#D4A853' : 'none'}
                      stroke="#D4A853"
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold" style={{ color: '#8A7060' }}>
                  {product.average_rating} ({product.rating_count} reviews)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span
                className="text-4xl font-bold"
                style={{ fontFamily: "'Playfair Display', serif", color: '#5C3D2E' }}
              >
                PKR {parseInt(displayPrice || '0', 10).toLocaleString()}
              </span>
              {isOnSale && (
                <span className="text-xl line-through" style={{ color: '#A08070' }}>
                  PKR {parseInt(product.regular_price || '0', 10).toLocaleString()}
                </span>
              )}
              {isOnSale && (
                <span className="badge-sale">
                  {Math.round((1 - parseInt(product.sale_price) / parseInt(product.regular_price)) * 100)}% off
                </span>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: inStock ? '#8FAF8A' : '#D4917A' }}
              />
              <span className="text-sm font-semibold"
                style={{ color: inStock ? '#1A4A2A' : '#C0392B' }}>
                {inStock ? 'In Stock' : 'Out of Stock'}
              </span>
              {product.stock_quantity && (
                <span className="text-xs" style={{ color: '#8A7060' }}>
                  · {product.stock_quantity} left
                </span>
              )}
            </div>

            {/* Short description */}
            {product.short_description && (
              <div
                className="text-sm leading-relaxed mb-6 prose prose-sm max-w-none"
                style={{ color: '#5C3D2E' }}
                dangerouslySetInnerHTML={{ __html: product.short_description }}
              />
            )}

            {/* Divider */}
            <div className="h-px mb-6" style={{ backgroundColor: '#E8DDD0' }} />

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4 mb-4">
              {/* Qty stepper */}
              <div className="flex items-center gap-3 rounded-full px-4 py-2" style={{ backgroundColor: '#F0EBE3' }}>
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg transition-colors hover:bg-white"
                  style={{ color: '#5C3D2E' }}
                >
                  −
                </button>
                <span className="w-8 text-center font-bold text-lg" style={{ color: '#2C1810' }}>{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg transition-colors hover:bg-white"
                  style={{ color: '#5C3D2E' }}
                >
                  +
                </button>
              </div>

              {/* Add to cart button */}
              <button
                id={`add-to-cart-${product.id}`}
                onClick={handleAddToCart}
                disabled={adding || !inStock}
                className="flex-1 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: added
                    ? 'linear-gradient(135deg, #8FAF8A, #6B9966)'
                    : 'linear-gradient(135deg, #5C3D2E, #C0714B)',
                }}
              >
                {adding ? (
                  <><Loader2 size={18} className="animate-spin" /> Adding to Cart…</>
                ) : added ? (
                  <><Check size={18} /> Added! View Cart</>
                ) : (
                  <><ShoppingBag size={18} /> {inStock ? 'Add to Cart' : 'Out of Stock'}</>
                )}
              </button>

              {/* Wishlist */}
              <button
                onClick={() => setWished(!wished)}
                className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all hover:scale-110"
                style={{ backgroundColor: '#F0EBE3' }}
                aria-label="Add to wishlist"
              >
                <Heart
                  size={22}
                  fill={wished ? '#D4917A' : 'none'}
                  stroke={wished ? '#D4917A' : '#5C3D2E'}
                />
              </button>
            </div>

            {/* Share */}
            <button
              onClick={() => navigator.share?.({ title: product.name, url: window.location.href })}
              className="flex items-center gap-2 text-xs font-semibold hover:opacity-70 transition-opacity"
              style={{ color: '#8A7060' }}
            >
              <Share2 size={13} /> Share this product
            </button>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mt-8">
              {[
                { emoji: '🛡️', title: 'Safe Fabrics', desc: 'Skin-tested' },
                { emoji: '🚚', title: 'Free Shipping', desc: 'Over PKR 2,500' },
                { emoji: '🔄', title: 'Easy Returns', desc: '7-day policy' },
              ].map((b) => (
                <div
                  key={b.title}
                  className="flex flex-col items-center text-center p-3 rounded-2xl"
                  style={{ backgroundColor: '#F5F0E8' }}
                >
                  <span className="text-xl mb-1">{b.emoji}</span>
                  <p className="text-xs font-bold" style={{ color: '#2C1810' }}>{b.title}</p>
                  <p className="text-xs" style={{ color: '#8A7060' }}>{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Full Description ── */}
        {product.description && (
          <div className="mb-20">
            <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
              Product Details
            </h2>
            <div
              className="prose prose-sm max-w-none p-6 rounded-3xl"
              style={{ backgroundColor: 'white', border: '1px solid #E8DDD0', color: '#5C3D2E' }}
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
        )}

        {/* ── Related Products ── */}
        {related.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                You Might Also Like
              </h2>
              <Link
                to={`/shop/${product.categories?.[0]?.slug || ''}`}
                className="text-sm font-bold underline"
                style={{ color: '#C0714B' }}
              >
                View Category →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
