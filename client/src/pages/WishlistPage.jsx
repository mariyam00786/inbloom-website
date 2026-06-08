import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useWishlist } from '../contexts/WishlistContext.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import styles from './WishlistPage.module.css';

const formatPrice = (value) =>
  new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    minimumFractionDigits: 2,
  }).format(value || 0);

const WishlistPage = () => {
  const { items, loading, toggleWishlist } = useWishlist();
  const { addItem } = useCart();

  const handleAddToCart = async (product, e) => {
    e.preventDefault();
    try {
      await addItem(product._id || product.id, 1);
    } catch (err) {
      console.error('Failed to add to cart from wishlist', err);
    }
  };

  const handleRemove = (product, e) => {
    e.preventDefault();
    toggleWishlist(product._id || product.id);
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
        <h1 className={styles.title}>Wishlist</h1>
      </header>

      <main className={`container ${styles.gridSection}`}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <div style={{ display: 'inline-block', width: 40, height: 40, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-gold)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : items.length > 0 ? (
          <div className={styles.productGrid}>
            {items.map((item) => {
              const product = item.product;
              if (!product) return null;
              
              const productId = product._id || product.id;
              const image = product.img || product.image || product.images?.[0] || 'https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=800';

              return (
                <motion.article
                  key={productId}
                  className={styles.card}
                  whileHover={{ y: -8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <Link to={`/product/${productId}`} className={styles.imageWrapper}>
                    <img src={image} alt={product.name} className={styles.image} />
                  </Link>

                  <div className={styles.cardBody}>
                    <p className={styles.category}>{product.category?.name || product.category || 'Flower Arrangement'}</p>
                    <h3 className={styles.cardTitle}>
                      <Link to={`/product/${productId}`}>{product.name}</Link>
                    </h3>
                    <p className={styles.price}>{formatPrice(product.price)}</p>
                    
                    <button
                      type="button"
                      className={styles.actionButton}
                      onClick={(e) => handleAddToCart(product, e)}
                    >
                      Add to Cart
                    </button>
                    
                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={(e) => handleRemove(product, e)}
                    >
                      Remove
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>♥</span>
            <h2 className={styles.emptyTitle}>Your wishlist is empty</h2>
            <Link to="/shop" className={styles.shopLink}>
              Explore Collection
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </motion.div>
  );
};

export default WishlistPage;
