import React from 'react';
import styles from './Divider.module.css';

export const Divider = ({
  variant = 'full', // 'full', 'partial'
  className = '',
}) => {
  return (
    <div
      className={`
        ${styles.divider}
        ${styles[variant]}
        ${className}
      `}
    />
  );
};

export default Divider;
