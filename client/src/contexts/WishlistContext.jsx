import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios.js';
import { useAuth } from './AuthContext.jsx';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchWishlist = async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const response = await api.get('/wishlist');
      setItems(response.data); // list of items, populated with product details
    } catch (err) {
      console.error('Failed to load wishlist', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [isAuthenticated]);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) return;
    
    // Optimistic UI updates
    const isAlreadyWishlisted = items.some(
      (item) => item.product?._id === productId || item.product?.id === productId
    );

    // Save previous state for rollback
    const previousItems = [...items];

    if (isAlreadyWishlisted) {
      setItems((prev) =>
        prev.filter(
          (item) => item.product?._id !== productId && item.product?.id !== productId
        )
      );
    } else {
      // Temporarily add a dummy object for visual feedback
      setItems((prev) => [...prev, { product: { _id: productId } }]);
    }

    try {
      const response = await api.post('/wishlist', { productId });
      // The endpoint returns { wishlisted: boolean } or similar, let's sync up by calling fetch
      await fetchWishlist();
    } catch (err) {
      // Rollback on error
      console.error('Failed to toggle wishlist', err);
      setItems(previousItems);
    }
  };

  const isWishlisted = (productId) => {
    return items.some(
      (item) => item.product?._id === productId || item.product?.id === productId
    );
  };

  const removeItem = async (productId) => {
    if (!isAuthenticated) return;
    
    setItems((prev) =>
      prev.filter((item) => item._id !== productId)
    );

    try {
      await api.post('/wishlist', { productId });
      await fetchWishlist();
    } catch (err) {
      console.error('Failed to remove from wishlist', err);
      await fetchWishlist();
    }
  };

  const value = {
    items,
    loading,
    toggleWishlist,
    isWishlisted,
    removeItem,
    refreshWishlist: fetchWishlist,
    isOpen,
    setIsOpen,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
