import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './Hero.module.css';
import { Button } from '../ui';

export const Hero = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section className={styles.hero}>
      {/* Video Background */}
      <div className={styles.videoWrapper}>
        <video
          autoPlay
          muted
          loop
          playsInline
          className={styles.videoBg}
        >
          <source
            src="https://inbloom.ae/wp-content/uploads/2025/04/yellow-rose-flowers-on-water-surface-waves-water-s-2025-03-31-20-15-29-utc-1.mp4"
            type="video/mp4"
          />
          {/* Fallback image if video fails to load */}
          <img
            src="https://inbloom.ae/wp-content/uploads/IMG_2875-scaled.webp"
            alt="Luxury preserved flowers"
          />
        </video>
      </div>

      {/* Overlay */}
      <div className={styles.overlay} />

      {/* Scroll Indicator */}
      <motion.div
        className={styles.scrollIndicator}
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className={styles.scrollDot} />
        <p>SCROLL</p>
      </motion.div>

      {/* Content */}
      <motion.div
        className={styles.content}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Eyebrow */}
        <motion.p className={styles.eyebrow} variants={itemVariants}>
          ✦ ETERNAL FLOWERS BOUTIQUE ✦
        </motion.p>

        {/* Main Headline */}
        <motion.h1 className={styles.headline} variants={itemVariants}>
          Real flowers,<br /><em>beautifully preserved</em>
        </motion.h1>

        {/* Subtext */}
        <motion.p className={styles.subtext} variants={itemVariants}>
          Handcrafted floral arrangements that last over a year — no water, no maintenance, pure beauty.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div className={styles.ctaGroup} variants={itemVariants}>
          <Link to="/shop">
            <Button variant="outlined" size="lg" className={styles.ctaPrimary}>
              SHOP NOW
            </Button>
          </Link>
          <Link to="/about" className={styles.ctaSecondary}>
            Our Story
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
