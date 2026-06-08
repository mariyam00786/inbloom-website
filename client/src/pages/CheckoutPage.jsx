import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import api from '../api/axios.js';

const CheckoutPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  // Load coupon discount values passed from CartPage
  const couponCode = state?.couponCode || '';
  const discount = state?.discount || 0;

  // Saved Addresses State
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  // New Address Form State
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [errorNewAddress, setErrorNewAddress] = useState('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('cod'); // cod, stripe, razorpay, wallet
  const [walletBalance, setWalletBalance] = useState(0);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Delivery details
  const deliveryCharge = subtotal >= 999 ? 0 : 99;
  const grandTotal = subtotal - discount + deliveryCharge;

  // Load initial configurations
  useEffect(() => {
    fetchAddresses();
    fetchWalletBalance();
  }, []);

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const response = await api.get('/users/me/addresses');
      setAddresses(response.data);
      if (response.data.length > 0) {
        // Set default or first address as selected
        const defaultAddr = response.data.find(addr => addr.isDefault) || response.data[0];
        setSelectedAddress(defaultAddr);
      }
    } catch (err) {
      console.error('Failed to fetch addresses', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const fetchWalletBalance = async () => {
    try {
      const response = await api.get('/wallet');
      setWalletBalance(response.data.balance || 0);
    } catch (err) {
      console.error('Failed to fetch wallet balance', err);
    }
  };

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    if (!fullName || !phone || !street || !city || !stateName || !pincode) return;
    setErrorNewAddress('');

    try {
      const response = await api.post('/users/me/addresses', {
        fullName,
        phone,
        street,
        city,
        state: stateName,
        pincode,
        isDefault: addresses.length === 0 // Make default if it's the first address
      });
      setAddresses(prev => [...prev, response.data]);
      setSelectedAddress(response.data);
      setShowNewAddressForm(false);
      
      // Clear inputs
      setFullName('');
      setPhone('');
      setStreet('');
      setCity('');
      setStateName('');
      setPincode('');
    } catch (err) {
      setErrorNewAddress(err.response?.data?.message || 'Failed to add address.');
    }
  };

  // Dynamically load Razorpay Checkout Script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckoutSubmit = async () => {
    if (!selectedAddress) {
      setCheckoutError('Please select or add a delivery address.');
      return;
    }
    setCheckoutError('');
    setCheckoutLoading(true);

    try {
      // 1. Create order on backend
      const orderItems = items.map(item => ({
        productId: item.product._id || item.product.id,
        name: item.product.name,
        image: item.product.images?.[0] || '',
        quantity: item.quantity,
        price: item.product.price
      }));

      const orderPayload = {
        items: orderItems,
        deliveryAddress: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone,
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode
        },
        paymentMethod,
        couponCode
      };

      const orderResponse = await api.post('/orders', orderPayload);
      const createdOrder = orderResponse.data;

      // 2. Process payments depending on method selected
      if (paymentMethod === 'cod') {
        // Complete checkout immediately
        await clearCart();
        navigate(`/order-success?orderId=${createdOrder._id}`);
      }
      
      else if (paymentMethod === 'wallet') {
        if (walletBalance < grandTotal) {
          throw new Error('Insufficient wallet balance to pay.');
        }
        await api.post('/payments/wallet/pay', { orderId: createdOrder._id });
        await clearCart();
        navigate(`/order-success?orderId=${createdOrder._id}`);
      }
      
      else if (paymentMethod === 'stripe') {
        const stripeSessionResponse = await api.post('/payments/stripe/create-session', {
          orderId: createdOrder._id
        });
        await clearCart();
        // Redirect to Stripe checkout
        window.location.href = stripeSessionResponse.data.url;
      }
      
      else if (paymentMethod === 'razorpay') {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          throw new Error('Razorpay Checkout failed to load. Check network connection.');
        }

        const rzpOrderResponse = await api.post('/payments/razorpay/create-order', {
          amount: grandTotal
        });

        const { orderId: rzpOrderId, amount, currency, keyId } = rzpOrderResponse.data;

        const options = {
          key: keyId,
          amount: amount,
          currency: currency,
          name: 'rose&ivy',
          description: `Order Payment for #${createdOrder._id.slice(-6)}`,
          order_id: rzpOrderId,
          handler: async function (response) {
            try {
              // Verify on backend
              await api.post('/payments/razorpay/verify', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                orderId: createdOrder._id
              });
              await clearCart();
              navigate(`/order-success?orderId=${createdOrder._id}`);
            } catch (verifyErr) {
              setCheckoutError('Payment verification failed.');
              setCheckoutLoading(false);
            }
          },
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: selectedAddress.phone || ''
          },
          theme: {
            color: '#E75480'
          },
          modal: {
            ondismiss: function () {
              setCheckoutError('Payment cancelled by customer.');
              setCheckoutLoading(false);
            }
          }
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
      }

    } catch (err) {
      console.error(err);
      setCheckoutError(err.response?.data?.message || err.message || 'Checkout failed. Please try again.');
      setCheckoutLoading(false);
    }
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div style={{ padding: '40px 0', minHeight: '90vh', animation: 'pageFadeIn 0.3s ease-out' }}>
      <div className="container">
        
        {/* Back Link */}
        <div style={{ marginBottom: '24px', fontSize: '0.85rem' }}>
          <Link to="/cart" style={{ color: 'var(--color-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            &larr; Return to shopping bag
          </Link>
        </div>

        <h1 style={{ fontFamily: 'var(--font-headings)', fontSize: '2.2rem', marginBottom: '40px' }}>
          Express Checkout
        </h1>

        {checkoutError && (
          <div style={{
            backgroundColor: 'rgba(255, 59, 48, 0.05)',
            border: '1px solid var(--color-error)',
            color: 'var(--color-error)',
            padding: '14px 20px',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '30px',
            fontSize: '0.9rem'
          }}>
            {checkoutError}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }} className="checkout-grid">
          
          {/* LEFT: Address and Payment Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
            
            {/* 1. SHIPPING ADDRESS */}
            <section>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>
                1. Delivery Address
              </h2>

              {loadingAddresses ? (
                <div style={{ padding: '20px 0', display: 'flex', gap: '8px' }}>
                  <div style={{ width: '20px', height: '20px', border: '2px solid var(--color-blush)', borderTop: '2px solid var(--color-rose)', borderRadius: '50%', animation: 'spin 1s infinite linear' }} />
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>Loading saved addresses...</span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      onClick={() => setSelectedAddress(addr)}
                      style={{
                        padding: '16px',
                        borderRadius: 'var(--radius-md)',
                        border: selectedAddress?._id === addr._id ? '2px solid var(--color-rose)' : '1px solid var(--color-border)',
                        backgroundColor: selectedAddress?._id === addr._id ? 'var(--color-blush)' : 'var(--color-white)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                        position: 'relative'
                      }}
                    >
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '4px' }}>{addr.fullName}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-charcoal-light)' }}>{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: '4px' }}>Phone: {addr.phone}</p>
                      {addr.isDefault && (
                        <span style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          color: 'var(--color-rose)',
                          fontWeight: '600',
                          letterSpacing: '0.05em'
                        }}>
                          Default
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Address Action */}
              {!showNewAddressForm ? (
                <button
                  onClick={() => setShowNewAddressForm(true)}
                  className="btn btn-secondary"
                  style={{ width: '100%', borderStyle: 'dashed', padding: '12px' }}
                >
                  + Add New Address
                </button>
              ) : (
                <form onSubmit={handleCreateAddress} style={{
                  padding: '20px',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-white)'
                }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '16px' }}>Add Shipping Address</h3>

                  {errorNewAddress && (
                    <p style={{ color: 'var(--color-error)', fontSize: '0.85rem', marginBottom: '12px' }}>{errorNewAddress}</p>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }} className="address-form-grid">
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Recipient Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Mobile Phone</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Street Address / Landmark</label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }} className="address-form-triple">
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>State</label>
                      <input
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Pincode</label>
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Save Address</button>
                    <button type="button" onClick={() => setShowNewAddressForm(false)} className="btn btn-secondary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Cancel</button>
                  </div>
                </form>
              )}
            </section>

            {/* 2. PAYMENT METHODS */}
            <section>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>
                2. Select Payment Method
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                {/* COD */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: paymentMethod === 'cod' ? '2px solid var(--color-rose)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'cod' ? 'var(--color-blush)' : 'var(--color-white)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <strong style={{ fontSize: '0.95rem' }}>Cash on Delivery</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Pay cash when delivered</span>
                </div>

                {/* Wallet */}
                <div
                  onClick={() => setPaymentMethod('wallet')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: paymentMethod === 'wallet' ? '2px solid var(--color-rose)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'wallet' ? 'var(--color-blush)' : 'var(--color-white)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <strong style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                    <span>Wallet Balance</span>
                  </strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Balance: {formatPrice(walletBalance)}</span>
                </div>

                {/* Stripe */}
                <div
                  onClick={() => setPaymentMethod('stripe')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: paymentMethod === 'stripe' ? '2px solid var(--color-rose)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'stripe' ? 'var(--color-blush)' : 'var(--color-white)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <strong style={{ fontSize: '0.95rem' }}>Credit Card (Stripe)</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Secure international checkouts</span>
                </div>

                {/* Razorpay */}
                <div
                  onClick={() => setPaymentMethod('razorpay')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: paymentMethod === 'razorpay' ? '2px solid var(--color-rose)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'razorpay' ? 'var(--color-blush)' : 'var(--color-white)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <strong style={{ fontSize: '0.95rem' }}>UPI / Cards (Razorpay)</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Fast Indian payment gateway</span>
                </div>
              </div>
            </section>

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
              <h3 style={{ fontSize: '1.15rem', marginBottom: '20px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>
                Summary List
              </h3>

              {/* Items strip */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
                {items.map(item => (
                  <div key={item._id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img src={item.product?.images?.[0]} alt="" style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '0.85rem', display: 'block', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>{item.product?.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Qty: {item.quantity}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{formatPrice(item.product?.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                fontSize: '0.9rem',
                borderTop: '1px solid var(--color-border)',
                paddingTop: '20px',
                marginBottom: '24px'
              }}>
                <div style={{ display: 'flex', justify: 'space-between' }}>
                  <span style={{ color: 'var(--color-muted)' }}>Subtotal</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div style={{ display: 'flex', justify: 'space-between', color: 'var(--color-success)' }}>
                    <span>Coupon ({couponCode})</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justify: 'space-between' }}>
                  <span style={{ color: 'var(--color-muted)' }}>Shipping Charges</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: '600',
                  fontSize: '1.05rem',
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: '12px'
                }}>
                  <span>Total Amount</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-rose)' }}>{formatPrice(grandTotal)}</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleCheckoutSubmit}
                disabled={checkoutLoading || items.length === 0}
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '0.95rem', fontWeight: '600' }}
              >
                {checkoutLoading ? 'Processing Checkout...' : `Pay & Place Order`}
              </button>
            </div>
          </div>

        </div>
      </div>
      <style>{`
        @media (min-width: 992px) {
          .checkout-grid {
            grid-template-columns: 1.6fr 1fr !important;
          }
        }
        @media (max-width: 600px) {
          .address-form-grid, .address-form-triple {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CheckoutPage;
