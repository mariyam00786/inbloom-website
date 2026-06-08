import React from 'react';
import styles from './TrustBanner.module.css';

const trustItems = [
  { icon: '🌸', title: 'Hand-Tied & Beautifully Wrapped Bouquets', description: 'Each arrangement is finished with premium ribbon and care.' },
  { icon: '🚚', title: 'Same-Day Delivery — Order before 4pm', description: 'Fast local delivery across Ireland for last-minute gifting.' },
  { icon: '📍', title: 'Delivered to All Counties in Ireland', description: 'We deliver to every county with trackable service.' },
  { icon: '🔒', title: 'Secure Payments & Superb Customer Service', description: 'Trusted checkout with friendly support for every order.' },
];

const TrustBanner = () => (
  <section className={styles.trustSection}>
    <div className="container">
      <div className={styles.grid}>
        {trustItems.map((item) => (
          <div key={item.title} className={styles.card}>
            <span className={styles.icon}>{item.icon}</span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustBanner;
