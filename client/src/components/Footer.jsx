import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Linkedin } from './ui';
import styles from './Footer.module.css';


const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* 4-Column Layout */}
        <div className={styles.grid}>
          {/* Column 1: Logo & About */}
          <div className={styles.column}>
            <h2 className={styles.logo}>IN BLOOM</h2>
            <p className={styles.tagline}>Eternal Flowers Boutique</p>
            <p className={styles.description}>
              Experience luxury preserved flowers crafted exclusively for those who appreciate
              lasting beauty. Every arrangement is a masterpiece, designed to transcend time.
            </p>
            <div className={styles.socialIcons}>
              <a href="#instagram" aria-label="Instagram" className={styles.socialLink}>
                <Instagram size={18} strokeWidth={1} />
              </a>
              <a href="#facebook" aria-label="Facebook" className={styles.socialLink}>
                <Facebook size={18} strokeWidth={1} />
              </a>
              <a href="#tiktok" aria-label="TikTok" className={styles.socialLink}>
                <Linkedin size={18} strokeWidth={1} />
              </a>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>SHOP</h3>
            <ul className={styles.linkList}>
              <li>
                <Link to="/flowers">Flower Boxes</Link>
              </li>
              <li>
                <Link to="/flowers/signature">Signature Boxes</Link>
              </li>
              <li>
                <Link to="/flowers/vases">Interior Vase Bouquets</Link>
              </li>
              <li>
                <Link to="/flowers/statement">Interior Statement Pieces</Link>
              </li>
              <li>
                <Link to="/flowers/wedding">Wedding Flowers</Link>
              </li>
              <li>
                <Link to="/flowers/gifts">Gifts</Link>
              </li>
              <li>
                <Link to="/sale">Sale</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Information */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>INFORMATION</h3>
            <ul className={styles.linkList}>
              <li>
                <Link to="/about">About</Link>
              </li>
              <li>
                <Link to="/faq">FAQ</Link>
              </li>
              <li>
                <Link to="/care">Flower Care</Link>
              </li>
              <li>
                <Link to="/preserved">What Are Preserved Flowers</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
              <li>
                <Link to="/bespoke">Bespoke</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>CONTACT</h3>
            <ul className={styles.linkList}>
              <li>
                <a href="mailto:hello@inbloom.ae">hello@inbloom.ae</a>
              </li>
              <li>
                <a href="tel:+971123456789">+971 123 456 789</a>
              </li>
              <li>
                <p style={{ margin: 0 }}>Dubai, UAE</p>
              </li>
              <li>
                <a href="https://wa.me/971123456789">WhatsApp Support</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            © 2026 IN BLOOM. All Rights Reserved.
          </p>
          <div className={styles.paymentIcons}>
            <span>Visa</span>
            <span>Mastercard</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
