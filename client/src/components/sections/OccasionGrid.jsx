import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GlowCard } from '../ui';

const OCCASIONS = [
  { label: 'Birthday', emoji: '🎂', href: '/catalog?occasion=birthday' },
  { label: 'Anniversary', emoji: '💕', href: '/catalog?occasion=anniversary' },
  { label: 'New Baby', emoji: '👶', href: '/catalog?occasion=new-baby' },
  { label: 'Get Well', emoji: '💚', href: '/catalog?occasion=get-well' },
  { label: 'Romance', emoji: '💐', href: '/catalog?occasion=romance' },
  { label: 'Sympathy', emoji: '🕊️', href: '/catalog?occasion=sympathy' },
  { label: 'New Home', emoji: '🏡', href: '/catalog?occasion=new-home' },
  { label: 'Graduation', emoji: '🎓', href: '/catalog?occasion=graduation' },
];

export function OccasionGrid() {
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
            Perfect For Every Moment
          </p>
          <h2 className="display-font italic text-4xl md:text-5xl font-bold">
            Shop by Occasion
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {OCCASIONS.map((occasion, index) => (
            <motion.div
              key={occasion.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Link to={occasion.href}>
                <GlowCard className="h-40 md:h-48 p-6 flex flex-col items-center justify-center text-center group">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {occasion.emoji}
                  </div>
                  <h3 className="text-white font-semibold text-lg group-hover:text-accent transition-colors">
                    {occasion.label}
                  </h3>
                </GlowCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OccasionGrid;
