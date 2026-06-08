import React from 'react';

const categories = [
  { name: 'Bouquets', note: 'Soft sculptural arrangements for elegant gifting.' },
  { name: 'Plants', note: 'Lush foliage and living botanicals for interiors.' },
  { name: 'Occasions', note: 'Birthdays, anniversaries, and heartfelt surprises.' },
];

const CategoryBanners = () => {
  return (
    <section style={{ padding: '12px 0 24px' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
        {categories.map((item) => (
          <article key={item.name} className="premium-card" style={{ padding: '18px', background: 'linear-gradient(135deg, #FFFFFF 0%, #FDFAF7 100%)' }}>
            <p style={{ textTransform: 'uppercase', letterSpacing: '0.18em', color: '#C9956C', fontSize: '0.72rem' }}>Collection</p>
            <h3 style={{ fontSize: '1.25rem', margin: '8px 0 6px', color: '#1A0F0A', fontWeight: 500 }}>{item.name}</h3>
            <p style={{ color: '#7A5C50', fontSize: '0.95rem' }}>{item.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CategoryBanners;
