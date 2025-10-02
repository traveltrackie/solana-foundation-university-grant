/**
 * Memory and Battery Optimization System
 * 
 * This module provides comprehensive memory management, battery optimization,
 * and device capability adaptation for long gaming sessions and mobile devices.
 */

// Configuration constants
const OPTIMIZATION_CONFIG = {
  // Memory thresholds (in MB)
  memoryThresholds: {
    low: 100,
    medium: 200,
    high: 500
  },
  
  // Battery thresholds (percentage)
  batteryThresholds: {
    critical: 0.15, // 15%
    low: 0.25,      // 25%
    medium: 0.50    // 50%
  },
  
  // Cleanup intervals
  cleanupIntervals: {
    memory: 30000,    // 30 seconds
    cache: 300000,    // 5 minutes
    session: 600000   // 10 minutes
  },
  
  // Performance adaptation settings
  adaptationSettings: {
    enableAdaptation: true,
    aggressiveMode: false,
    backgroundOptimization: true
  }
};

// Memory Management System
export class MemoryManager {
  constructor() {
    this.memoryInfo = null;
    this.memoryHistory = [];
    this.cleanupTasks = new Set();
    this.isMonitoring = false;
    this.memoryPressure = 'normal'; // 'normal', 'moderate', 'critical'
    
    // Callbacks
    this.callbacks = {
      memoryPressure: [],
      memoryWarning: [],
      cleanup: []
    };
    
    this.initialize();
  }
  
  // Initialize memory management
  initialize() {
    this.startMonitoring();
    this.setupMemoryPressureDetection();
    this.scheduleCleanupTasks();
    
    console.log('Memory Manager initialized');
  }
  
  // Start memory monitoring
  startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.monitorMemoryUsage();
    
    console.log('Memory monitoring started');
  }
  
  // Monitor memory usage
  monitorMemoryUsage() {
    if (!this.isMonitoring) return;
    
    this.updateMemoryInfo();
    
    // Check for memory pressure
    this.checkMemoryPressure();
    
    // Schedule next check
    setTimeout(() => {
      this.monitorMemoryUsage();
    }, 5000); // Check every 5 seconds
  }
  
  // Update memory information
  updateMemoryInfo() {
    if ('memory' in performance) {
      this.memoryInfo = {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit,
        timestamp: Date.now()
      };
      
      // Add to history (keep last 20 entries)
      this.memoryHistory.push(this.memoryInfo);
      if (this.memoryHistory.length > 20) {
        this.memoryHistory.shift();
      }
    } else {
      // Fallback estimation
      this.memoryInfo = {
        used: this.estimateMemoryUsage(),
        total: null,
        limit: null,
        timestamp: Date.now()
      };
    }
  }
  
  // Estimate memory usage when performance.memory is not available
  estimateMemoryUsage() {
    // Rough estimation based on DOM elements and data
    const domElements = document.querySelectorAll('*').length;
    const estimatedPerElement = 1024; // 1KB per element (rough estimate)
    
    return domElements * estimatedPerElement;
  }
  
  // Check for memory pressure
  checkMemoryPressure() {
    if (!this.memoryInfo) return;
    
    const usedMB = this.memoryInfo.used / (1024 * 1024);
    const previousPressure = this.memoryPressure;
    
    if (usedMB > OPTIMIZATION_CONFIG.memoryThresholds.high) {
      this.memoryPressure = 'critical';
    } else if (usedMB > OPTIMIZATION_CONFIG.memoryThresholds.medium) {
      this.memoryPressure = 'moderate';
    } else {
      this.memoryPressure = 'normal';
    }
    
    // Trigger callbacks if pressure changed
    if (previousPressure !== this.memoryPressure) {
      this.emit('memoryPressure', {
        level: this.memoryPressure,
        usedMB,
        previousLevel: previousPressure
      });
      
      // Trigger automatic cleanup for high pressure
      if (this.memoryPressure === 'critical') {
        this.performAggressiveCleanup();
      } else if (this.memoryPressure === 'moderate') {
        this.performModerateCleanup();
      }
    }
  }
  
  // Setup memory pressure detection using browser API
  setupMemoryPressureDetection() {
    // Use PerformanceObserver for memory pressure if available
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.entryType === 'measure' && entry.name.includes('memory')) {
              console.log('Memory performance entry:', entry);
            }
          });
        });
        
        observer.observe({ entryTypes: ['measure'] });
      } catch (error) {
        console.warn('PerformanceObserver setup failed:', error);
      }
    }
    
    // Listen for memory pressure events (if supported)
    if ('onmemorywarning' in window) {
      window.addEventListener('memorywarning', () => {
        console.warn('System memory warning detected');
        this.emit('memoryWarning', { source: 'system' });
        this.performAggressiveCleanup();
      });
    }
  }
  
  // Schedule cleanup tasks
  scheduleCleanupTasks() {
    // Regular memory cleanup
    setInterval(() => {
      this.performRoutineCleanup();
    }, OPTIMIZATION_CONFIG.cleanupIntervals.memory);
    
    // Cache cleanup
    setInterval(() => {
      this.cleanupCaches();
    }, OPTIMIZATION_CONFIG.cleanupIntervals.cache);
    
    // Session cleanup
    setInterval(() => {
      this.cleanupSessionData();
    }, OPTIMIZATION_CONFIG.cleanupIntervals.session);
  }
  
  // Perform routine cleanup
  performRoutineCleanup() {
    console.log('Performing routine memory cleanup');
    
    // Clear unused DOM references
    this.clearUnusedDOMReferences();
    
    // Cleanup event listeners
    this.cleanupEventListeners();
    
    // Force garbage collection if available
    this.forceGarbageCollection();
    
    this.emit('cleanup', { type: 'routine' });
  }
  
  // Perform moderate cleanup
  performModerateCleanup() {
    console.log('Performing moderate memory cleanup');
    
    this.performRoutineCleanup();
    
    // Clear image caches
    this.clearImageCaches();
    
    // Reduce animation complexity
    this.reduceAnimationComplexity();
    
    this.emit('cleanup', { type: 'moderate' });
  }
  
  // Perform aggressive cleanup
  performAggressiveCleanup() {
    console.warn('Performing aggressive memory cleanup');
    
    this.performModerateCleanup();
    
    // Clear all non-essential caches
    this.clearAllCaches();
    
    // Disable non-essential features
    this.disableNonEssentialFeatures();
    
    // Reduce quality settings
    this.reduceQualitySettings();
    
    this.emit('cleanup', { type: 'aggressive' });
  }
  
  // Clear unused DOM references
  clearUnusedDOMReferences() {
    // Remove detached DOM nodes
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: (node) => {
          return node.parentNode ? NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    
    const detachedNodes = [];
    let node;
    while (node = walker.nextNode()) {
      detachedNodes.push(node);
    }
    
    detachedNodes.forEach(node => {
      if (node.parentNode) {
        node.parentNode.removeChild(node);
      }
    });
  }
  
  // Cleanup event listeners
  cleanupEventListeners() {
    // This would need to be implemented based on your specific event listener tracking
    console.log('Cleaning up event listeners');
  }
  
  // Clear image caches
  clearImageCaches() {
    // Clear blob URLs
    const images = document.querySelectorAll('img[src^="blob:"]');
    images.forEach(img => {
      URL.revokeObjectURL(img.src);
    });
    
    // Clear canvas contexts
    const canvases = document.querySelectorAll('canvas');
    canvases.forEach(canvas => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
  }
  
  // Clear all caches
  clearAllCaches() {
    if ('caches' in window) {
      caches.keys().then(cacheNames => {
        cacheNames.forEach(cacheName => {
          if (!cacheName.includes('critical')) {
            caches.delete(cacheName);
          }
        });
      });
    }
  }
  
  // Cleanup caches
  cleanupCaches() {
    if ('caches' in window) {
      caches.keys().then(cacheNames => {
        cacheNames.forEach(cacheName => {
          if (cacheName.includes('temp') || cacheName.includes('old')) {
            caches.delete(cacheName);
          }
        });
      });
    }
  }
  
  // Cleanup session data
  cleanupSessionData() {
    // Clear old session storage entries
    const sessionKeys = Object.keys(sessionStorage);
    const now = Date.now();
    
    sessionKeys.forEach(key => {
      if (key.startsWith('temp_') || key.startsWith('cache_')) {
        try {
          const data = JSON.parse(sessionStorage.getItem(key));
          if (data.timestamp && (now - data.timestamp) > 600000) { // 10 minutes
            sessionStorage.removeItem(key);
          }
        } catch (error) {
          // Remove invalid entries
          sessionStorage.removeItem(key);
        }
      }
    });
  }
  
  // Force garbage collection
  forceGarbageCollection() {
    if (window.gc) {
      window.gc();
    }
  }
  
  // Reduce animation complexity
  reduceAnimationComplexity() {
    document.documentElement.style.setProperty('--animation-complexity', 'low');
  }
  
  // Disable non-essential features
  disableNonEssentialFeatures() {
    document.documentElement.classList.add('memory-constrained');
  }
  
  // Reduce quality settings
  reduceQualitySettings() {
    document.documentElement.style.setProperty('--image-quality', '0.7');
    document.documentElement.style.setProperty('--animation-duration-multiplier', '0.5');
  }
  
  // Get memory statistics
  getMemoryStats() {
    return {
      current: this.memoryInfo,
      pressure: this.memoryPressure,
      history: this.memoryHistory.slice(-10), // Last 10 entries
      isMonitoring: this.isMonitoring
    };
  }
  
  // Add event listener
  addEventListener(event, callback) {
    if (this.callbacks[event]) {
      this.callbacks[event].push(callback);
    }
  }
  
  // Remove event listener
  removeEventListener(event, callback) {
    if (this.callbacks[event]) {
      const index = this.callbacks[event].indexOf(callback);
      if (index > -1) {
        this.callbacks[event].splice(index, 1);
      }
    }
  }
  
  // Emit event
  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }
}

// Battery Optimization System
export class BatteryOptimizer {
  constructor() {
    this.batteryInfo = null;
    this.batteryLevel = 'unknown';
    this.isCharging = false;
    this.optimizationLevel = 'normal';
    this.isMonitoring = false;
    
    // Callbacks
    this.callbacks = {
      batteryChange: [],
      lowBattery: [],
      optimizationChange: []
    };
    
    this.initialize();
  }
  
  // Initialize battery optimization
  async initialize() {
    await this.getBatteryInfo();
    this.startMonitoring();
    this.setupBatteryOptimizations();
    
    console.log('Battery Optimizer initialized');
  }
  
  // Get battery information
  async getBatteryInfo() {
    if ('getBattery' in navigator) {
      try {
        this.batteryInfo = await navigator.getBattery();
        this.updateBatteryStatus();
        this.setupBatteryEventListeners();
      } catch (error) {
        console.warn('Battery API not available:', error);
        this.batteryInfo = null;
      }
    }
  }
  
  // Update battery status
  updateBatteryStatus() {
    if (!this.batteryInfo) return;
    
    const level = this.batteryInfo.level;
    const charging = this.batteryInfo.charging;
    
    const previousLevel = this.batteryLevel;
    const previousCharging = this.isCharging;
    
    // Determine battery level category
    if (level <= OPTIMIZATION_CONFIG.batteryThresholds.critical) {
      this.batteryLevel = 'critical';
    } else if (level <= OPTIMIZATION_CONFIG.batteryThresholds.low) {
      this.batteryLevel = 'low';
    } else if (level <= OPTIMIZATION_CONFIG.batteryThresholds.medium) {
      this.batteryLevel = 'medium';
    } else {
      this.batteryLevel = 'high';
    }
    
    this.isCharging = charging;
    
    // Emit events if status changed
    if (previousLevel !== this.batteryLevel || previousCharging !== this.isCharging) {
      this.emit('batteryChange', {
        level: this.batteryLevel,
        percentage: level,
        charging: this.isCharging,
        previousLevel,
        previousCharging
      });
      
      this.adaptToBatteryLevel();
    }
  }
  
  // Setup battery event listeners
  setupBatteryEventListeners() {
    if (!this.batteryInfo) return;
    
    this.batteryInfo.addEventListener('levelchange', () => {
      this.updateBatteryStatus();
    });
    
    this.batteryInfo.addEventListener('chargingchange', () => {
      this.updateBatteryStatus();
    });
  }
  
  // Start battery monitoring
  startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    
    // Monitor battery status periodically
    setInterval(() => {
      this.updateBatteryStatus();
    }, 30000); // Check every 30 seconds
    
    console.log('Battery monitoring started');
  }
  
  // Adapt to battery level
  adaptToBatteryLevel() {
    const previousOptimization = this.optimizationLevel;
    
    if (this.batteryLevel === 'critical' && !this.isCharging) {
      this.optimizationLevel = 'aggressive';
      this.applyAggressiveBatteryOptimization();
    } else if (this.batteryLevel === 'low' && !this.isCharging) {
      this.optimizationLevel = 'moderate';
      this.applyModerateBatteryOptimization();
    } else if (this.isCharging || this.batteryLevel === 'high') {
      this.optimizationLevel = 'normal';
      this.applyNormalBatteryOptimization();
    }
    
    if (previousOptimization !== this.optimizationLevel) {
      this.emit('optimizationChange', {
        level: this.optimizationLevel,
        batteryLevel: this.batteryLevel,
        isCharging: this.isCharging
      });
    }
  }
  
  // Apply normal battery optimization
  applyNormalBatteryOptimization() {
    console.log('Applying normal battery optimization');
    
    document.documentElement.classList.remove('battery-saver', 'battery-critical');
    document.documentElement.style.setProperty('--battery-optimization', 'normal');
  }
  
  // Apply moderate battery optimization
  applyModerateBatteryOptimization() {
    console.log('Applying moderate battery optimization');
    
    document.documentElement.classList.add('battery-saver');
    document.documentElement.classList.remove('battery-critical');
    document.documentElement.style.setProperty('--battery-optimization', 'moderate');
    
    // Reduce animation frequency
    document.documentElement.style.setProperty('--animation-duration-multiplier', '0.7');
    
    // Reduce background activity
    this.reduceBackgroundActivity();
  }
  
  // Apply aggressive battery optimization
  applyAggressiveBatteryOptimization() {
    console.warn('Applying aggressive battery optimization');
    
    document.documentElement.classList.add('battery-saver', 'battery-critical');
    document.documentElement.style.setProperty('--battery-optimization', 'aggressive');
    
    // Disable animations
    document.documentElement.style.setProperty('--animation-duration-multiplier', '0.01');
    
    // Disable non-essential features
    this.disableNonEssentialFeatures();
    
    // Reduce CPU usage
    this.reduceCPUUsage();
    
    this.emit('lowBattery', {
      level: this.batteryLevel,
      percentage: this.batteryInfo?.level || 0
    });
  }
  
  // Setup battery optimizations
  setupBatteryOptimizations() {
    // Add CSS for battery-aware styles
    const style = document.createElement('style');
    style.textContent = `
      .battery-saver .animate-treasure-glow,
      .battery-saver .animate-coin-spin {
        animation-play-state: paused;
      }
      
      .battery-critical * {
        animation: none !important;
        transition: none !important;
      }
      
      .battery-critical .loading-spinner {
        animation: none !important;
        border: 2px solid #ccc;
      }
    `;
    document.head.appendChild(style);
  }
  
  // Reduce background activity
  reduceBackgroundActivity() {
    // Reduce timer frequencies
    // This would need to be implemented based on your specific timers
    console.log('Reducing background activity');
  }
  
  // Disable non-essential features
  disableNonEssentialFeatures() {
    // Disable particle effects, complex animations, etc.
    document.documentElement.classList.add('features-disabled');
  }
  
  // Reduce CPU usage
  reduceCPUUsage() {
    // Reduce polling frequencies, disable heavy computations
    console.log('Reducing CPU usage for battery optimization');
  }
  
  // Get battery statistics
  getBatteryStats() {
    return {
      level: this.batteryLevel,
      percentage: this.batteryInfo?.level || null,
      charging: this.isCharging,
      optimizationLevel: this.optimizationLevel,
      isMonitoring: this.isMonitoring,
      supported: !!this.batteryInfo
    };
  }
  
  // Add event listener
  addEventListener(event, callback) {
    if (this.callbacks[event]) {
      this.callbacks[event].push(callback);
    }
  }
  
  // Remove event listener
  removeEventListener(event, callback) {
    if (this.callbacks[event]) {
      const index = this.callbacks[event].indexOf(callback);
      if (index > -1) {
        this.callbacks[event].splice(index, 1);
      }
    }
  }
  
  // Emit event
  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }
}

// Device Capability Adapter
export class DeviceCapabilityAdapter {
  constructor() {
    this.capabilities = null;
    this.adaptationLevel = 'auto';
    this.isAdapting = false;
    
    this.detectCapabilities();
  }
  
  // Detect device capabilities
  detectCapabilities() {
    this.capabilities = {
      // Memory
      memory: navigator.deviceMemory || this.estimateMemory(),
      
      // CPU
      cores: navigator.hardwareConcurrency || 4,
      
      // Network
      connection: navigator.connection ? {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt,
        saveData: navigator.connection.saveData
      } : null,
      
      // Display
      screen: {
        width: screen.width,
        height: screen.height,
        pixelRatio: window.devicePixelRatio || 1
      },
      
      // Touch
      touch: 'ontouchstart' in window,
      
      // Performance
      performance: this.estimatePerformanceLevel()
    };
    
    console.log('Device capabilities detected:', this.capabilities);
    this.adaptToCapabilities();
  }
  
  // Estimate memory if deviceMemory is not available
  estimateMemory() {
    // Rough estimation based on user agent and other factors
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (userAgent.includes('mobile') || userAgent.includes('android')) {
      return 4; // Assume 4GB for mobile devices
    }
    
    return 8; // Assume 8GB for desktop
  }
  
  // Estimate performance level
  estimatePerformanceLevel() {
    const memory = this.capabilities?.memory || navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    
    if (memory >= 8 && cores >= 8) {
      return 'high';
    } else if (memory >= 4 && cores >= 4) {
      return 'medium';
    } else {
      return 'low';
    }
  }
  
  // Adapt to device capabilities
  adaptToCapabilities() {
    if (!this.capabilities) return;
    
    const { memory, cores, performance, connection } = this.capabilities;
    
    // Set performance mode based on capabilities
    if (performance === 'low' || memory <= 2) {
      this.setAdaptationLevel('conservative');
    } else if (performance === 'high' && memory >= 8) {
      this.setAdaptationLevel('enhanced');
    } else {
      this.setAdaptationLevel('balanced');
    }
    
    // Adapt to network conditions
    if (connection?.saveData || connection?.effectiveType === 'slow-2g') {
      this.applyDataSavingMode();
    }
  }
  
  // Set adaptation level
  setAdaptationLevel(level) {
    this.adaptationLevel = level;
    
    const root = document.documentElement;
    root.className = root.className.replace(/adaptation-\w+/g, '');
    root.classList.add(`adaptation-${level}`);
    
    console.log(`Device adaptation level set to: ${level}`);
  }
  
  // Apply data saving mode
  applyDataSavingMode() {
    document.documentElement.classList.add('data-saver');
    document.documentElement.style.setProperty('--image-quality', '0.6');
    
    console.log('Data saving mode enabled');
  }
  
  // Get capability information
  getCapabilities() {
    return this.capabilities;
  }
}

// Global instances
export const memoryManager = new MemoryManager();
export const batteryOptimizer = new BatteryOptimizer();
export const deviceAdapter = new DeviceCapabilityAdapter();

// Initialize all optimization systems
export const initializeMemoryBatteryOptimization = async () => {
  console.log('Initializing memory and battery optimization systems...');
  
  // Set up cross-system communication
  memoryManager.addEventListener('memoryPressure', ({ level }) => {
    if (level === 'critical') {
      batteryOptimizer.applyAggressiveBatteryOptimization();
    }
  });
  
  batteryOptimizer.addEventListener('lowBattery', () => {
    memoryManager.performAggressiveCleanup();
  });
  
  console.log('Memory and battery optimization systems initialized');
};

export default {
  MemoryManager,
  BatteryOptimizer,
  DeviceCapabilityAdapter,
  memoryManager,
  batteryOptimizer,
  deviceAdapter,
  initializeMemoryBatteryOptimization
};