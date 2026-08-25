import { useState } from 'react';
import { ShoppingBag, Heart, Star, Eye, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { decodeHtml, formatPrice } from '../lib/utils';

export default function ProductCard({ product, index = 0 }) {
  const [wished, setWished] = useState(false);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const { addItem } = useCartStore();

  const image = product.images?.[0]?.src || '';
  const isOnSale = product.on_sale && product.prices?.sale_price && product.prices?.sale_price !== product.prices?.regular_price;
  const rating = parseFloat(product.average_rating || 0);
  const decodedName = decodeHtml(product.name);

  // Use new dynamic price formatting
  const displayPriceFormatted = formatPrice(product.prices?.price, product.prices);
  const regularPriceFormatted = formatPrice(product.prices?.regular_price, product.prices);

  const handleAddToCart = async (e) => {
    e.preventDefault(); // prevent Link navigation if card is wrapped in Link
    e.stopPropagation();
    if (adding) return;
    setAdding(true);
    try {
      await addItem(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2200);
    } catch {
      // error surfaced in cart drawer
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="group relative bg-white rounded-3xl overflow-hidden card-hover animate-fade-in-up"
      style={{
        animationDelay: `${Math.min(index * 60, 400)}ms`,
        border: '1px solid #E8DDD0',
      }}
    >
      {/* Image container */}
      <div className="relative overflow-hidden aspect-square" style={{ backgroundColor: '#F5F0E8' }}>
        {image ? (
          <img
            src={image}
            alt={decodedName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={48} style={{ color: '#C0714B', opacity: 0.25 }} />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isOnSale && (
            <span className="badge-sale">Sale</span>
          )}
          {product.featured && !isOnSale && (
            <span className="badge-new">Featured</span>
          )}
        </div>

        {/* Hover side actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-x-3 group-hover:translate-x-0 transition-all duration-300 z-10">
          <button
            onClick={(e) => { e.preventDefault(); setWished(!wished); }}
            className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center transition-transform hover:scale-110"
            aria-label="Add to wishlist"
          >
            <Heart
              size={16}
              fill={wished ? '#D4917A' : 'none'}
              stroke={wished ? '#D4917A' : '#5C3D2E'}
            />
          </button>
          <Link
            to={`/product/${product.slug || product.id}`}
            className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center transition-transform hover:scale-110"
            aria-label="View product"
          >
            <Eye size={16} style={{ color: '#5C3D2E' }} />
          </Link>
        </div>

        {/* Quick Add — slides up on hover */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className="w-full py-3 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-80"
            style={{
              background: added
                ? 'linear-gradient(135deg, #8FAF8A, #6B9966)'
                : 'linear-gradient(135deg, #5C3D2E, #C0714B)',
            }}
          >
            {adding
              ? <><Loader2 size={15} className="animate-spin" /> Adding…</>
              : added
              ? '✓ Added to Cart!'
              : <><ShoppingBag size={15} /> Quick Add</>
            }
          </button>
        </div>
      </div>

      {/* Product info */}
      <Link to={`/product/${product.slug || product.id}`} className="block p-4">
        <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#C0714B' }}>
          {decodeHtml(product.categories?.[0]?.name) || 'Baby Outfits'}
        </p>
        <h3
          className="font-bold text-sm sm:text-base leading-tight mb-2 line-clamp-2 hover:underline"
          style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
        >
          {decodedName}
        </h3>

        {/* Stars */}
        {rating > 0 && (
          <div className="flex items-center gap-1.5 mb-2.5">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={11}
                  fill={i < Math.round(rating) ? '#D4A853' : 'none'}
                  stroke="#D4A853"
                />
              ))}
            </div>
            <span className="text-xs" style={{ color: '#8A7060' }}>
              ({product.rating_count || 0})
            </span>
          </div>
        )}

        {/* Price row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-base" style={{ color: '#5C3D2E' }}>
              {displayPriceFormatted}
            </span>
            {isOnSale && (
              <span className="text-xs line-through" style={{ color: '#A08070' }}>
                {regularPriceFormatted}
              </span>
            )}
          </div>      
          {/* Mobile add btn */}
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center text-white transition-transform hover:scale-110 active:scale-95"
            style={{ background: added ? '#8FAF8A' : 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            aria-label="Add to cart"
          >
            {adding
              ? <Loader2 size={14} className="animate-spin" />
              : <ShoppingBag size={14} />
            }
          </button>
        </div>
      </Link>
    </div>
  );
}
