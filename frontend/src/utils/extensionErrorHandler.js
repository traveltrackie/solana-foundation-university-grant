// Extension Error Handler
// Prevents browser extension errors from breaking the application

/**
 * Defensive wrapper to prevent browser extension errors
 * This handles common issues with wallet extensions and content scripts
 */
export const initializeExtensionErrorHandling = () => {
  // Prevent 'in' operator errors from extensions
  const originalConsoleError = console.error;
  
  console.error = (...args) => {
    const errorMessage = args.join(' ');
    
    // Filter out known extension errors that don't affect our app
    const extensionErrors = [
      'contentScript.js',
      'solanaActionsContentScript.js',
      "Cannot use 'in' operator to search for 'animation' in undefined",
      "Cannot use 'in' operator",
      'Extension context invalidated',
      'chrome-extension://',
      'moz-extension://',
      'Ha (contentScript.js',
      'Nc (solanaActionsContentScript.js'
    ];
    
    const isExtensionError = extensionErrors.some(pattern => 
      errorMessage.includes(pattern)
    );
    
    if (!isExtensionError) {
      originalConsoleError.apply(console, args);
    }
  };

  // Override console.warn as well for extension warnings
  const originalConsoleWarn = console.warn;
  console.warn = (...args) => {
    const errorMessage = args.join(' ');
    
    const extensionErrors = [
      'contentScript.js',
      'solanaActionsContentScript.js',
      "Cannot use 'in' operator",
      'Extension context invalidated',
      'chrome-extension://',
      'moz-extension://'
    ];
    
    const isExtensionError = extensionErrors.some(pattern => 
      errorMessage.includes(pattern)
    );
    
    if (!isExtensionError) {
      originalConsoleWarn.apply(console, args);
    }
  };

  // Handle unhandled promise rejections from extensions
  window.addEventListener('unhandledrejection', (event) => {
    const errorMessage = event.reason?.message || event.reason || '';
    
    if (errorMessage.includes('contentScript') || 
        errorMessage.includes('Extension') ||
        errorMessage.includes('chrome-extension') ||
        errorMessage.includes('moz-extension') ||
        errorMessage.includes("Cannot use 'in' operator")) {
      event.preventDefault(); // Prevent the error from showing in console
    }
  });

  // Handle general errors from extensions
  window.addEventListener('error', (event) => {
    const errorMessage = event.message || '';
    const filename = event.filename || '';
    
    if (filename.includes('contentScript') || 
        filename.includes('extension') ||
        filename.includes('solanaActionsContentScript') ||
        errorMessage.includes("Cannot use 'in' operator") ||
        errorMessage.includes('animation') && errorMessage.includes('undefined')) {
      event.preventDefault(); // Prevent the error from showing in console
      return true; // Indicate that the error was handled
    }
  });

  // Additional protection for styled-components animation errors
  const originalObjectHasOwnProperty = Object.prototype.hasOwnProperty;
  Object.prototype.hasOwnProperty = function(prop) {
    try {
      return originalObjectHasOwnProperty.call(this, prop);
    } catch (error) {
      // If there's an error checking the property, assume it doesn't exist
      return false;
    }
  };
};

/**
 * Safe object property checker to prevent 'in' operator errors
 */
export const safeHasProperty = (obj, prop) => {
  try {
    return obj && typeof obj === 'object' && prop in obj;
  } catch (error) {
    return false;
  }
};

/**
 * Safe object access to prevent extension-related errors
 */
export const safeObjectAccess = (obj, path, defaultValue = undefined) => {
  try {
    if (!obj || typeof obj !== 'object') return defaultValue;
    
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (!safeHasProperty(current, key)) {
        return defaultValue;
      }
      current = current[key];
    }
    
    return current;
  } catch (error) {
    return defaultValue;
  }
};