import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext.jsx';

const MobileBottomNav = () => {
  const { itemCount } = useCart();
  return (
    <nav style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1000, background: '#FFFFFF', borderTop: '1px solid rgba(180,140,120,0.20)', display: 'flex', justifyContent: 'space-around', padding: '8px 0 10px', alignItems: 'center' }} className="mobile-bottom-nav">
      <Link to="/" style={{ color: '#1A0F0A', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 10, fontWeight: 500 }}>🏠<br />Home</Link>
      <Link to="/products" style={{ color: '#1A0F0A', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 10, fontWeight: 500 }}>🔍<br />Shop</Link>
      <Link to="/wishlist" style={{ color: '#1A0F0A', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 10, fontWeight: 500 }}>❤<br />Wishlist</Link>
      <Link to="/cart" style={{ color: '#1A0F0A', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 10, fontWeight: 500, position: 'relative' }}>🛍<br />Cart{itemCount ? <span style={{ position: 'absolute', top: -6, right: -8, minWidth: 16, height: 16, borderRadius: 999, background: '#C9956C', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 10, padding: '0 4px' }}>{itemCount}</span> : null}</Link>
      <Link to="/login" style={{ color: '#1A0F0A', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 10, fontWeight: 500 }}>👤<br />Account</Link>
      <style>{`@media (min-width: 768px){ .mobile-bottom-nav{ display:none !important; } }`}</style>
    </nav>
  );
};

export default MobileBottomNav;
