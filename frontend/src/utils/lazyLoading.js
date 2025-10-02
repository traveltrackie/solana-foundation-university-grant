/**
 * Enhanced Lazy Loading System with Intersection Observer API
 * 
 * This module provides advanced lazy loading capabilities for images, components,
 * and other resources to improve performance and reduce initial load times.
 */

// Intersection Observer configuration
const OBSERVER_CONFIG = {
  root: null,
  rootMargin: '50px 0px', // Start loading 50px before element enters viewport
  threshold: [0, 0.1, 0.5, 1.0] // Multiple thresholds for different loading strategies
};

// Lazy loading manager
export class LazyLoadManager {
  constructor(config = {}) {
    this.config = { ...OBSERVER_CONFIG, ...config };
    this.observers = new Map();
    this.loadedElements = new WeakSet();
    this.loadingElements = new WeakSet();
    
    // Initialize intersection observer if supported
    if ('IntersectionObserver' in window) {
      this.initializeObserver();
    } else {
      console.warn('IntersectionObserver not supported, falling back to immediate loading');
    }
  }
  
  initializeObserver() {
    this.imageObserver = new IntersectionObserver(
      this.handleImageIntersection.bind(this),
      this.config
    );
    
    this.componentObserver = new IntersectionObserver(
      this.handleComponentIntersection.bind(this),
      { ...this.config, rootMargin: '100px 0px' } // Larger margin for components
    );
  }
  
  // Handle image intersection
  handleImageIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting && !this.loadingElements.has(entry.target)) {
        this.loadImage(entry.target);
      }
    });
  }
  
  // Handle component intersection
  handleComponentIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting && !this.loadingElements.has(entry.target)) {
        this.loadComponent(entry.target);
      }
    });
  }
  
  // Load image with progressive enhancement
  async loadImage(img) {
    if (this.loadedElements.has(img) || this.loadingElements.has(img)) {
      return;
    }
    
    this.loadingElements.add(img);
    
    try {
      const src = img.dataset.src || img.dataset.lazySrc;
      const srcset = img.dataset.srcset || img.dataset.lazySrcset;
      
      if (!src && !srcset) {
        console.warn('No lazy src found for image:', img);
        return;
      }
      
      // Add loading class
      img.classList.add('lazy-loading');
      
      // Create new image for preloading
      const imageLoader = new Image();
      
      // Set up promise for image loading
      const loadPromise = new Promise((resolve, reject) => {
        imageLoader.onload = resolve;
        imageLoader.onerror = reject;
        
        // Set timeout for slow connections
        setTimeout(() => reject(new Error('Image load timeout')), 10000);
      });
      
      // Start loading
      if (srcset) {
        imageLoader.srcset = srcset;
      }
      imageLoader.src = src;
      
      // Wait for image to load
      await loadPromise;
      
      // Apply loaded image to actual element
      if (srcset) {
        img.srcset = srcset;
      }
      img.src = src;
      
      // Update classes
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-loaded');
      
      // Mark as loaded
      this.loadedElements.add(img);
      this.loadingElements.delete(img);
      
      // Stop observing
      if (this.imageObserver) {
        this.imageObserver.unobserve(img);
      }
      
      // Dispatch custom event
      img.dispatchEvent(new CustomEvent('lazyloaded', {
        detail: { src, srcset }
      }));
      
    } catch (error) {
      console.error('Failed to load lazy image:', error);
      
      // Handle error - show fallback
      const fallback = img.dataset.fallback || img.dataset.placeholder;
      if (fallback) {
        img.src = fallback;
      }
      
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-error');
      this.loadingElements.delete(img);
    }
  }
  
  // Load component lazily
  async loadComponent(element) {
    if (this.loadedElements.has(element) || this.loadingElements.has(element)) {
      return;
    }
    
    this.loadingElements.add(element);
    
    try {
      const componentName = element.dataset.lazyComponent;
      const componentProps = element.dataset.lazyProps ? 
        JSON.parse(element.dataset.lazyProps) : {};
      
      if (!componentName) {
        console.warn('No lazy component name found:', element);
        return;
      }
      
      // Add loading state
      element.classList.add('component-loading');
      
      // Dynamic import based on component name
      const componentModule = await this.importComponent(componentName);
      
      if (componentModule && componentModule.default) {
        // Create and render component
        const ComponentClass = componentModule.default;
        
        // Dispatch event for React to handle rendering
        element.dispatchEvent(new CustomEvent('lazycomponent', {
          detail: { 
            Component: ComponentClass, 
            props: componentProps,
            element 
          }
        }));
        
        this.loadedElements.add(element);
        element.classList.remove('component-loading');
        element.classList.add('component-loaded');
      }
      
      this.loadingElements.delete(element);
      
      if (this.componentObserver) {
        this.componentObserver.unobserve(element);
      }
      
    } catch (error) {
      console.error('Failed to load lazy component:', error);
      element.classList.remove('component-loading');
      element.classList.add('component-error');
      this.loadingElements.delete(element);
    }
  }
  
  // Dynamic component import
  async importComponent(componentName) {
    const componentMap = {
      'TokenWalletModal': () => import('../components/common/TokenWalletModal'),
      'MapModal': () => import('../components/common/MapModal'),
      'HowToPlayModal': () => import('../components/common/HowToPlayModal'),
      'TermsAndConditionsModal': () => import('../components/common/TermsAndConditionsModal'),
      'AudioPlayer': () => import('../components/common/AudioPlayer'),
      // Add more components as needed
    };
    
    const importFunction = componentMap[componentName];
    if (!importFunction) {
      throw new Error(`Unknown component: ${componentName}`);
    }
    
    return await importFunction();
  }
  
  // Observe images for lazy loading
  observeImages(selector = 'img[data-src], img[data-lazy-src]') {
    if (!this.imageObserver) {
      // Fallback: load all images immediately
      document.querySelectorAll(selector).forEach(img => {
        this.loadImage(img);
      });
      return;
    }
    
    document.querySelectorAll(selector).forEach(img => {
      // Skip if already loaded or loading
      if (this.loadedElements.has(img) || this.loadingElements.has(img)) {
        return;
      }
      
      // Add lazy loading styles
      img.classList.add('lazy');
      
      // Start observing
      this.imageObserver.observe(img);
    });
  }
  
  // Observe components for lazy loading
  observeComponents(selector = '[data-lazy-component]') {
    if (!this.componentObserver) {
      return;
    }
    
    document.querySelectorAll(selector).forEach(element => {
      if (this.loadedElements.has(element) || this.loadingElements.has(element)) {
        return;
      }
      
      element.classList.add('lazy-component');
      this.componentObserver.observe(element);
    });
  }
  
  // Preload critical images
  preloadCriticalImages(images = []) {
    const criticalImages = [
      '/assets/images/others/favicon.ico',
      '/assets/images/background/treasure-bg.jpg',
      ...images
    ];
    
    criticalImages.forEach(src => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      document.head.appendChild(link);
    });
  }
  
  // Load images in viewport immediately
  loadVisibleImages() {
    const images = document.querySelectorAll('img[data-src]:not(.lazy-loaded)');
    
    images.forEach(img => {
      const rect = img.getBoundingClientRect();
      const isVisible = (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
      );
      
      if (isVisible) {
        this.loadImage(img);
      }
    });
  }
  
  // Cleanup observers
  disconnect() {
    if (this.imageObserver) {
      this.imageObserver.disconnect();
    }
    if (this.componentObserver) {
      this.componentObserver.disconnect();
    }
    this.observers.clear();
  }
}

// Global lazy load manager instance
export const lazyLoadManager = new LazyLoadManager();

// Utility functions for React components
export const lazyLoadUtils = {
  // Create lazy image component props
  createLazyImageProps: (src, options = {}) => {
    const {
      placeholder = '/assets/images/others/placeholder.jpg',
      alt = '',
      className = '',
      sizes = '',
      srcset = ''
    } = options;
    
    return {
      'data-src': src,
      'data-srcset': srcset,
      'data-placeholder': placeholder,
      src: placeholder, // Show placeholder initially
      alt,
      className: `lazy ${className}`,
      sizes,
      loading: 'lazy', // Native lazy loading as fallback
      onLoad: (e) => {
        // Remove lazy class when loaded
        e.target.classList.add('lazy-loaded');
      },
      onError: (e) => {
        // Handle error
        e.target.classList.add('lazy-error');
        if (placeholder && e.target.src !== placeholder) {
          e.target.src = placeholder;
        }
      }
    };
  },
  
  // Create responsive image srcset
  createResponsiveSrcSet: (baseUrl, sizes = [320, 640, 1024, 1920]) => {
    return sizes.map(size => `${baseUrl}?w=${size} ${size}w`).join(', ');
  },
  
  // Generate sizes attribute for responsive images
  generateSizesAttribute: (breakpoints = {}) => {
    const defaultBreakpoints = {
      mobile: '(max-width: 768px) 100vw',
      tablet: '(max-width: 1024px) 50vw',
      desktop: '25vw'
    };
    
    const merged = { ...defaultBreakpoints, ...breakpoints };
    return Object.values(merged).join(', ');
  }
};

// Initialize lazy loading system
export const initializeLazyLoading = () => {
  // Preload critical images
  lazyLoadManager.preloadCriticalImages();
  
  // Start observing existing images
  lazyLoadManager.observeImages();
  
  // Start observing lazy components
  lazyLoadManager.observeComponents();
  
  // Load visible images immediately
  lazyLoadManager.loadVisibleImages();
  
  // Set up mutation observer for dynamically added content
  if ('MutationObserver' in window) {
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check for new lazy images
            const lazyImages = node.querySelectorAll ? 
              node.querySelectorAll('img[data-src], img[data-lazy-src]') : [];
            lazyImages.forEach(img => lazyLoadManager.imageObserver?.observe(img));
            
            // Check for new lazy components
            const lazyComponents = node.querySelectorAll ? 
              node.querySelectorAll('[data-lazy-component]') : [];
            lazyComponents.forEach(el => lazyLoadManager.componentObserver?.observe(el));
          }
        });
      });
    });
    
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
  
  console.log('Lazy loading system initialized');
};

export default {
  LazyLoadManager,
  lazyLoadManager,
  lazyLoadUtils,
  initializeLazyLoading
};