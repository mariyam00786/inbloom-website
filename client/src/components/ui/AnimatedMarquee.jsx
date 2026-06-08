import React from 'react';
import { cn } from '../../lib/utils';

export function AnimatedMarquee({ children, reverse = false, duration = '40s', className = '', pauseOnHover = false }) {
  return (
    <div className={cn('relative w-full overflow-hidden', className)}>
      <div
        className={cn(
          'flex gap-4 [--gap:1rem] [--duration:40s] w-max',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee',
          pauseOnHover && 'hover:[animation-play-state:paused]'
        )}
        style={{
          '--duration': duration,
          '--gap': '1rem',
          animation: reverse 
            ? `marquee-reverse var(--duration) linear infinite`
            : `marquee var(--duration) linear infinite`,
        }}
      >
        {children}
      </div>

      {/* Seamless loop duplicate */}
      <div
        className={cn(
          'flex gap-4 [--gap:1rem] [--duration:40s] w-max absolute top-0 left-full',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee',
          pauseOnHover && 'hover:[animation-play-state:paused]'
        )}
        style={{
          '--duration': duration,
          '--gap': '1rem',
          animation: reverse 
            ? `marquee-reverse var(--duration) linear infinite`
            : `marquee var(--duration) linear infinite`,
        }}
        aria-hidden
      >
        {children}
      </div>
    </div>
  );
}

export default AnimatedMarquee;
