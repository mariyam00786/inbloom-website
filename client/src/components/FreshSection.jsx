import React from 'react';

const products = [
  { name: 'Flower Food Sachet', price: 15, category: 'Gifts', rating: 4.5, image: 'https://images.unsplash.com/photo-1487530811015-780f5ef6ebc0?w=600' },
  { name: 'Gift Ribbon & Card', price: 25, category: 'Gifts', rating: 4.7, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600' },
  { name: 'Rose Water Spray', price: 35, category: 'Gifts', rating: 4.6, image: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600' },
  { name: 'Birthday Bouquet Box', price: 380, category: 'Gifts', rating: 4.9, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600' },
];

const FreshSection = () => (
  <section style={{ padding: '80px 40px', background: 'linear-gradient(180deg, #F9F3EE 0%, #FDFAF7 100%)' }}>
    <div className="container">
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <p style={{ textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: 12, color: '#C9956C', marginBottom: 8 }}>Freshly harvested</p>
        <h2 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', color: '#1A0F0A' }}>Freshly Harvested</h2>
        <p style={{ fontFamily: 'var(--font-body)', color: '#7A5C50', fontSize: 16, maxWidth: 640, margin: '8px auto 0' }}>Fresh luxury arrangements completed within the last 24 hours.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
        {products.map((product) => (
          <article key={product.name} style={{ background: '#FFFFFF', borderRadius: 4, overflow: 'hidden', boxShadow: 'var(--shadow-card)', border: '1px solid rgba(180,140,120,0.20)' }}>
            <div style={{ aspectRatio: '3 / 4', overflow: 'hidden' }}>
              <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ padding: 16 }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: '#7A5C50', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>{product.category}</p>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#1A0F0A', marginBottom: 6 }}>{product.name}</h3>
              <p style={{ fontFamily: 'var(--font-body)', color: '#7A5C50', fontSize: 12, marginBottom: 8 }}>★★★★★ {product.rating.toFixed(1)}</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 16, fontWeight: 600, color: '#1A0F0A' }}>₹ {product.price}.00</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default FreshSection;
