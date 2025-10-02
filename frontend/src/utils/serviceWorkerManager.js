/**
 * Service Worker Manager
 * 
 * This module handles service worker registration, updates, and communication
 * for enhanced offline functionality and caching strategies.
 */

// Service worker configuration
const SW_CONFIG = {
  swUrl: '/sw.js',
  scope: '/',
  updateCheckInterval: 60000, // Check for updates every minute
  maxRetries: 3,
  retryDelay: 5000
};

// Service worker manager class
export class ServiceWorkerManager {
  constructor(config = {}) {
    this.config = { ...SW_CONFIG, ...config };
    this.registration = null;
    this.isSupported = 'serviceWorker' in navigator;
    this.updateAvailable = false;
    this.isOnline = navigator.onLine;
    this.retryCount = 0;
    
    // Event listeners
    this.listeners = {
      updateAvailable: [],
      installed: [],
      error: [],
      offline: [],
      online: []
    };
    
    // Initialize if supported
    if (this.isSupported) {
      this.initialize();
    } else {
      console.warn('Service Worker not supported in this browser');
    }
  }
  
  // Initialize service worker
  async initialize() {
    try {
      // Register service worker
      await this.register();
      
      // Set up online/offline listeners
      this.setupNetworkListeners();
      
      // Set up update checking
      this.setupUpdateChecking();
      
      console.log('Service Worker Manager initialized');
    } catch (error) {
      console.error('Service Worker Manager initialization failed:', error);
      this.emit('error', error);
    }
  }
  
  // Register service worker
  async register() {
    if (!this.isSupported) {
      throw new Error('Service Worker not supported');
    }
    
    try {
      this.registration = await navigator.serviceWorker.register(
        this.config.swUrl,
        { scope: this.config.scope }
      );
      
      console.log('Service Worker registered:', this.registration);
      
      // Handle different registration states
      if (this.registration.installing) {
        console.log('Service Worker installing');
        this.trackInstallation(this.registration.installing);
      } else if (this.registration.waiting) {
        console.log('Service Worker waiting');
        this.updateAvailable = true;
        this.emit('updateAvailable', this.registration.waiting);
      } else if (this.registration.active) {
        console.log('Service Worker active');
        this.emit('installed', this.registration.active);
      }
      
      // Listen for updates
      this.registration.addEventListener('updatefound', () => {
        console.log('Service Worker update found');
        this.trackInstallation(this.registration.installing);
      });
      
      return this.registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      
      // Retry registration
      if (this.retryCount < this.config.maxRetries) {
        this.retryCount++;
        console.log(`Retrying Service Worker registration (${this.retryCount}/${this.config.maxRetries})`);
        
        setTimeout(() => {
          this.register();
        }, this.config.retryDelay);
      } else {
        throw error;
      }
    }
  }
  
  // Track service worker installation
  trackInstallation(worker) {
    worker.addEventListener('statechange', () => {
      console.log('Service Worker state changed:', worker.state);
      
      switch (worker.state) {
        case 'installed':
          if (navigator.serviceWorker.controller) {
            // New service worker installed, update available
            this.updateAvailable = true;
            this.emit('updateAvailable', worker);
          } else {
            // First installation
            this.emit('installed', worker);
          }
          break;
          
        case 'activated':
          console.log('Service Worker activated');
          this.updateAvailable = false;
          break;
          
        case 'redundant':
          console.log('Service Worker redundant');
          break;
      }
    });
  }
  
  // Set up network status listeners
  setupNetworkListeners() {
    window.addEventListener('online', () => {
      console.log('Network: Online');
      this.isOnline = true;
      this.emit('online');
    });
    
    window.addEventListener('offline', () => {
      console.log('Network: Offline');
      this.isOnline = false;
      this.emit('offline');
    });
  }
  
  // Set up automatic update checking
  setupUpdateChecking() {
    if (!this.registration) return;
    
    setInterval(() => {
      if (this.isOnline) {
        this.checkForUpdates();
      }
    }, this.config.updateCheckInterval);
  }
  
  // Check for service worker updates
  async checkForUpdates() {
    if (!this.registration) return;
    
    try {
      await this.registration.update();
      console.log('Service Worker update check completed');
    } catch (error) {
      console.warn('Service Worker update check failed:', error);
    }
  }
  
  // Apply waiting service worker update
  async applyUpdate() {
    if (!this.registration || !this.registration.waiting) {
      console.warn('No service worker update available');
      return false;
    }
    
    try {
      // Send skip waiting message to service worker
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      
      // Wait for controller change
      return new Promise((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          console.log('Service Worker controller changed');
          this.updateAvailable = false;
          resolve(true);
        }, { once: true });
      });
    } catch (error) {
      console.error('Failed to apply service worker update:', error);
      return false;
    }
  }
  
  // Send message to service worker
  async sendMessage(message) {
    if (!this.registration || !this.registration.active) {
      console.warn('No active service worker to send message to');
      return null;
    }
    
    return new Promise((resolve, reject) => {
      const messageChannel = new MessageChannel();
      
      messageChannel.port1.onmessage = (event) => {
        resolve(event.data);
      };
      
      messageChannel.port1.onerror = (error) => {
        reject(error);
      };
      
      this.registration.active.postMessage(message, [messageChannel.port2]);
      
      // Timeout after 10 seconds
      setTimeout(() => {
        reject(new Error('Service Worker message timeout'));
      }, 10000);
    });
  }
  
  // Clear all caches
  async clearCache(cacheName = null) {
    try {
      const result = await this.sendMessage({
        type: 'CLEAR_CACHE',
        payload: { cacheName }
      });
      
      console.log('Cache cleared:', cacheName || 'all');
      return result;
    } catch (error) {
      console.error('Failed to clear cache:', error);
      throw error;
    }
  }
  
  // Preload resources
  async preloadResources(resources = []) {
    try {
      const result = await this.sendMessage({
        type: 'PRELOAD_RESOURCES',
        payload: { resources }
      });
      
      console.log('Resources preloaded:', resources.length);
      return result;
    } catch (error) {
      console.error('Failed to preload resources:', error);
      throw error;
    }
  }
  
  // Get cache status
  async getCacheStatus() {
    try {
      const status = await this.sendMessage({
        type: 'GET_CACHE_STATUS'
      });
      
      console.log('Cache status:', status);
      return status;
    } catch (error) {
      console.error('Failed to get cache status:', error);
      throw error;
    }
  }
  
  // Add event listener
  addEventListener(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }
  
  // Remove event listener
  removeEventListener(event, callback) {
    if (this.listeners[event]) {
      const index = this.listeners[event].indexOf(callback);
      if (index > -1) {
        this.listeners[event].splice(index, 1);
      }
    }
  }
  
  // Emit event
  emit(event, data = null) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Event listener error:', error);
        }
      });
    }
  }
  
  // Unregister service worker
  async unregister() {
    if (!this.registration) return false;
    
    try {
      const result = await this.registration.unregister();
      console.log('Service Worker unregistered:', result);
      this.registration = null;
      return result;
    } catch (error) {
      console.error('Failed to unregister service worker:', error);
      throw error;
    }
  }
  
  // Get registration info
  getRegistrationInfo() {
    if (!this.registration) return null;
    
    return {
      scope: this.registration.scope,
      updateViaCache: this.registration.updateViaCache,
      installing: !!this.registration.installing,
      waiting: !!this.registration.waiting,
      active: !!this.registration.active,
      updateAvailable: this.updateAvailable
    };
  }
}

// Global service worker manager instance
export const serviceWorkerManager = new ServiceWorkerManager();

// Utility functions
export const swUtils = {
  // Check if service worker is supported
  isSupported: () => 'serviceWorker' in navigator,
  
  // Check if app is running in standalone mode (PWA)
  isStandalone: () => {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone ||
           document.referrer.includes('android-app://');
  },
  
  // Check if app can be installed (PWA)
  canInstall: () => {
    return 'beforeinstallprompt' in window;
  },
  
  // Get network information
  getNetworkInfo: () => {
    if ('connection' in navigator) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt,
        saveData: navigator.connection.saveData
      };
    }
    return null;
  },
  
  // Check if device is online
  isOnline: () => navigator.onLine,
  
  // Estimate cache size
  estimateCacheSize: async () => {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          quota: estimate.quota,
          usage: estimate.usage,
          available: estimate.quota - estimate.usage,
          usagePercentage: (estimate.usage / estimate.quota) * 100
        };
      } catch (error) {
        console.warn('Failed to estimate storage:', error);
      }
    }
    return null;
  }
};

// Initialize service worker manager
export const initializeServiceWorker = async () => {
  if (!swUtils.isSupported()) {
    console.warn('Service Worker not supported');
    return null;
  }
  
  try {
    await serviceWorkerManager.initialize();
    
    // Set up update notification
    serviceWorkerManager.addEventListener('updateAvailable', () => {
      console.log('Service Worker update available');
      
      // You can show a notification to user here
      if (window.confirm('A new version is available. Update now?')) {
        serviceWorkerManager.applyUpdate().then(() => {
          window.location.reload();
        });
      }
    });
    
    // Set up offline notification
    serviceWorkerManager.addEventListener('offline', () => {
      console.log('App is now offline');
      // You can show offline indicator here
    });
    
    serviceWorkerManager.addEventListener('online', () => {
      console.log('App is now online');
      // You can hide offline indicator here
    });
    
    return serviceWorkerManager;
  } catch (error) {
    console.error('Service Worker initialization failed:', error);
    return null;
  }
};

export default {
  ServiceWorkerManager,
  serviceWorkerManager,
  swUtils,
  initializeServiceWorker
};