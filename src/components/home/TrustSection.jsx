import { Shield, Truck, RefreshCw, HeadphonesIcon, Award } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: '100% Safe Fabrics',
    description: 'Certified skin-safe, hypoallergenic materials for your baby\'s delicate skin.',
    color: '#8FAF8A',
    bg: '#EFF7EE',
  },
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'Free delivery on all orders above PKR 2,500 across Pakistan.',
    color: '#7EC8E3',
    bg: '#EAF6FB',
  },
  {
    icon: RefreshCw,
    title: 'Easy Returns',
    description: 'Hassle-free 7-day return policy for a worry-free shopping experience.',
    color: '#D4917A',
    bg: '#FBF2EE',
  },
  {
    icon: HeadphonesIcon,
    title: '24/7 Support',
    description: 'Our team is always here to help you with any questions or concerns.',
    color: '#D4A853',
    bg: '#FBF5E8',
  },
  {
    icon: Award,
    title: 'Trusted Since 2004',
    description: 'Over 20 years of bringing comfort and joy to Pakistan\'s little ones.',
    color: '#C0714B',
    bg: '#F9EDE5',
  },
];

export default function TrustSection() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#FAF7F2' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {features.map(({ icon: Icon, title, description, color, bg }, i) => (
            <div
              key={title}
              className="flex flex-col items-center text-center p-5 rounded-2xl transition-all duration-300 hover:shadow-md hover:-translate-y-1 animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms`, backgroundColor: bg }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-sm"
                style={{ backgroundColor: color }}
              >
                <Icon size={22} className="text-white" />
              </div>
              <h3
                className="font-bold text-sm mb-2 leading-tight"
                style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
              >
                {title}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#8A7060' }}>
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
