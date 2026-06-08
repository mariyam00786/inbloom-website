import React, { useState } from 'react';
import styles from './EmailSignup.module.css';

const EmailSignup = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className={styles.signupSection}>
      <div className="container">
        <div className={styles.card}>
          <div>
            <p className={styles.subtitle}>Subscribe and Get 10% Off Your First Order</p>
            <p className={styles.copy}>Sign up for exclusive offers & updates</p>
          </div>
          <form onSubmit={handleSubmit} className={styles.form}>            
            <label htmlFor="email" className={styles.label}>Email address</label>
            <div className={styles.inputRow}>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
              <button type="submit" className={styles.button}>
                Sign Up
              </button>
            </div>
            {submitted && <p className={styles.thanks}>Thanks for subscribing!</p>}
          </form>
        </div>
      </div>
    </section>
  );
};

export default EmailSignup;
