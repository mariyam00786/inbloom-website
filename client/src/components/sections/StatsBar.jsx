import React from 'react';
import { motion } from 'framer-motion';
import { NumberTicker } from '../ui';

const STATS = [
  { value: 17000, label: 'Five-Star Reviews', suffix: '+' },
  { value: 10, label: 'Years Delivering', suffix: '+' },
  { value: 50, label: 'Flower Varieties', suffix: '+' },
  { value: 90, label: 'Min Express Delivery', suffix: '' },
];

export function StatsBar() {
  return (
    <section className="py-20 bg-accent-pink">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, index) => (
            <motion.div
              key={index}
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <div className="display-font italic text-4xl md:text-5xl font-bold mb-2">
                <NumberTicker value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-sm md:text-base font-medium text-muted-foreground">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
