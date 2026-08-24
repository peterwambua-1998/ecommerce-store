import HeroSection from '../components/home/HeroSection';
import TrustSection from '../components/home/TrustSection';
import FeaturedCategories from '../components/home/FeaturedCategories';
import FeaturedProducts from '../components/home/FeaturedProducts';
import ComparisonBanner from '../components/home/ComparisonBanner';
import NewsletterSection from '../components/home/NewsletterSection';

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <TrustSection />
      <FeaturedCategories />
      <FeaturedProducts />
      <ComparisonBanner />
      <NewsletterSection />
    </main>
  );
}
