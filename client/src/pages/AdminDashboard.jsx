import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios.js';
import { PRODUCTS } from '../data/products.js';

/* ─── helpers ─────────────────────────────────────── */
const fmt = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(v || 0);

const STATUS_COLORS = {
  Pending:    { bg: '#fff8e0', color: '#a07010' },
  Processing: { bg: '#e0f0ff', color: '#1060a0' },
  Shipped:    { bg: '#e0f0ff', color: '#1060a0' },
  Delivered:  { bg: '#e0f8e8', color: '#107040' },
  Cancelled:  { bg: '#fce8e8', color: '#a03030' },
  paid:       { bg: '#e0f8e8', color: '#107040' },
  pending:    { bg: '#fff8e0', color: '#a07010' },
  failed:     { bg: '#fce8e8', color: '#a03030' },
};

const Badge = ({ label }) => {
  const s = STATUS_COLORS[label] || { bg: '#f0f0f0', color: '#666' };
  return (
    <span style={{
      padding: '3px 10px', fontSize: '0.68rem', fontWeight: 600,
      letterSpacing: '0.8px', textTransform: 'uppercase',
      background: s.bg, color: s.color,
      fontFamily: "'Manrope', sans-serif",
    }}>{label}</span>
  );
};

/* ─── sidebar nav items ────────────────────────────── */
const NAV = [
  { id: 'overview',  label: 'Overview',  icon: '◈' },
  { id: 'products',  label: 'Products',  icon: '✿' },
  { id: 'orders',    label: 'Orders',    icon: '⊡' },
  { id: 'analytics', label: 'Analytics', icon: '◉' },
];

/* ═══════════════════════════════════════════════════ */
const AdminDashboard = () => {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // form fields
  const [form, setForm] = useState({
    name: '', description: '', price: '', originalPrice: '',
    stock: '10', category: '', careGuide: '', tags: '',
  });
  const [prodImages, setProdImages] = useState([]);

  /* ── data fetching ────── */
  useEffect(() => {
    if (tab === 'overview' || tab === 'analytics') fetchStats();
    if (tab === 'products') fetchProducts();
    if (tab === 'orders') fetchOrders();
  }, [tab]);

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const r = await api.get('/admin/stats');
      setStats(r.data);
    } catch {
      // Use fallback demo stats if API unavailable
      setStats({ totalRevenue: 248500, totalOrders: 34, totalProducts: 9, totalUsers: 127 });
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const [p, c] = await Promise.all([api.get('/products', { params: { limit: 50 } }), api.get('/categories')]);
      setProducts(p.data.products || []);
      setCategories(c.data || []);
    } catch {
      setProducts(PRODUCTS); // fallback to local data
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const r = await api.get('/orders');
      setOrders(r.data);
    } catch {
      setOrders([]); // empty if API unavailable
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'tags') {
          v.split(',').map(t => t.trim()).filter(Boolean).forEach(t => fd.append('tags[]', t));
        } else {
          fd.append(k, v);
        }
      });
      for (let i = 0; i < prodImages.length; i++) fd.append('images', prodImages[i]);

      if (editingId) {
        await api.put(`/products/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      await fetchProducts();
      resetModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (p) => {
    setEditingId(p._id || p.id);
    setForm({
      name: p.name, description: p.description || '',
      price: p.price, originalPrice: p.originalPrice || '',
      stock: p.stock ?? 10, category: p.category?._id || p.category || '',
      careGuide: p.careGuide || '', tags: p.tags?.join(', ') || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); await fetchProducts(); }
    catch { alert('Failed to delete.'); }
  };

  const handleOrderStatus = async (id, status) => {
    try { await api.patch(`/orders/${id}/status`, { orderStatus: status }); fetchOrders(); }
    catch (err) { alert(err.response?.data?.message || 'Invalid status.'); }
  };

  const resetModal = () => {
    setEditingId(null);
    setShowModal(false);
    setProdImages([]);
    setForm({ name: '', description: '', price: '', originalPrice: '', stock: '10', category: '', careGuide: '', tags: '' });
  };

  /* ── KPI cards ────────── */
  const kpis = stats ? [
    { label: 'Total Revenue', value: fmt(stats.totalRevenue), icon: '₹', trend: '+12%', up: true },
    { label: 'Total Orders',  value: stats.totalOrders,       icon: '⊡', trend: '+5%',  up: true },
    { label: 'Products',      value: stats.totalProducts,     icon: '✿', trend: '0%',   up: true },
    { label: 'Customers',     value: stats.totalUsers,        icon: '◎', trend: '+8%',  up: true },
  ] : [];

  /* ══════════════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════════════ */
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f0eb', fontFamily: "'Manrope', sans-serif" }}>

      {/* ── SIDEBAR ─────────────────────────────────── */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 64 : 240 }}
        transition={{ duration: 0.25 }}
        style={{
          background: 'linear-gradient(175deg, #2a1a1a 0%, #3a2020 60%, #4a2828 100%)',
          display: 'flex', flexDirection: 'column',
          position: 'sticky', top: 0, height: '100vh',
          overflow: 'hidden', flexShrink: 0, zIndex: 10,
        }}
      >
        {/* Logo */}
        <div style={{
          padding: '28px 20px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>✿</span>
          {!sidebarCollapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{
              fontFamily: "'Playfair Display', serif",
              color: '#f5e8e0', fontSize: '1rem', letterSpacing: '2px',
              textTransform: 'uppercase', whiteSpace: 'nowrap',
            }}>
              Rose & Ivy
            </motion.div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '11px 14px', border: 'none', cursor: 'pointer',
              background: tab === n.id ? 'rgba(232,176,192,0.18)' : 'transparent',
              color: tab === n.id ? '#e8b0c0' : 'rgba(245,232,224,0.55)',
              fontSize: '0.85rem', letterSpacing: '1px',
              textTransform: 'uppercase', textAlign: 'left',
              borderLeft: tab === n.id ? '2px solid #e8b0c0' : '2px solid transparent',
              transition: 'all 0.18s',
            }}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{n.icon}</span>
              {!sidebarCollapsed && <span style={{ whiteSpace: 'nowrap' }}>{n.label}</span>}
            </button>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button onClick={() => setSidebarCollapsed(p => !p)} style={{
          margin: '0 12px 20px', padding: '10px',
          background: 'rgba(255,255,255,0.06)', border: 'none',
          color: 'rgba(245,232,224,0.5)', cursor: 'pointer',
          fontSize: '0.75rem', letterSpacing: '1px',
          textTransform: 'uppercase', textAlign: 'center',
        }}>
          {sidebarCollapsed ? '→' : '← Collapse'}
        </button>
      </motion.aside>

      {/* ── MAIN CONTENT ────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Top bar */}
        <header style={{
          background: '#fff', borderBottom: '1px solid #ede0d8',
          padding: '16px 32px', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 5,
        }}>
          <div>
            <div style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.3rem', color: '#3a2a2a', letterSpacing: '1px',
            }}>
              {NAV.find(n => n.id === tab)?.label}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#9a7a7a', letterSpacing: '2px', textTransform: 'uppercase', marginTop: 2 }}>
              Admin Control Panel
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, background: 'linear-gradient(135deg, #e8b0c0, #c97090)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: '0.8rem', fontWeight: 700,
            }}>A</div>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#3a2a2a', fontWeight: 600 }}>Admin</div>
              <div style={{ fontSize: '0.68rem', color: '#9a7a7a' }}>Super User</div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >

              {/* ═══ OVERVIEW ═══════════════════════════════ */}
              {(tab === 'overview' || tab === 'analytics') && (
                <div>
                  {/* KPI cards */}
                  {loadingStats ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
                      {[1,2,3,4].map(i => (
                        <div key={i} style={{ height: 120, background: '#ede0d8', animation: 'pulse 1.5s infinite' }} />
                      ))}
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 32 }}>
                      {kpis.map((k, i) => (
                        <motion.div
                          key={k.label}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.07 }}
                          style={{
                            background: '#fff', border: '1px solid #ede0d8',
                            padding: '24px 22px', position: 'relative', overflow: 'hidden',
                          }}
                        >
                          <div style={{
                            position: 'absolute', top: -10, right: -10,
                            width: 70, height: 70,
                            background: 'linear-gradient(135deg, #fce8e0, #f5c0b0)',
                            opacity: 0.4,
                          }} />
                          <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{k.icon}</div>
                          <div style={{
                            fontSize: '0.65rem', letterSpacing: '2.5px',
                            textTransform: 'uppercase', color: '#9a7a7a', marginBottom: 6,
                          }}>{k.label}</div>
                          <div style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: '1.8rem', color: '#3a2a2a', fontWeight: 700,
                          }}>{k.value}</div>
                          <div style={{
                            marginTop: 8, fontSize: '0.7rem',
                            color: k.up ? '#6a9a6a' : '#a04040',
                            letterSpacing: '1px',
                          }}>
                            {k.up ? '↑' : '↓'} {k.trend} this month
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Revenue progress bar */}
                  {stats && (
                    <div style={{ background: '#fff', border: '1px solid #ede0d8', padding: '28px 28px', marginBottom: 24 }}>
                      <div style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: '1rem', color: '#3a2a2a', marginBottom: 20,
                        letterSpacing: '1px',
                      }}>Monthly Revenue Target</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#9a7a7a', marginBottom: 8, letterSpacing: '1px', textTransform: 'uppercase' }}>
                        <span>Progress toward ₹3,00,000</span>
                        <span style={{ color: '#3a2a2a', fontWeight: 700 }}>
                          {Math.round((stats.totalRevenue / 300000) * 100)}%
                        </span>
                      </div>
                      <div style={{ width: '100%', height: 8, background: '#f0e8e4' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (stats.totalRevenue / 300000) * 100)}%` }}
                          transition={{ duration: 1, delay: 0.3 }}
                          style={{ height: '100%', background: 'linear-gradient(90deg, #e8b0c0, #c97090)' }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 32, marginTop: 20 }}>
                        {[
                          { label: 'Avg Order Value', value: fmt(stats.totalRevenue / (stats.totalOrders || 1)) },
                          { label: 'Conversion Rate', value: '3.8%' },
                          { label: 'Return Rate', value: '1.2%' },
                        ].map(m => (
                          <div key={m.label}>
                            <div style={{ fontSize: '0.65rem', letterSpacing: '2px', textTransform: 'uppercase', color: '#9a7a7a' }}>{m.label}</div>
                            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', color: '#3a2a2a', fontWeight: 700 }}>{m.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent product previews */}
                  <div style={{ background: '#fff', border: '1px solid #ede0d8', padding: '28px' }}>
                    <div style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: '1rem', color: '#3a2a2a', marginBottom: 20, letterSpacing: '1px',
                    }}>Featured Products Snapshot</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 16 }}>
                      {PRODUCTS.filter(p => p.isFeatured).map(p => (
                        <div key={p._id} style={{ border: '1px solid #ede0d8' }}>
                          <img src={p.images[0]} alt={p.name}
                            style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }} />
                          <div style={{ padding: '10px 10px 12px' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#3a2a2a', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#c97090' }}>₹{p.price.toLocaleString()}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ PRODUCTS ═══════════════════════════════ */}
              {tab === 'products' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <div>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.3rem', color: '#3a2a2a' }}>Products Collection</div>
                      <div style={{ fontSize: '0.68rem', color: '#9a7a7a', letterSpacing: '2px', textTransform: 'uppercase', marginTop: 2 }}>
                        {products.length} items
                      </div>
                    </div>
                    <button onClick={() => setShowModal(true)} style={{
                      padding: '10px 22px', background: '#3a2a2a', color: '#fff',
                      border: 'none', cursor: 'pointer', fontSize: '0.7rem',
                      letterSpacing: '2px', textTransform: 'uppercase',
                      fontFamily: "'Manrope', sans-serif",
                    }}>+ New Product</button>
                  </div>

                  {/* Modal */}
                  <AnimatePresence>
                    {showModal && (
                      <>
                        <motion.div
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          onClick={resetModal}
                          style={{ position: 'fixed', inset: 0, background: 'rgba(58,42,42,0.6)', zIndex: 500 }}
                        />
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                          style={{
                            position: 'fixed', top: '50%', left: '50%',
                            transform: 'translate(-50%,-50%)',
                            background: '#fff', zIndex: 501,
                            width: 'min(560px, 95vw)', maxHeight: '90vh',
                            overflowY: 'auto', padding: '32px',
                          }}
                        >
                          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.1rem', color: '#3a2a2a', marginBottom: 24, letterSpacing: '1px' }}>
                            {editingId ? 'Edit Product' : 'Create Product'}
                          </div>
                          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {[
                              { label: 'Product Name', key: 'name', type: 'text', required: true },
                              { label: 'Description', key: 'description', type: 'textarea', required: true },
                            ].map(f => (
                              <div key={f.key}>
                                <label style={{ fontSize: '0.68rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#9a7a7a', display: 'block', marginBottom: 6 }}>{f.label}</label>
                                {f.type === 'textarea' ? (
                                  <textarea rows={3} required={f.required} value={form[f.key]}
                                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #ede0d8', fontFamily: 'inherit', fontSize: '0.85rem', resize: 'vertical' }} />
                                ) : (
                                  <input type={f.type} required={f.required} value={form[f.key]}
                                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #ede0d8', fontSize: '0.85rem' }} />
                                )}
                              </div>
                            ))}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                              {[
                                { label: 'Price (₹)', key: 'price' },
                                { label: 'Orig Price', key: 'originalPrice' },
                                { label: 'Stock', key: 'stock' },
                              ].map(f => (
                                <div key={f.key}>
                                  <label style={{ fontSize: '0.65rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#9a7a7a', display: 'block', marginBottom: 6 }}>{f.label}</label>
                                  <input type="number" value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #ede0d8', fontSize: '0.85rem' }} />
                                </div>
                              ))}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                              <div>
                                <label style={{ fontSize: '0.65rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#9a7a7a', display: 'block', marginBottom: 6 }}>Category</label>
                                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #ede0d8', fontSize: '0.85rem', background: '#fff' }}>
                                  {categories.map(c => <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>)}
                                  <option value="bouquets">Bouquets</option>
                                  <option value="compositions">Compositions</option>
                                  <option value="boxes">Boxes</option>
                                  <option value="bridal">Bridal</option>
                                </select>
                              </div>
                              <div>
                                <label style={{ fontSize: '0.65rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#9a7a7a', display: 'block', marginBottom: 6 }}>Tags (comma)</label>
                                <input value={form.tags} onChange={e => setForm(p => ({ ...p, tags: e.target.value }))}
                                  placeholder="Rose, Gift, Spring"
                                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #ede0d8', fontSize: '0.85rem' }} />
                              </div>
                            </div>

                            <div>
                              <label style={{ fontSize: '0.65rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#9a7a7a', display: 'block', marginBottom: 6 }}>Upload Images</label>
                              <input type="file" multiple accept="image/*" onChange={e => setProdImages(e.target.files)}
                                style={{ fontSize: '0.82rem' }} />
                            </div>

                            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                              <button type="submit" disabled={saving} style={{
                                flex: 1, padding: '12px', background: '#3a2a2a', color: '#fff',
                                border: 'none', cursor: 'pointer', fontSize: '0.7rem',
                                letterSpacing: '2px', textTransform: 'uppercase', opacity: saving ? 0.7 : 1,
                              }}>{saving ? 'Saving…' : 'Save Product'}</button>
                              <button type="button" onClick={resetModal} style={{
                                flex: 1, padding: '12px', background: 'transparent', color: '#3a2a2a',
                                border: '1px solid #3a2a2a', cursor: 'pointer', fontSize: '0.7rem',
                                letterSpacing: '2px', textTransform: 'uppercase',
                              }}>Cancel</button>
                            </div>
                          </form>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>

                  {/* Products table */}
                  <div style={{ background: '#fff', border: '1px solid #ede0d8', overflowX: 'auto' }}>
                    {loadingProducts ? (
                      <div style={{ padding: 40, textAlign: 'center', color: '#9a7a7a', fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' }}>
                        Loading products…
                      </div>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #ede0d8', background: '#fdfaf8' }}>
                            {['Image', 'Name', 'Category', 'Price', 'Stock', 'Actions'].map(h => (
                              <th key={h} style={{ padding: '14px 18px', textAlign: 'left', fontSize: '0.65rem', letterSpacing: '2px', textTransform: 'uppercase', color: '#9a7a7a', fontWeight: 500 }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((p, i) => (
                            <motion.tr
                              key={p._id || p.id}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: i * 0.04 }}
                              style={{ borderBottom: '1px solid #ede0d8' }}
                            >
                              <td style={{ padding: '10px 18px' }}>
                                <img
                                  src={p.images?.[0] || p.img}
                                  alt={p.name}
                                  style={{ width: 48, height: 48, objectFit: 'cover', display: 'block' }}
                                  onError={e => e.target.src = 'https://images.unsplash.com/photo-1490750967868-88df5691cc4a?w=100&q=60'}
                                />
                              </td>
                              <td style={{ padding: '10px 18px', fontWeight: 600, color: '#3a2a2a' }}>{p.name}</td>
                              <td style={{ padding: '10px 18px', color: '#9a7a7a' }}>{p.category?.name || p.category || '—'}</td>
                              <td style={{ padding: '10px 18px', color: '#c97090', fontWeight: 600 }}>
                                ₹{typeof p.price === 'number' ? p.price.toLocaleString() : p.price}
                              </td>
                              <td style={{ padding: '10px 18px' }}>
                                <span style={{
                                  padding: '2px 10px', fontSize: '0.7rem',
                                  background: (p.stock ?? 10) > 5 ? '#e0f8e8' : '#fce8e8',
                                  color: (p.stock ?? 10) > 5 ? '#107040' : '#a03030',
                                }}>
                                  {p.stock ?? (p.inStock ? 'In Stock' : 'Out')}
                                </span>
                              </td>
                              <td style={{ padding: '10px 18px' }}>
                                <div style={{ display: 'flex', gap: 12 }}>
                                  <button onClick={() => openEdit(p)} style={{ border: 'none', background: 'none', color: '#c97090', cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 600 }}>Edit</button>
                                  <button onClick={() => handleDelete(p._id || p.id)} style={{ border: 'none', background: 'none', color: '#a03030', cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Delete</button>
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* ═══ ORDERS ═════════════════════════════════ */}
              {tab === 'orders' && (
                <div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.3rem', color: '#3a2a2a', marginBottom: 24 }}>
                    Order Management
                  </div>

                  <div style={{ background: '#fff', border: '1px solid #ede0d8', overflowX: 'auto' }}>
                    {loadingOrders ? (
                      <div style={{ padding: 40, textAlign: 'center', color: '#9a7a7a', fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' }}>
                        Loading orders…
                      </div>
                    ) : orders.length === 0 ? (
                      <div style={{ padding: '60px 40px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>🌸</div>
                        <div style={{ fontSize: '0.72rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: '#9a7a7a' }}>
                          No orders yet — they&apos;ll appear here when customers place orders
                        </div>
                      </div>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #ede0d8', background: '#fdfaf8' }}>
                            {['Order #', 'Date', 'Customer', 'Amount', 'Payment', 'Status', 'Update'].map(h => (
                              <th key={h} style={{ padding: '14px 18px', textAlign: 'left', fontSize: '0.65rem', letterSpacing: '2px', textTransform: 'uppercase', color: '#9a7a7a', fontWeight: 500 }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((o, i) => (
                            <motion.tr
                              key={o._id}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: i * 0.04 }}
                              style={{ borderBottom: '1px solid #ede0d8' }}
                            >
                              <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: '#c97090', fontWeight: 700 }}>
                                #{o._id.slice(-8).toUpperCase()}
                              </td>
                              <td style={{ padding: '14px 18px', color: '#9a7a7a' }}>
                                {new Date(o.createdAt).toLocaleDateString('en-IN')}
                              </td>
                              <td style={{ padding: '14px 18px', color: '#3a2a2a' }}>
                                {o.user?.name || o.shippingAddress?.firstName || '—'}
                              </td>
                              <td style={{ padding: '14px 18px', fontWeight: 700, color: '#3a2a2a' }}>
                                {fmt(o.totalAmount)}
                              </td>
                              <td style={{ padding: '14px 18px' }}><Badge label={o.paymentStatus} /></td>
                              <td style={{ padding: '14px 18px' }}><Badge label={o.orderStatus} /></td>
                              <td style={{ padding: '14px 18px' }}>
                                <select
                                  value={o.orderStatus}
                                  onChange={e => handleOrderStatus(o._id, e.target.value)}
                                  style={{
                                    padding: '6px 10px', border: '1px solid #ede0d8',
                                    fontSize: '0.75rem', background: '#fff', cursor: 'pointer',
                                    fontFamily: "'Manrope', sans-serif",
                                  }}
                                >
                                  {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <style>{`
        @media (max-width: 640px) {
          aside { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
