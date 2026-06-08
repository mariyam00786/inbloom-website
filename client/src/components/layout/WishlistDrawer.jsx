import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCart } from '../../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export function WishlistDrawer() {
  const { items, isOpen, setIsOpen, removeItem } = useWishlist();
  const { addItem: addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = async (item) => {
    try {
      await addToCart(item._id, 1);
    } catch (err) {
      console.error('Failed to add to cart', err);
    }
  };

  const formatPrice = (value) =>
    new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
    }).format(value || 0);

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Overlay */}
              <motion.div
                className="fixed inset-0 bg-black/50 z-40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
              />

              {/* Drawer */}
              <motion.div
                className="fixed right-0 top-0 h-full w-full max-w-md bg-background shadow-2xl z-50 flex flex-col"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                {/* Header */}
                <div className="p-6 border-b border-border flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Wishlist</h2>
                  <Dialog.Close asChild>
                    <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                      <X size={20} />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <p className="text-muted-foreground mb-4">Your wishlist is empty</p>
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          navigate('/catalog');
                        }}
                        className="text-accent font-semibold hover:text-accent-dark transition-colors"
                      >
                        Explore Flowers →
                      </button>
                    </div>
                  ) : (
                    items.map((item) => (
                      <motion.div
                        key={item._id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        className="flex gap-4 p-4 bg-muted rounded-lg"
                      >
                        {/* Image */}
                        <div
                          className="w-20 h-20 rounded-lg bg-cover bg-center flex-shrink-0"
                          style={{
                            backgroundImage: `url(${
                              item.images?.[0] ||
                              item.img ||
                              'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=200'
                            })`,
                          }}
                        />

                        {/* Details */}
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm mb-1">{item.name}</h3>
                          <p className="text-xs text-muted-foreground mb-3">
                            {formatPrice(item.price || 0)}
                          </p>

                          {/* Actions */}
                          <div className="flex items-center gap-2">
                            <motion.button
                              onClick={() => handleAddToCart(item)}
                              className="flex-1 bg-accent text-foreground py-1.5 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1 hover:opacity-90 transition-opacity"
                              whileTap={{ scale: 0.95 }}
                            >
                              <ShoppingCart size={12} />
                              Add
                            </motion.button>
                            <button
                              onClick={() => removeItem(item._id)}
                              className="p-1.5 hover:bg-red-100 text-red-600 rounded transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Bottom CTA */}
                {items.length > 0 && (
                  <div className="p-6 border-t border-border">
                    <motion.button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/catalog');
                      }}
                      className="w-full bg-accent/10 border border-accent text-accent py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-accent/20 transition-colors"
                      whileTap={{ scale: 0.95 }}
                    >
                      Continue Shopping
                      <ArrowRight size={18} />
                    </motion.button>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default WishlistDrawer;
