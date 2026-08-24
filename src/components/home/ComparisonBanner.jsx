import { Link } from 'react-router-dom';
import { Shield, ArrowRight } from 'lucide-react';

export default function ComparisonBanner() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 overflow-hidden" style={{ backgroundColor: '#FAF7F2' }}>
      <div className="max-w-7xl mx-auto">
        <div className="rounded-3xl overflow-hidden shadow-2xl relative" style={{ minHeight: '420px' }}>
          {/* Split background */}
          <div className="absolute inset-0 flex">
            <div className="flex-1" style={{ backgroundColor: '#D8EAF0' }} />
            <div className="flex-1" style={{ backgroundColor: '#E8EFD8' }} />
          </div>

          {/* Content Grid */}
          <div className="relative grid md:grid-cols-3 min-h-[420px]">
            {/* Left - Imported / Global */}
            <div className="flex flex-col justify-center p-10 relative">
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(135deg, rgba(126,200,227,0.15) 0%, transparent 100%)',
                }}
              />
              <span className="relative text-xs font-bold uppercase tracking-widest mb-4 block" style={{ color: '#7EC8E3' }}>
                Global Trends
              </span>
              <h3 className="relative text-2xl sm:text-3xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: '#1A4A60' }}>
                Imported Baby Clothing
              </h3>
              <p className="relative text-sm leading-relaxed mb-6" style={{ color: '#3A6A80' }}>
                Premium international brands — designed with global sizing standards, vibrant prints, and certified organic fabrics.
              </p>
              <div className="relative space-y-2">
                {['International Size Charts', 'Organic Certified Fabrics', 'Global Fashion Trends'].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm" style={{ color: '#1A4A60' }}>
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: '#7EC8E3' }}>✓</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Center - CTA */}
            <div className="flex flex-col items-center justify-center p-8 text-center relative z-10">
              <div
                className="absolute inset-0 backdrop-blur-sm"
                style={{ backgroundColor: 'rgba(250,247,242,0.85)' }}
              />
              <div className="relative">
                {/* Trust badge */}
                <div
                  className="w-20 h-20 rounded-full flex flex-col items-center justify-center mx-auto mb-6 shadow-xl"
                  style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
                >
                  <Shield size={28} className="text-white mb-0.5" />
                  <span className="text-white text-xs font-bold leading-tight text-center">Trusted<br/>2004</span>
                </div>

                <h2
                  className="text-2xl sm:text-3xl font-bold mb-3"
                  style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
                >
                  Imported vs. Local
                  <br />
                  <span style={{
                    background: 'linear-gradient(135deg, #C0714B, #D4A853)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>
                    Baby Clothing
                  </span>
                </h2>

                <p className="text-sm mb-6" style={{ color: '#8A7060' }}>
                  Comparing Fabric, Sizing & Trust
                </p>

                <Link
                  to="/blog/imported-vs-local-baby-clothing"
                  id="read-guide-cta"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold border-2 transition-all duration-300 hover:scale-105"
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
                  Read the Full Guide
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* Right - Local / Pakistan */}
            <div className="flex flex-col justify-center p-10 relative">
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(135deg, rgba(143,175,138,0.15) 0%, transparent 100%)',
                }}
              />
              <span className="relative text-xs font-bold uppercase tracking-widest mb-4 block" style={{ color: '#8FAF8A' }}>
                Local Comfort & Value
              </span>
              <h3 className="relative text-2xl sm:text-3xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: '#1A4A2A' }}>
                Local Baby Clothing
              </h3>
              <p className="relative text-sm leading-relaxed mb-6" style={{ color: '#3A6A44' }}>
                Pakistani craftsmanship — tailored for local climate, budget-friendly with the warmth of handpicked fabrics.
              </p>
              <div className="relative space-y-2">
                {['Locally Sized for Pakistani Babies', 'Climate-Appropriate Fabrics', 'Budget-Friendly Pricing'].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm" style={{ color: '#1A4A2A' }}>
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: '#8FAF8A' }}>✓</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
