import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import api from '../api/axios.js';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useWishlist } from '../contexts/WishlistContext.jsx';
import styles from './ProductDetailPage.module.css';

const formatPrice = (value) =>
  new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    minimumFractionDigits: 2,
  }).format(value || 0);

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/products/${id}`);
        const productData = response.data;
        setProduct(productData);
        // Fallback if images array is empty
        setActiveImage(productData.images?.[0] || productData.img || '');
      } catch (err) {
        console.error('Unable to fetch product', err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const inStock = product?.stock === undefined || product?.stock > 0;
  const isFavorite = isWishlisted(product?._id || product?.id);

  const handleAddToCart = () => {
    if (!product || !inStock) return;
    addToCart(product, quantity, { size: selectedSize });
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    if (!product) return;
    toggleWishlist(product._id || product.id);
  };


  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner} />
        <p>Curating details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className={styles.errorContainer}>
        <h2 className={styles.errorTitle}>Arrangement Not Found</h2>
        <p className={styles.errorSub}>This luxury arrangement may have been retired or is currently unavailable.</p>
        <Link to="/shop" className={styles.shopLink}>
          Back to Shop
        </Link>
      </div>
    );
  }

  // Generate image list
  const productImages = product.images && product.images.length > 0
    ? product.images.slice(0, 4)
    : [product.img || 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=800'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Navbar />
      
      <main className={styles.pageContainer}>
        <div className="container">
          {/* Breadcrumb */}
          <div className={styles.breadcrumb}>
            <Link to="/">Home</Link> / <Link to="/shop">Flowers</Link> / {product.category?.name || product.category || 'Collection'}
          </div>

          <div className={styles.layoutGrid}>
            {/* Left Column: Image Gallery (55%) */}
            <section className={styles.gallerySection}>
              <div className={styles.mainImageWrapper}>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImage}
                    src={activeImage}
                    alt={product.name}
                    className={styles.mainImage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </AnimatePresence>
              </div>

              {productImages.length > 1 && (
                <div className={styles.thumbnailStrip}>
                  {productImages.map((img, idx) => (
                    <button
                      key={idx}
                      className={`${styles.thumbnailButton} ${
                        activeImage === img ? styles.thumbnailButtonActive : ''
                      }`}
                      onClick={() => setActiveImage(img)}
                    >
                      <img src={img} alt={`${product.name} thumbnail ${idx + 1}`} className={styles.thumbnailImage} />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Right Column: Info Panel (45%, sticky) */}
            <section className={styles.infoSection}>
              <div className={styles.stickyPanel}>
                <p className={styles.categoryLabel}>{product.category?.name || product.category || 'Luxury Arrangement'}</p>
                <h1 className={styles.productName}>{product.name}</h1>
                <p className={styles.price}>{formatPrice(product.price)}</p>
                
                <div className={styles.divider} />
                
                <p className={styles.description}>
                  {product.description || 'A hand-tied boutique made using the finest seasonal flowers, premium foliage, and elegant finishing touches.'}
                </p>

                {/* Size Options */}
                <p className={styles.optionsTitle}>Select Size</p>
                <div className={styles.optionsList}>
                  {['Standard', 'Premium', 'Luxe'].map((size) => (
                    <button
                      key={size}
                      className={`${styles.optionPill} ${selectedSize === size ? styles.optionPillActive : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                {/* Stepper + Add To Cart */}
                <div className={styles.purchaseGroup}>
                  <div className={styles.quantityStepper}>
                    <button
                      className={styles.stepperBtn}
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span className={styles.stepperValue}>{quantity}</span>
                    <button
                      className={styles.stepperBtn}
                      onClick={() => setQuantity(q => q + 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    className={styles.addToCartBtn}
                    onClick={handleAddToCart}
                    disabled={!inStock}
                  >
                    {inStock ? 'Add to Cart' : 'Sold Out'}
                  </button>
                </div>

                {/* Add To Wishlist */}
                <button className={styles.wishlistBtn} onClick={handleWishlistToggle}>
                  <Heart
                    size={16}
                    className={styles.wishlistIcon}
                    fill={isFavorite ? 'currentColor' : 'none'}
                    strokeWidth={1.5}
                  />
                  {isFavorite ? 'Remove from Wishlist' : 'Add to Wishlist'}
                </button>

                <div className={styles.divider} />

                {/* Delivery Info Rows */}
                <div className={styles.deliveryRows}>
                  <div className={styles.deliveryRow}>
                    <span className={styles.deliveryIcon}>🌸</span>
                    <span>Preserved flowers last over 1 year — no water needed</span>
                  </div>
                  <div className={styles.deliveryRow}>
                    <span className={styles.deliveryIcon}>📦</span>
                    <span>Delivered within 2-3 business days</span>
                  </div>
                  <div className={styles.deliveryRow}>
                    <span className={styles.deliveryIcon}>💬</span>
                    <span>WhatsApp support: available 9am - 6pm</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </motion.div>
  );
};

export default ProductDetailPage;
