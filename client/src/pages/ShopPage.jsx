import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import styles from './ShopPage.module.css';

// Map marketing pill labels to actual DB category slugs
const CATEGORY_MAP = {
  'All': '',
  'Flower Boxes': 'bouquets',
  'Signature': 'single-flowers',
  'Vases': 'plants',
  'Wedding': 'bouquets',
  'Gifts': 'gifts',
};

const FILTER_PILLS = ['All', 'Flower Boxes', 'Signature', 'Vases', 'Wedding', 'Gifts'];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Get active pill from URL category query, default to 'All'
  const urlCategory = searchParams.get('category') || '';
  
  // Find which marketing pill matches the urlCategory slug
  const initialPill = Object.keys(CATEGORY_MAP).find(
    key => CATEGORY_MAP[key] === urlCategory
  ) || 'All';

  const [activePill, setActivePill] = useState(initialPill);
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Sync state if search params change externally
  useEffect(() => {
    const currentCategory = searchParams.get('category') || '';
    const pill = Object.keys(CATEGORY_MAP).find(
      key => CATEGORY_MAP[key] === currentCategory
    ) || 'All';
    setActivePill(pill);
    setPage(1);
  }, [searchParams]);

  // Load products from DB
  const loadProducts = async (currentPage, shouldAppend = false) => {
    setLoading(true);
    try {
      const dbCategorySlug = CATEGORY_MAP[activePill];
      const params = {
        page: currentPage,
        limit: 9,
        sort: sortBy,
      };

      if (dbCategorySlug) {
        params.category = dbCategorySlug;
      }

      const response = await api.get('/products', { params });
      const fetchedProducts = response.data.products || [];

      if (shouldAppend) {
        setProducts(prev => [...prev, ...fetchedProducts]);
      } else {
        setProducts(fetchedProducts);
      }

      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger reload when active pill, sort, or page changes
  useEffect(() => {
    loadProducts(page, page > 1);
  }, [activePill, sortBy, page]);

  const handlePillClick = (pill) => {
    setActivePill(pill);
    setPage(1);
    const dbCategorySlug = CATEGORY_MAP[pill];
    if (dbCategorySlug) {
      setSearchParams({ category: dbCategorySlug });
    } else {
      setSearchParams({});
    }
  };

  const handleLoadMore = () => {
    if (page < totalPages) {
      setPage(prev => prev + 1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={styles.pageContainer}
    >
      <Navbar />

      <header className="container">
        <h1 className={styles.title}>Flowers</h1>
      </header>

      {/* Sticky Filter & Sort Bar */}
      <section className={styles.filterBar}>
        <div className={`container ${styles.filterBarContainer}`}>
          {/* Filter Pills */}
          <div className={styles.pillsList}>
            {FILTER_PILLS.map((pill) => (
              <button
                key={pill}
                onClick={() => handlePillClick(pill)}
                className={`${styles.pill} ${
                  activePill === pill ? styles.pillActive : styles.pillInactive
                }`}
              >
                {pill}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className={styles.sortGroup}>
            <label htmlFor="sort" className={styles.sortLabel}>
              Sort by:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className={styles.sortSelect}
            >
              <option value="featured">Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
              <option value="top_rated">Top Rated</option>
            </select>
          </div>
        </div>
      </section>

      {/* Product Grid Section */}
      <main className={`container ${styles.gridSection}`}>
        {products.length > 0 ? (
          <div className={styles.productGrid}>
            {products.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        ) : (
          !loading && (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>🍃</span>
              <h2 className={styles.emptyTitle}>No Arrangements Found</h2>
              <p className={styles.emptyDesc}>We couldn't find any arrangements in this category at the moment.</p>
            </div>
          )
        )}

        {/* Load More Button */}
        {page < totalPages && (
          <div className={styles.loadMoreWrapper}>
            <button
              onClick={handleLoadMore}
              className={styles.loadMoreBtn}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Load More'}
            </button>
          </div>
        )}
      </main>

      <Footer />
    </motion.div>
  );
};

export default ShopPage;
