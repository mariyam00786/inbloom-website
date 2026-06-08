import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import styles from './AboutPage.module.css';

const VALUES = [
  {
    number: '01',
    title: 'Artisanal Craftsmanship',
    description: 'Every arrangement is carefully handcrafted in our Dubai atelier by master floral designers, ensuring structural balance and visual harmony.',
  },
  {
    number: '02',
    title: 'Biological Preservation',
    description: 'We source the finest real roses and foliage at peak bloom, replacing their sap with a natural, bio-degradable mixture that keeps them soft and vibrant for over a year.',
  },
  {
    number: '03',
    title: 'Sustainably Elegant',
    description: 'By extending the lifespan of real florals, we significantly reduce carbon footprint, import waste, and water usage, proving that luxury and sustainability can coexist.',
  },
];

const AboutPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={styles.pageContainer}
    >
      <Navbar />

      {/* Hero Section */}
      <section className={styles.hero}>
        <img
          src="https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=1600&q=90"
          alt="Luxury flowers workspace"
          className={styles.heroBg}
        />
        <div className={styles.overlay} />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>IN BLOOM ATELIER</p>
          <h1 className={styles.heroTitle}>Our Story</h1>
        </div>
      </section>

      {/* Story Section */}
      <section className={styles.storySection}>
        <div className={`container ${styles.storyContainer}`}>
          <motion.p
            className={styles.storyText}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8 }}
          >
            "We believe that beauty should not be fleeting. IN BLOOM was founded to create architectural floral masterpieces that stand the test of time — capturing nature’s peak vibrancy and preserving it to elevate daily luxury spaces forever."
          </motion.p>
        </div>
      </section>

      {/* Values Section */}
      <section className={styles.valuesSection}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Our Values</h2>
          
          <div className={styles.grid}>
            {VALUES.map((val) => (
              <div key={val.number} className={styles.valueCard}>
                <div className={styles.topBorder} />
                <div className={styles.number}>{val.number}</div>
                <h3 className={styles.valueTitle}>{val.title}</h3>
                <p className={styles.valueDesc}>{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </motion.div>
  );
};

export default AboutPage;
