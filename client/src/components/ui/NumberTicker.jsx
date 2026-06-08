import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export function NumberTicker({ value, suffix = '', prefix = '', className = '', duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasStarted.current) {
        hasStarted.current = true;
        const target = typeof value === 'string' ? parseInt(value) : value;
        const increment = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            setCount(target);
            clearInterval(timer);
          } else {
            setCount(Math.floor(current));
          }
        }, 16);

        return () => clearInterval(timer);
      }
    });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={cn('display-font font-bold text-accent', className)}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default NumberTicker;
