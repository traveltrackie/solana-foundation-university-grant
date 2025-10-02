/**
 * Critical CSS Inlining System
 * 
 * This module handles critical CSS extraction and inlining for above-the-fold content
 * to improve initial page load performance and reduce render-blocking resources.
 */

// Critical CSS for above-the-fold content
const CRITICAL_CSS = `
  /* Critical styles for initial render */
  * {
    box-sizing: border-box;
  }
  
  body {
    margin: 0;
    padding: 0;
    font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: linear-gradient(135deg, #1a365d 0%, #2d5a87 100%);
    min-height: 100vh;
    overflow-x: hidden;
  }
  
  .app-container {
    min-height: 100vh;
    position: relative;
  }
  
  .app-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #1a365d 0%, #2d5a87 100%);
  }
  
  .loading-content {
    text-align: center;
    color: #ffffff;
    max-width: 400px;
    padding: 2rem;
  }
  
  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid rgba(255, 215, 0, 0.3);
    border-top: 4px solid #FFD700;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
  }
  
  .loading-spinner.large {
    width: 60px;
    height: 60px;
    border-width: 6px;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .skip-link {
    position: absolute;
    top: -40px;
    left: 6px;
    background: #FFD700;
    color: #1a365d;
    padding: 8px;
    text-decoration: none;
    border-radius: 4px;
    z-index: 1000;
    font-weight: 600;
  }
  
  .skip-link:focus {
    top: 6px;
  }
`;

// Critical CSS injection utilities
export const criticalCSSManager = {
  // Inject critical CSS into document head
  injectCriticalCSS: () => {
    if (typeof document === 'undefined') return;
    
    const existingStyle = document.getElementById('critical-css');
    if (existingStyle) return; // Already injected
    
    const style = document.createElement('style');
    style.id = 'critical-css';
    style.textContent = CRITICAL_CSS;
    
    // Insert before any existing stylesheets
    const firstLink = document.querySelector('link[rel="stylesheet"]');
    if (firstLink) {
      document.head.insertBefore(style, firstLink);
    } else {
      document.head.appendChild(style);
    }
    
    console.log('Critical CSS injected');
  },
  
  // Extract critical CSS from existing stylesheets
  extractCriticalCSS: async (aboveFoldSelectors = []) => {
    if (typeof document === 'undefined') return '';
    
    const criticalRules = [];
    const defaultSelectors = [
      'body', 'html', '.app-container', '.app-loading', 
      '.loading-content', '.loading-spinner', '.skip-link'
    ];
    
    const selectors = [...defaultSelectors, ...aboveFoldSelectors];
    
    try {
      // Get all stylesheets
      const stylesheets = Array.from(document.styleSheets);
      
      for (const stylesheet of stylesheets) {
        try {
          const rules = Array.from(stylesheet.cssRules || stylesheet.rules || []);
          
          for (const rule of rules) {
            if (rule.type === CSSRule.STYLE_RULE) {
              // Check if rule selector matches critical selectors
              const matchesCritical = selectors.some(selector => 
                rule.selectorText && rule.selectorText.includes(selector)
              );
              
              if (matchesCritical) {
                criticalRules.push(rule.cssText);
              }
            }
          }
        } catch (e) {
          // Skip cross-origin stylesheets
          console.warn('Cannot access stylesheet rules:', e);
        }
      }
    } catch (error) {
      console.warn('Error extracting critical CSS:', error);
    }
    
    return criticalRules.join('\n');
  },
  
  // Preload non-critical CSS
  preloadNonCriticalCSS: (cssFiles = []) => {
    if (typeof document === 'undefined') return;
    
    cssFiles.forEach(cssFile => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = cssFile;
      link.onload = () => {
        link.rel = 'stylesheet';
      };
      document.head.appendChild(link);
    });
  },
  
  // Load CSS asynchronously
  loadCSSAsync: (href, media = 'all') => {
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.media = 'print'; // Load as print first to avoid render blocking
      link.onload = () => {
        link.media = media; // Switch to target media
        resolve();
      };
      link.onerror = reject;
      document.head.appendChild(link);
    });
  },
  
  // Optimize font loading
  optimizeFontLoading: () => {
    if (typeof document === 'undefined') return;
    
    // Preload critical fonts
    const criticalFonts = [
      'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap'
    ];
    
    criticalFonts.forEach(fontUrl => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = fontUrl;
      link.onload = () => {
        link.rel = 'stylesheet';
      };
      document.head.appendChild(link);
    });
    
    // Add font-display: swap to existing font faces
    const style = document.createElement('style');
    style.textContent = `
      @font-face {
        font-family: 'Poppins';
        font-display: swap;
      }
      @font-face {
        font-family: 'Cinzel';
        font-display: swap;
      }
    `;
    document.head.appendChild(style);
  }
};

// Resource hints for performance
export const resourceHints = {
  // Add DNS prefetch for external resources
  addDNSPrefetch: (domains = []) => {
    if (typeof document === 'undefined') return;
    
    const defaultDomains = [
      'fonts.googleapis.com',
      'fonts.gstatic.com'
    ];
    
    [...defaultDomains, ...domains].forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = `//${domain}`;
      document.head.appendChild(link);
    });
  },
  
  // Preconnect to critical origins
  preconnectOrigins: (origins = []) => {
    if (typeof document === 'undefined') return;
    
    origins.forEach(origin => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });
  },
  
  // Prefetch next page resources
  prefetchResources: (resources = []) => {
    if (typeof document === 'undefined') return;
    
    resources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = resource;
      document.head.appendChild(link);
    });
  }
};

// Initialize critical CSS optimizations
export const initializeCriticalCSS = () => {
  // Inject critical CSS immediately
  criticalCSSManager.injectCriticalCSS();
  
  // Add resource hints
  resourceHints.addDNSPrefetch();
  resourceHints.preconnectOrigins([
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com'
  ]);
  
  // Optimize font loading
  criticalCSSManager.optimizeFontLoading();
  
  console.log('Critical CSS optimizations initialized');
};

export default {
  criticalCSSManager,
  resourceHints,
  initializeCriticalCSS
};