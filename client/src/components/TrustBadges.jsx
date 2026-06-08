import React from 'react';

const items = [
  { icon: '🚚', title: 'Free Delivery', subtitle: 'On all orders over ₹999' },
  { icon: '⚡', title: 'Same-Day Delivery', subtitle: 'Order before 8 PM daily' },
  { icon: '🌸', title: 'Freshness Promise', subtitle: 'Handcrafted in just 30 minutes' },
  { icon: '🔒', title: '100% Secure Checkout', subtitle: 'Protected SSL payments' },
];

const TrustBadges = () => (
  <section style={{ background: 'linear-gradient(135deg, #F9F3EE, #FDFAF7)', color: '#1A0F0A', padding: '32px 0' }}>
    <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px' }}>
      {items.map((item, index) => (
        <article key={item.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '0 10px', borderRight: index < items.length - 1 ? '1px solid rgba(180,140,120,0.20)' : 'none' }}>
          <span style={{ fontSize: '22px', color: '#C9956C' }}>{item.icon}</span>
          <div>
            <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 500, color: '#1A0F0A', marginBottom: '2px' }}>{item.title}</h3>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(26,15,10,0.72)', lineHeight: 1.4 }}>{item.subtitle}</p>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default TrustBadges;
