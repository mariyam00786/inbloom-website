import React from 'react';
import { cn } from '../../lib/utils';

export function ShimmerButton({ children, className = '', ...props }) {
  return (
    <button
      className={cn(
        'relative overflow-hidden rounded-lg bg-foreground px-8 py-4 text-background font-semibold text-lg transition-all hover:shadow-lg',
        'before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent',
        'before:animate-shimmer before:pointer-events-none',
        className
      )}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}

export default ShimmerButton;
