import React from 'react';
import { motion } from 'framer-motion';
import { Instagram } from '../ui';
import styles from './InstagramGrid.module.css';


const images = [
  'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=400&h=400&fit=crop&q=85',
  'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=400&h=400&fit=crop&q=85',
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&h=400&fit=crop&q=85',
  'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400&h=400&fit=crop&q=85',
  'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=400&h=400&fit=crop&q=85',
  'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=400&h=400&fit=crop&q=85',
];

const InstagramGrid = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5 },
    },
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>@inbloom.ae</h2>
        <p className={styles.subtitle}>Follow us for daily floral inspiration</p>
      </div>

      <motion.div
        className={styles.grid}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        {images.map((img, idx) => (
          <motion.div key={idx} className={styles.imageWrapper} variants={itemVariants}>
            <img src={img} alt={`Instagram post ${idx + 1}`} />
            <div className={styles.overlay}>
              <Instagram size={32} strokeWidth={1} />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};

export default InstagramGrid;
