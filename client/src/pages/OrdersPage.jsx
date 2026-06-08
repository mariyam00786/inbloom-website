import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpandOrder = (id) => {
    setExpandedOrderId(prev => (prev === id ? null : id));
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(val);
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };

  // Helper to resolve status styling
  const getStatusBadgeStyle = (status) => {
    const defaultStyle = {
      padding: '4px 10px',
      borderRadius: 'var(--radius-full)',
      fontSize: '11px',
      fontWeight: '600',
      fontFamily: 'var(--font-mono)',
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    };

    switch (status) {
      case 'Delivered':
        return { ...defaultStyle, backgroundColor: '#D4EDDA', color: '#155724' }; // Sage Success
      case 'Shipped':
        return { ...defaultStyle, backgroundColor: '#CCE5FF', color: '#004085' }; // Light Blue info
      case 'Processing':
        return { ...defaultStyle, backgroundColor: '#FFF3CD', color: '#856404' }; // Amber Warning
      case 'Pending':
      default:
        return { ...defaultStyle, backgroundColor: '#F8D7DA', color: '#721C24' }; // Blush Red Error
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--color-blush)', borderTop: '3px solid var(--color-rose)', borderRadius: '50%', animation: 'spin 1s infinite linear' }} />
      </div>
    );
  }

  return (
    <div style={{ padding: '50px 0', minHeight: '90vh', animation: 'pageFadeIn 0.3s ease-out' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        <h1 style={{ fontFamily: 'var(--font-headings)', fontSize: '2.5rem', marginBottom: '40px' }}>
          Your Order History
        </h1>

        {orders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '60px 20px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>📦</span>
            <h3 style={{ fontFamily: 'var(--font-headings)', fontSize: '1.25rem', marginBottom: '8px' }}>
              No orders placed yet
            </h3>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              When you order signature curations, they will appear here.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Shop Collections
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order._id;
              return (
                <div
                  key={order._id}
                  style={{
                    backgroundColor: 'var(--color-white)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  {/* Order Accordion Header */}
                  <div
                    onClick={() => toggleExpandOrder(order._id)}
                    style={{
                      padding: '20px 24px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      flexWrap: 'wrap',
                      gap: '14px'
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>ORDER NUMBER</span>
                      <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem' }}>
                        #{order._id.toUpperCase()}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>DATE</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>TOTAL</span>
                      <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--color-rose)' }}>
                        {formatPrice(order.totalAmount)}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <span style={getStatusBadgeStyle(order.orderStatus)}>
                        {order.orderStatus}
                      </span>
                      <span style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {/* Expanded Accordion Details Panel */}
                  {isExpanded && (
                    <div style={{
                      padding: '24px',
                      borderTop: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-warm-white)',
                      animation: 'pageFadeIn 0.2s ease-out'
                    }}>
                      
                      {/* Products Summary list */}
                      <div style={{ marginBottom: '28px' }}>
                        <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginBottom: '14px' }}>
                          Items Curation
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {order.items.map((item, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                backgroundColor: 'var(--color-white)',
                                padding: '12px 16px',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)'
                              }}
                            >
                              <img
                                src={item.image || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=150'}
                                alt=""
                                style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                              />
                              <div style={{ flex: 1 }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: '500', display: 'block' }}>{item.name}</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                                  Qty: {item.quantity} &bull; {formatPrice(item.price)} each
                                </span>
                              </div>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: '500' }}>
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Sub-grid for address & payment info */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '24px'
                      }}>
                        
                        {/* Shipping details */}
                        <div style={{
                          backgroundColor: 'var(--color-white)',
                          padding: '20px',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--color-border)'
                        }}>
                          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-muted)', letterSpacing: '0.05em', marginBottom: '10px' }}>
                            Delivery Details
                          </h4>
                          <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '4px' }}>{order.deliveryAddress?.fullName}</strong>
                          <p style={{ fontSize: '0.85rem', color: 'var(--color-charcoal-light)', lineHeight: '1.5' }}>
                            {order.deliveryAddress?.street}, {order.deliveryAddress?.city}, {order.deliveryAddress?.state} - {order.deliveryAddress?.pincode}
                          </p>
                          <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)', display: 'block', marginTop: '6px' }}>
                            Phone: {order.deliveryAddress?.phone}
                          </span>
                        </div>

                        {/* Payment Details */}
                        <div style={{
                          backgroundColor: 'var(--color-white)',
                          padding: '20px',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--color-border)'
                        }}>
                          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-muted)', letterSpacing: '0.05em', marginBottom: '10px' }}>
                            Payment Curation
                          </h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                            <div>
                              <span style={{ color: 'var(--color-muted)' }}>Payment Method: </span>
                              <strong style={{ textTransform: 'uppercase' }}>{order.paymentMethod}</strong>
                            </div>
                            <div>
                              <span style={{ color: 'var(--color-muted)' }}>Payment Status: </span>
                              <strong style={{
                                color: order.paymentStatus === 'paid' ? 'var(--color-success)' : 'var(--color-rose)',
                                textTransform: 'capitalize'
                              }}>{order.paymentStatus}</strong>
                            </div>
                            {order.paymentId && (
                              <div style={{ wordBreak: 'break-all' }}>
                                <span style={{ color: 'var(--color-muted)' }}>Reference ID: </span>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{order.paymentId}</span>
                              </div>
                            )}
                          </div>
                        </div>

                      </div>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default OrdersPage;
