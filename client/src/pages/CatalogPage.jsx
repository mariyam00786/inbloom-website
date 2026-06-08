import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import ProductCard from '../components/ProductCard.jsx';
import styles from '../components/CatalogPage.module.css';
import api from '../api/axios.js';

const fallbackProducts = [
  { id: 'vase-1', name: 'Vibrant - Vase', price: 'from €64.95', img: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=400' },
  { id: 'hatbox-1', name: 'Lilac Dreams - Hatbox', price: 'from €62.95', img: 'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=400' },
  { id: 'peony-1', name: 'Peony Pretty Pink - Vase', price: 'from €64.95', img: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400' },
  { id: 'hatbox-2', name: 'Luxury Pink Peony - Hatbox', price: 'from €62.95', img: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400' },
  { id: 'vase-2', name: 'Sunshine Blush - Vase', price: 'from €64.95', img: 'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=400' },
  { id: 'vase-3', name: 'Lavender Floral - Vase', price: 'from €64.95', img: 'https://images.unsplash.com/photo-1461882191936-87f88ed8fe5d?w=400' },
  { id: 'hatbox-3', name: 'Perfect White - Hatbox', price: 'from €62.95', img: 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=400' },
  { id: 'roses-12', name: '12 Long Stem Pink Roses - Vase', price: '€74.95', img: 'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=400' },
];

const CatalogPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ style: 'All', occasion: 'All', price: 'All', sort: 'Newest' });
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await api.get('/products', {
          params: {
            page,
            style: filters.style !== 'All' ? filters.style : undefined,
            occasion: filters.occasion !== 'All' ? filters.occasion : undefined,
            price: filters.price !== 'All' ? filters.price : undefined,
            sortBy: filters.sort,
          },
        });

        const responseProducts = response.data?.products || [];
        setProducts((prev) => (page === 1 ? responseProducts : [...prev, ...responseProducts]));
        setHasMore(responseProducts.length >= 8);
      } catch (err) {
        setProducts((prev) => (page === 1 ? fallbackProducts : prev));
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <>
      <Navbar />
      <main className={styles.catalogPage}>
        <div className="container">
          <div className={styles.topSection}>
            <p style={{ textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-accent)', margin: 0, fontSize: '0.85rem' }}>
              Complete Range
            </p>
            <h1 style={{ margin: '10px 0 0', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 600, color: 'var(--color-black)' }}>
              Discover every collection from rose&ivy
            </h1>
          </div>

          <div className={styles.filterBar}>
            <div className={styles.filterItem}>
              <span className={styles.filterLabel}>Style</span>
              <select className={styles.select} value={filters.style} onChange={(e) => handleFilterChange('style', e.target.value)}>
                <option>All</option>
                <option>Elegant</option>
                <option>Modern</option>
                <option>Luxury</option>
              </select>
            </div>
            <div className={styles.filterItem}>
              <span className={styles.filterLabel}>Occasion</span>
              <select className={styles.select} value={filters.occasion} onChange={(e) => handleFilterChange('occasion', e.target.value)}>
                <option>All</option>
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Get Well</option>
              </select>
            </div>
            <div className={styles.filterItem}>
              <span className={styles.filterLabel}>Price Range</span>
              <select className={styles.select} value={filters.price} onChange={(e) => handleFilterChange('price', e.target.value)}>
                <option>All</option>
                <option>Under €60</option>
                <option>€60 - €80</option>
                <option>Over €80</option>
              </select>
            </div>
            <div className={styles.filterItem}>
              <span className={styles.filterLabel}>Sort by</span>
              <select className={styles.select} value={filters.sort} onChange={(e) => handleFilterChange('sort', e.target.value)}>
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading && <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>Loading products…</p>}

          <div className={styles.productGrid}>
            {(products.length ? products : fallbackProducts).map((product, i) => (
              <ProductCard key={product._id || product.id || product.name} product={product} index={i} />
            ))}
          </div>

          {!loading && hasMore && (
            <div className={styles.loadMoreWrapper}>
              <button type="button" className={styles.loadMoreButton} onClick={() => setPage((prev) => prev + 1)}>
                Load More
              </button>
            </div>
          )}

          {!loading && products.length === 0 && (
            <div className={styles.emptyState}>
              <p>No products match the selected filters.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default CatalogPage;
