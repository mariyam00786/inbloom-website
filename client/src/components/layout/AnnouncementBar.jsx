import React from 'react';
import styles from './AnnouncementBar.module.css';

export const AnnouncementBar = () => {
  return (
    <div className={styles.announceBar}>
      <p className={styles.text}>
        FREE DELIVERY ON ORDERS OVER AED 500  ✦  PRESERVED FLOWERS LASTING OVER A YEAR
      </p>
    </div>
  );
};

export default AnnouncementBar;
