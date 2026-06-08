import React from 'react';

function SingleSkeleton() {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(180, 140, 120, 0.20)',
        overflow: 'hidden',
      }}
    >
      {/* Image placeholder */}
      <div
        className="skeleton"
        style={{ paddingTop: '120%', position: 'relative' }}
      />
      {/* Content placeholder */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="skeleton" style={{ height: '12px', width: '60%', borderRadius: '4px' }} />
        <div className="skeleton" style={{ height: '18px', width: '85%', borderRadius: '4px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
          <div className="skeleton" style={{ height: '12px', width: '40%', borderRadius: '4px' }} />
          <div className="skeleton" style={{ height: '14px', width: '25%', borderRadius: '4px' }} />
        </div>
      </div>
    </div>
  );
}

/**
 * SkeletonCard — animated shimmer placeholder matching ProductCard dimensions
 * @param {number} [count=4] - Number of skeleton cards to render
 * @param {object} [gridStyle] - Optional CSS grid style override
 */
export default function SkeletonCard({ count = 4, gridStyle }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <SingleSkeleton key={i} />
      ))}
    </>
  );
}
