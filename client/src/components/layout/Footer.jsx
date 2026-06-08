import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Share2, Mail } from 'lucide-react';
import styles from './Footer.module.css';

const FOOTER_SECTIONS = {
  shop: {
    title: 'Shop',
    links: [
      { label: 'Flower Boxes', path: '/flowers?type=boxes' },
      { label: 'Signature Collection', path: '/flowers?type=signature' },
      { label: 'Interior Vase Bouquets', path: '/flowers?type=vases' },
      { label: 'Wedding Flowers', path: '/flowers?type=wedding' },
      { label: 'Gifts', path: '/flowers?type=gifts' },
      { label: 'Seasonal Collections', path: '/flowers?type=seasonal' },
    ],
  },
  info: {
    title: 'Information',
    links: [
      { label: 'About Us', path: '/about' },
      { label: 'FAQ', path: '/faq' },
      { label: 'Flower Care', path: '/care' },
      { label: 'What Are Preserved Flowers?', path: '/preserved' },
      { label: 'Contact', path: '/contact' },
      { label: 'Bespoke Design', path: '/bespoke' },
    ],
  },
  contact: {
    title: 'Contact',
    info: [
      { label: 'Email', value: 'hello@inbloom.ae' },
      { label: 'Phone', value: '+971 4 XXX XXXX' },
      { label: 'Address', value: 'Dubai, UAE' },
      { label: 'WhatsApp', value: '+971 50 XXX XXXX' },
    ],
  },
};

export const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Column 1: Logo & About */}
        <div className={styles.column}>
          <h3 className={styles.logo}>IN BLOOM</h3>
          <p className={styles.tagline}>Eternal Flowers Boutique</p>
          <p className={styles.description}>
            Bio-preserved flowers crafted exclusively for luxury moments. Lasting beauty, lasting memories.
          </p>
          <div className={styles.socials}>
            <a href="#" className={styles.socialIcon} aria-label="Instagram">
              <Heart size={18} />
            </a>
            <a href="#" className={styles.socialIcon} aria-label="Share">
              <Share2 size={18} />
            </a>
            <a href="#" className={styles.socialIcon} aria-label="Contact">
              <Mail size={18} />
            </a>
          </div>
        </div>

        {/* Column 2: Shop */}
        <div className={styles.column}>
          <h4 className={styles.columnTitle}>{FOOTER_SECTIONS.shop.title}</h4>
          <ul className={styles.linkList}>
            {FOOTER_SECTIONS.shop.links.map((link) => (
              <li key={link.label}>
                <Link to={link.path} className={styles.link}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Information */}
        <div className={styles.column}>
          <h4 className={styles.columnTitle}>{FOOTER_SECTIONS.info.title}</h4>
          <ul className={styles.linkList}>
            {FOOTER_SECTIONS.info.links.map((link) => (
              <li key={link.label}>
                <Link to={link.path} className={styles.link}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Contact */}
        <div className={styles.column}>
          <h4 className={styles.columnTitle}>{FOOTER_SECTIONS.contact.title}</h4>
          <ul className={styles.linkList}>
            {FOOTER_SECTIONS.contact.info.map((item) => (
              <li key={item.label} className={styles.contactItem}>
                <span className={styles.contactLabel}>{item.label}</span>
                <span className={styles.contactValue}>{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className={styles.bottom}>
        <div className={styles.bottomContainer}>
          <p className={styles.copyright}>
            © 2026 IN BLOOM. All Rights Reserved.
          </p>
          <div className={styles.payments}>
            <span>Visa</span>
            <span>Mastercard</span>
            <span>American Express</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
