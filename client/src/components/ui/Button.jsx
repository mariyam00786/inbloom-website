import React from 'react';
import styles from './Button.module.css';

export const Button = ({
  children,
  variant = 'outlined', // 'outlined', 'text', 'filled'
  size = 'md', // 'sm', 'md', 'lg'
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <button
      className={`
        ${styles.button}
        ${styles[variant]}
        ${styles[size]}
        ${fullWidth ? styles.fullWidth : ''}
        ${disabled ? styles.disabled : ''}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export const OutlinedButton = (props) => <Button variant="outlined" {...props} />;
export const TextButton = (props) => <Button variant="text" {...props} />;
export const FilledButton = (props) => <Button variant="filled" {...props} />;

export default Button;
