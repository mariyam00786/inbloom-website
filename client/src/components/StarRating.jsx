import React from 'react';

const SIZES = {
  sm: { star: 12, text: '11px', gap: '2px' },
  md: { star: 16, text: '13px', gap: '3px' },
  lg: { star: 20, text: '14px', gap: '4px' },
};

function Star({ filled, half, size }) {
  if (half) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="halfGrad">
            <stop offset="50%" stopColor="#E75480" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <polygon
          points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
          fill="url(#halfGrad)"
          stroke="#E75480"
          strokeWidth="1.5"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <polygon
        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
        fill={filled ? '#E75480' : 'none'}
        stroke={filled ? '#E75480' : '#D1D5DB'}
        strokeWidth="1.5"
      />
    </svg>
  );
}

/**
 * StarRating component
 * @param {number} rating - 0 to 5 (supports decimals for half stars)
 * @param {number} [count] - Optional review count to display
 * @param {'sm'|'md'|'lg'} [size='md'] - Size variant
 */
export default function StarRating({ rating = 0, count, size = 'md' }) {
  const cfg = SIZES[size] || SIZES.md;
  const stars = Array.from({ length: 5 }, (_, i) => {
    const val = i + 1;
    if (rating >= val) return 'full';
    if (rating >= val - 0.5) return 'half';
    return 'empty';
  });

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: cfg.gap }}>
      {stars.map((type, i) => (
        <Star key={i} filled={type === 'full'} half={type === 'half'} size={cfg.star} />
      ))}
      {count !== undefined && (
        <span
          style={{
            fontSize: cfg.text,
            color: 'var(--color-muted)',
            fontFamily: 'var(--font-mono)',
            marginLeft: '4px',
          }}
        >
          ({count})
        </span>
      )}
    </div>
  );
}
