// Toast Types with icons (using Unicode symbols for no dependencies)
export const TOAST_TYPES = {
  success: { 
    icon: '✓', 
    color: '#10b981',
    bg: '#ecfdf5',
    border: '#10b981'
  },
  error: { 
    icon: '✕', 
    color: '#ef4444',
    bg: '#fef2f2',
    border: '#ef4444'
  },
  warning: { 
    icon: '⚠', 
    color: '#f59e0b',
    bg: '#fffbeb',
    border: '#f59e0b'
  },
  info: { 
    icon: 'ℹ', 
    color: '#3b82f6',
    bg: '#eff6ff',
    border: '#3b82f6'
  },
  loading: { 
    icon: '⟳', 
    color: '#6b7280',
    bg: '#f9fafb',
    border: '#6b7280'
  }
};

// Position configurations
export const POSITIONS = {
  'top-left': { top: '1rem', left: '1rem' },
  'top-right': { top: '1rem', right: '1rem' },
  'top-center': { top: '1rem', left: '50%', transform: 'translateX(-50%)' },
  'bottom-left': { bottom: '1rem', left: '1rem' },
  'bottom-right': { bottom: '1rem', right: '1rem' },
  'bottom-center': { bottom: '1rem', left: '50%', transform: 'translateX(-50%)' }
};

// Animation types
export const ANIMATIONS = {
  fade: 'sndp-fade',
  slide: 'sndp-slide',
  bounce: 'sndp-bounce'
};