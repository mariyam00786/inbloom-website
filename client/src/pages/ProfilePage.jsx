import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useWishlist } from '../contexts/WishlistContext.jsx';
import api from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';

const ProfilePage = () => {
  const { user, updateProfile, updateAvatar } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const location = useLocation();

  // Active Tab
  const [activeTab, setActiveTab] = useState('profile');

  // Profile Form States
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Addresses State
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  
  // Address Form inputs
  const [fullName, setFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  // Wallet State
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loadingWallet, setLoadingWallet] = useState(false);

  // Orders State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Parse URL hash for active tab on mount
  useEffect(() => {
    if (location.hash === '#wishlist') {
      setActiveTab('wishlist');
    } else if (location.hash === '#wallet') {
      setActiveTab('wallet');
    }
  }, [location]);

  // Sync profile form when user object updates
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  // Load contextual tab data
  useEffect(() => {
    if (activeTab === 'addresses') {
      fetchAddresses();
    } else if (activeTab === 'wallet') {
      fetchWalletDetails();
    } else if (activeTab === 'orders') {
      fetchUserOrders();
    }
  }, [activeTab]);

  // Profiles
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    try {
      await updateProfile({ name, phone });
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError('Failed to update profile details.');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingAvatar(true);
    setProfileError('');
    setProfileSuccess('');
    
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      await updateAvatar(formData);
      setProfileSuccess('Avatar updated successfully.');
    } catch (err) {
      setProfileError('Failed to upload avatar image.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Addresses
  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const response = await api.get('/users/me/addresses');
      setAddresses(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !addrPhone || !street || !city || !stateName || !pincode) return;

    try {
      const payload = { fullName, phone: addrPhone, street, city, state: stateName, pincode };
      
      if (editingAddressId) {
        await api.put(`/users/me/addresses/${editingAddressId}`, payload);
      } else {
        await api.post('/users/me/addresses', { ...payload, isDefault: addresses.length === 0 });
      }
      
      await fetchAddresses();
      resetAddressForm();
    } catch (err) {
      alert('Failed to save address.');
    }
  };

  const handleEditAddressClick = (addr) => {
    setEditingAddressId(addr._id);
    setFullName(addr.fullName);
    setAddrPhone(addr.phone);
    setStreet(addr.street);
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await api.delete(`/users/me/addresses/${id}`);
      await fetchAddresses();
    } catch (err) {
      alert('Failed to delete address.');
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      await api.patch(`/users/me/addresses/${id}/default`);
      await fetchAddresses();
    } catch (err) {
      alert('Failed to set default address.');
    }
  };

  const resetAddressForm = () => {
    setEditingAddressId(null);
    setShowAddressForm(false);
    setFullName('');
    setAddrPhone('');
    setStreet('');
    setCity('');
    setStateName('');
    setPincode('');
  };

  // Wallet
  const fetchWalletDetails = async () => {
    setLoadingWallet(true);
    try {
      const response = await api.get('/wallet');
      setWalletBalance(response.data.balance || 0);
      setTransactions(response.data.transactions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWallet(false);
    }
  };

  // Orders
  const fetchUserOrders = async () => {
    setLoadingOrders(true);
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div style={{ padding: '50px 0', minHeight: '90vh', animation: 'pageFadeIn 0.3s ease-out' }}>
      <div className="container">
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }} className="profile-layout">
          
          {/* LEFT Sidebar */}
          <aside style={{
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '30px 24px',
            alignSelf: 'start',
            boxShadow: 'var(--shadow-sm)',
            textAlign: 'center'
          }}>
            {/* User Info */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '30px' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px' }}>
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-rose)' }}
                  />
                ) : (
                  <div style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-blush)',
                    color: 'var(--color-rose)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '32px',
                    fontWeight: 'bold',
                    border: '2px solid var(--color-rose)'
                  }}>
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                
                {/* Upload icon trigger */}
                <label style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-rose)',
                  color: 'var(--color-white)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  📷
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    disabled={uploadingAvatar}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>{user?.name}</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>{user?.email}</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }} className="profile-tabs">
              {[
                { id: 'profile', label: 'My Profile', icon: '👤' },
                { id: 'addresses', label: 'Addresses Book', icon: '📍' },
                { id: 'wallet', label: 'Credits Wallet', icon: '💳' },
                { id: 'wishlist', label: 'Wishlist Favs', icon: '💖' },
                { id: 'orders', label: 'Order History', icon: '📦' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: 'none',
                    backgroundColor: activeTab === tab.id ? 'var(--color-blush)' : 'transparent',
                    color: activeTab === tab.id ? 'var(--color-rose)' : 'var(--color-charcoal)',
                    textAlign: 'left',
                    fontWeight: activeTab === tab.id ? '600' : '400',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* RIGHT Content Panel */}
          <main style={{
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '40px 30px',
            boxShadow: 'var(--shadow-sm)',
            minHeight: '400px'
          }}>
            
            {/* --- 1. PROFILE TAB --- */}
            {activeTab === 'profile' && (
              <div>
                <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '24px' }}>
                  Personal Information
                </h2>

                {profileSuccess && (
                  <p style={{ color: 'var(--color-success)', fontSize: '0.85rem', marginBottom: '16px' }}>{profileSuccess}</p>
                )}
                {profileError && (
                  <p style={{ color: 'var(--color-error)', fontSize: '0.85rem', marginBottom: '16px' }}>{profileError}</p>
                )}

                <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '440px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '6px' }}>Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--color-muted)', display: 'block', marginBottom: '6px' }}>Mobile Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 9876543210"
                      style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px', fontSize: '0.85rem' }}>
                    Save Profile
                  </button>
                </form>
              </div>
            )}

            {/* --- 2. ADDRESSES TAB --- */}
            {activeTab === 'addresses' && (
              <div>
                <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.4rem' }}>Saved Addresses Book</h2>
                  {!showAddressForm && (
                    <button onClick={() => setShowAddressForm(true)} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                      + Add New Address
                    </button>
                  )}
                </div>

                {showAddressForm ? (
                  <form onSubmit={handleAddressSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '500px', marginBottom: '30px' }}>
                    <h3 style={{ fontSize: '1rem' }}>{editingAddressId ? 'Edit Address' : 'New Address Details'}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }} className="addr-grid">
                      <div>
                        <input
                          type="text"
                          required
                          placeholder="Recipient Full Name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                        />
                      </div>
                      <div>
                        <input
                          type="tel"
                          required
                          placeholder="Phone Number"
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                        />
                      </div>
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="Street Address, Landmark"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }} className="addr-triple">
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                      <input
                        type="text"
                        required
                        placeholder="State"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Pincode"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Save Address</button>
                      <button type="button" onClick={resetAddressForm} className="btn btn-secondary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Cancel</button>
                    </div>
                  </form>
                ) : null}

                {loadingAddresses ? (
                  <p>Loading...</p>
                ) : addresses.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        style={{
                          padding: '16px',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '0.95rem', display: 'block' }}>{addr.fullName}</strong>
                          <span style={{ fontSize: '0.85rem', color: 'var(--color-charcoal-light)' }}>
                            {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                          </span>
                          <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)', display: 'block', marginTop: '4px' }}>
                            Phone: {addr.phone}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', marginTop: 'auto', fontSize: '0.8rem', borderTop: '1px solid var(--color-border)', paddingTop: '10px' }}>
                          <button onClick={() => handleEditAddressClick(addr)} style={{ border: 'none', background: 'none', color: 'var(--color-muted)', cursor: 'pointer' }}>Edit</button>
                          <button onClick={() => handleDeleteAddress(addr._id)} style={{ border: 'none', background: 'none', color: 'var(--color-error)', cursor: 'pointer' }}>Delete</button>
                          {!addr.isDefault ? (
                            <button onClick={() => handleSetDefaultAddress(addr._id)} style={{ border: 'none', background: 'none', color: 'var(--color-rose)', cursor: 'pointer', fontWeight: '500' }}>Set Default</button>
                          ) : (
                            <span style={{ color: 'var(--color-rose)', fontWeight: '600', marginLeft: 'auto' }}>Default</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>No addresses saved. Add one to speed up checkout.</p>
                )}
              </div>
            )}

            {/* --- 3. WALLET TAB --- */}
            {activeTab === 'wallet' && (
              <div>
                <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '24px' }}>
                  Credits Wallet
                </h2>

                <div style={{
                  background: 'linear-gradient(135deg, var(--color-rose) 0%, var(--color-rose-dark) 100%)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '30px',
                  color: 'var(--color-white)',
                  boxShadow: 'var(--shadow-md)',
                  marginBottom: '40px',
                  maxWidth: '380px'
                }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase', opacity: 0.8 }}>Available balance</span>
                  <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', color: 'var(--color-white)', marginTop: '8px' }}>
                    {formatPrice(walletBalance)}
                  </h1>
                </div>

                <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Transaction History</h3>
                
                {loadingWallet ? (
                  <p>Loading transactions...</p>
                ) : transactions.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {transactions.map((tx) => (
                      <div
                        key={tx._id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          padding: '14px 18px',
                          fontSize: '0.9rem'
                        }}
                      >
                        <div>
                          <span style={{ display: 'block', fontWeight: '500' }}>{tx.description}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <strong style={{
                          fontFamily: 'var(--font-mono)',
                          color: tx.type === 'credit' ? 'var(--color-success)' : 'var(--color-error)'
                        }}>
                          {tx.type === 'credit' ? '+' : '-'}{formatPrice(tx.amount)}
                        </strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>No transaction history found.</p>
                )}
              </div>
            )}

            {/* --- 4. WISHLIST TAB --- */}
            {activeTab === 'wishlist' && (
              <div>
                <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '24px' }}>
                  My Wishlisted Favorites ({wishlistItems.length})
                </h2>

                {wishlistItems.length > 0 ? (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '24px'
                  }}>
                    {wishlistItems.map((item) => (
                      item.product && <ProductCard key={item.product._id || item.product.id} product={item.product} />
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>Your wishlist is currently empty.</p>
                )}
              </div>
            )}

            {/* --- 5. ORDERS TAB --- */}
            {activeTab === 'orders' && (
              <div>
                <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '24px' }}>
                  Purchase Histories
                </h2>

                {loadingOrders ? (
                  <p>Loading orders...</p>
                ) : orders.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {orders.map((ord) => (
                      <div
                        key={ord._id}
                        style={{
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-lg)',
                          padding: '20px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', fontSize: '0.85rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>
                          <div>
                            <span style={{ color: 'var(--color-muted)' }}>Order ID: </span>
                            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '500' }}>#{ord._id.slice(-8).toUpperCase()}</span>
                          </div>
                          <div>
                            <span style={{ color: 'var(--color-muted)' }}>Date: </span>
                            <span>{new Date(ord.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '11px',
                              fontWeight: '600',
                              textTransform: 'uppercase',
                              fontFamily: 'var(--font-mono)',
                              backgroundColor: ord.orderStatus === 'Delivered' ? 'var(--color-sage)' : 'var(--color-blush)',
                              color: ord.orderStatus === 'Delivered' ? 'var(--color-success)' : 'var(--color-rose)'
                            }}>
                              {ord.orderStatus}
                            </span>
                          </div>
                        </div>

                        {/* Items list */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {ord.items.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.9rem' }}>
                              <img src={item.image} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                              <div style={{ flex: 1 }}>
                                <span style={{ fontWeight: '500' }}>{item.name}</span>
                                <span style={{ color: 'var(--color-muted)', fontSize: '0.8rem', display: 'block' }}>Qty: {item.quantity}</span>
                              </div>
                              <span style={{ fontFamily: 'var(--font-mono)' }}>{formatPrice(item.price * item.quantity)}</span>
                            </div>
                          ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '10px', fontSize: '0.95rem' }}>
                          <span style={{ fontWeight: '500' }}>Total Amount Paid</span>
                          <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-rose)' }}>{formatPrice(ord.totalAmount)}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>You have not placed any orders yet.</p>
                )}
              </div>
            )}

          </main>

        </div>
      </div>
      <style>{`
        @media (min-width: 768px) {
          .profile-layout {
            grid-template-columns: 280px 1fr !important;
          }
        }
        @media (max-width: 600px) {
          .addr-grid, .addr-triple {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProfilePage;
