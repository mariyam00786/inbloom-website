import React from 'react';

const images = [
  'https://images.unsplash.com/photo-1490750967868-88df5691cc36?w=400',
  'https://images.unsplash.com/photo-1548460079-5e9be52dc7c3?w=400',
  'https://images.unsplash.com/photo-1487530811015-780f5ef6ebc0?w=400',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
  'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400',
  'https://images.unsplash.com/photo-1470509037663-253d2d33ef0c?w=400',
];

const InstagramSection = () => (
  <section style={{ padding: '80px 0', backgroundColor: '#FDFAF7' }}>
    <div className="container" style={{ textAlign: 'center' }}>
      <p style={{ textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: 12, color: '#C9956C', marginBottom: 8 }}>Inspiration</p>
      <h2 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', color: '#1A0F0A' }}>Follow Our Blooms</h2>
      <p style={{ fontFamily: 'var(--font-body)', color: '#C9956C', fontSize: 16, marginBottom: 32 }}>@roseandivy</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 0 }}>
        {images.map((img, idx) => (
          <article key={idx} style={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden' }} className="insta-card">
            <img src={img} alt="rose and ivy floral inspiration" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)', opacity: 0, display: 'grid', placeItems: 'center', color: '#1A0F0A', transition: 'opacity 0.25s ease' }} className="insta-overlay">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18 }}>♡</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500 }}>❤ 243</div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <button onClick={() => window.open('https://instagram.com/roseandivyflowers', '_blank')} style={{ marginTop: 32, border: '1.5px solid #C9956C', background: 'transparent', color: '#C9956C', padding: '12px 36px', fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Follow on Instagram</button>
      <style>{`
        .insta-card:hover .insta-overlay { opacity: 0.7; }
      `}</style>
    </div>
  </section>
);

export default InstagramSection;
