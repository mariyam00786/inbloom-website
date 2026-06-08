import React from 'react';

const cards = [
  {
    title: 'Tender Peonies',
    copy: 'Soft blush arrangements with silk ribbons and fresh garden greens.',
    accent: 'Spring Signature',
  },
  {
    title: 'Golden Tulips',
    copy: 'Sunlit stems, warm amber tones, and airy paper textures.',
    accent: 'New Season',
  },
  {
    title: 'Moonlit Roses',
    copy: 'Velvet petals and sculpted foliage for intimate evening gifting.',
    accent: 'Best Seller',
  },
];

const SpringHits = () => {
  return (
    <section style={{ padding: '32px 0 8px' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '16px', marginBottom: '20px' }}>
          <div>
            <p style={{ textTransform: 'uppercase', letterSpacing: '0.18em', color: '#C9956C', fontSize: '0.78rem' }}>НЕЖНОСТЬ / Tenderness</p>
            <h2 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.6rem)', marginTop: '6px', color: '#1A0F0A' }}>Spring hits</h2>
          </div>
          <a href="/products" style={{ color: '#1A0F0A', borderBottom: '1px solid #C9956C', fontSize: '0.92rem' }}>View all bouquets</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
          {cards.map((item) => (
            <article key={item.title} className="premium-card" style={{ padding: '18px', background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFAF7 100%)' }}>
              <p style={{ textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: '0.72rem', color: '#C9956C' }}>{item.accent}</p>
              <h3 style={{ fontSize: '1.35rem', margin: '8px 0 8px', color: '#1A0F0A' }}>{item.title}</h3>
              <p style={{ color: '#7A5C50', fontSize: '0.95rem' }}>{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SpringHits;
