import React, { createContext, useContext, useState, useCallback } from 'react';
import ReactDOM from 'react-dom';

const ToastContext = createContext(null);
let toastIdCounter = 0;

const TOAST_CONFIG = {
  success: { bg: '#d1fae5', border: '#34d399', color: '#065f46', icon: '✓' },
  error:   { bg: '#fee2e2', border: '#f87171', color: '#991b1b', icon: '✕' },
  warning: { bg: '#fef3c7', border: '#fbbf24', color: '#92400e', icon: '!' },
  info:    { bg: '#dbeafe', border: '#60a5fa', color: '#1e40af', icon: 'i' },
};

function ToastItem({ toast, onClose }) {
  const cfg = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info;
  return (
    <div
      style={{
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderRadius: '10px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
        animation: 'toastSlideIn 0.3s ease',
        minWidth: '280px',
        maxWidth: '360px',
      }}
    >
      <span style={{ fontWeight: 700, color: cfg.color, fontSize: '14px', flexShrink: 0 }}>
        {cfg.icon}
      </span>
      <span style={{ flex: 1, fontSize: '14px', color: cfg.color, fontFamily: 'var(--font-body)', lineHeight: 1.5 }}>
        {toast.message}
      </span>
      <button
        onClick={onClose}
        aria-label="Close notification"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: cfg.color,
          fontSize: '18px',
          lineHeight: 1,
          padding: 0,
          flexShrink: 0,
          opacity: 0.7,
        }}
      >
        ×
      </button>
    </div>
  );
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toastPortal = ReactDOM.createPortal(
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 400,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => (
        <div key={toast.id} style={{ pointerEvents: 'auto' }}>
          <ToastItem toast={toast} onClose={() => removeToast(toast.id)} />
        </div>
      ))}
    </div>,
    document.body,
  );

  return (
    <ToastContext.Provider value={{ showToast, toasts }}>
      {children}
      {toastPortal}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
