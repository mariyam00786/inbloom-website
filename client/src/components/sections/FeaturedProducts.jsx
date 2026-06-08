import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart } from 'lucide-react';
import { BentoGrid, BentoGridItem } from '../ui';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';

const FEATURED_PRODUCTS = [
  {
    id: 1,
    name: 'Vibrant Vase Collection',
    price: 'from €64.95',
    badge: 'FEATURED',
    image: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=600',
    featured: true,
  },
  {
    id: 2,
    name: 'Lilac Dreams Hatbox',
    price: 'from €62.95',
    badge: 'NEW',
    image: 'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=400',
  },
  {
    id: 3,
    name: 'Peony Pretty Pink',
    price: 'from €64.95',
    badge: 'POPULAR',
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400',
  },
  {
    id: 4,
    name: 'Luxury Pink Peony Hatbox',
    price: 'from €62.95',
    badge: '',
    image: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400',
  },
  {
    id: 5,
    name: 'Sunshine Blush Vase',
    price: 'from €64.95',
    badge: 'GIFT',
    image: 'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=400',
  },
  {
    id: 6,
    name: 'Perfect White Hatbox',
    price: 'from €62.95',
    badge: '',
    image: 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=400',
  },
  {
    id: 7,
    name: '12 Pink Roses Vase',
    price: '€74.95',
    badge: 'ROMANTIC',
    image: 'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=400',
  },
];

export function FeaturedProducts() {
  const { addItem } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const handleAddToCart = (productId, productName) => {
    addItem(productId, 1);
  };

  return (
    <section className="py-24 bg-background">
      <div className="container">
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">
            Handpicked Collections
          </p>
          <h2 className="display-font italic text-4xl md:text-5xl font-bold">
            Featured Arrangements
          </h2>
        </motion.div>

        <BentoGrid className="mb-12">
          {FEATURED_PRODUCTS.map((product) => (
            <BentoGridItem
              key={product.id}
              featured={product.featured}
              className="overflow-hidden"
            >
              {/* Image */}
              <div className="relative w-full h-full overflow-hidden bg-muted">
                <motion.img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.4 }}
                />

                {/* Badge */}
                {product.badge && (
                  <div className="absolute top-4 left-4 bg-accent text-foreground px-3 py-1 rounded-full text-xs font-bold">
                    {product.badge}
                  </div>
                )}

                {/* Wishlist button */}
                <motion.button
                  onClick={() => toggleWishlist(product.id)}
                  className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-accent hover:text-white transition-all"
                  whileTap={{ scale: 0.8 }}
                >
                  <Heart
                    size={20}
                    fill={isWishlisted(product.id) ? 'currentColor' : 'none'}
                    className={isWishlisted(product.id) ? 'text-red-500' : ''}
                  />
                </motion.button>

                {/* Overlay with CTA */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-end p-6">
                  <div className="w-full space-y-3 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <div>
                      <h3 className="text-white font-semibold text-lg">{product.name}</h3>
                      <p className="text-white/80 text-sm font-bold">{product.price}</p>
                    </div>
                    <motion.button
                      onClick={() => handleAddToCart(product.id, product.name)}
                      className="w-full bg-accent text-foreground py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90"
                      whileTap={{ scale: 0.95 }}
                    >
                      <ShoppingCart size={18} />
                      Add to Cart
                    </motion.button>
                  </div>
                </div>
              </div>
            </BentoGridItem>
          ))}
        </BentoGrid>

        <div className="text-center">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-8 py-4 bg-foreground text-background font-semibold rounded-lg hover:opacity-90 transition-all"
          >
            View All Collections
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ArrowRight({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export default FeaturedProducts;
