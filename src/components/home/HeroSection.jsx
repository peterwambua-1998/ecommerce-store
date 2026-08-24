import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, Truck } from 'lucide-react';

const slides = [
  {
    id: 1,
    image: '/hero_banner.jpg',
    eyebrow: 'New Summer Collection',
    title: 'Comfort for Every Cuddle',
    subtitle: 'Premium baby outfits crafted with love — soft fabrics, adorable designs, trusted since 2004.',
    cta: 'Shop New Arrivals',
    ctaLink: '/shop/new-arrivals',
    secondary: 'View Collections',
    secondaryLink: '/collections',
    badge: '✨ Trusted Since 2004',
  },
];

const trustBadges = [
  { icon: Shield, text: '100% Safe Fabrics' },
  { icon: Star, text: '4.9★ Rated' },
  { icon: Truck, text: 'Free Shipping PKR 2.5k+' },
];

export default function HeroSection() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const slide = slides[0];

  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: '85vh', backgroundColor: '#FAF7F2' }}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={slide.image}
          alt="Baby Outfits Hero"
          className="w-full h-full object-cover"
          style={{ objectPosition: 'center top' }}
        />
        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(110deg, rgba(250,247,242,0.92) 0%, rgba(250,247,242,0.70) 40%, rgba(250,247,242,0.10) 100%)',
          }}
        />
      </div>

      {/* Decorative blob */}
      <div
        className="absolute top-10 right-10 w-64 h-64 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #7EC8E3, transparent)' }}
      />
      <div
        className="absolute bottom-20 right-32 w-48 h-48 rounded-full opacity-15 blur-2xl"
        style={{ background: 'radial-gradient(circle, #8FAF8A, transparent)' }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center"
        style={{ minHeight: '85vh' }}
      >
        <div className="max-w-xl py-20">
          {/* Eyebrow badge */}
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-6 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            style={{ backgroundColor: '#8FAF8A', color: 'white', transitionDelay: '0ms' }}
          >
            <span className="w-2 h-2 rounded-full bg-white animate-pulse-soft inline-block" />
            {slide.eyebrow}
          </div>

          {/* Headline */}
          <h1
            className={`text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            style={{
              fontFamily: "'Playfair Display', serif",
              color: '#2C1810',
              transitionDelay: '150ms',
            }}
          >
            {slide.title.split(' ').slice(0, 2).join(' ')}{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #C0714B, #D4A853)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {slide.title.split(' ').slice(2).join(' ')}
            </span>
          </h1>

          {/* Subtitle */}
          <p
            className={`text-base sm:text-lg leading-relaxed mb-8 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            style={{ color: '#5C3D2E', maxWidth: '420px', transitionDelay: '300ms' }}
          >
            {slide.subtitle}
          </p>

          {/* CTA Buttons */}
          <div
            className={`flex flex-wrap gap-4 mb-12 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            style={{ transitionDelay: '450ms' }}
          >
            <Link
              to={slide.ctaLink}
              id="hero-shop-cta"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full text-white font-bold text-sm transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #5C3D2E, #C0714B)',
                fontFamily: "'Nunito', sans-serif",
              }}
            >
              {slide.cta}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to={slide.secondaryLink}
              id="hero-collections-cta"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm transition-all duration-300 border-2 hover:bg-primary hover:text-primary-foreground"
              style={{
                color: '#5C3D2E',
                borderColor: '#5C3D2E',
                fontFamily: "'Nunito', sans-serif",
              }}
            >
              {slide.secondary}
            </Link>
          </div>

          {/* Trust Badges */}
          <div
            className={`flex flex-wrap gap-4 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            style={{ transitionDelay: '600ms' }}
          >
            {trustBadges.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 px-3 py-2 rounded-full glass-card text-xs font-semibold" style={{ color: '#5C3D2E' }}>
                <Icon size={14} style={{ color: '#8FAF8A' }} />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#8A7060' }}>Scroll</span>
        <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom, #C0714B, transparent)' }} />
      </div>
    </section>
  );
}
