import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react';

const footerLinks = {
  Shop: [
    { label: 'New Arrivals', href: '/shop/new-arrivals' },
    { label: 'Rompers & Onesies', href: '/shop/rompers' },
    { label: 'Dresses', href: '/shop/dresses' },
    { label: 'Sleepwear', href: '/shop/sleepwear' },
    { label: 'Accessories', href: '/shop/accessories' },
    { label: 'Sale', href: '/sale' },
  ],
  Help: [
    { label: 'Size Guide', href: '/size-guide' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Shipping Info', href: '/shipping' },
    { label: 'Return Policy', href: '/returns' },
    { label: 'Track Order', href: '/track-order' },
  ],
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ],
};

const socials = [
  { icon: Facebook, href: '#', label: 'Facebook' },
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Youtube, href: '#', label: 'Youtube' },
];

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#2C1810' }}>
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ background: 'linear-gradient(135deg, #C0714B, #D4917A)' }}
              >
                BO
              </div>
              <div>
                <span className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: '#FAF7F2' }}>
                  Baby
                </span>
                <span className="text-xl font-bold ml-1" style={{ fontFamily: "'Playfair Display', serif", color: '#7EC8E3' }}>
                  Outfits
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'rgba(250,247,242,0.6)' }}>
              Bringing joy, comfort, and adorable style to Pakistan's little ones since 2004.
              Every outfit is crafted with love and tested for your baby's safety.
            </p>

            {/* Contact Info */}
            <div className="space-y-3">
              {[
                { icon: MapPin, text: 'Lahore, Punjab, Pakistan' },
                { icon: Phone, text: '+92 300 0000000' },
                { icon: Mail, text: 'hello@babyoutfits.pk' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <Icon size={15} style={{ color: '#D4917A' }} />
                  <span className="text-sm" style={{ color: 'rgba(250,247,242,0.6)' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Social */}
            <div className="flex gap-3 mt-6">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                  style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#FAF7F2' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#C0714B';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                  }}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4
                className="font-bold mb-5 text-sm uppercase tracking-widest"
                style={{ color: '#D4917A' }}
              >
                {title}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm transition-colors duration-200"
                      style={{ color: 'rgba(250,247,242,0.6)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#FAF7F2'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(250,247,242,0.6)'; }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        className="border-t"
        style={{ borderColor: 'rgba(255,255,255,0.1)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs" style={{ color: 'rgba(250,247,242,0.4)' }}>
            © {new Date().getFullYear()} Baby Outfits. All rights reserved. Crafted with ❤️ in Pakistan.
          </p>
          <div className="flex gap-4">
            {['Privacy', 'Terms', 'Cookies'].map((item) => (
              <Link
                key={item}
                to={`/${item.toLowerCase()}`}
                className="text-xs transition-colors"
                style={{ color: 'rgba(250,247,242,0.4)' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#FAF7F2'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(250,247,242,0.4)'; }}
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
