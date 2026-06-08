import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Menu, X, Search } from 'lucide-react';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Flowers', path: '/flowers', dropdown: true },
  { label: 'Sale', path: '/sale' },
  { label: 'Bespoke', path: '/bespoke' },
  { label: 'Gift Card', path: '/gift-card' },
  { label: 'About Us', path: '/about' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Contact', path: '/contact' },
];

const DROPDOWN_LINKS = [
  'Flower Boxes',
  'Signature Boxes',
  'Interior Vase Bouquets',
  'Interior Statement Pieces',
  'Yacht & Aviation',
  'Seasonal Collections',
  'Wedding Flowers',
  'B2B Solutions',
  'Gifts',
];

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currency, setCurrency] = useState('AED');
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  return (
    <>
      {/* Announcement Bar - separate component would go here */}

      {/* Main Navbar */}
      <nav
        className={`${styles.navbar} ${
          isScrolled ? styles.scrolled : ''
        }`}
      >
        <div className={styles.container}>
          {/* Left: Currency + Search */}
          <div className={styles.left}>
            <div className={styles.currencySelector}>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={styles.select}
              >
                <option>AED</option>
                <option>USD</option>
              </select>
            </div>
            <button className={styles.iconBtn}>
              <Search size={18} />
            </button>
          </div>

          {/* Center: Logo */}
          <Link to="/" className={styles.logo}>
            IN BLOOM
          </Link>

          {/* Right: Icons */}
          <div className={styles.right}>
            <Link to="/login" className={styles.iconBtn}>
              <span className={styles.userIcon}>👤</span>
            </Link>
            <Link to="/wishlist" className={styles.iconBtn}>
              <Heart size={18} />
              <span className={styles.badge}>0</span>
            </Link>
            <button className={styles.iconBtn}>
              <ShoppingCart size={18} />
              <span className={styles.badge}>0</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className={styles.mobileToggle}
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Desktop Nav Links */}
        <div className={styles.navLinks}>
          {NAV_LINKS.map((link) => (
            <div key={link.label} className={styles.navItem}>
              <Link
                to={link.path}
                className={`${styles.navLink} ${
                  link.label === 'Sale' ? styles.sale : ''
                }`}
              >
                {link.label}
                {link.dropdown && <span className={styles.dropdown}>▾</span>}
              </Link>

              {/* Dropdown Menu */}
              {link.dropdown && (
                <motion.div
                  className={styles.dropdownMenu}
                  initial={{ opacity: 0, y: -10 }}
                  whileHover={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {DROPDOWN_LINKS.map((item) => (
                    <Link key={item} to={`/flowers?category=${item}`} className={styles.dropdownItem}>
                      {item}
                    </Link>
                  ))}
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ duration: 0.3 }}
          >
            <button
              className={styles.closeBtn}
              onClick={() => setIsMobileOpen(false)}
            >
              <X size={28} />
            </button>

            <div className={styles.mobileLinks}>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`${styles.mobileNavLink} ${
                    link.label === 'Sale' ? styles.sale : ''
                  }`}
                  onClick={() => setIsMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className={styles.mobileDivider} />
              {DROPDOWN_LINKS.map((item) => (
                <Link
                  key={item}
                  to={`/flowers?category=${item}`}
                  className={styles.mobileSubLink}
                  onClick={() => setIsMobileOpen(false)}
                >
                  {item}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className={styles.mobileOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
