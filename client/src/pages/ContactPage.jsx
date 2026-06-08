import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import styles from './ContactPage.module.css';

const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    
    // Simulate API submission
    console.log('Contact form submitted:', { name, email, message });
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={styles.pageContainer}
    >
      <Navbar />

      <main className="container">
        <h1 className={styles.heading}>Get in Touch</h1>

        <div className={styles.layoutGrid}>
          {/* Left: Contact Info */}
          <section className={styles.infoColumn}>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>WhatsApp Support</span>
              <p className={styles.infoValue}>
                <a href="https://wa.me/971501234567" target="_blank" rel="noopener noreferrer" className={styles.infoLink}>
                  +971 50 123 4567
                </a>
              </p>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Email Atelier</span>
              <p className={styles.infoValue}>
                <a href="mailto:hello@inbloom.ae" className={styles.infoLink}>
                  hello@inbloom.ae
                </a>
              </p>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Main Boutique Address</span>
              <p className={styles.infoValue}>
                Showroom 4, Al Serkal Avenue,<br />
                Al Quoz 1, Dubai, UAE
              </p>
            </div>
            
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Boutique Hours</span>
              <p className={styles.infoValue}>
                Daily: 9:00 AM – 6:00 PM
              </p>
            </div>
          </section>

          {/* Right: Contact Form */}
          <section className={styles.formColumn}>
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ border: '1px solid var(--color-gold)', padding: '24px', textAlign: 'center' }}
              >
                <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.5rem', marginBottom: '12px' }}>
                  Thank you for writing to us
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', margin: 0 }}>
                  Our atelier concierge will respond to your request within 24 hours.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.form}>
                {/* Name */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Your Name</label>
                  <input
                    type="text"
                    required
                    className={styles.input}
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                {/* Email */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Email Address</label>
                  <input
                    type="email"
                    required
                    className={styles.input}
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                {/* Message */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Message</label>
                  <textarea
                    required
                    className={`${styles.input} ${styles.textarea}`}
                    placeholder="Describe your request or custom arrangement details..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <button type="submit" className={styles.submitBtn}>
                  Send Message
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </motion.div>
  );
};

export default ContactPage;
