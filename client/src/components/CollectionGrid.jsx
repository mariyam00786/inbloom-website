import React from 'react';
import { Link } from 'react-router-dom';

const collections = [
  { name: 'Bouquets', slug: 'bouquets', image: 'https://images.unsplash.com/photo-1487530811015-780f5ef6ebc0?w=400' },
  { name: 'Single Flowers', slug: 'single-flowers', image: 'https://images.unsplash.com/photo-1548460079-5e9be52dc7c3?w=400' },
  { name: 'Gifts', slug: 'gifts', image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400' },
  { name: 'Luxury Bouquets', slug: 'luxury-bouquets', image: 'https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=400' },
  { name: 'Flower Boxes', slug: 'flower-boxes', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400' },
  { name: 'Gift Hampers', slug: 'gift-hampers', image: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400' },
];

const CollectionGrid = () => (
  <section style={{ padding: '80px 0', backgroundColor: '#FDFAF7' }}>
    <div className="container">
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <p style={{ fontFamily: 'var(--font-body)', textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: '12px', color: '#C9956C', marginBottom: '8px' }}>Curated collections</p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', color: '#1A0F0A' }}>Shop By Collection</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '18px' }}>
        {collections.map((item) => (
          <Link
            key={item.slug}
            to={`/shop?category=${item.slug}`}
            style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit' }}
          >
            <article className="premium-card" style={{ padding: '14px', transition: 'var(--transition)', hover: { transform: 'translateY(-4px)' } }}>
              <div style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: '999px', overflow: 'hidden', marginBottom: '12px', boxShadow: 'var(--shadow-card)' }}>
                <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1A0F0A' }}>{item.name}</h3>
            </article>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default CollectionGrid;
