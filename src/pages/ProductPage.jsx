import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ShoppingBag, Heart, Star, ArrowLeft, Share2,
  ChevronRight, Loader2, Check, AlertCircle, ChevronDown
} from 'lucide-react';
import { getProduct, getProducts } from '../services/woocommerce';
import { useCartStore } from '../store/cartStore';
import ProductCard from '../components/ProductCard';
import { decodeHtml, formatPrice } from '../lib/utils';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Given a map of { attributeName → selectedValue } and the product's
 * variations array, find the matching variation ID.
 * Returns null if no match or not all attributes are selected.
 */
function findMatchingVariation(variations, selectedAttributes) {
  if (!variations?.length) return null;

  return variations.find((variation) => {
    // Every attribute in this variation must match the selection
    return variation.attributes.every(
      (attr) => selectedAttributes[attr.name] === attr.value
    );
  }) || null;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function AttributeSelect({ attribute, value, onChange }) {
  return (
    <div className="mb-5">
      <label
        htmlFor={`attr-${attribute.name}`}
        className="block text-sm font-bold mb-2"
        style={{ color: '#2C1810' }}
      >
        {attribute.name}
        {value && (
          <span className="ml-2 font-semibold" style={{ color: '#C0714B' }}>
            — {value}
          </span>
        )}
      </label>

      {/* Pill-style options if ≤ 8 terms, otherwise a <select> */}
      {attribute.terms.length <= 8 ? (
        <div className="flex flex-wrap gap-2">
          {attribute.terms.map((term) => {
            const isSelected = value === term.name;
            return (
              <button
                key={term.slug}
                onClick={() => onChange(attribute.name, term.name)}
                className="px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all duration-150 hover:scale-105"
                style={{
                  borderColor: isSelected ? '#C0714B' : '#E8DDD0',
                  backgroundColor: isSelected ? '#C0714B' : 'white',
                  color: isSelected ? 'white' : '#5C3D2E',
                }}
                aria-pressed={isSelected}
              >
                {term.name}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="relative">
          <select
            id={`attr-${attribute.name}`}
            value={value || ''}
            onChange={(e) => onChange(attribute.name, e.target.value || '')}
            className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl text-sm font-semibold outline-none border-2"
            style={{
              borderColor: value ? '#C0714B' : '#E8DDD0',
              color: value ? '#2C1810' : '#8A7060',
              backgroundColor: 'white',
            }}
          >
            <option value="">Choose {attribute.name}…</option>
            {attribute.terms.map((term) => (
              <option key={term.slug} value={term.name}>{term.name}</option>
            ))}
          </select>
          <ChevronDown
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: '#8A7060' }}
          />
        </div>
      )}
    </div>
  );
}

function SkeletonDetail() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse" style={{ minHeight: '80vh' }}>
      {/* Breadcrumb skeleton */}
      <div className="flex gap-2 mb-8">
        <div className="h-3 w-12 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
        <div className="h-3 w-16 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
        <div className="h-3 w-32 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
      </div>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery skeleton */}
        <div className="space-y-4">
          <div className="rounded-3xl aspect-square" style={{ backgroundColor: '#E8DDD0' }} />
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-16 h-16 rounded-xl flex-shrink-0" style={{ backgroundColor: '#E8DDD0' }} />
            ))}
          </div>
        </div>

        {/* Info skeleton */}
        <div className="py-2 space-y-5">
          <div className="h-4 w-24 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
          <div className="h-10 w-3/4 rounded-2xl" style={{ backgroundColor: '#E8DDD0' }} />
          
          <div className="flex items-center gap-2">
            <div className="h-5 w-24 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
            <div className="h-5 w-32 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
          </div>

          <div className="h-12 w-48 rounded-2xl" style={{ backgroundColor: '#E8DDD0' }} />

          <div className="space-y-2 pt-4">
            <div className="h-4 w-full rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
            <div className="h-4 w-5/6 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
            <div className="h-4 w-4/6 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
          </div>

          <div className="h-px w-full my-6" style={{ backgroundColor: '#E8DDD0' }} />

          {/* Attributes skeleton */}
          <div className="space-y-4">
            <div className="h-5 w-16 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 w-16 rounded-full" style={{ backgroundColor: '#E8DDD0' }} />
              ))}
            </div>
          </div>

          {/* Action buttons skeleton */}
          <div className="flex items-center gap-4 pt-6">
            <div className="h-14 w-32 rounded-full flex-shrink-0" style={{ backgroundColor: '#E8DDD0' }} />
            <div className="h-14 flex-1 rounded-2xl" style={{ backgroundColor: '#E8DDD0' }} />
            <div className="h-14 w-14 rounded-2xl flex-shrink-0" style={{ backgroundColor: '#E8DDD0' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ProductPage() {
  const { slug } = useParams();
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [wished, setWished] = useState(false);

  // selectedAttributes: { "Size": "0-6 M", "Color": "Blue", ... }
  const [selectedAttributes, setSelectedAttributes] = useState({});

  const { addItem, openCart } = useCartStore();

  // ── Data fetching ───────────────────────────────────────────────────────────

  const { data: product, isLoading, isError, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProduct(slug),
    enabled: !!slug,
    staleTime: 5 * 60_000,
  });

  // Related products in same category
  const { data: related = [] } = useQuery({
    queryKey: ['related', product?.categories?.[0]?.slug, product?.id],
    queryFn: () => getProducts({
      category: product?.categories?.[0]?.slug,
      per_page: 4,
      exclude: product ? [product.id] : undefined,
    }),
    enabled: !!product?.categories?.[0]?.slug,
    staleTime: 5 * 60_000,
  });

  // ── Variation matching ──────────────────────────────────────────────────────

  const isVariable = product?.type === 'variable';
  const variableAttributes = isVariable
    ? (product.attributes || []).filter((a) => a.has_variations)
    : [];
  const allAttributesSelected = variableAttributes.every(
    (a) => selectedAttributes[a.name]
  );
  const matchedVariation = useMemo(
    () => findMatchingVariation(product?.variations, selectedAttributes),
    [product?.variations, selectedAttributes]
  );

  const isOnSale = product?.on_sale && product?.prices?.sale_price !== product?.prices?.regular_price;
  
  // Use new dynamic price formatting
  const displayPriceFormatted = formatPrice(product?.prices?.price, product?.prices);
  const regularPriceFormatted = formatPrice(product?.prices?.regular_price, product?.prices);

  const priceRaw = parseInt(product?.prices?.price || '0', 10);
  const regularPriceRaw = parseInt(product?.prices?.regular_price || '0', 10);

  const inStock = product?.is_in_stock;
  const rating = parseFloat(product?.average_rating || 0);

  const handleAttributeChange = (name, value) => {
    setSelectedAttributes((prev) => ({ ...prev, [name]: value }));
  };

  // ── Add to cart ─────────────────────────────────────────────────────────────

  const handleAddToCart = async () => {
    if (adding || !product) return;

    // For variable products, require all attributes to be selected
    if (isVariable && !allAttributesSelected) {
      // Highlight missing selections — shake effect via state is enough UX feedback
      return;
    }

    // Use variation ID if matched, otherwise parent ID (for simple products)
    const targetId = matchedVariation?.id || product.id;

    setAdding(true);
    try {
      await addItem(targetId, qty);
      setAdded(true);
      openCart();
      setTimeout(() => setAdded(false), 3000);
    } catch {
      // error shown in cart drawer banner
    } finally {
      setAdding(false);
    }
  };

  // ── Early returns ───────────────────────────────────────────────────────────

  if (isLoading) return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
      <SkeletonDetail />
    </div>
  );

  if (isError || !product) return (
    <div
      style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}
      className="flex flex-col items-center justify-center py-32 text-center px-4"
    >
      <AlertCircle size={56} style={{ color: '#D4917A' }} className="mb-4" />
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
  const decodedName = decodeHtml(product.name);
  const decodedCategory = decodeHtml(product.categories?.[0]?.name);

  // Button label logic
  const btnLabel = (() => {
    if (!inStock) return 'Out of Stock';
    if (isVariable && !allAttributesSelected) return 'Select Options';
    if (isVariable && allAttributesSelected && !matchedVariation) return 'Unavailable';
    return 'Add to Cart';
  })();

  const btnDisabled = adding || !inStock ||
    (isVariable && (!allAttributesSelected || !matchedVariation));

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Breadcrumbs ── */}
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
                {decodedCategory}
              </Link>
            </>
          )}
          <ChevronRight size={12} />
          <span className="font-semibold truncate max-w-[180px]" style={{ color: '#2C1810' }}>
            {decodedName}
          </span>
        </nav>

        {/* ── Product Layout ── */}
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16 mb-20">

          {/* Gallery */}
          <div className="space-y-4">
            <div
              className="relative rounded-3xl overflow-hidden aspect-square"
              style={{ backgroundColor: '#F0EBE3' }}
            >
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={decodedName}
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
              {isVariable && (
                <span
                  className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: '#F0EBE3', color: '#5C3D2E' }}
                >
                  {product.variations?.length} options
                </span>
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
                    aria-label={`Image ${i + 1}`}
                  >
                    <img src={img.src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="py-2">
            {/* Category */}
            {product.categories?.[0] && (
              <Link
                to={`/shop/${product.categories[0].slug}`}
                className="text-xs font-bold uppercase tracking-widest hover:underline"
                style={{ color: '#C0714B' }}
              >
                {decodedCategory}
              </Link>
            )}

            {/* Name */}
            <h1
              className="text-3xl sm:text-4xl font-bold mt-2 mb-4 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
            >
              {decodedName}
            </h1>

            {/* SKU */}
            {product.sku && (
              <p className="text-xs mb-3 font-semibold" style={{ color: '#A08070' }}>
                SKU: {product.sku}
              </p>
            )}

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
                  {product.average_rating} ({product.review_count} reviews)
                </span>
              </div>
            )}

            {/* Price */}
            {(!isVariable || matchedVariation) && (
              <div className="flex items-baseline gap-3 mb-2 flex-wrap">
                <span
                  className="text-4xl font-bold"
                  style={{ fontFamily: "'Playfair Display', serif", color: '#5C3D2E' }}
                >
                  {displayPriceFormatted}
                </span>
                {isOnSale && displayPriceFormatted !== regularPriceFormatted && (
                  <>
                    <span className="text-xl line-through" style={{ color: '#A08070' }}>
                      {regularPriceFormatted}
                    </span>
                    <span className="badge-sale">
                      {Math.round((1 - priceRaw / regularPriceRaw) * 100)}% off
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: inStock ? '#8FAF8A' : '#D4917A' }}
              />
              <span className="text-sm font-semibold"
                style={{ color: inStock ? '#1A4A2A' : '#C0392B' }}>
                {product.stock_availability?.text || (inStock ? 'In Stock' : 'Out of Stock')}
              </span>
            </div>

            {/* Short description */}
            {product.short_description && (
              <div
                className="text-sm leading-relaxed mb-5 prose prose-sm max-w-none"
                style={{ color: '#5C3D2E' }}
                dangerouslySetInnerHTML={{ __html: product.short_description }}
              />
            )}

            <div className="h-px mb-6" style={{ backgroundColor: '#E8DDD0' }} />

            {/* ── Attribute Selectors ── */}
            {isVariable && variableAttributes.length > 0 && (
              <div className="mb-6">
                {variableAttributes.map((attr) => (
                  <AttributeSelect
                    key={attr.name}
                    attribute={attr}
                    value={selectedAttributes[attr.name] || ''}
                    onChange={handleAttributeChange}
                  />
                ))}

                {/* Variation status message */}
                {allAttributesSelected && !matchedVariation && (
                  <div
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold mb-4"
                    style={{ backgroundColor: '#FBF2EE', color: '#C0714B' }}
                  >
                    <AlertCircle size={14} />
                    This combination is not available. Please try a different option.
                  </div>
                )}
                {allAttributesSelected && matchedVariation && (
                  <div
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold mb-4"
                    style={{ backgroundColor: '#EFF7EE', color: '#1A4A2A' }}
                  >
                    <Check size={14} /> Ready to add to cart!
                  </div>
                )}
                {!allAttributesSelected && (
                  <p className="text-xs mb-4 font-semibold" style={{ color: '#8A7060' }}>
                    Please select all options above to add to cart.
                  </p>
                )}
              </div>
            )}

            {/* ── Quantity + Add to Cart ── */}
            <div className="flex items-center gap-4 mb-4">
              {/* Qty stepper */}
              <div
                className="flex items-center gap-3 rounded-full px-4 py-2 flex-shrink-0"
                style={{ backgroundColor: '#F0EBE3' }}
              >
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xl transition-colors hover:bg-white"
                  style={{ color: '#5C3D2E' }}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center font-bold text-lg" style={{ color: '#2C1810' }}>
                  {qty}
                </span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xl transition-colors hover:bg-white"
                  style={{ color: '#5C3D2E' }}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Add to cart */}
              <button
                id={`add-to-cart-${product.id}`}
                onClick={handleAddToCart}
                disabled={btnDisabled}
                className="flex-1 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                style={{
                  background: added
                    ? 'linear-gradient(135deg, #8FAF8A, #6B9966)'
                    : btnDisabled && !adding
                      ? 'linear-gradient(135deg, #A08070, #8A7060)'
                      : 'linear-gradient(135deg, #5C3D2E, #C0714B)',
                }}
              >
                {adding ? (
                  <><Loader2 size={18} className="animate-spin" /> Adding…</>
                ) : added ? (
                  <><Check size={18} /> Added to Cart!</>
                ) : (
                  <><ShoppingBag size={18} /> {btnLabel}</>
                )}
              </button>

              {/* Wishlist */}
              <button
                onClick={() => setWished(!wished)}
                className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all hover:scale-110 flex-shrink-0"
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
              onClick={() => navigator.share?.({ title: decodedName, url: window.location.href })}
              className="flex items-center gap-2 text-xs font-semibold hover:opacity-70 transition-opacity mb-8"
              style={{ color: '#8A7060' }}
            >
              <Share2 size={13} /> Share this product
            </button>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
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
            <h2
              className="text-2xl font-bold mb-6"
              style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
            >
              Product Details
            </h2>
            <div
              className="prose prose-sm max-w-none p-6 sm:p-8 rounded-3xl text-sm leading-relaxed"
              style={{ backgroundColor: 'white', border: '1px solid #E8DDD0', color: '#5C3D2E' }}
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
        )}

        {/* ── Related Products ── */}
        {related.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
              <h2
                className="text-3xl font-bold"
                style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
              >
                You Might Also Like
              </h2>
              {product.categories?.[0] && (
                <Link
                  to={`/shop/${product.categories[0].slug}`}
                  className="text-sm font-bold underline"
                  style={{ color: '#C0714B' }}
                >
                  View {decodedCategory} →
                </Link>
              )}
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
