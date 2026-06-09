import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Badge } from '../ui';
import styles from './NewArrivals.module.css';

const PRODUCTS = [
  { name: 'Lana – Serotonin', category: 'Signature Collection', price: 2460, img: '/assets/media__1780939602251.jpg', badge: 'IN STOCK' },
  { name: 'Luna Rosewood', category: 'Interior Vase Bouquets', price: 1890, img: '/assets/media__1780939891148.jpg', badge: 'IN STOCK' },
  { name: 'Aria Blush Box', category: 'Flower Boxes', price: 980, img: '/assets/media__1780940029013.jpg', badge: 'IN STOCK' },
  { name: 'Eternal Pearl Vase', category: 'Interior Statement Pieces', price: 3200, img: '/assets/media__1780942894992.jpg', badge: 'IN STOCK' },
  { name: 'Celeste Ivory', category: 'Seasonal Collections', price: 750, img: '/assets/media__1780944361485.jpg', badge: 'IN STOCK' },
  { name: 'Velvet Dusk Box', category: 'Signature Collection', price: 1650, img: '/assets/media__1780944456956.jpg', badge: 'IN STOCK' },
  { name: 'Rose Noir Hatbox', category: 'Flower Boxes', price: 1200, img: '/assets/media__1780973919151.jpg', badge: 'IN STOCK' },
  { name: 'Botanica Wedding Set', category: 'Wedding Flowers', price: 4500, img: '/assets/media__1780974907419.jpg', badge: 'IN STOCK' },
];

export const NewArrivals = () => {
  const [wishlist, setWishlist] = useState(new Set());

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>FRESH DESIGNS. TIMELESS ELEGANCE.</p>
          <h2 className={styles.title}>New Arrivals</h2>
          <p className={styles.desc}>Discover our latest collection of bio-preserved flower arrangements, handcrafted for those who appreciate luxury.</p>
        </div>

        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {PRODUCTS.map((product, idx) => (
            <motion.div
              key={product.name}
              className={styles.card}
              variants={itemVariants}
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <div className={styles.imageWrapper}>
                <img src={product.img} alt={product.name} className={styles.image} />
                <Badge className={styles.badge}>{product.badge}</Badge>
                <button
                  className={`${styles.wishlistBtn} ${wishlist.has(idx) ? styles.active : ''}`}
                  onClick={() => toggleWishlist(idx)}
                >
                  <Heart size={20} fill={wishlist.has(idx) ? 'currentColor' : 'none'} />
                </button>
                <button className={styles.quickView}>QUICK VIEW</button>
              </div>
              <div className={styles.info}>
                <p className={styles.category}>{product.category}</p>
                <h3 className={styles.name}>{product.name}</h3>
                <p className={styles.price}>AED {product.price.toLocaleString()}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className={styles.cta}>
          <button className={styles.viewAllBtn}>VIEW ALL</button>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
