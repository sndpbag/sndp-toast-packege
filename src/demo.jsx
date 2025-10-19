import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle, Loader } from 'lucide-react';

// Toast Context
const ToastContext = createContext(null);

// Toast Types
const TOAST_TYPES = {
  success: { icon: CheckCircle, color: 'bg-green-500', borderColor: 'border-green-500' },
  error: { icon: AlertCircle, color: 'bg-red-500', borderColor: 'border-red-500' },
  warning: { icon: AlertTriangle, color: 'bg-yellow-500', borderColor: 'border-yellow-500' },
  info: { icon: Info, color: 'bg-blue-500', borderColor: 'border-blue-500' },
  loading: { icon: Loader, color: 'bg-gray-500', borderColor: 'border-gray-500' }
};

// Positions
const POSITIONS = {
  'top-left': 'top-4 left-4',
  'top-right': 'top-4 right-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-left': 'bottom-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2'
};

// Animations
const ANIMATIONS = {
  fade: {
    enter: 'animate-fadeIn',
    exit: 'animate-fadeOut'
  },
  slide: {
    enter: 'animate-slideIn',
    exit: 'animate-slideOut'
  },
  bounce: {
    enter: 'animate-bounceIn',
    exit: 'animate-bounceOut'
  }
};

// Single Toast Component
const ToastItem = ({ toast, onClose, pauseOnHover, animation = 'slide', theme = 'light' }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);
  const toastConfig = TOAST_TYPES[toast.type] || TOAST_TYPES.info;
  const Icon = toastConfig.icon;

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

  const bgColor = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const borderColor = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`
        ${bgColor} ${textColor} ${borderColor}
        ${ANIMATIONS[animation].enter}
        ${toast.isExiting ? ANIMATIONS[animation].exit : ''}
        rounded-lg shadow-lg border p-4 mb-3 min-w-[300px] max-w-[500px]
        transform transition-all duration-300
        ${toast.blur ? 'backdrop-blur-md bg-opacity-90' : ''}
        ${toast.className || ''}
      `}
      style={toast.style}
    >
      <div className="flex items-start gap-3">
        {toast.showIcon !== false && (
          <div className={`${toastConfig.color} rounded-full p-1 flex-shrink-0`}>
            <Icon 
              className={`w-5 h-5 text-white ${toast.type === 'loading' ? 'animate-spin' : ''}`} 
            />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          {toast.title && (
            <h4 className="font-semibold mb-1">{toast.title}</h4>
          )}
          {typeof toast.message === 'string' ? (
            <p className="text-sm opacity-90">{toast.message}</p>
          ) : (
            toast.message
          )}
          
          {toast.actions && (
            <div className="flex gap-2 mt-3">
              {toast.actions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    action.onClick();
                    if (action.closeOnClick) onClose(toast.id);
                  }}
                  className={`
                    px-3 py-1 rounded text-sm font-medium
                    ${action.primary 
                      ? `${toastConfig.color} text-white` 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }
                    transition-colors
                  `}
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
            className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {toast.duration && toast.showProgress !== false && toast.type !== 'loading' && (
        <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${toastConfig.color} transition-all duration-100`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

// Toast Container
const ToastContainer = ({ 
  toasts, 
  position = 'top-right', 
  pauseOnHover = true,
  animation = 'slide',
  theme = 'light',
  onClose 
}) => {
  return (
    <div 
      className={`fixed ${POSITIONS[position]} z-50 pointer-events-none`}
      role="region"
      aria-label="Notifications"
    >
      <div className="pointer-events-auto flex flex-col">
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

// Toast Provider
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
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes bounceOut {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(0.3); opacity: 0; }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-fadeOut { animation: fadeOut 0.3s ease-out; }
        .animate-slideIn { animation: slideIn 0.3s ease-out; }
        .animate-slideOut { animation: slideOut 0.3s ease-out; }
        .animate-bounceIn { animation: bounceIn 0.5s ease-out; }
        .animate-bounceOut { animation: bounceOut 0.3s ease-out; }
      `}</style>
    </ToastContext.Provider>
  );
};

// useToast Hook
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

// Demo Component
const Demo = () => {
  const { toast } = useToast();
  const [position, setPosition] = useState('top-right');
  const [animation, setAnimation] = useState('slide');
  const [theme, setTheme] = useState('light');

  const simulateUpload = () => {
    const uploadPromise = new Promise((resolve, reject) => {
      setTimeout(() => {
        Math.random() > 0.3 ? resolve() : reject();
      }, 3000);
    });

    toast.promise(uploadPromise, {
      loading: 'Uploading file...',
      success: 'File uploaded successfully! 🎉',
      error: 'Upload failed. Please try again.'
    });
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 to-purple-50'} p-8`}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            SNDP Toast Library
          </h1>
          <p className="text-lg opacity-75">
            Professional Toast Notifications for React & Next.js
          </p>
        </div>

        {/* Settings */}
        <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 mb-8`}>
          <h2 className="text-2xl font-semibold mb-4">Settings</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Position</label>
              <select 
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className={`w-full p-2 border rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
              >
                {Object.keys(POSITIONS).map(pos => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Animation</label>
              <select 
                value={animation}
                onChange={(e) => setAnimation(e.target.value)}
                className={`w-full p-2 border rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
              >
                {Object.keys(ANIMATIONS).map(anim => (
                  <option key={anim} value={anim}>{anim}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Theme</label>
              <select 
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className={`w-full p-2 border rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
          </div>
        </div>

        {/* Demo Buttons */}
        <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
          <h2 className="text-2xl font-semibold mb-6">Try Toast Types</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <button
              onClick={() => toast.success('Operation completed successfully!')}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Success Toast
            </button>

            <button
              onClick={() => toast.error('Something went wrong!')}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Error Toast
            </button>

            <button
              onClick={() => toast.warning('Please check your input!')}
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Warning Toast
            </button>

            <button
              onClick={() => toast.info('Here is some useful information')}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Info Toast
            </button>

            <button
              onClick={() => toast('Simple message without type')}
              className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Default Toast
            </button>

            <button
              onClick={simulateUpload}
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Promise Toast (Upload)
            </button>

            <button
              onClick={() => toast.success('Custom duration toast', { duration: 10000 })}
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Long Duration (10s)
            </button>

            <button
              onClick={() => toast.success('Blurred toast!', { blur: true })}
              className="bg-pink-500 hover:bg-pink-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Blur Effect
            </button>

            <button
              onClick={() => toast.success('Action Toast', {
                actions: [
                  { 
                    label: 'Undo', 
                    onClick: () => alert('Undo clicked!'),
                    closeOnClick: true,
                    primary: true
                  },
                  { 
                    label: 'Dismiss', 
                    onClick: () => {},
                    closeOnClick: true
                  }
                ]
              })}
              className="bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Toast with Actions
            </button>

            <button
              onClick={() => toast.success('Custom Title', {
                title: 'Success!',
                message: 'Your changes have been saved'
              })}
              className="bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Toast with Title
            </button>
          </div>
        </div>

        {/* Features */}
        <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 mt-8`}>
          <h2 className="text-2xl font-semibold mb-4">Features ✨</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Multiple toast types</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>6 position options</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>3 animation styles</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Light & Dark theme</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Promise-based toasts</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Custom actions</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Pause on hover</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Progress bar</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Custom styling</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Accessible (ARIA)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App with Provider
export default function App() {
  const [settings, setSettings] = useState({
    position: 'top-right',
    animation: 'slide',
    theme: 'light'
  });

  return (
    <ToastProvider 
      position={settings.position}
      animation={settings.animation}
      theme={settings.theme}
      maxToasts={5}
      pauseOnHover={true}
      defaultDuration={3000}
    >
      <Demo />
    </ToastProvider>
  );
}