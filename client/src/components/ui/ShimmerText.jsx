import React from 'react';
import { cn } from '../../lib/utils';

export function ShimmerText({ children, className = '' }) {
  return (
    <span
      className={cn(
        'display-font italic text-4xl md:text-5xl font-bold clip-text bg-gradient-to-r from-foreground via-accent to-foreground bg-[length:200%_auto] animate-shimmer',
        className
      )}
    >
      {children}
    </span>
  );
}

export default ShimmerText;
