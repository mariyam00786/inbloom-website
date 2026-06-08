import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './CategoryGrid.module.css';

const categories = [
  {
    name: 'Flower Boxes',
    desc: 'Timeless gifts wrapped in elegance',
    img: 'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=800&q=85',
    size: 'wide',
  },
  {
    name: 'Signature Collection',
    desc: 'Premium preserved arrangements for elevated gifts',
    img: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=600&q=85',
    size: 'narrow',
  },
  {
    name: 'Interior Vases',
    desc: 'Elegant arrangements for refined interiors',
    img: 'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=600&q=85',
    size: 'narrow',
  },
  {
    name: 'Wedding Flowers',
    desc: 'Timeless preserved flowers for your special day',
    img: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=85',
    size: 'wide',
  },
  {
    name: 'Seasonal Collections',
    desc: 'Limited-edition designs inspired by each season',
    img: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600&q=85',
    size: 'narrow',
  },
  {
    name: 'Gift Sets',
    desc: 'Beautiful preserved flower gifts for every occasion',
    img: 'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=600&q=85',
    size: 'narrow',
  },
  {
    name: 'Yacht & Aviation',
    desc: 'Luxury preserved florals for on-the-move elegance',
    img: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=600&q=85',
    size: 'narrow',
  },
  {
    name: 'B2B Solutions',
    desc: 'Maintenance-free florals for hotels and offices',
    img: 'https://images.unsplash.com/photo-1461882191936-87f88ed8fe5d?w=600&q=85',
    size: 'narrow',
  },
  {
    name: 'Bespoke Floral Design',
    desc: 'Custom arrangements around your space and vision',
    img: 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=800&q=85',
    size: 'wide',
  },
];

const CategoryGrid = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          {categories.map((category) => (
            <motion.div
              key={category.name}
              className={`${styles.tile} ${styles[category.size]}`}
              variants={itemVariants}
            >
              <div className={styles.background} style={{ backgroundImage: `url(${category.img})` }} />
              <div className={styles.overlay}></div>
              <div className={styles.content}>
                <h3 className={styles.title}>{category.name}</h3>
                <p className={styles.desc}>{category.desc}</p>
                <Link to={`/flowers/${category.name.toLowerCase()}`} className={styles.link}>
                  EXPLORE <span className={styles.arrow}>→</span>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default CategoryGrid;
