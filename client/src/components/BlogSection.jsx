import React from 'react';
import { Link } from 'react-router-dom';
import styles from './BlogSection.module.css';

const posts = [
  { title: 'Thoughtful Graduation Gift Ideas', date: 'May 27, 2026', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500' },
  { title: "Father's Day Messages & Wishes for Every Type of Dad", date: 'May 25, 2026', img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500' },
  { title: 'When Is Peony Season?', date: 'April 14, 2026', img: 'https://images.unsplash.com/photo-1457089328109-e5d9bd499191?w=500' },
];

const BlogSection = () => (
  <section className={styles.blogSection}>
    <div className="container">
      <div className={styles.header}>
        <h2>From Our Blog</h2>
      </div>
      <div className={styles.grid}>
        {posts.map((post) => (
          <article key={post.title} className={styles.card}>
            <div className={styles.imageWrapper} style={{ backgroundImage: `url(${post.img})` }} />
            <div className={styles.cardBody}>
              <span className={styles.date}>{post.date}</span>
              <h3>{post.title}</h3>
              <Link to="/blog" className={styles.readMore}>
                Read More →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default BlogSection;
