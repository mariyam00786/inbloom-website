import React from 'react';
import styles from './Badge.module.css';

export const Badge = ({
  children,
  variant = 'primary', // 'primary', 'secondary', 'success'
  size = 'md',
  className = '',
}) => {
  return (
    <span
      className={`
        ${styles.badge}
        ${styles[variant]}
        ${styles[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;
