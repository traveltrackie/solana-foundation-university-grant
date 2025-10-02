/**
 * Component Helper Utilities
 * 
 * Reusable utilities and higher-order components for better code organization,
 * performance optimization, and consistent patterns across components.
 */

import React, { memo, useMemo, useCallback, useRef, useEffect } from 'react';
import { debounce, throttle } from './performance';
import { createErrorHandler } from './errorHandling';

/**
 * Higher-order component for performance optimization with React.memo
 * and custom comparison function
 */
export const withPerformanceOptimization = (WrappedComponent, customCompare = null) => {
  const OptimizedComponent = memo(WrappedComponent, customCompare);
  OptimizedComponent.displayName = `WithPerformanceOptimization(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return OptimizedComponent;
};

/**
 * Higher-order component for adding loading states
 */
export const withLoadingState = (WrappedComponent, LoadingComponent = null) => {
  return ({ isLoading, ...props }) => {
    if (isLoading) {
      return LoadingComponent ? <LoadingComponent /> : <div>Loading...</div>;
    }
    return <WrappedComponent {...props} />;
  };
};

/**
 * Higher-order component for adding error boundaries with custom fallback
 */
export const withErrorBoundary = (WrappedComponent, ErrorFallback = null) => {
  return class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
      this.errorHandler = createErrorHandler(WrappedComponent.name || 'Component');
    }

    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
      const appError = this.errorHandler(error, errorInfo);
      this.setState({ error: appError });
    }

    render() {
      if (this.state.hasError) {
        if (ErrorFallback) {
          return <ErrorFallback error={this.state.error} />;
        }
        
        return (
          <div style={{ padding: '20px', textAlign: 'center', background: '#fff3cd', border: '1px solid #ffeaa7', borderRadius: '8px' }}>
            <h3>Something went wrong</h3>
            <p>Please try refreshing the page.</p>
            <button onClick={() => this.setState({ hasError: false, error: null })}>
              Try Again
            </button>
          </div>
        );
      }

      return <WrappedComponent {...this.props} />;
    }
  };
};

/**
 * Hook for debounced callbacks
 */
export const useDebouncedCallback = (callback, delay, dependencies = []) => {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useMemo(() => {
    return debounce((...args) => callbackRef.current(...args), delay);
  }, [delay, ...dependencies]);
};

/**
 * Hook for throttled callbacks
 */
export const useThrottledCallback = (callback, limit, dependencies = []) => {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useMemo(() => {
    return throttle((...args) => callbackRef.current(...args), limit);
  }, [limit, ...dependencies]);
};

/**
 * Hook for previous value tracking
 */
export const usePrevious = (value) => {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
};

/**
 * Hook for component mount status
 */
export const useIsMounted = () => {
  const isMountedRef = useRef(true);
  
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  return useCallback(() => isMountedRef.current, []);
};

/**
 * Hook for safe async operations
 */
export const useSafeAsync = () => {
  const isMounted = useIsMounted();
  
  return useCallback((asyncFunction) => {
    return async (...args) => {
      if (isMounted()) {
        return await asyncFunction(...args);
      }
    };
  }, [isMounted]);
};

/**
 * Hook for local storage with JSON serialization
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = React.useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
};

/**
 * Hook for intersection observer (lazy loading, animations)
 */
export const useIntersectionObserver = (options = {}) => {
  const [isIntersecting, setIsIntersecting] = React.useState(false);
  const [hasIntersected, setHasIntersected] = React.useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
      if (entry.isIntersecting && !hasIntersected) {
        setHasIntersected(true);
      }
    }, options);

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [options, hasIntersected]);

  return { elementRef, isIntersecting, hasIntersected };
};

/**
 * Hook for media queries
 */
export const useMediaQuery = (query) => {
  const [matches, setMatches] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia(query);
    const handler = (event) => setMatches(event.matches);

    mediaQuery.addListener(handler);
    return () => mediaQuery.removeListener(handler);
  }, [query]);

  return matches;
};

/**
 * Hook for keyboard shortcuts
 */
export const useKeyboardShortcut = (keys, callback, options = {}) => {
  const { target = document, preventDefault = true } = options;

  useEffect(() => {
    const handleKeyDown = (event) => {
      const keysPressed = [];
      
      if (event.ctrlKey) keysPressed.push('ctrl');
      if (event.shiftKey) keysPressed.push('shift');
      if (event.altKey) keysPressed.push('alt');
      if (event.metaKey) keysPressed.push('meta');
      
      keysPressed.push(event.key.toLowerCase());
      
      const shortcut = keys.map(key => key.toLowerCase());
      const isMatch = shortcut.every(key => keysPressed.includes(key)) && 
                     shortcut.length === keysPressed.length;

      if (isMatch) {
        if (preventDefault) {
          event.preventDefault();
        }
        callback(event);
      }
    };

    target.addEventListener('keydown', handleKeyDown);
    return () => target.removeEventListener('keydown', handleKeyDown);
  }, [keys, callback, target, preventDefault]);
};

/**
 * Component composition utilities
 */
export const composeComponents = (...components) => {
  return components.reduce((AccumulatedComponents, CurrentComponent) => {
    return ({ children, ...props }) => (
      <AccumulatedComponents {...props}>
        <CurrentComponent {...props}>
          {children}
        </CurrentComponent>
      </AccumulatedComponents>
    );
  });
};

/**
 * Render prop pattern helper
 */
export const createRenderProp = (useHook) => {
  return ({ children, ...props }) => {
    const hookResult = useHook(props);
    return children(hookResult);
  };
};

/**
 * Component factory for consistent styling
 */
export const createStyledComponent = (baseComponent, defaultStyles = {}) => {
  return React.forwardRef(({ style = {}, ...props }, ref) => {
    const combinedStyles = { ...defaultStyles, ...style };
    return React.createElement(baseComponent, { ...props, style: combinedStyles, ref });
  });
};

/**
 * Accessibility helpers
 */
export const a11yHelpers = {
  /**
   * Generate unique IDs for accessibility
   */
  generateId: (prefix = 'component') => {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Create ARIA attributes for form fields
   */
  createFieldAria: (id, { label, description, error, required = false }) => {
    const ariaAttributes = {
      id,
      'aria-required': required,
    };

    if (label) {
      ariaAttributes['aria-label'] = label;
    }

    if (description) {
      ariaAttributes['aria-describedby'] = `${id}-description`;
    }

    if (error) {
      ariaAttributes['aria-invalid'] = true;
      ariaAttributes['aria-describedby'] = `${id}-error`;
    }

    return ariaAttributes;
  },

  /**
   * Create live region for dynamic content
   */
  createLiveRegion: (politeness = 'polite') => ({
    'aria-live': politeness,
    'aria-atomic': true
  })
};

/**
 * Performance measurement utilities
 */
export const performanceHelpers = {
  /**
   * Measure component render time
   */
  measureRender: (componentName) => {
    return (WrappedComponent) => {
      return React.forwardRef((props, ref) => {
        const startTime = performance.now();
        
        useEffect(() => {
          const endTime = performance.now();
          const renderTime = endTime - startTime;
          
          if (renderTime > 16) { // Slower than 60fps
            console.warn(`Slow render in ${componentName}: ${renderTime.toFixed(2)}ms`);
          }
        });

        return <WrappedComponent {...props} ref={ref} />;
      });
    };
  },

  /**
   * Lazy load component with suspense
   */
  createLazyComponent: (importFunction, fallback = <div>Loading...</div>) => {
    const LazyComponent = React.lazy(importFunction);
    
    return (props) => (
      <React.Suspense fallback={fallback}>
        <LazyComponent {...props} />
      </React.Suspense>
    );
  }
};

export default {
  withPerformanceOptimization,
  withLoadingState,
  withErrorBoundary,
  useDebouncedCallback,
  useThrottledCallback,
  usePrevious,
  useIsMounted,
  useSafeAsync,
  useLocalStorage,
  useIntersectionObserver,
  useMediaQuery,
  useKeyboardShortcut,
  composeComponents,
  createRenderProp,
  createStyledComponent,
  a11yHelpers,
  performanceHelpers
};