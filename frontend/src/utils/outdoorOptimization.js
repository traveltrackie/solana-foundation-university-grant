/**
 * Outdoor Mobile Usage Optimization Utilities
 * Provides utilities for optimizing mobile experience in outdoor conditions
 */

// Battery level thresholds
export const BATTERY_LEVELS = {
  CRITICAL: 0.15, // 15%
  LOW: 0.25,      // 25%
  MEDIUM: 0.50,   // 50%
  HIGH: 0.75      // 75%
};

// Network connection types
export const CONNECTION_TYPES = {
  SLOW_2G: 'slow-2g',
  TWO_G: '2g',
  THREE_G: '3g',
  FOUR_G: '4g',
  WIFI: 'wifi',
  UNKNOWN: 'unknown'
};

// Data usage monitoring
export const DATA_USAGE_LIMITS = {
  LOW: 1024 * 1024,      // 1MB
  MEDIUM: 5 * 1024 * 1024, // 5MB
  HIGH: 10 * 1024 * 1024   // 10MB
};

/**
 * Battery API utilities
 */
export class BatteryManager {
  constructor() {
    this.battery = null;
    this.listeners = new Map();
    this.init();
  }

  async init() {
    try {
      if ('getBattery' in navigator) {
        this.battery = await navigator.getBattery();
        this.setupEventListeners();
      }
    } catch (error) {
      console.warn('Battery API not supported:', error);
    }
  }

  setupEventListeners() {
    if (!this.battery) return;

    this.battery.addEventListener('levelchange', () => {
      this.emit('levelchange', this.getLevel());
    });

    this.battery.addEventListener('chargingchange', () => {
      this.emit('chargingchange', this.isCharging());
    });

    this.battery.addEventListener('chargingtimechange', () => {
      this.emit('chargingtimechange', this.getChargingTime());
    });

    this.battery.addEventListener('dischargingtimechange', () => {
      this.emit('dischargingtimechange', this.getDischargingTime());
    });
  }

  getLevel() {
    return this.battery ? this.battery.level : 1;
  }

  isCharging() {
    return this.battery ? this.battery.charging : false;
  }

  getChargingTime() {
    return this.battery ? this.battery.chargingTime : Infinity;
  }

  getDischargingTime() {
    return this.battery ? this.battery.dischargingTime : Infinity;
  }

  getBatteryStatus() {
    const level = this.getLevel();
    
    if (level <= BATTERY_LEVELS.CRITICAL) return 'critical';
    if (level <= BATTERY_LEVELS.LOW) return 'low';
    if (level <= BATTERY_LEVELS.MEDIUM) return 'medium';
    return 'high';
  }

  isBatteryLow() {
    return this.getLevel() <= BATTERY_LEVELS.LOW;
  }

  isBatteryCritical() {
    return this.getLevel() <= BATTERY_LEVELS.CRITICAL;
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Battery event callback error:', error);
        }
      });
    }
  }
}

/**
 * Network connection monitoring
 */
export class NetworkManager {
  constructor() {
    this.connection = null;
    this.listeners = new Map();
    this.dataUsage = 0;
    this.init();
  }

  init() {
    // Get connection info
    this.connection = navigator.connection || 
                     navigator.mozConnection || 
                     navigator.webkitConnection;

    if (this.connection) {
      this.setupEventListeners();
    }
  }

  setupEventListeners() {
    if (!this.connection) return;

    this.connection.addEventListener('change', () => {
      this.emit('connectionchange', this.getConnectionInfo());
    });
  }

  getConnectionInfo() {
    if (!this.connection) {
      return {
        type: CONNECTION_TYPES.UNKNOWN,
        effectiveType: CONNECTION_TYPES.UNKNOWN,
        downlink: null,
        rtt: null,
        saveData: false
      };
    }

    return {
      type: this.connection.type || CONNECTION_TYPES.UNKNOWN,
      effectiveType: this.connection.effectiveType || CONNECTION_TYPES.UNKNOWN,
      downlink: this.connection.downlink,
      rtt: this.connection.rtt,
      saveData: this.connection.saveData || false
    };
  }

  isSlowConnection() {
    const info = this.getConnectionInfo();
    return info.effectiveType === CONNECTION_TYPES.SLOW_2G || 
           info.effectiveType === CONNECTION_TYPES.TWO_G ||
           (info.downlink && info.downlink < 1.5);
  }

  isFastConnection() {
    const info = this.getConnectionInfo();
    return info.effectiveType === CONNECTION_TYPES.FOUR_G ||
           info.type === CONNECTION_TYPES.WIFI ||
           (info.downlink && info.downlink > 10);
  }

  shouldSaveData() {
    const info = this.getConnectionInfo();
    return info.saveData || this.isSlowConnection();
  }

  trackDataUsage(bytes) {
    this.dataUsage += bytes;
    this.emit('datausage', this.dataUsage);
  }

  getDataUsage() {
    return this.dataUsage;
  }

  resetDataUsage() {
    this.dataUsage = 0;
  }

  getDataUsageStatus() {
    if (this.dataUsage >= DATA_USAGE_LIMITS.HIGH) return 'high';
    if (this.dataUsage >= DATA_USAGE_LIMITS.MEDIUM) return 'medium';
    if (this.dataUsage >= DATA_USAGE_LIMITS.LOW) return 'low';
    return 'minimal';
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Network event callback error:', error);
        }
      });
    }
  }
}

/**
 * Ambient light detection
 */
export class AmbientLightManager {
  constructor() {
    this.lightLevel = null;
    this.listeners = new Map();
    this.init();
  }

  init() {
    // Try to access ambient light sensor
    if ('AmbientLightSensor' in window) {
      try {
        this.sensor = new AmbientLightSensor({ frequency: 1 });
        this.sensor.addEventListener('reading', () => {
          this.lightLevel = this.sensor.illuminance;
          this.emit('lightchange', this.lightLevel);
        });
        this.sensor.start();
      } catch (error) {
        console.warn('Ambient Light Sensor not available:', error);
      }
    }

    // Fallback: detect based on time of day
    this.estimateLightLevel();
  }

  estimateLightLevel() {
    const hour = new Date().getHours();
    
    // Rough estimation based on time
    if (hour >= 6 && hour <= 18) {
      this.lightLevel = 1000; // Daylight
    } else if (hour >= 19 || hour <= 5) {
      this.lightLevel = 10; // Night
    } else {
      this.lightLevel = 100; // Dawn/dusk
    }

    this.emit('lightchange', this.lightLevel);
  }

  getLightLevel() {
    return this.lightLevel;
  }

  isLowLight() {
    return this.lightLevel !== null && this.lightLevel < 50;
  }

  isBrightLight() {
    return this.lightLevel !== null && this.lightLevel > 1000;
  }

  getLightCondition() {
    if (this.lightLevel === null) return 'unknown';
    
    if (this.lightLevel < 10) return 'dark';
    if (this.lightLevel < 50) return 'dim';
    if (this.lightLevel < 200) return 'indoor';
    if (this.lightLevel < 1000) return 'bright';
    return 'outdoor';
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Light sensor callback error:', error);
        }
      });
    }
  }

  destroy() {
    if (this.sensor) {
      this.sensor.stop();
    }
  }
}

/**
 * Performance optimization manager
 */
export class PerformanceOptimizer {
  constructor() {
    this.batteryManager = new BatteryManager();
    this.networkManager = new NetworkManager();
    this.lightManager = new AmbientLightManager();
    this.optimizations = new Set();
    this.listeners = new Map();
    
    this.init();
  }

  init() {
    // Monitor battery changes
    this.batteryManager.on('levelchange', (level) => {
      this.updateOptimizations();
    });

    // Monitor network changes
    this.networkManager.on('connectionchange', (info) => {
      this.updateOptimizations();
    });

    // Monitor light changes
    this.lightManager.on('lightchange', (level) => {
      this.updateOptimizations();
    });

    // Initial optimization check
    setTimeout(() => this.updateOptimizations(), 1000);
  }

  updateOptimizations() {
    const previousOptimizations = new Set(this.optimizations);
    this.optimizations.clear();

    // Battery-based optimizations
    if (this.batteryManager.isBatteryCritical()) {
      this.optimizations.add('disable-animations');
      this.optimizations.add('reduce-polling');
      this.optimizations.add('minimize-network');
      this.optimizations.add('reduce-brightness');
    } else if (this.batteryManager.isBatteryLow()) {
      this.optimizations.add('reduce-animations');
      this.optimizations.add('optimize-network');
    }

    // Network-based optimizations
    if (this.networkManager.isSlowConnection()) {
      this.optimizations.add('compress-images');
      this.optimizations.add('reduce-requests');
      this.optimizations.add('cache-aggressive');
    }

    if (this.networkManager.shouldSaveData()) {
      this.optimizations.add('data-saver-mode');
      this.optimizations.add('disable-autoplay');
    }

    // Light-based optimizations
    if (this.lightManager.isBrightLight()) {
      this.optimizations.add('high-contrast-mode');
      this.optimizations.add('increase-brightness');
    } else if (this.lightManager.isLowLight()) {
      this.optimizations.add('dark-mode');
      this.optimizations.add('reduce-brightness');
    }

    // Emit changes
    const added = [...this.optimizations].filter(opt => !previousOptimizations.has(opt));
    const removed = [...previousOptimizations].filter(opt => !this.optimizations.has(opt));

    if (added.length > 0 || removed.length > 0) {
      this.emit('optimizationschange', {
        active: [...this.optimizations],
        added,
        removed
      });
    }
  }

  hasOptimization(optimization) {
    return this.optimizations.has(optimization);
  }

  getActiveOptimizations() {
    return [...this.optimizations];
  }

  shouldReduceAnimations() {
    return this.hasOptimization('reduce-animations') || 
           this.hasOptimization('disable-animations');
  }

  shouldDisableAnimations() {
    return this.hasOptimization('disable-animations');
  }

  shouldUseHighContrast() {
    return this.hasOptimization('high-contrast-mode');
  }

  shouldUseDarkMode() {
    return this.hasOptimization('dark-mode');
  }

  shouldSaveData() {
    return this.hasOptimization('data-saver-mode') ||
           this.hasOptimization('minimize-network');
  }

  shouldCompressImages() {
    return this.hasOptimization('compress-images');
  }

  shouldReducePolling() {
    return this.hasOptimization('reduce-polling');
  }

  getRecommendedSettings() {
    return {
      animations: this.shouldDisableAnimations() ? 'disabled' : 
                 this.shouldReduceAnimations() ? 'reduced' : 'normal',
      contrast: this.shouldUseHighContrast() ? 'high' : 'normal',
      theme: this.shouldUseDarkMode() ? 'dark' : 'light',
      dataSaver: this.shouldSaveData(),
      imageCompression: this.shouldCompressImages(),
      pollingRate: this.shouldReducePolling() ? 'slow' : 'normal'
    };
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Performance optimizer callback error:', error);
        }
      });
    }
  }

  destroy() {
    this.lightManager.destroy();
  }
}

// Singleton instances
export const batteryManager = new BatteryManager();
export const networkManager = new NetworkManager();
export const lightManager = new AmbientLightManager();
export const performanceOptimizer = new PerformanceOptimizer();

/**
 * Utility functions
 */

// Check if device is likely outdoors based on various factors
export const isLikelyOutdoors = () => {
  const lightCondition = lightManager.getLightCondition();
  const hour = new Date().getHours();
  
  return lightCondition === 'outdoor' || 
         (lightCondition === 'bright' && hour >= 8 && hour <= 18);
};

// Get outdoor optimization recommendations
export const getOutdoorOptimizations = () => {
  const optimizations = [];
  
  if (isLikelyOutdoors()) {
    optimizations.push('high-contrast');
    optimizations.push('increase-font-size');
    optimizations.push('reduce-transparency');
    optimizations.push('enhance-shadows');
  }
  
  if (batteryManager.isBatteryLow()) {
    optimizations.push('reduce-screen-brightness');
    optimizations.push('disable-location-updates');
    optimizations.push('minimize-background-tasks');
  }
  
  if (networkManager.isSlowConnection()) {
    optimizations.push('offline-mode');
    optimizations.push('cache-maps');
    optimizations.push('reduce-image-quality');
  }
  
  return optimizations;
};

// Apply outdoor optimizations to CSS
export const applyOutdoorOptimizations = (optimizations) => {
  const root = document.documentElement;
  
  // Remove existing outdoor classes
  root.classList.remove(
    'outdoor-high-contrast',
    'outdoor-large-text',
    'outdoor-enhanced-shadows',
    'outdoor-reduced-transparency'
  );
  
  // Apply new optimizations
  optimizations.forEach(opt => {
    switch (opt) {
      case 'high-contrast':
        root.classList.add('outdoor-high-contrast');
        break;
      case 'increase-font-size':
        root.classList.add('outdoor-large-text');
        break;
      case 'enhance-shadows':
        root.classList.add('outdoor-enhanced-shadows');
        break;
      case 'reduce-transparency':
        root.classList.add('outdoor-reduced-transparency');
        break;
    }
  });
};

export default {
  BatteryManager,
  NetworkManager,
  AmbientLightManager,
  PerformanceOptimizer,
  batteryManager,
  networkManager,
  lightManager,
  performanceOptimizer,
  isLikelyOutdoors,
  getOutdoorOptimizations,
  applyOutdoorOptimizations,
  BATTERY_LEVELS,
  CONNECTION_TYPES,
  DATA_USAGE_LIMITS
};