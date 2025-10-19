import React, { useState, useEffect } from 'react';
import { TOAST_TYPES } from './constants';

const ToastItem = ({ toast, onClose, pauseOnHover, animation, theme }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);
  const toastConfig = TOAST_TYPES[toast.type] || TOAST_TYPES.info;

  useEffect(() => {
    if (!toast.duration || isPaused || toast.type === 'loading') return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / toast.duration) * 100);
      setProgress(remaining);

      if (remaining === 0) {
        onClose(toast.id);
      }
    }, 10);

    return () => clearInterval(interval);
  }, [toast.duration, toast.id, onClose, isPaused, toast.type]);

  const handleMouseEnter = () => {
    if (pauseOnHover) setIsPaused(true);
  };

  const handleMouseLeave = () => {
    if (pauseOnHover) setIsPaused(false);
  };

  const styles = {
    toast: {
      backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
      color: theme === 'dark' ? '#f9fafb' : '#111827',
      border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
      borderRadius: '0.5rem',
      padding: '1rem',
      marginBottom: '0.75rem',
      minWidth: '300px',
      maxWidth: '500px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      ...(toast.blur && {
        backdropFilter: 'blur(8px)',
        backgroundColor: theme === 'dark' ? 'rgba(31, 41, 55, 0.9)' : 'rgba(255, 255, 255, 0.9)'
      })
    },
    container: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '0.75rem'
    },
    icon: {
      width: '1.5rem',
      height: '1.5rem',
      borderRadius: '9999px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
      fontWeight: 'bold',
      color: '#ffffff',
      backgroundColor: toastConfig.color,
      flexShrink: 0,
      ...(toast.type === 'loading' && {
        animation: 'sndp-spin 1s linear infinite'
      })
    },
    content: {
      flex: 1,
      minWidth: 0
    },
    title: {
      fontWeight: 600,
      marginBottom: '0.25rem'
    },
    message: {
      fontSize: '0.875rem',
      opacity: 0.9
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      opacity: 0.5,
      fontSize: '1.25rem',
      padding: '0',
      lineHeight: 1,
      color: 'inherit',
      flexShrink: 0,
      transition: 'opacity 0.2s'
    },
    actions: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '0.75rem'
    },
    actionBtn: {
      padding: '0.25rem 0.75rem',
      borderRadius: '0.375rem',
      fontSize: '0.875rem',
      fontWeight: 500,
      border: 'none',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    progressBar: {
      marginTop: '0.5rem',
      height: '0.25rem',
      backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
      borderRadius: '9999px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      backgroundColor: toastConfig.color,
      transition: 'width 0.1s linear',
      width: `${progress}%`
    }
  };

  return (
    <div
      className={`sndp-toast ${animation} ${toast.isExiting ? 'sndp-exit' : ''} ${toast.className || ''}`}
      style={{ ...styles.toast, ...toast.style }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="alert"
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
    >
      <div style={styles.container}>
        {toast.showIcon !== false && (
          <div style={styles.icon}>
            {toastConfig.icon}
          </div>
        )}
        
        <div style={styles.content}>
          {toast.title && (
            <div style={styles.title}>{toast.title}</div>
          )}
          {typeof toast.message === 'string' ? (
            <div style={styles.message}>{toast.message}</div>
          ) : (
            toast.message
          )}
          
          {toast.actions && (
            <div style={styles.actions}>
              {toast.actions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    action.onClick();
                    if (action.closeOnClick) onClose(toast.id);
                  }}
                  style={{
                    ...styles.actionBtn,
                    backgroundColor: action.primary ? toastConfig.color : (theme === 'dark' ? '#374151' : '#e5e7eb'),
                    color: action.primary ? '#ffffff' : (theme === 'dark' ? '#f9fafb' : '#374151')
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.opacity = '0.9';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.opacity = '1';
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {toast.closeable !== false && (
          <button
            onClick={() => onClose(toast.id)}
            style={styles.closeBtn}
            aria-label="Close notification"
            onMouseEnter={(e) => e.target.style.opacity = '1'}
            onMouseLeave={(e) => e.target.style.opacity = '0.5'}
          >
            ×
          </button>
        )}
      </div>

      {toast.duration && toast.showProgress !== false && toast.type !== 'loading' && (
        <div style={styles.progressBar}>
          <div style={styles.progressFill} />
        </div>
      )}
    </div>
  );
};

export default ToastItem;