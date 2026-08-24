import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { getCategories } from '../../services/woocommerce';

// Curated colors cycling for categories
const categoryColors = ['#8FAF8A', '#D4917A', '#7EC8E3', '#C0714B', '#D4A853', '#5C3D2E'];
const categoryBadges = ['Best Seller', 'New', 'Trending', 'Sale', 'Popular', 'Loved'];

// Fallback images if no category image is set
const fallbackImages = [
  '/category_rompers.jpg',
  '/category_dresses.jpg',
  '/category_sleepwear.jpg',
  '/category_accessories.jpg',
];

function CategorySkeleton() {
  return (
    <div className="rounded-3xl overflow-hidden animate-shimmer aspect-square" />
  );
}

export default function FeaturedCategories() {
  const { data: categories, isLoading, isError } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });

  // Filter out "Uncategorized" and show top 4 by product count
  const displayCategories = categories
    ? categories
        .filter((c) => c.name !== 'Uncategorized' && c.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 4)
    : [];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#FAF7F2' }}>
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
            style={{ backgroundColor: '#F0EBE3', color: '#C0714B' }}>
            Shop by Category
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
            Curated Just for{' '}
            <span style={{
              background: 'linear-gradient(135deg, #C0714B, #D4A853)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Your Little One
            </span>
          </h2>
          <p className="text-base max-w-md mx-auto" style={{ color: '#8A7060' }}>
            Every outfit made with breathable, skin-safe fabrics your baby will love to wear all day.
          </p>
        </div>

        {/* Error State */}
        {isError && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#FBF2EE' }}>
              <AlertCircle size={28} style={{ color: '#D4917A' }} />
            </div>
            <p className="font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
              Could not load categories
            </p>
            <p className="text-sm" style={{ color: '#8A7060' }}>
              Please check your WooCommerce API configuration in <code>.env</code>.
            </p>
          </div>
        )}

        {/* Categories Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {isLoading
            ? [...Array(4)].map((_, i) => <CategorySkeleton key={i} />)
            : displayCategories.map((cat, index) => {
                const color = categoryColors[index % categoryColors.length];
                const badge = categoryBadges[index % categoryBadges.length];
                const image = cat.image?.src || fallbackImages[index % fallbackImages.length];
                const href = `/shop/${cat.slug}`;

                return (
                  <Link
                    key={cat.id}
                    to={href}
                    id={`category-${cat.slug}`}
                    className="group relative overflow-hidden rounded-3xl card-hover block animate-fade-in-up"
                    style={{ animationDelay: `${index * 120}ms` }}
                  >
                    {/* Image */}
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={image}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>

                    {/* Overlay */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(to top, rgba(44,24,16,0.75) 0%, rgba(44,24,16,0.10) 50%, transparent 100%)',
                      }}
                    />

                    {/* Badge */}
                    <span
                      className="absolute top-4 left-4 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                      style={{ backgroundColor: color }}
                    >
                      {badge}
                    </span>

                    {/* Product count */}
                    <span
                      className="absolute top-4 right-4 text-white text-xs font-bold px-2 py-1 rounded-full"
                      style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
                    >
                      {cat.count} items
                    </span>

                    {/* Text overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <h3
                        className="text-white font-bold text-lg leading-tight mb-1"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-white/75 text-xs mb-2 line-clamp-1"
                          dangerouslySetInnerHTML={{ __html: cat.description.replace(/<[^>]+>/g, '') }}
                        />
                      )}
                      <div className="flex items-center gap-1 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        Shop Now <ArrowRight size={12} />
                      </div>
                    </div>
                  </Link>
                );
              })
          }
        </div>

        {/* View All */}
        {!isLoading && !isError && displayCategories.length > 0 && (
          <div className="text-center mt-12">
            <Link
              to="/shop"
              id="view-all-categories"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-sm border-2 transition-all duration-300 hover:scale-105"
              style={{ color: '#5C3D2E', borderColor: '#5C3D2E' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#5C3D2E';
                e.currentTarget.style.color = '#FAF7F2';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#5C3D2E';
              }}
            >
              View All Categories
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
