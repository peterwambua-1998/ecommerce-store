import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, AlertCircle, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getNewArrivals, getBestSellers, getProducts } from '../../services/woocommerce';
import ProductCard from '../ProductCard';

const tabs = ['New Arrivals', 'Best Sellers', 'On Sale'];

function ProductSkeleton() {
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

function EmptyState({ message }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#F0EBE3' }}>
        <ShoppingBag size={36} style={{ color: '#C0714B' }} />
      </div>
      <p className="font-bold text-lg mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
        No products found
      </p>
      <p className="text-sm" style={{ color: '#8A7060' }}>{message}</p>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#FBF2EE' }}>
        <AlertCircle size={36} style={{ color: '#D4917A' }} />
      </div>
      <p className="font-bold text-lg mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
        Could not load products
      </p>
      <p className="text-sm" style={{ color: '#8A7060' }}>
        {message || 'Please check your WooCommerce API configuration.'}
      </p>
    </div>
  );
}

const queryFnMap = {
  'New Arrivals': getNewArrivals,
  'Best Sellers': getBestSellers,
  'On Sale': () => getProducts({ on_sale: true, per_page: 8 }),
};

export default function FeaturedProducts() {
  const [activeTab, setActiveTab] = useState('New Arrivals');

  const { data: products, isLoading, isError, error } = useQuery({
    queryKey: ['featured-products', activeTab],
    queryFn: queryFnMap[activeTab],
    staleTime: 60_000,
  });

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#F5F0E8' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <span
              className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
              style={{ backgroundColor: '#F0EBE3', color: '#C0714B' }}
            >
              Our Collection
            </span>
            <h2
              className="text-4xl sm:text-5xl font-bold"
              style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
            >
              Featured{' '}
              <span style={{
                background: 'linear-gradient(135deg, #C0714B, #D4A853)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Products
              </span>
            </h2>
          </div>

          {/* Tab Switcher */}
          <div className="flex gap-1 p-1 rounded-full" style={{ backgroundColor: '#E8DDD0' }}>
            {tabs.map((tab) => (
              <button
                key={tab}
                id={`tab-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-2 rounded-full text-xs font-bold transition-all duration-200"
                style={{
                  backgroundColor: activeTab === tab ? '#5C3D2E' : 'transparent',
                  color: activeTab === tab ? '#FAF7F2' : '#8A7060',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {isLoading
            ? [...Array(8)].map((_, i) => <ProductSkeleton key={i} />)
            : isError
              ? <ErrorState message={error?.message} />
              : !products?.length
                ? <EmptyState message="No products in this category yet. Check back soon!" />
                : products.slice(0, 8).map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))
          }
        </div>

        {/* CTA */}
        {!isLoading && !isError && products?.length > 0 && (
          <div className="text-center mt-12">
            <Link
              to="/shop"
              id="view-all-products"
              className="inline-flex items-center gap-3 px-10 py-4 rounded-full text-white font-bold transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
              style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            >
              Explore Full Collection
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
