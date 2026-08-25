import React from 'react';

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 animate-fade-in-up">
      <h1 
        className="text-4xl md:text-5xl font-bold mb-8 text-center"
        style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
      >
        Get in Touch
      </h1>
      
      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold mb-6" style={{ color: '#5C3D2E' }}>We'd love to hear from you!</h2>
          <p className="text-lg leading-relaxed mb-8" style={{ color: '#8A7060' }}>
            Whether you have a question about sizing, need help with an order, or just want to say hi, our friendly team is here to assist you.
          </p>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5F0E8' }}>
                <span className="text-xl" role="img" aria-label="email">📧</span>
              </div>
              <div>
                <p className="font-bold" style={{ color: '#2C1810' }}>Email Us</p>
                <p style={{ color: '#5C3D2E' }}>hello@babyoutfits.pk</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5F0E8' }}>
                <span className="text-xl" role="img" aria-label="phone">📞</span>
              </div>
              <div>
                <p className="font-bold" style={{ color: '#2C1810' }}>Call Us</p>
                <p style={{ color: '#5C3D2E' }}>+92 300 0000000</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5F0E8' }}>
                <span className="text-xl" role="img" aria-label="location">📍</span>
              </div>
              <div>
                <p className="font-bold" style={{ color: '#2C1810' }}>Visit Us</p>
                <p style={{ color: '#5C3D2E' }}>Lahore, Punjab, Pakistan</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm" style={{ border: '1px solid #E8DDD0' }}>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor="name" className="block text-sm font-bold mb-2" style={{ color: '#2C1810' }}>Name</label>
              <input 
                type="text" 
                id="name" 
                className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C0714B]" 
                style={{ backgroundColor: '#FAF7F2', border: '1px solid #E8DDD0', color: '#5C3D2E' }}
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-bold mb-2" style={{ color: '#2C1810' }}>Email Address</label>
              <input 
                type="email" 
                id="email" 
                className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C0714B]" 
                style={{ backgroundColor: '#FAF7F2', border: '1px solid #E8DDD0', color: '#5C3D2E' }}
                placeholder="jane@example.com"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-bold mb-2" style={{ color: '#2C1810' }}>Message</label>
              <textarea 
                id="message" 
                rows="4" 
                className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C0714B]" 
                style={{ backgroundColor: '#FAF7F2', border: '1px solid #E8DDD0', color: '#5C3D2E' }}
                placeholder="How can we help you?"
              ></textarea>
            </div>
            <button 
              type="button" 
              className="w-full py-4 text-white font-bold rounded-xl transition-transform hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
