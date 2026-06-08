import React from 'react';
import styles from './OccasionGrid.module.css';

const occasions = [
  { label: 'Birthday', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300' },
  { label: 'Anniversary', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300' },
  { label: 'New Baby', image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300' },
  { label: 'Get Well', image: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=300' },
  { label: 'Romance', image: 'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=300' },
  { label: 'Sympathy', image: 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=300' },
  { label: 'New Home', image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=300' },
  { label: 'Graduation', image: 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=300' },
];

const OccasionGrid = () => (
  <section className={styles.section}>
    <div className="container">
      <div className={styles.headingGroup}>
        <h2>Shop by Occasion</h2>
      </div>
      <div className={styles.grid}>
        {occasions.map((occasion) => (
          <article key={occasion.label} className={styles.tile}>
            <div className={styles.imageWrapper} style={{ backgroundImage: `url(${occasion.image})` }} />
            <span className={styles.label}>{occasion.label}</span>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default OccasionGrid;
