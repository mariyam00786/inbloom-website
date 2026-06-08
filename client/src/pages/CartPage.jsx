import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext.jsx';
import api from '../api/axios.js';

const CartPage = () => {
  const { items, subtotal, updateItem, removeItem, loading } = useCart();
  const navigate = useNavigate();
  
  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [validatedCode, setValidatedCode] = useState('');

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode) return;
    setCouponError('');
    setCouponSuccess('');
    
    try {
      const response = await api.post('/coupons/validate', {
        code: couponCode.toUpperCase(),
        subtotal
      });
      const { discountAmount, discountPercent } = response.data;
      setDiscountAmount(discountAmount);
      setValidatedCode(couponCode.toUpperCase());
      setCouponSuccess(`Coupon applied! Saved ${discountPercent}% (₹${discountAmount})`);
    } catch (err) {
      setDiscountAmount(0);
      setValidatedCode('');
      setCouponError(err.response?.data?.message || 'Invalid or expired coupon code.');
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setDiscountAmount(0);
    setValidatedCode('');
    setCouponSuccess('');
    setCouponError('');
  };

  // Delivery details: Free if subtotal >= ₹999, else ₹99
  const deliveryCharge = subtotal >= 999 ? 0 : 99;
  const grandTotal = subtotal - discountAmount + deliveryCharge;

  // Format currency
  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(val);
  };

  const handleCheckoutRedirect = () => {
    // Navigate with state containing coupon code and discount if applied
    navigate('/checkout', {
      state: {
        couponCode: validatedCode,
        discount: discountAmount,
      }
    });
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{
        padding: '80px 20px',
        textAlign: 'center',
        animation: 'pageFadeIn 0.3s ease-out'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🛍️</div>
        <h2 style={{ fontFamily: 'var(--font-headings)', fontSize: '2rem', marginBottom: '8px' }}>Your Cart is Empty</h2>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.95rem', marginBottom: '30px' }}>
          Explore our signature collections and curate your space with weightless blooms.
        </p>
        <Link to="/shop" className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>
          Explore Shop
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0', minHeight: '90vh', animation: 'pageFadeIn 0.3s ease-out' }}>
      <div className="container">
        <h1 style={{ fontFamily: 'var(--font-headings)', fontSize: '2.5rem', marginBottom: '40px' }}>
          Your Shopping Cart
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }} className="cart-layout">
          
          {/* LEFT: Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {items.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: 'var(--color-white)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  boxShadow: 'var(--shadow-sm)',
                  gap: '20px'
                }}
                className="cart-item-card"
              >
                {/* Product Image */}
                <img
                  src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=200'}
                  alt={item.product?.name}
                  style={{
                    width: '80px',
                    height: '80px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)'
                  }}
                />

                {/* Details */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Link to={`/product/${item.product?.slug}`}>
                    <h3 style={{ fontSize: '1.05rem', color: 'var(--color-charcoal)', fontWeight: '500' }}>
                      {item.product?.name}
                    </h3>
                  </Link>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
                    Unit price: {formatPrice(item.product?.price)}
                  </span>
                </div>

                {/* Quantity adjustments */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden'
                }}>
                  <button
                    onClick={() => updateItem(item._id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    style={{ background: 'none', border: 'none', width: '32px', height: '36px', cursor: 'pointer', fontSize: '1rem' }}
                  >-</button>
                  <span style={{ width: '24px', textAlign: 'center', fontWeight: '500', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateItem(item._id, item.quantity + 1)}
                    style={{ background: 'none', border: 'none', width: '32px', height: '36px', cursor: 'pointer', fontSize: '1rem' }}
                  >+</button>
                </div>

                {/* Subtotal */}
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '500', fontSize: '1rem', width: '90px', textAlign: 'right' }} className="item-subtotal">
                  {formatPrice((item.product?.price || 0) * item.quantity)}
                </div>

                {/* Delete button */}
                <button
                  onClick={() => removeItem(item._id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-muted)',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-error)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-muted)')}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>

              </div>
            ))}
          </div>

          {/* RIGHT: Order Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{
              backgroundColor: 'var(--color-white)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '24px',
              boxShadow: 'var(--shadow-sm)',
              position: 'sticky',
              top: '90px'
            }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>
                Order Summary
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-muted)' }}>Bag Subtotal</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{formatPrice(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success)' }}>
                    <span>Coupon Discount ({validatedCode})</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-muted)' }}>Delivery Charges</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    {deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}
                  </span>
                </div>

                <div style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  color: 'var(--color-charcoal)'
                }}>
                  <span>Grand Total</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-rose)' }}>
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Coupon inputs */}
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginBottom: '24px' }}>
                <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
                  Have a Promo Code?
                </h4>
                {validatedCode ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'var(--color-sage)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-success)',
                    fontSize: '0.85rem',
                    fontWeight: '500'
                  }}>
                    <span>{validatedCode} APPLIED</span>
                    <button
                      onClick={handleRemoveCoupon}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="E.g., BLOOM10"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.85rem'
                      }}
                    />
                    <button type="submit" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                      Apply
                    </button>
                  </form>
                )}

                {couponError && (
                  <p style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '6px' }}>{couponError}</p>
                )}
                {couponSuccess && (
                  <p style={{ color: 'var(--color-success)', fontSize: '0.8rem', marginTop: '6px' }}>{couponSuccess}</p>
                )}
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleCheckoutRedirect}
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '0.95rem', fontWeight: '600' }}
              >
                Proceed to Checkout
              </button>

              <p style={{
                textAlign: 'center',
                fontSize: '0.75rem',
                color: 'var(--color-muted)',
                marginTop: '12px'
              }}>
                🔒 Secure checkout processed via Stripe or Razorpay.
              </p>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .cart-layout {
            grid-template-columns: 1.8fr 1fr !important;
          }
        }
        @media (max-width: 600px) {
          .cart-item-card {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px !important;
          }
          .item-subtotal {
            text-align: left !important;
            width: auto !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CartPage;
