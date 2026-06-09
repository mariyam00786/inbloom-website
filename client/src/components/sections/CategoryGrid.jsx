import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './CategoryGrid.module.css';

const categories = [
  {
    name: 'Flower Boxes',
    desc: 'Timeless gifts wrapped in elegance',
    img: '/assets/media__1780936001098.jpg',
    size: 'wide',
  },
  {
    name: 'Signature Collection',
    desc: 'Premium preserved arrangements for elevated gifts',
    img: '/assets/media__1780936450379.jpg',
    size: 'narrow',
  },
  {
    name: 'Interior Vases',
    desc: 'Elegant arrangements for refined interiors',
    img: '/assets/media__1780936627037.jpg',
    size: 'narrow',
  },
  {
    name: 'Wedding Flowers',
    desc: 'Timeless preserved flowers for your special day',
    img: '/assets/media__1780936800952.jpg',
    size: 'wide',
  },
  {
    name: 'Seasonal Collections',
    desc: 'Limited-edition designs inspired by each season',
    img: '/assets/media__1780937249654.jpg',
    size: 'narrow',
  },
  {
    name: 'Gift Sets',
    desc: 'Beautiful preserved flower gifts for every occasion',
    img: '/assets/media__1780937428122.jpg',
    size: 'narrow',
  },
  {
    name: 'Yacht & Aviation',
    desc: 'Luxury preserved florals for on-the-move elegance',
    img: '/assets/media__1780937898236.jpg',
    size: 'narrow',
  },
  {
    name: 'B2B Solutions',
    desc: 'Maintenance-free florals for hotels and offices',
    img: '/assets/media__1780939180373.jpg',
    size: 'narrow',
  },
  {
    name: 'Bespoke Floral Design',
    desc: 'Custom arrangements around your space and vision',
    img: '/assets/media__1780939602209.jpg',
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
