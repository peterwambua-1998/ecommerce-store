import React from 'react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 animate-fade-in-up">
      <h1 
        className="text-4xl md:text-5xl font-bold mb-8 text-center"
        style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}
      >
        Our Story
      </h1>
      
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm mb-12" style={{ border: '1px solid #E8DDD0' }}>
        <p className="text-lg leading-relaxed mb-6" style={{ color: '#5C3D2E' }}>
          Founded in 2004, Baby Outfits has been dedicated to bringing joy, comfort, and adorable style to Pakistan's little ones. What started as a small family passion project has grown into a beloved brand trusted by thousands of parents across the country.
        </p>
        <p className="text-lg leading-relaxed mb-6" style={{ color: '#5C3D2E' }}>
          We believe that every child deserves clothing that is as soft and special as they are. That's why we meticulously source premium, baby-safe fabrics that feel gentle against delicate skin, ensuring breathability and comfort for non-stop playtime.
        </p>
        <p className="text-lg leading-relaxed" style={{ color: '#5C3D2E' }}>
          From our signature activewear sets to our snuggly sleepwear, every outfit is designed with a perfect blend of style, durability, and love. Welcome to the Baby Outfits family!
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 text-center">
        <div className="bg-white rounded-3xl p-8" style={{ border: '1px solid #E8DDD0' }}>
          <h3 className="text-xl font-bold mb-3" style={{ color: '#C0714B' }}>100% Safe</h3>
          <p style={{ color: '#8A7060' }}>Hypoallergenic fabrics tested for your baby's ultimate safety.</p>
        </div>
        <div className="bg-white rounded-3xl p-8" style={{ border: '1px solid #E8DDD0' }}>
          <h3 className="text-xl font-bold mb-3" style={{ color: '#C0714B' }}>Local Love</h3>
          <p style={{ color: '#8A7060' }}>Proudly crafted and shipped nationwide across Pakistan.</p>
        </div>
        <div className="bg-white rounded-3xl p-8" style={{ border: '1px solid #E8DDD0' }}>
          <h3 className="text-xl font-bold mb-3" style={{ color: '#C0714B' }}>Trusted</h3>
          <p style={{ color: '#8A7060' }}>Over 20 years of outfitting the next generation.</p>
        </div>
      </div>
    </div>
  );
}
