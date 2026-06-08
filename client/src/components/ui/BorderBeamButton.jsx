import React from 'react';
import { cn } from '../../lib/utils';

export function BorderBeamButton({ children, className = '', ...props }) {
  return (
    <div className={cn('relative inline-block rounded-lg overflow-hidden', className)}>
      <button
        className={cn(
          'relative z-10 bg-foreground text-background px-8 py-4 font-semibold text-lg',
          'hover:bg-opacity-90 transition-all'
        )}
        {...props}
      >
        {children}
      </button>

      {/* Animated border beam */}
      <div
        className="absolute inset-0 rounded-lg"
        style={{
          background: `conic-gradient(from 0deg, transparent, var(--accent), transparent)`,
          animation: `border-beam 3s infinite linear`,
          '--duration': 3,
          padding: '2px',
        }}
      />
    </div>
  );
}

export default BorderBeamButton;
