import React from 'react';

const VideoApprovalSection = () => (
  <section style={{ backgroundColor: '#F9F3EE', padding: '72px 0' }}>
    <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '48px', alignItems: 'center' }}>
      <div>
        <p style={{ fontSize: '0.95rem', fontWeight: 500, color: '#7A5C50', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '16px' }}>
          Video Approval on Every Order
        </p>
        <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', margin: 0, fontWeight: 700, color: '#1A0F0A', lineHeight: 1.05 }}>
          Video Approval on Every Order
        </h2>
        <p style={{ margin: '24px 0 32px', maxWidth: '540px', color: '#7A5C50', fontSize: '1rem', lineHeight: 1.8 }}>
          Our florists send a WhatsApp video of your finished arrangement before delivery so you can approve it.
        </p>
        <a href="/about" style={{ color: '#1A0F0A', fontWeight: 600, textDecoration: 'underline', fontSize: '0.95rem' }}>
          Learn More →
        </a>
      </div>
      <div style={{ minHeight: '260px', borderRadius: '20px', background: 'linear-gradient(180deg, rgba(253,250,247,0.95) 0%, rgba(201,149,108,0.15) 100%)', boxShadow: 'var(--shadow-soft)', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ width: '100%', paddingTop: '65%', position: 'relative', background: 'url(https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800) center/cover no-repeat', borderRadius: '18px' }} />
      </div>
    </div>
  </section>
);

export default VideoApprovalSection;
