import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Share2, Mail } from 'lucide-react';

const FOOTER_SECTIONS = [
  {
    title: 'Shop',
    links: [
      { label: 'Complete Range', href: '/catalog' },
      { label: 'Birthday Flowers', href: '/catalog?occasion=birthday' },
      { label: 'Hatbox Collections', href: '/catalog?collection=hatbox' },
      { label: 'Special Offers', href: '/catalog?offer=true' },
    ],
  },
  {
    title: 'Customer Service',
    links: [
      { label: 'Contact Us', href: '/contact' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Track Order', href: '/orders' },
      { label: 'Returns', href: '/returns' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Accessibility', href: '/accessibility' },
    ],
  },
];

const SOCIAL_LINKS = [
  { icon: Heart, href: '#', label: 'Favorites' },
  { icon: Share2, href: '#', label: 'Share' },
  { icon: Mail, href: '#', label: 'Contact' },
];

export function Footer() {
  return (
    <footer style={{ backgroundColor: '#F2EBE4', color: '#7A5C50' }} className="relative overflow-hidden">
      {/* Top gradient border */}
      <div
        className="h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent"
        style={{
          boxShadow: '0 0 20px rgba(201, 169, 110, 0.8)',
        }}
      />

      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Link to="/" style={{ color: '#D4899A' }} className="display-font italic text-3xl font-bold block mb-4">
              rose&ivy
            </Link>
            <p style={{ color: '#7A5C50' }} className="text-sm">
              Premium fresh flowers delivered with love, video approval, and same-day delivery across all counties.
            </p>

            {/* Social Icons */}
            <div className="flex gap-4 mt-6">
              {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full border border-accent/30 flex items-center justify-center hover:border-accent transition-all"
                  whileHover={{
                    boxShadow: '0 0 12px rgba(201, 169, 110, 0.6)',
                    borderColor: '#C9A96E',
                  }}
                  style={{ color: '#7A5C50' }}
                >
                  <Icon size={18} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Links */}
          {FOOTER_SECTIONS.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <h3 style={{ color: '#D4899A' }} className="font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      style={{ color: '#7A5C50' }}
                      className="hover:text-accent transition-colors text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent mb-8" />

        {/* Bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row justify-between items-center gap-6"
        >
          <p style={{ color: '#7A5C50' }} className="text-sm">
            © 2024 rose&ivy. All rights reserved. | 🇮🇪 Proudly serving Ireland
          </p>

          {/* Payment icons */}
          <div className="flex items-center gap-4">
            <div className="w-8 h-5 bg-gradient-to-br from-blue-600 to-blue-700 rounded flex items-center justify-center text-[10px] text-white font-bold">
              VISA
            </div>
            <div className="w-8 h-5 bg-gradient-to-br from-red-600 to-orange-600 rounded flex items-center justify-center text-[10px] text-white font-bold">
              MC
            </div>
            <div className="w-8 h-5 bg-gradient-to-br from-amber-400 to-amber-600 rounded flex items-center justify-center text-[10px] text-white font-bold">
              AMEX
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

export default Footer;
