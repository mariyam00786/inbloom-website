import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export function BentoGrid({ children, className = '' }) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-[340px] gap-4',
        className
      )}
    >
      {children}
    </div>
  );
}

export function BentoGridItem({ children, className = '', featured = false, ...props }) {
  return (
    <motion.div
      className={cn(
        'relative rounded-2xl border border-border bg-card overflow-hidden group',
        'transition-all duration-300 hover:shadow-lg',
        featured && 'col-span-1 md:col-span-2 lg:col-span-2 row-span-2',
        className
      )}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default BentoGrid;
