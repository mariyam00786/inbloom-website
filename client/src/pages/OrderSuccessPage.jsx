import React, { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

const OrderSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || 'unknown';

  // Get format date for estimated delivery (approx 2 days from now)
  const getDeliveryDateString = () => {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(date);
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: 'var(--color-warm-white)'
    }}>
      
      {/* Decorative falling petal elements */}
      {[...Array(12)].map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 8;
        const size = Math.random() * 12 + 8;
        const rot = Math.random() * 360;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '-20px',
              left: `${left}%`,
              width: `${size}px`,
              height: `${size}px`,
              opacity: 0.25,
              backgroundColor: 'var(--color-rose)',
              borderRadius: '50% 0 50% 50%',
              transform: `rotate(${rot}deg)`,
              animation: `petalFall ${Math.random() * 6 + 6}s linear infinite`,
              animationDelay: `${delay}s`
            }}
          />
        );
      })}

      <div style={{
        maxWidth: '540px',
        width: '100%',
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)',
        padding: '50px 40px',
        textAlign: 'center',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        zIndex: 5,
        animation: 'pageFadeIn 0.4s ease-out'
      }}>
        {/* Animated Checkmark Circle */}
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-sage)',
          color: 'var(--color-success)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '28px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          color: 'var(--color-rose)',
          textTransform: 'uppercase',
          letterSpacing: '0.15em',
          fontWeight: '500',
          display: 'block',
          marginBottom: '10px'
        }}>
          checkout completed
        </span>

        <h1 style={{
          fontFamily: 'var(--font-headings)',
          fontSize: '2.4rem',
          color: 'var(--color-charcoal)',
          marginBottom: '16px'
        }}>
          Order Confirmed!
        </h1>

        <p style={{
          fontSize: '0.95rem',
          color: 'var(--color-muted)',
          lineHeight: '1.6',
          marginBottom: '30px'
        }}>
          Thank you for choosing rose&ivy. Your weightless bloom curation will be handcrafted and delivered fresh.
        </p>

        {/* Order Details Panel */}
        <div style={{
          backgroundColor: 'var(--color-warm-white)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px',
          border: '1px solid var(--color-border)',
          textAlign: 'left',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          fontSize: '0.9rem',
          marginBottom: '36px'
        }}>
          <div style={{ display: 'flex', justify: 'space-between' }}>
            <span style={{ color: 'var(--color-muted)' }}>Order ID:</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--color-charcoal)' }}>
              #{orderId.slice(-8).toUpperCase()}
            </span>
          </div>
          <div style={{ display: 'flex', justify: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '10px' }}>
            <span style={{ color: 'var(--color-muted)' }}>Estimated Delivery:</span>
            <strong style={{ color: 'var(--color-rose)' }}>
              {getDeliveryDateString()}
            </strong>
          </div>
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Link to="/orders" className="btn btn-primary" style={{ padding: '12px', width: '100%', fontSize: '0.95rem' }}>
            Track Your Order
          </Link>
          <Link to="/shop" className="btn btn-secondary" style={{ padding: '12px', width: '100%', fontSize: '0.95rem' }}>
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccessPage;
