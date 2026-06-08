import React from 'react';
import ProductCard from './ProductCard.jsx';
import styles from './FeaturedProducts.module.css';

const products = [
  { name: 'Vibrant - Vase', price: 'from €64.95', badge: 'BESTSELLER', img: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=400' },
  { name: 'Lilac Dreams - Hatbox', price: 'from €62.95', badge: 'NEW', img: 'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=400' },
  { name: 'Peony Pretty Pink - Vase', price: 'from €64.95', badge: '', img: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400' },
  { name: 'Luxury Pink Peony - Hatbox', price: 'from €62.95', badge: 'POPULAR', img: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400' },
  { name: 'Sunshine Blush - Vase', price: 'from €64.95', badge: '', img: 'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=400' },
  { name: 'Lavender Floral - Vase', price: 'from €64.95', badge: '', img: 'https://images.unsplash.com/photo-1461882191936-87f88ed8fe5d?w=400' },
  { name: 'Perfect White - Hatbox', price: 'from €62.95', badge: '', img: 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=400' },
  { name: '12 Long Stem Pink Roses - Vase', price: '€74.95', badge: 'GIFT', img: 'https://images.unsplash.com/photo-1548460218-ac67b124fe54?w=400' },
];

const FeaturedProducts = () => (
  <section className={styles.section}>
    <div className="container">
      <div className={styles.header}>
        <p style={{ textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-accent)', fontSize: '0.85rem', margin: 0 }}>
          What&apos;s New
        </p>
        <h2>Shop our newest floral designs</h2>
      </div>
      <div className={styles.grid}>
        {products.map((product, i) => (
          <ProductCard key={product.name || product._id} product={product} index={i} />
        ))}
      </div>
    </div>
  </section>
);

export default FeaturedProducts;
