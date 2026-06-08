import React from 'react';
import { Link } from 'react-router-dom';
import styles from './ProductDetail.module.css';

const ProductDetail = ({
  product,
  activeImage,
  onSelectImage,
  selectedSize,
  onSelectSize,
  quantity,
  onQuantityChange,
  onAddToCart,
  onToggleWishlist,
  isFavorite,
}) => {
  if (!product) {
    return <div className={styles.empty}>Product details unavailable.</div>;
  }

  const sizes = ['Small', 'Medium', 'Large', 'Extra Large'];

  return (
    <section className={styles.detailPage}>
      <div className="container">
        <div className={styles.breadcrumbs}>
          <Link to="/">Home</Link>
          <span> / </span>
          <Link to="/catalog">Complete Range</Link>
          <span> / </span>
          <span>{product.name}</span>
        </div>
        <div className={styles.grid}>
          <div className={styles.gallery}>
            <div className={styles.mainImage} style={{ backgroundImage: `url(${activeImage || product.images?.[0] || product.image})` }} />
            <div className={styles.thumbnails}>
              {(product.images || [product.image]).map((image, index) => (
                <button
                  key={image + index}
                  type="button"
                  onClick={() => onSelectImage(image)}
                  className={`${styles.thumbnailButton} ${activeImage === image ? styles.thumbnailActive : ''}`}
                  style={{ backgroundImage: `url(${image})` }}
                />
              ))}
            </div>
          </div>
          <div className={styles.infoPanel}>
            <span className={styles.category}>{product.category || 'Signature Collection'}</span>
            <h1 className={styles.productName}>{product.name}</h1>
            <p className={styles.price}>{product.price}</p>
            <div className={styles.selectorGroup}>
              <span className={styles.selectorLabel}>Size</span>
              <div className={styles.sizeOptions}>
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`${styles.sizeButton} ${selectedSize === size ? styles.sizeSelected : ''}`}
                    onClick={() => onSelectSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.quantityRow}>
              <span className={styles.selectorLabel}>Quantity</span>
              <div className={styles.stepper}>
                <button type="button" onClick={() => onQuantityChange(Math.max(1, quantity - 1))}>−</button>
                <span>{quantity}</span>
                <button type="button" onClick={() => onQuantityChange(quantity + 1)}>+</button>
              </div>
            </div>
            <button type="button" className={styles.addCartButton} onClick={onAddToCart}>
              Add to Cart
            </button>
            <button type="button" className={styles.wishlistButton} onClick={onToggleWishlist}>
              {isFavorite ? '♥ Added to Wishlist' : '♡ Add to Wishlist'}
            </button>
            <div className={styles.extraInfo}>
              <p>Elegant prose description of this design, handcrafted in our studio with premium blooms arranged to look fresh and modern.</p>
              <div className={styles.deliveryInfo}>
                <span>🚚</span>
                <p>Same-day delivery available if ordered before 4pm</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetail;
