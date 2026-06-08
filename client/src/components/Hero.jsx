import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/Button';
import styles from './sections/Hero.module.css';

const Hero = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <section className={styles.hero}>
      <img
        src="https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=1600&q=90"
        alt="Luxury preserved flowers"
        className={styles.heroBg}
        style={{ transform: `translateY(${scrollY * 0.5}px)` }}
      />
      <div className={styles.overlay}></div>

      <motion.div
        className={styles.content}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.p className={styles.eyebrow} variants={itemVariants}>
          ETERNAL FLOWERS BOUTIQUE
        </motion.p>

        <motion.h1 className={styles.headline} variants={itemVariants}>
          <span>Real flowers, bio-preserved</span>
          <span>to last a year</span>
        </motion.h1>

        <motion.p className={styles.subtext} variants={itemVariants}>
          IN BLOOM is the floral atelier dedicated exclusively to luxury preserved
          flower arrangements
        </motion.p>

        <motion.div className={styles.ctaGroup} variants={itemVariants}>
          <Button variant="outlined" size="md" className={styles.ctaPrimary}>
            TO SHOP
          </Button>
          <button className={styles.ctaSecondary}>
            WHAT ARE PRESERVED FLOWERS?
          </button>
        </motion.div>
      </motion.div>

      <div className={styles.scrollIndicator}>
        <div className={styles.scrollDot}></div>
        <p>SCROLL</p>
      </div>
    </section>
  );
};

export default Hero;
