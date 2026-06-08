import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Badge } from '../ui';
import styles from './NewArrivals.module.css';

const PRODUCTS = [
  { name: 'Lana – Serotonin', category: 'Signature Collection', price: 2460, img: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Luna Rosewood', category: 'Interior Vase Bouquets', price: 1890, img: 'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Aria Blush Box', category: 'Flower Boxes', price: 980, img: 'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Eternal Pearl Vase', category: 'Interior Statement Pieces', price: 3200, img: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Celeste Ivory', category: 'Seasonal Collections', price: 750, img: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Velvet Dusk Box', category: 'Signature Collection', price: 1650, img: 'https://images.unsplash.com/photo-1461882191936-87f88ed8fe5d?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Rose Noir Hatbox', category: 'Flower Boxes', price: 1200, img: 'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
  { name: 'Botanica Wedding Set', category: 'Wedding Flowers', price: 4500, img: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=500&fit=crop&q=85', badge: 'IN STOCK' },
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
