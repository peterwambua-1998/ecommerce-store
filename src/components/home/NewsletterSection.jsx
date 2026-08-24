import { useState } from 'react';
import { Mail, ArrowRight, Sparkles } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setEmail('');
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 overflow-hidden relative" style={{ backgroundColor: '#5C3D2E' }}>
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-72 h-72 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #7EC8E3, transparent)', transform: 'translate(-30%, -30%)' }} />
      <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #8FAF8A, transparent)', transform: 'translate(30%, 30%)' }} />

      <div className="relative max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
          style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#FAF7F2' }}>
          <Sparkles size={14} />
          Exclusive Offers
        </div>

        <h2
          className="text-4xl sm:text-5xl font-bold text-white mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Get 10% Off Your{' '}
          <span style={{
            background: 'linear-gradient(135deg, #D4917A, #D4A853)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            First Order
          </span>
        </h2>

        <p className="text-base mb-10" style={{ color: 'rgba(250,247,242,0.75)' }}>
          Subscribe to our newsletter and be the first to know about new arrivals,
          exclusive offers, and adorable styling tips for your little one.
        </p>

        {submitted ? (
          <div
            className="flex flex-col items-center gap-3 py-8 px-6 rounded-2xl"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#8FAF8A' }}
            >
              <span className="text-white text-2xl">🎉</span>
            </div>
            <p className="text-white font-bold text-lg" style={{ fontFamily: "'Playfair Display', serif" }}>
              Welcome to the Baby Outfits Family!
            </p>
            <p style={{ color: 'rgba(250,247,242,0.75)' }} className="text-sm">
              Your 10% discount code is on its way to your inbox.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <div className="flex-1 relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8A7060' }} />
              <input
                type="email"
                id="newsletter-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full pl-11 pr-4 py-4 rounded-full outline-none text-sm font-medium"
                style={{
                  backgroundColor: 'white',
                  color: '#2C1810',
                  border: 'none',
                }}
              />
            </div>
            <button
              type="submit"
              id="newsletter-submit"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-sm transition-all duration-300 hover:scale-105 whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg, #C0714B, #D4A853)', color: 'white' }}
            >
              Subscribe
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <p className="mt-4 text-xs" style={{ color: 'rgba(250,247,242,0.5)' }}>
          No spam, ever. Unsubscribe at any time.
        </p>
      </div>
    </section>
  );
}
