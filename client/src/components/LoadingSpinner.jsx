import React from 'react';

/**
 * Rose-colored CSS spinner
 * @param {string} [size='40px'] - Width/height of spinner
 * @param {string} [message] - Optional loading message
 */
export default function LoadingSpinner({ size = '40px', message }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        padding: '32px',
      }}
      role="status"
      aria-label={message || 'Loading'}
    >
      <div
        style={{
          width: size,
          height: size,
          border: '3px solid #E8B4B8',
          borderTopColor: #C9956C',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          flexShrink: 0,
        }}
      />
      {message && (
        <p
          style={{
            fontSize: '0.875rem',
            color: '#A08070',
            fontFamily: 'var(--font-body)',
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
