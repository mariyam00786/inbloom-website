import React from 'react';

const WhatsAppButton = () => {
  const handleClick = () => {
    window.open('https://wa.me/919876543210?text=Hi%20Rose%20%26%20Ivy%20%F0%9F%8C%B8%20I%20would%20like%20to%20order%20flowers.', '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      onClick={handleClick}
      style={{
        position: 'fixed',
        right: 18,
        bottom: 18,
        zIndex: 1200,
        width: 58,
        height: 58,
        borderRadius: 999,
        border: 'none',
        background: '#25D366',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(37,211,102,0.35)',
        cursor: 'pointer',
        animation: 'pulse 3s infinite',
        transition: 'transform 0.25s ease, width 0.25s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.04)';
        e.currentTarget.style.width = 'auto';
        e.currentTarget.style.padding = '0 16px';
        e.currentTarget.innerHTML = '<span style="font-family:var(--font-body);font-size:13px;font-weight:600;white-space:nowrap;">Chat with us</span>';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.width = '58px';
        e.currentTarget.style.padding = '0';
        e.currentTarget.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10.5A8.5 8.5 0 1 0 6.32 17.68L4 20l2.4-2.32A8.46 8.46 0 0 0 20 10.5Z" /></svg>';
      }}
      aria-label="Chat on WhatsApp"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 10.5A8.5 8.5 0 1 0 6.32 17.68L4 20l2.4-2.32A8.46 8.46 0 0 0 20 10.5Z" />
      </svg>
    </button>
  );
};

export default WhatsAppButton;
