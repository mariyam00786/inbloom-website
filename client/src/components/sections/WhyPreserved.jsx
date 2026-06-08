import React from 'react';
import { motion } from 'framer-motion';
import styles from './WhyPreserved.module.css';

const features = [
  {
    number: '01',
    title: 'Lasts Over a Year',
    description:
      'Bio-preserved in their natural state, our flowers require no water, no sunlight, and no maintenance.',
  },
  {
    number: '02',
    title: 'Eco-Conscious Beauty',
    description:
      'Our preservation process extends the life of real flowers, reducing waste and supporting sustainability.',
  },
  {
    number: '03',
    title: 'Always in Bloom',
    description:
      'Every arrangement looks freshly cut, forever — the perfect gift that keeps giving.',
  },
];

const WhyPreserved = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <motion.h2
          className={styles.title}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          Why Preserved Flowers?
        </motion.h2>

        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          {features.map((feature) => (
            <motion.div key={feature.number} className={styles.column} variants={itemVariants}>
              <div className={styles.topBorder}></div>
              <div className={styles.number}>{feature.number}</div>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureDesc}>{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WhyPreserved;
