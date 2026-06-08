import React from 'react';
import { motion } from 'framer-motion';
import styles from './Testimonials.module.css';

const TESTIMONIALS = [
  { quote: 'The most beautiful preserved roses I have ever seen. They still look fresh six months later.', author: 'Layla A.', city: 'Dubai, UAE', stars: 5 },
  { quote: 'Ordered a bespoke arrangement for our penthouse. IN BLOOM exceeded every expectation.', author: 'James M.', city: 'Abu Dhabi, UAE', stars: 5 },
  { quote: 'Perfect wedding flowers — they lasted as a memory piece long after our special day.', author: 'Sara K.', city: 'Sharjah, UAE', stars: 5 },
];

export const Testimonials = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.title}>What Our Clients Say</h2>

        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {TESTIMONIALS.map((testimonial, idx) => (
            <motion.div key={idx} className={styles.card} variants={itemVariants}>
              <p className={styles.quoteMark}>"</p>
              <p className={styles.quote}>{testimonial.quote}</p>
              <p className={styles.author}>{testimonial.author}</p>
              <p className={styles.city}>{testimonial.city}</p>
              <div className={styles.stars}>{'★'.repeat(testimonial.stars)}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
