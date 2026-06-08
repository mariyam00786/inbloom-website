import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { Menu, X, Search, Heart, ShoppingCart } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useAuth } from '../../contexts/AuthContext';

const NAV_LINKS = [
  { label: 'Complete Range', href: '/catalog' },
  { label: 'Birthday Flowers', href: '/catalog?occasion=birthday' },
  { label: 'Hatbox Collections', href: '/catalog?collection=hatbox' },
  { label: 'Special Offers', href: '/catalog?offer=true' },
];

const DROPDOWN_LINKS = [
  {
    label: 'Shop by Occasion',
    items: ['Birthday', 'Anniversary', 'New Baby', 'Get Well', 'Romance', 'Sympathy'],
  },
  {
    label: 'Shop by Price',
    items: ['Under €60', '€60 - €80', '€80 - €120', 'Over €120'],
  },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        {/* Desktop Navbar */}
        <nav className="hidden lg:block">
          <div className="container py-4 flex items-center justify-between">
            <Link to="/" className="display-font italic text-2xl font-bold">
              rose&ivy
            </Link>

            <div className="flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="text-sm font-medium transition-colors hover:text-accent relative group"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-accent group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <button className="p-2 hover:text-accent transition-colors">
                <Search size={20} />
              </button>

              <Link to="/wishlist" className="relative p-2 hover:text-accent transition-colors">
                <Heart size={20} />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-background text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              <button onClick={() => setCartOpen(true)} className="relative p-2 hover:text-accent transition-colors">
                <ShoppingCart size={20} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-background text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {itemCount}
                  </span>
                )}
              </button>

              {isAuthenticated ? (
                <Link to="/profile" className="text-sm font-medium hover:text-accent">
                  {user?.name || 'Account'}
                </Link>
              ) : (
                <Link to="/login" className="text-sm font-medium hover:text-accent">
                  Login
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Mobile Navbar */}
        <div className="lg:hidden container py-4 flex items-center justify-between">
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button className="p-2 hover:text-accent">
                <Menu size={24} />
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <AnimatePresence>
                {mobileOpen && (
                  <>
                    {/* Overlay */}
                    <motion.div
                      className="fixed inset-0 bg-black/50 z-40"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setMobileOpen(false)}
                    />

                    {/* Drawer */}
                    <motion.div
                      className="fixed left-0 top-0 h-full w-3/4 max-w-sm bg-background z-50 flex flex-col"
                      initial={{ x: '-100%' }}
                      animate={{ x: 0 }}
                      exit={{ x: '-100%' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                      <div className="p-6 border-b border-border flex items-center justify-between">
                        <span className="display-font italic text-lg font-bold">rose&ivy</span>
                        <Dialog.Close asChild>
                          <button className="p-2 hover:text-accent">
                            <X size={20} />
                          </button>
                        </Dialog.Close>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* Main links */}
                        <div className="space-y-3">
                          {NAV_LINKS.map((link) => (
                            <Link
                              key={link.href}
                              to={link.href}
                              onClick={() => setMobileOpen(false)}
                              className="block text-sm font-medium hover:text-accent transition-colors"
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>

                        {/* Dropdown links */}
                        {DROPDOWN_LINKS.map((group) => (
                          <div key={group.label}>
                            <h3 className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                              {group.label}
                            </h3>
                            <div className="space-y-2">
                              {group.items.map((item) => (
                                <Link
                                  key={item}
                                  to={`/catalog?query=${encodeURIComponent(item)}`}
                                  onClick={() => setMobileOpen(false)}
                                  className="block text-sm text-muted-foreground hover:text-accent transition-colors"
                                >
                                  {item}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer section */}
                      {!isAuthenticated && (
                        <div className="p-6 border-t border-border">
                          <Link to="/login" className="block text-center py-2 bg-foreground text-background font-semibold rounded-lg hover:opacity-90">
                            Sign In
                          </Link>
                        </div>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </Dialog.Portal>
          </Dialog.Root>

          <Link to="/" className="display-font italic text-lg font-bold">
            rose&ivy
          </Link>

          <div className="flex items-center gap-4">
            <button onClick={() => setCartOpen(true)} className="relative p-2 hover:text-accent">
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-background text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold text-[10px]">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;
