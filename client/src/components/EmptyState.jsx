import React from 'react';
import { Link } from 'react-router-dom';

/**
 * EmptyState component — shown when a section has no content
 * @param {string} title - Primary heading (Playfair Display italic)
 * @param {string} [description] - Supporting text
 * @param {string} [ctaText] - Call-to-action button label
 * @param {string} [ctaLink] - CTA route path
 * @param {React.ReactNode} [illustration] - Optional SVG/img illustration
 */
export default function EmptyState({ title, description, ctaText, ctaLink, illustration }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '64px 24px',
        gap: '16px',
      }}
    >
      {illustration ? (
        <div style={{ marginBottom: '8px', opacity: 0.7 }}>{illustration}</div>
      ) : (
        <div style={{ marginBottom: '8px', opacity: 0.5 }}>
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="40" cy="40" r="38" stroke="rgba(180,140,120,0.20)" strokeWidth="2" />
            <path
              d="M40 20C38 26 32 30 26 32C20 34 16 40 16 40C16 40 20 46 26 48C32 50 38 54 40 60C42 54 48 50 54 48C60 46 64 40 64 40C64 40 60 34 54 32C48 30 42 26 40 20Z"
              fill="#E8B4B8"
              stroke="#C9956C"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}

      <h2
        style={{
          fontFamily: 'var(--font-headings)',
          fontStyle: 'italic',
          fontSize: '1.75rem',
          color: '#1A0F0A',
          lineHeight: 1.3,
        }}
      >
        {title}
      </h2>

      {description && (
        <p
          style={{
            fontSize: '0.95rem',
            color: '#7A5C50',
            maxWidth: '400px',
            lineHeight: 1.7,
          }}
        >
          {description}
        </p>
      )}

      {ctaText && ctaLink && (
        <Link
          to={ctaLink}
          className="btn btn-primary"
          style={{ marginTop: '8px' }}
        >
          {ctaText}
        </Link>
      )}
    </div>
  );
}
