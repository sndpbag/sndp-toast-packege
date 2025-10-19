import React from 'react';
import ToastItem from './ToastItem';
import { POSITIONS } from './constants';

const ToastContainer = ({ 
  toasts, 
  position, 
  pauseOnHover,
  animation,
  theme,
  onClose 
}) => {
  const containerStyle = {
    position: 'fixed',
    zIndex: 9999,
    pointerEvents: 'none',
    ...POSITIONS[position]
  };

  const innerStyle = {
    pointerEvents: 'auto',
    display: 'flex',
    flexDirection: 'column'
  };

  return (
    <div style={containerStyle} role="region" aria-label="Notifications">
      <div style={innerStyle}>
        {toasts.map(toast => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onClose={onClose}
            pauseOnHover={pauseOnHover}
            animation={animation}
            theme={theme}
          />
        ))}
      </div>
    </div>
  );
};

export default ToastContainer;