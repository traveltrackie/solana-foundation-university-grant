/**
 * Centralized Error Handling Utilities
 * 
 * This module provides consistent error handling patterns across the application,
 * including error boundaries, error reporting, and user-friendly error messages.
 */

// Error types for consistent categorization
export const ERROR_TYPES = {
  NETWORK: 'NETWORK_ERROR',
  VALIDATION: 'VALIDATION_ERROR',
  AUTHENTICATION: 'AUTH_ERROR',
  PERMISSION: 'PERMISSION_ERROR',
  NOT_FOUND: 'NOT_FOUND_ERROR',
  SERVER: 'SERVER_ERROR',
  CLIENT: 'CLIENT_ERROR',
  UNKNOWN: 'UNKNOWN_ERROR'
};

// Error severity levels
export const ERROR_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

/**
 * Enhanced Error class with additional context
 */
export class AppError extends Error {
  constructor(message, type = ERROR_TYPES.UNKNOWN, severity = ERROR_SEVERITY.MEDIUM, context = {}) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.severity = severity;
    this.context = context;
    this.timestamp = new Date().toISOString();
    
    // Maintain proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Convert error to a serializable object for logging
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      type: this.type,
      severity: this.severity,
      context: this.context,
      timestamp: this.timestamp,
      stack: this.stack
    };
  }
}

/**
 * Error handler factory for consistent error processing
 */
export const createErrorHandler = (component, defaultMessage = 'An error occurred') => {
  return (error, errorInfo = {}) => {
    const appError = error instanceof AppError ? error : new AppError(
      error.message || defaultMessage,
      classifyError(error),
      ERROR_SEVERITY.MEDIUM,
      { component, ...errorInfo }
    );

    // Log error based on severity
    logError(appError);

    // Report to error tracking service in production
    if (process.env.NODE_ENV === 'production') {
      reportError(appError);
    }

    return appError;
  };
};

/**
 * Classify error type based on error properties
 */
export const classifyError = (error) => {
  if (!error) return ERROR_TYPES.UNKNOWN;

  // Network errors
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
    return ERROR_TYPES.NETWORK;
  }

  // HTTP status code based classification
  if (error.response?.status) {
    const status = error.response.status;
    if (status >= 400 && status < 500) {
      if (status === 401 || status === 403) return ERROR_TYPES.AUTHENTICATION;
      if (status === 404) return ERROR_TYPES.NOT_FOUND;
      return ERROR_TYPES.CLIENT;
    }
    if (status >= 500) return ERROR_TYPES.SERVER;
  }

  // Validation errors
  if (error.name === 'ValidationError' || error.message?.includes('validation')) {
    return ERROR_TYPES.VALIDATION;
  }

  return ERROR_TYPES.UNKNOWN;
};

/**
 * Log error with appropriate level
 */
export const logError = (error) => {
  const logData = error instanceof AppError ? error.toJSON() : {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  };

  switch (error.severity) {
    case ERROR_SEVERITY.CRITICAL:
      console.error('🚨 CRITICAL ERROR:', logData);
      break;
    case ERROR_SEVERITY.HIGH:
      console.error('❌ HIGH SEVERITY ERROR:', logData);
      break;
    case ERROR_SEVERITY.MEDIUM:
      console.warn('⚠️ MEDIUM SEVERITY ERROR:', logData);
      break;
    case ERROR_SEVERITY.LOW:
      console.info('ℹ️ LOW SEVERITY ERROR:', logData);
      break;
    default:
      console.error('❓ UNKNOWN SEVERITY ERROR:', logData);
  }
};

/**
 * Report error to external service (placeholder for production)
 */
export const reportError = (error) => {
  // In production, this would send to services like Sentry, LogRocket, etc.
  if (process.env.NODE_ENV === 'development') {
    console.log('📊 Error would be reported to tracking service:', error.toJSON());
  }
  
  // Example implementation:
  // try {
  //   await fetch('/api/errors', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(error.toJSON())
  //   });
  // } catch (reportingError) {
  //   console.error('Failed to report error:', reportingError);
  // }
};

/**
 * Get user-friendly error message
 */
export const getUserFriendlyMessage = (error) => {
  if (error instanceof AppError) {
    switch (error.type) {
      case ERROR_TYPES.NETWORK:
        return 'Unable to connect to the server. Please check your internet connection and try again.';
      case ERROR_TYPES.VALIDATION:
        return error.message || 'Please check your input and try again.';
      case ERROR_TYPES.AUTHENTICATION:
        return 'Authentication failed. Please refresh the page and try again.';
      case ERROR_TYPES.NOT_FOUND:
        return 'The requested resource was not found.';
      case ERROR_TYPES.SERVER:
        return 'Server error occurred. Please try again later.';
      default:
        return error.message || 'An unexpected error occurred. Please try again.';
    }
  }

  return error.message || 'An unexpected error occurred. Please try again.';
};

/**
 * Retry mechanism for failed operations
 */
export const withRetry = async (operation, maxRetries = 3, delay = 1000) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry on client errors (4xx) except for 408 (timeout)
      if (error.response?.status >= 400 && error.response?.status < 500 && error.response?.status !== 408) {
        throw error;
      }
      
      if (attempt === maxRetries) {
        throw new AppError(
          `Operation failed after ${maxRetries} attempts: ${error.message}`,
          classifyError(error),
          ERROR_SEVERITY.HIGH,
          { attempts: maxRetries, originalError: error.message }
        );
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt - 1)));
    }
  }
  
  throw lastError;
};

/**
 * Async error boundary wrapper for components
 */
export const withErrorBoundary = (WrappedComponent, fallbackComponent = null) => {
  return class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
      this.errorHandler = createErrorHandler(WrappedComponent.name || 'UnknownComponent');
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
        if (fallbackComponent) {
          return React.createElement(fallbackComponent, { error: this.state.error });
        }
        
        return React.createElement('div', {
          style: {
            padding: '20px',
            textAlign: 'center',
            background: '#fff3cd',
            border: '1px solid #ffeaa7',
            borderRadius: '8px',
            margin: '20px'
          }
        }, [
          React.createElement('h3', { key: 'title' }, 'Something went wrong'),
          React.createElement('p', { key: 'message' }, getUserFriendlyMessage(this.state.error)),
          React.createElement('button', {
            key: 'retry',
            onClick: () => this.setState({ hasError: false, error: null }),
            style: {
              padding: '8px 16px',
              background: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }
          }, 'Try Again')
        ]);
      }

      return React.createElement(WrappedComponent, this.props);
    }
  };
};

/**
 * Hook for handling async operations with error handling
 */
export const useAsyncError = () => {
  const [error, setError] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const executeAsync = React.useCallback(async (asyncOperation, errorContext = {}) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await asyncOperation();
      setIsLoading(false);
      return result;
    } catch (err) {
      const appError = new AppError(
        err.message || 'Async operation failed',
        classifyError(err),
        ERROR_SEVERITY.MEDIUM,
        errorContext
      );
      
      logError(appError);
      setError(appError);
      setIsLoading(false);
      throw appError;
    }
  }, []);

  const clearError = React.useCallback(() => {
    setError(null);
  }, []);

  return { error, isLoading, executeAsync, clearError };
};

// Import React for the error boundary component
import React from 'react';