import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useScroll, useMotionValueEvent } from 'framer-motion';
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext.jsx';
import styles from './Navbar.module.css';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Flowers', to: '/flowers', dropdown: true },
  { label: 'Sale', to: '/sale' },
  { label: 'Bespoke', to: '/bespoke' },
  { label: 'Gift Card', to: '/gift-card' },
  { label: 'About Us', to: '/about' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

const dropdownItems = [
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

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { setIsOpen, count } = useCart();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 50);
  });

  return (
    <>
      <motion.header
        className={styles.navbar}
        animate={scrolled ? { backgroundColor: 'rgba(253, 250, 247, 0.96)' } : { backgroundColor: 'transparent' }}
        transition={{ duration: 0.3 }}
      >
        {/* Desktop Navbar */}
        <div className={styles.desktopNav}>
          {/* Top Row - Left Section */}
          <div className={styles.topLeft}>
            <div className={styles.currencySelector}>
              <span>AED / USD</span>
            </div>
            <button className={styles.iconButton} aria-label="Search">
              <Search size={18} strokeWidth={1} />
            </button>
          </div>

          {/* Logo - Center */}
          <Link to="/" className={styles.logo}>
            IN BLOOM
          </Link>

          {/* Top Right - Icons */}
          <div className={styles.topRight}>
            <button className={styles.iconButton} aria-label="Login">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
            <button className={styles.iconButton} aria-label="Wishlist">
              <Heart size={18} strokeWidth={1} />
              <span className={styles.badge}>3</span>
            </button>
            <button
              className={styles.iconButton}
              onClick={() => setIsOpen(true)}
              aria-label="Shopping cart"
            >
              <ShoppingBag size={18} strokeWidth={1} />
              {count > 0 && <span className={styles.badge}>{count}</span>}
            </button>
          </div>
        </div>

        {/* Nav Links - Below Logo */}
        <nav className={styles.navLinks}>
          {navLinks.map((link) => (
            <div key={link.label} className={styles.navItem}>
              <Link
                to={link.to}
                className={link.label === 'Sale' ? styles.saleLink : styles.navLink}
                onMouseEnter={() => link.dropdown && setDropdownOpen(true)}
                onMouseLeave={() => link.dropdown && setDropdownOpen(false)}
              >
                {link.label}
                {link.dropdown && <span> ▾</span>}
              </Link>

              {link.dropdown && (
                <motion.div
                  className={styles.dropdown}
                  initial={{ opacity: 0, y: -10 }}
                  animate={dropdownOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  {dropdownItems.map((item) => (
                    <Link key={item} to={`/flowers/${item.toLowerCase()}`} className={styles.dropdownLink}>
                      {item}
                    </Link>
                  ))}
                </motion.div>
              )}
            </div>
          ))}
        </nav>

        {/* Border on scroll */}
        {scrolled && <div className={styles.navBorder}></div>}
      </motion.header>

      {/* Mobile Navigation */}
      <div className={styles.mobileNav}>
        <button
          className={styles.mobileMenuBtn}
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Menu"
        >
          <Menu size={24} strokeWidth={1} />
        </button>
        <Link to="/" className={styles.mobileLogo}>
          IN BLOOM
        </Link>
        <div className={styles.mobileIcons}>
          <button
            onClick={() => setIsOpen(true)}
            className={styles.iconButton}
            aria-label="Cart"
          >
            <ShoppingBag size={20} strokeWidth={1} />
            {count > 0 && <span className={styles.badge}>{count}</span>}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className={styles.mobileDrawerOverlay}
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <motion.div
            className={styles.mobileDrawer}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3 }}
          >
            <button
              className={styles.closeBtn}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close"
            >
              <X size={24} strokeWidth={1} />
            </button>
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className={styles.mobileNavLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </motion.div>
        </>
      )}

    </>
  );
};

export default Navbar;
