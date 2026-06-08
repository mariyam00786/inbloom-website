import React from 'react';
import { Link } from 'react-router-dom';
import styles from './HeroBanner.module.css';

const HeroBanner = () => (
  <section className={styles.heroSection}>
    <div className={styles.heroOverlay} />
    <div className={styles.heroContent}>
      <div className={styles.heroCard}>
        <p className={styles.heroLabel}>Same-day delivery available. Order before 4pm.</p>
        <h1 className={styles.heroTitle}>Fresh Flowers Delivered to Your Door</h1>
        <p className={styles.heroCopy}>Luxury florals curated for every special moment, wrapped and delivered with care.</p>
        <Link to="/catalog" className={styles.heroButton}>
          Shop Now <span aria-hidden="true">→</span>
        </Link>
        <div className={styles.trustBadge}>
          <span className={styles.trustIcon}>★★★★★</span>
          <span className={styles.trustText}>17,000+ Five Star Reviews</span>
        </div>
      </div>
    </div>
  </section>
);

export default HeroBanner;
