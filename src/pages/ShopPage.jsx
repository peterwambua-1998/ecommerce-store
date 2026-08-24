import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronDown, X, Grid2X2, List, LayoutGrid } from 'lucide-react';
import { getProducts, getCategories } from '../services/woocommerce';
import ProductCard from '../components/ProductCard';

const SORT_OPTIONS = [
  { label: 'Newest First', orderby: 'date', order: 'desc' },
  { label: 'Price: Low → High', orderby: 'price', order: 'asc' },
  { label: 'Price: High → Low', orderby: 'price', order: 'desc' },
  { label: 'Most Popular', orderby: 'popularity', order: 'desc' },
  { label: 'Top Rated', orderby: 'rating', order: 'desc' },
];

function SkeletonCard() {
  return (
    <div className="rounded-3xl overflow-hidden" style={{ border: '1px solid #E8DDD0' }}>
      <div className="aspect-square animate-shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 rounded-full animate-shimmer" />
        <div className="h-4 w-4/5 rounded-full animate-shimmer" />
        <div className="h-4 w-3/5 rounded-full animate-shimmer" />
        <div className="h-5 w-28 rounded-full animate-shimmer" />
      </div>
    </div>
  );
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cols, setCols] = useState(3); // 2 | 3 | 4

  // Query state from URL
  const categorySlug = searchParams.get('category') || '';
  const sortKey = searchParams.get('sort') || '0';
  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const onSale = searchParams.get('on_sale') === '1';

  const sort = SORT_OPTIONS[parseInt(sortKey, 10)] || SORT_OPTIONS[0];

  const setParam = useCallback((key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete('page'); // reset page on filter change
      return next;
    });
  }, [setSearchParams]);

  const setPage = (p) => setSearchParams((prev) => {
    const next = new URLSearchParams(prev);
    next.set('page', p);
    return next;
  });

  // Fetch categories for the sidebar
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });

  const displayCategories = categories.filter(
    (c) => c.name !== 'Uncategorized' && c.count > 0
  );

  // Build product query params
  const productParams = {
    per_page: 12,
    page,
    orderby: sort.orderby,
    order: sort.order,
    ...(categorySlug && { category: categorySlug }),
    ...(search && { search }),
    ...(onSale && { on_sale: true }),
  };

  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ['shop-products', productParams],
    queryFn: () => getProducts(productParams),
    staleTime: 60_000,
    keepPreviousData: true,
  });

  const hasFilters = categorySlug || search || onSale || sortKey !== '0';

  const clearFilters = () => setSearchParams({});

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
      {/* ── Page Header ── */}
      <div
        className="py-14 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #5C3D2E 0%, #2C1810 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #D4917A, transparent)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #7EC8E3, transparent)', transform: 'translate(-30%, 30%)' }} />
        </div>
        <div className="relative">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#D4917A' }}>
            {categorySlug
              ? displayCategories.find(c => c.slug === categorySlug)?.name || categorySlug
              : 'All Products'}
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            Baby Outfits{' '}
            <span style={{
              background: 'linear-gradient(135deg, #D4917A, #D4A853)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Shop
            </span>
          </h1>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'rgba(250,247,242,0.65)' }}>
            Soft fabrics, adorable styles — handpicked for Pakistan's little ones
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Search + Sort Bar ── */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#8A7060' }} />
            <input
              type="search"
              id="shop-search"
              defaultValue={search}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setParam('search', e.currentTarget.value.trim());
              }}
              onBlur={(e) => setParam('search', e.currentTarget.value.trim())}
              placeholder="Search products…"
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
              style={{ backgroundColor: 'white', border: '1px solid #E8DDD0', color: '#2C1810' }}
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              id="shop-sort"
              value={sortKey}
              onChange={(e) => setParam('sort', e.target.value)}
              className="appearance-none pl-4 pr-10 py-3 rounded-xl text-sm font-semibold outline-none cursor-pointer"
              style={{ backgroundColor: 'white', border: '1px solid #E8DDD0', color: '#2C1810' }}
            >
              {SORT_OPTIONS.map((o, i) => (
                <option key={i} value={i}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#8A7060' }} />
          </div>

          {/* Grid toggle */}
          <div className="hidden sm:flex gap-1 p-1 rounded-xl" style={{ backgroundColor: '#E8DDD0' }}>
            {[2, 3, 4].map((n, idx) => {
              const Icon = idx === 0 ? Grid2X2 : idx === 1 ? LayoutGrid : List;
              return (
                <button
                  key={n}
                  onClick={() => setCols(n)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                  style={{ backgroundColor: cols === n ? '#5C3D2E' : 'transparent' }}
                  aria-label={`${n} columns`}
                >
                  <Icon size={15} style={{ color: cols === n ? 'white' : '#8A7060' }} />
                </button>
              );
            })}
          </div>

          {/* Mobile filter toggle */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold lg:hidden"
            style={{ backgroundColor: '#5C3D2E', color: 'white' }}
          >
            <SlidersHorizontal size={15} />
            Filters
          </button>
        </div>

        {/* Active filters chips */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-5">
            {categorySlug && (
              <Chip label={displayCategories.find(c => c.slug === categorySlug)?.name || categorySlug}
                onRemove={() => setParam('category', '')} />
            )}
            {search && <Chip label={`"${search}"`} onRemove={() => setParam('search', '')} />}
            {onSale && <Chip label="On Sale" onRemove={() => setParam('on_sale', '')} />}
            <button onClick={clearFilters} className="text-xs font-semibold underline"
              style={{ color: '#C0714B' }}>Clear all</button>
          </div>
        )}

        <div className="flex gap-8">
          {/* ── Sidebar Filters ── */}
          <aside
            className={`flex-shrink-0 w-56 space-y-6 ${filtersOpen ? 'block' : 'hidden'} lg:block`}
          >
            {/* On Sale toggle */}
            <div className="p-4 rounded-2xl" style={{ backgroundColor: 'white', border: '1px solid #E8DDD0' }}>
              <h3 className="font-bold text-sm mb-3" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                Special Offers
              </h3>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <div
                  onClick={() => setParam('on_sale', onSale ? '' : '1')}
                  className="relative w-10 h-5.5 rounded-full transition-colors cursor-pointer"
                  style={{ backgroundColor: onSale ? '#8FAF8A' : '#E8DDD0', height: '22px' }}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                    style={{ transform: onSale ? 'translateX(22px)' : 'translateX(2px)' }}
                  />
                </div>
                <span className="text-sm font-semibold" style={{ color: '#5C3D2E' }}>On Sale Only</span>
              </label>
            </div>

            {/* Categories */}
            <div className="p-4 rounded-2xl" style={{ backgroundColor: 'white', border: '1px solid #E8DDD0' }}>
              <h3 className="font-bold text-sm mb-3" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                Categories
              </h3>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => setParam('category', '')}
                    className="w-full text-left text-sm py-1.5 px-2 rounded-lg font-semibold transition-colors"
                    style={{
                      backgroundColor: !categorySlug ? '#F0EBE3' : 'transparent',
                      color: !categorySlug ? '#5C3D2E' : '#8A7060',
                    }}
                  >
                    All Products
                  </button>
                </li>
                {displayCategories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => setParam('category', cat.slug)}
                      className="w-full text-left text-sm py-1.5 px-2 rounded-lg transition-colors flex justify-between items-center"
                      style={{
                        backgroundColor: categorySlug === cat.slug ? '#F0EBE3' : 'transparent',
                        color: categorySlug === cat.slug ? '#5C3D2E' : '#8A7060',
                        fontWeight: categorySlug === cat.slug ? 700 : 500,
                      }}
                    >
                      {cat.name}
                      <span className="text-xs opacity-60">{cat.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* ── Products Grid ── */}
          <div className="flex-1 min-w-0">
            {/* Result count */}
            <p className="text-sm mb-5 font-semibold" style={{ color: '#8A7060' }}>
              {isLoading ? 'Loading…' : isError ? '' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}
            </p>

            {isError ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-4xl mb-4">😕</p>
                <p className="font-bold text-lg mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                  Could not load products
                </p>
                <p className="text-sm mb-6" style={{ color: '#8A7060' }}>{error?.message}</p>
                <p className="text-xs" style={{ color: '#8A7060' }}>
                  Make sure <code>VITE_WC_URL</code> is set in your <code>.env</code> file.
                </p>
              </div>
            ) : isLoading ? (
              <div
                className="grid gap-4"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {[...Array(12)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-4xl mb-4">🧸</p>
                <p className="font-bold text-lg mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
                  No products found
                </p>
                <p className="text-sm mb-6" style={{ color: '#8A7060' }}>
                  Try adjusting your filters or search term.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 rounded-full text-white text-sm font-bold"
                  style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div
                className="grid gap-4 sm:gap-6"
                style={{ gridTemplateColumns: `repeat(${Math.max(2, cols)}, minmax(0, 1fr))` }}
              >
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {products.length >= 12 && (
              <div className="flex justify-center gap-2 mt-10">
                {page > 1 && (
                  <button
                    onClick={() => setPage(page - 1)}
                    className="px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all hover:scale-105"
                    style={{ color: '#5C3D2E', borderColor: '#5C3D2E' }}
                  >
                    ← Previous
                  </button>
                )}
                <button
                  onClick={() => setPage(page + 1)}
                  className="px-5 py-2.5 rounded-full text-sm font-bold text-white transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
                >
                  Next Page →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ label, onRemove }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
      style={{ backgroundColor: '#F0EBE3', color: '#5C3D2E' }}
    >
      {label}
      <button onClick={onRemove} aria-label="Remove filter">
        <X size={12} />
      </button>
    </span>
  );
}
