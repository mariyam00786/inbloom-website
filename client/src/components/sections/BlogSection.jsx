import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const BLOG_POSTS = [
  {
    id: 1,
    title: 'How to Keep Flowers Fresh Longer',
    excerpt: 'Learn the secrets our florists use to keep your bouquets looking beautiful for days.',
    image: 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=500&h=300&fit=crop',
    date: 'March 15, 2024',
    slug: 'keep-flowers-fresh',
  },
  {
    id: 2,
    title: 'The Language of Flowers: What Each Bloom Means',
    excerpt: 'Discover the hidden meanings behind different flowers and how to express yourself.',
    image: 'https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=500&h=300&fit=crop',
    date: 'March 10, 2024',
    slug: 'language-of-flowers',
  },
  {
    id: 3,
    title: 'Seasonal Flowers: What\'s In Season This Spring',
    excerpt: 'Explore the most beautiful blooms available this season and why they\'re perfect for gifting.',
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=500&h=300&fit=crop',
    date: 'March 5, 2024',
    slug: 'seasonal-spring-flowers',
  },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function BlogSection() {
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
            Floral Tips & Inspiration
          </p>
          <h2 className="display-font italic text-4xl md:text-5xl font-bold">
            From Our Blog
          </h2>
        </motion.div>

        <motion.div
          className="grid md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-100px' }}
        >
          {BLOG_POSTS.map((post) => (
            <motion.article
              key={post.id}
              className="rounded-2xl overflow-hidden border border-border hover:border-accent transition-colors duration-300 group"
              variants={itemVariants}
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden bg-muted">
                <motion.img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                  {post.date}
                </p>
                <h3 className="text-lg font-semibold mb-2 group-hover:text-accent transition-colors">
                  {post.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {post.excerpt}
                </p>

                <button className="inline-flex items-center gap-2 text-accent font-semibold text-sm group/btn">
                  Read More
                  <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default BlogSection;
