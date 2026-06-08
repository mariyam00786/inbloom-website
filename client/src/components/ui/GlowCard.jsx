import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export function GlowCard({ children, className = '', ...props }) {
  return (
    <motion.div
      className={cn(
        'relative rounded-2xl overflow-hidden group',
        'border border-white/10 bg-foreground',
        'transition-all duration-300 cursor-pointer',
        className
      )}
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      {...props}
    >
      {/* Background with glow on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          boxShadow: '0 0 30px rgba(201, 169, 110, 0.5)',
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}

export default GlowCard;
