import React, { useState, useCallback, createContext } from 'react';
import ToastContainer from './ToastContainer';


export const ToastContext = createContext(null);

export const ToastProvider = ({ 
  children, 
  position = 'top-right',
  maxToasts = 5,
  pauseOnHover = true,
  animation = 'slide',
  theme = 'light',
  defaultDuration = 3000
}) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((options) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      duration: options.duration ?? defaultDuration,
      type: options.type || 'info',
      message: options.message || options,
      ...options
    };

    setToasts(prev => {
      const newToasts = [...prev, toast];
      if (newToasts.length > maxToasts) {
        return newToasts.slice(-maxToasts);
      }
      return newToasts;
    });

    return id;
  }, [maxToasts, defaultDuration]);

  const removeToast = useCallback((id) => {
    setToasts(prev => 
      prev.map(toast => 
        toast.id === id ? { ...toast, isExiting: true } : toast
      )
    );
    
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 300);
  }, []);

  const updateToast = useCallback((id, options) => {
    setToasts(prev =>
      prev.map(toast =>
        toast.id === id ? { ...toast, ...options } : toast
      )
    );
  }, []);

  const toast = useCallback((message, options = {}) => {
    return addToast({ message, ...options });
  }, [addToast]);

  toast.success = (message, options = {}) => 
    addToast({ message, type: 'success', ...options });
  
  toast.error = (message, options = {}) => 
    addToast({ message, type: 'error', ...options });
  
  toast.warning = (message, options = {}) => 
    addToast({ message, type: 'warning', ...options });
  
  toast.info = (message, options = {}) => 
    addToast({ message, type: 'info', ...options });
  
  toast.loading = (message, options = {}) => 
    addToast({ message, type: 'loading', duration: null, closeable: false, ...options });

  toast.promise = async (promise, messages) => {
    const id = toast.loading(messages.loading || 'Loading...');
    
    try {
      const result = await promise;
      updateToast(id, {
        type: 'success',
        message: messages.success || 'Success!',
        duration: 3000,
        closeable: true
      });
      return result;
    } catch (error) {
      updateToast(id, {
        type: 'error',
        message: messages.error || 'Error occurred',
        duration: 3000,
        closeable: true
      });
      throw error;
    }
  };

  toast.dismiss = removeToast;
  toast.update = updateToast;

  return (
    <ToastContext.Provider value={{ toast, removeToast, updateToast }}>
      {children}
      <ToastContainer
        toasts={toasts}
        position={position}
        pauseOnHover={pauseOnHover}
        animation={animation}
        theme={theme}
        onClose={removeToast}
      />
    </ToastContext.Provider>
  );
};