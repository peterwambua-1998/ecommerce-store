import { useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { getProductsByCategory, getCategoryBySlug } from '../services/woocommerce';
import ProductCard from '../components/ProductCard';

const SORT_OPTIONS = [
  { label: 'Newest First', orderby: 'date', order: 'desc' },
  { label: 'Price: Low → High', orderby: 'price', order: 'asc' },
  { label: 'Price: High → Low', orderby: 'price', order: 'desc' },
  { label: 'Most Popular', orderby: 'popularity', order: 'desc' },
  { label: 'Top Rated', orderby: 'rating', order: 'desc' },
];

// Category color/accent map for a branded feel
const CATEGORY_ACCENTS = {
  rompers: { color: '#8FAF8A', bg: '#EFF7EE' },
  dresses: { color: '#D4917A', bg: '#FBF2EE' },
  sleepwear: { color: '#7EC8E3', bg: '#EAF6FB' },
  accessories: { color: '#D4A853', bg: '#FBF5E8' },
};

function SkeletonCard() {
  return (
    <div className="rounded-3xl overflow-hidden" style={{ border: '1px solid #E8DDD0' }}>
      <div className="aspect-square animate-shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 rounded-full animate-shimmer" />
        <div className="h-4 w-4/5 rounded-full animate-shimmer" />
        <div className="h-5 w-28 rounded-full animate-shimmer" />
      </div>
    </div>
  );
}

export default function CategoryPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const sortKey = searchParams.get('sort') || '0';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const sort = SORT_OPTIONS[parseInt(sortKey, 10)] || SORT_OPTIONS[0];

  const accent = CATEGORY_ACCENTS[slug] || { color: '#C0714B', bg: '#F9EDE5' };

  // Fetch category metadata
  const { data: category } = useQuery({
    queryKey: ['category', slug],
    queryFn: () => getCategoryBySlug(slug),
    enabled: !!slug,
    staleTime: 5 * 60_000,
  });

  // Fetch products in this category
  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ['category-products', slug, sort.orderby, sort.order, page],
    queryFn: () => getProductsByCategory(slug, {
      orderby: sort.orderby,
      order: sort.order,
      per_page: 12,
      page,
    }),
    enabled: !!slug,
    staleTime: 60_000,
    keepPreviousData: true,
  });

  const setPage = (p) => setSearchParams((prev) => {
    const next = new URLSearchParams(prev);
    next.set('page', p);
    return next;
  });

  const setSort = (v) => setSearchParams((prev) => {
    const next = new URLSearchParams(prev);
    next.set('sort', v);
    next.delete('page');
    return next;
  });

  // Category hero image
  const heroImage = category?.image?.src;

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
      {/* ── Category Hero ── */}
      <div className="relative overflow-hidden" style={{ minHeight: '280px' }}>
        {/* Background */}
        {heroImage ? (
          <img
            src={heroImage}
            alt={category?.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: accent.bg }} />
        )}

        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(44,24,16,0.80) 0%, rgba(44,24,16,0.40) 100%)',
          }}
        />

        {/* Breadcrumb + Title */}
        <div className="relative flex flex-col justify-end h-full px-4 sm:px-8 pb-10 pt-16 max-w-7xl mx-auto">
          {/* Back link */}
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-5 transition-opacity hover:opacity-75"
            style={{ color: 'rgba(250,247,242,0.7)' }}
          >
            <ArrowLeft size={14} /> Back to Shop
          </Link>

          <div className="flex items-end gap-4 flex-wrap">
            {/* Category image badge */}
            {heroImage && (
              <div
                className="w-16 h-16 rounded-2xl overflow-hidden border-2 flex-shrink-0"
                style={{ borderColor: accent.color }}
              >
                <img src={heroImage} alt="" className="w-full h-full object-cover" />
              </div>
            )}

            <div>
              {/* Label pill */}
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-2"
                style={{ backgroundColor: accent.color, color: 'white' }}
              >
                Shop Collection
              </span>
              <h1
                className="text-4xl sm:text-5xl font-bold text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {category?.name || slug}
              </h1>
              {category?.description && (
                <p
                  className="mt-2 text-sm max-w-lg"
                  style={{ color: 'rgba(250,247,242,0.75)' }}
                  dangerouslySetInnerHTML={{
                    __html: category.description.replace(/<[^>]+>/g, ''),
                  }}
                />
              )}
              <p className="text-xs mt-2 font-semibold" style={{ color: 'rgba(250,247,242,0.5)' }}>
                {category?.count || 0} products
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Products Section ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Sort bar */}
        <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
          <p className="text-sm font-semibold" style={{ color: '#8A7060' }}>
            {isLoading ? 'Loading products…' : `${products.length} items`}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold" style={{ color: '#8A7060' }}>Sort by:</span>
            <div className="relative">
              <select
                id="category-sort"
                value={sortKey}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 rounded-xl text-sm font-semibold outline-none cursor-pointer"
                style={{ backgroundColor: 'white', border: '1px solid #E8DDD0', color: '#2C1810' }}
              >
                {SORT_OPTIONS.map((o, i) => (
                  <option key={i} value={i}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#8A7060' }} />
            </div>
          </div>
        </div>

        {/* States */}
        {isError ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-4xl mb-4">😕</p>
            <p className="font-bold text-lg mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
              Could not load products
            </p>
            <p className="text-sm" style={{ color: '#8A7060' }}>{error?.message}</p>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-4xl mb-4">🧸</p>
            <p className="font-bold text-lg mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
              No products in this category yet
            </p>
            <p className="text-sm mb-6" style={{ color: '#8A7060' }}>
              Check back soon — new arrivals are added regularly!
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            >
              <ArrowLeft size={15} /> Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !isError && products.length >= 12 && (
          <div className="flex justify-center gap-3 mt-12">
            {page > 1 && (
              <button
                onClick={() => setPage(page - 1)}
                className="px-6 py-3 rounded-full text-sm font-bold border-2 transition-all hover:scale-105"
                style={{ color: '#5C3D2E', borderColor: '#5C3D2E' }}
              >
                ← Previous
              </button>
            )}
            <button
              onClick={() => setPage(page + 1)}
              className="px-6 py-3 rounded-full text-sm font-bold text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            >
              Next Page →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
