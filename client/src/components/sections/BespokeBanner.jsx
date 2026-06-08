import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import styles from './BespokeBanner.module.css';

const BespokeBanner = () => {
  return (
    <section className={styles.section}>
      <img
        src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=90"
        alt="Custom floral design"
        className={styles.bgImage}
      />
      <div className={styles.overlay}></div>
      <div className={styles.content}>
        <motion.p
          className={styles.eyebrow}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          BESPOKE
        </motion.p>
        <motion.h2
          className={styles.heading}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Custom Floral Design
        </motion.h2>
        <motion.p
          className={styles.description}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Every arrangement is crafted exclusively for you — your space, your vision, your story.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <Button variant="outlined" size="md">
            EXPLORE BESPOKE
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default BespokeBanner;
