import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import styles from './CartDrawer.module.css';
import { Button } from '../ui';

export const CartDrawer = ({ isOpen = false, onClose = () => {} }) => {
  const [items, setItems] = useState([]);

  const handleQuantityChange = (id, delta) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const handleRemoveItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.drawer}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className={styles.header}>
              <h2 className={styles.title}>YOUR CART</h2>
              <button className={styles.closeBtn} onClick={onClose}>
                <X size={24} />
              </button>
            </div>

            {/* Items */}
            <div className={styles.items}>
              {items.length === 0 ? (
                <p className={styles.empty}>Your cart is empty</p>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.id}
                    className={styles.item}
                    layout
                  >
                    <img src={item.image} alt={item.name} className={styles.image} />
                    <div className={styles.info}>
                      <h3 className={styles.itemName}>{item.name}</h3>
                      <p className={styles.price}>AED {item.price.toLocaleString()}</p>

                      {/* Quantity Stepper */}
                      <div className={styles.stepper}>
                        <button
                          className={styles.stepperBtn}
                          onClick={() => handleQuantityChange(item.id, -1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className={styles.stepperValue}>{item.quantity}</span>
                        <button
                          className={styles.stepperBtn}
                          onClick={() => handleQuantityChange(item.id, 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      className={styles.removeBtn}
                      onClick={() => handleRemoveItem(item.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className={styles.footer}>
                <div className={styles.subtotal}>
                  <span>Subtotal</span>
                  <span className={styles.subtotalValue}>
                    AED {subtotal.toLocaleString()}
                  </span>
                </div>
                <Button
                  className={styles.checkoutBtn}
                  variant="outlined"
                  fullWidth
                >
                  CHECKOUT
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CartDrawer;
