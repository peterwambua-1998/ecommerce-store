import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, Heart, ChevronDown } from 'lucide-react';
import { useCartStore } from '../store/cartStore';

const navLinks = [
  {
    label: 'Shop',
    href: '/shop',
    children: [
      { label: 'New Arrivals', href: '/shop/new-arrivals' },
      { label: 'Rompers & Onesies', href: '/shop/rompers' },
      { label: 'Dresses', href: '/shop/dresses' },
      { label: 'Sleepwear', href: '/shop/sleepwear' },
      { label: 'Accessories', href: '/shop/accessories' },
    ],
  },
  { label: 'Collections', href: '/collections' },
  { label: 'Sale', href: '/sale' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const location = useLocation();
  const { items, toggleCart } = useCartStore();

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [location]);

  return (
    <>
      {/* Announcement Bar */}
      {/* <div
        style={{ backgroundColor: '#5C3D2E', color: '#FAF7F2' }}
        className="text-center py-2 text-xs font-semibold tracking-widest uppercase"
      >
        🎀 Free Shipping on Orders Over PKR 2,500 &nbsp;|&nbsp; Trusted Since 2004 🌟
      </div> */}

      {/* Main Navbar */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'shadow-lg bg-white/95 backdrop-blur-md'
            : 'bg-white'
        }`}
        style={{ borderBottom: '1px solid #E8DDD0' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
              >
                <img src="/favicon-192x192.png" alt="Baby Outfits Logo" className="w-full h-full object-cover" />
              </div>
              <div className="hidden sm:block">
                <span
                  className="text-xl font-bold leading-none"
                  style={{ fontFamily: "'Playfair Display', serif", color: '#5C3D2E' }}
                >
                  Baby
                </span>
                <span
                  className="text-xl font-bold leading-none ml-1"
                  style={{ fontFamily: "'Playfair Display', serif", color: '#7EC8E3' }}
                >
                  Outfits
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname.startsWith(link.href);
                return (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => link.children && setActiveDropdown(link.label)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <Link
                      to={link.href}
                      className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 group"
                      style={{ 
                        color: isActive ? '#C0714B' : '#2C1810',
                        backgroundColor: isActive ? '#F5F0E8' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#C0714B';
                        e.currentTarget.style.backgroundColor = '#F5F0E8';
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.color = '#2C1810';
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      {link.label === 'Sale' ? (
                        <span style={{ color: isActive ? '#C0714B' : '#D4917A' }} className="font-bold">{link.label}</span>
                      ) : (
                        link.label
                      )}
                    {link.children && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${activeDropdown === link.label ? 'rotate-180' : ''}`}
                      />
                    )}
                  </Link>
                  {/* Dropdown */}
                  {link.children && activeDropdown === link.label && (
                    <div
                      className="absolute top-full left-0 mt-1 w-52 rounded-xl shadow-xl py-2 z-50"
                      style={{
                        background: 'white',
                        border: '1px solid #E8DDD0',
                      }}
                    >
                      {link.children.map((child) => {
                        const isChildActive = location.pathname === child.href;
                        return (
                          <Link
                            key={child.label}
                            to={child.href}
                            className="block px-4 py-2.5 text-sm transition-colors"
                            style={{ 
                              color: isChildActive ? '#C0714B' : '#2C1810',
                              backgroundColor: isChildActive ? '#F5F0E8' : 'transparent',
                              fontWeight: isChildActive ? 'bold' : 'normal'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#F5F0E8';
                              e.currentTarget.style.color = '#C0714B';
                            }}
                            onMouseLeave={(e) => {
                              if (!isChildActive) {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#2C1810';
                              }
                            }}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              {searchOpen ? (
                <div className="flex items-center gap-2 bg-white border rounded-full px-4 py-2 shadow-sm" style={{ borderColor: '#E8DDD0' }}>
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search baby outfits..."
                    className="outline-none text-sm w-44 bg-transparent"
                    style={{ color: '#2C1810' }}
                    onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
                  />
                  <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>
                    <X size={16} style={{ color: '#8A7060' }} />
                  </button>
                </div>
              ) : (
                <button
                  id="search-btn"
                  onClick={() => setSearchOpen(true)}
                  className="p-2 rounded-full transition-colors hover:bg-secondary"
                  aria-label="Search"
                >
                  <Search size={20} style={{ color: '#5C3D2E' }} />
                </button>
              )}

              {/* Wishlist */}
              <button
                id="wishlist-btn"
                className="hidden sm:flex p-2 rounded-full transition-colors hover:bg-secondary"
                aria-label="Wishlist"
              >
                <Heart size={20} style={{ color: '#5C3D2E' }} />
              </button>

              {/* Cart */}
              <button
                id="cart-btn"
                onClick={toggleCart}
                className="relative flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 text-white font-semibold text-sm"
                style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
                aria-label="Open cart"
              >
                <ShoppingBag size={18} />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold text-white"
                    style={{ backgroundColor: '#8FAF8A' }}
                  >
                    {totalItems}
                  </span>
                )}
                <span className="hidden sm:inline">Cart</span>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                id="mobile-menu-btn"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-secondary"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={22} style={{ color: '#5C3D2E' }} /> : <Menu size={22} style={{ color: '#5C3D2E' }} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div
            className="lg:hidden border-t"
            style={{ backgroundColor: 'white', borderColor: '#E8DDD0' }}
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname.startsWith(link.href);
                return (
                  <div key={link.label}>
                    <Link
                      to={link.href}
                      className="block px-4 py-3 rounded-xl font-semibold text-sm transition-colors"
                      style={{ 
                        color: isActive ? '#C0714B' : '#2C1810',
                        backgroundColor: isActive ? '#F5F0E8' : 'transparent'
                      }}
                    >
                      {link.label === 'Sale' ? (
                        <span style={{ color: isActive ? '#C0714B' : '#D4917A' }}>{link.label}</span>
                      ) : link.label}
                    </Link>
                    {link.children && (
                      <div className="pl-8 space-y-1 mt-1">
                        {link.children.map((child) => {
                          const isChildActive = location.pathname === child.href;
                          return (
                            <Link
                              key={child.label}
                              to={child.href}
                              className="block px-4 py-2 text-sm rounded-lg transition-colors"
                              style={{ 
                                color: isChildActive ? '#C0714B' : '#8A7060',
                                fontWeight: isChildActive ? 'bold' : 'normal',
                                backgroundColor: isChildActive ? '#F5F0E8' : 'transparent'
                              }}
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
