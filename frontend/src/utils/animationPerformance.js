/**
 * Animation Performance Optimization System
 * 
 * This module provides hardware-accelerated animations, performance monitoring,
 * and reduced motion support for optimal user experience across devices.
 */

// Animation performance configuration
const ANIMATION_CONFIG = {
  // Performance thresholds
  targetFPS: 60,
  frameTimeThreshold: 16.67, // 60fps = 16.67ms per frame
  dropFrameThreshold: 3, // Number of dropped frames before optimization
  
  // Animation settings
  defaultDuration: 300,
  defaultEasing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  
  // Performance modes
  performanceMode: 'auto', // 'high', 'balanced', 'low', 'auto'
  
  // Reduced motion settings
  respectReducedMotion: true,
  reducedMotionFallback: 'fade'
};

// Animation performance monitor
export class AnimationPerformanceMonitor {
  constructor() {
    this.isMonitoring = false;
    this.frameCount = 0;
    this.lastTime = 0;
    this.fps = 60;
    this.frameDrops = 0;
    this.performanceMode = ANIMATION_CONFIG.performanceMode;
    
    // Performance metrics
    this.metrics = {
      averageFPS: 60,
      frameDrops: 0,
      totalFrames: 0,
      animationCount: 0,
      memoryUsage: 0
    };
    
    // Callbacks
    this.callbacks = {
      performanceChange: [],
      frameDropDetected: [],
      lowPerformance: []
    };
    
    // Initialize
    this.detectDeviceCapabilities();
    this.setupReducedMotionDetection();
  }
  
  // Start monitoring animation performance
  startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.monitorFrame();
    
    console.log('Animation performance monitoring started');
  }
  
  // Stop monitoring
  stopMonitoring() {
    this.isMonitoring = false;
    console.log('Animation performance monitoring stopped');
  }
  
  // Monitor frame performance
  monitorFrame() {
    if (!this.isMonitoring) return;
    
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    
    // Calculate FPS
    this.frameCount++;
    if (deltaTime >= 1000) { // Update every second
      this.fps = Math.round((this.frameCount * 1000) / deltaTime);
      this.metrics.averageFPS = (this.metrics.averageFPS + this.fps) / 2;
      this.metrics.totalFrames += this.frameCount;
      
      // Check for performance issues
      if (this.fps < ANIMATION_CONFIG.targetFPS - 10) {
        this.frameDrops++;
        this.metrics.frameDrops++;
        
        if (this.frameDrops >= ANIMATION_CONFIG.dropFrameThreshold) {
          this.handleLowPerformance();
        }
        
        this.emit('frameDropDetected', { fps: this.fps, frameDrops: this.frameDrops });
      } else {
        this.frameDrops = Math.max(0, this.frameDrops - 1); // Recover gradually
      }
      
      this.frameCount = 0;
      this.lastTime = currentTime;
    }
    
    requestAnimationFrame(() => this.monitorFrame());
  }
  
  // Handle low performance
  handleLowPerformance() {
    console.warn('Low animation performance detected, optimizing...');
    
    // Automatically reduce performance mode
    if (this.performanceMode === 'high') {
      this.setPerformanceMode('balanced');
    } else if (this.performanceMode === 'balanced') {
      this.setPerformanceMode('low');
    }
    
    this.emit('lowPerformance', { 
      fps: this.fps, 
      mode: this.performanceMode,
      frameDrops: this.frameDrops 
    });
  }
  
  // Set performance mode
  setPerformanceMode(mode) {
    const previousMode = this.performanceMode;
    this.performanceMode = mode;
    
    // Apply performance settings
    this.applyPerformanceSettings(mode);
    
    console.log(`Animation performance mode changed: ${previousMode} -> ${mode}`);
    this.emit('performanceChange', { previousMode, currentMode: mode });
  }
  
  // Apply performance settings based on mode
  applyPerformanceSettings(mode) {
    const root = document.documentElement;
    
    switch (mode) {
      case 'high':
        root.style.setProperty('--animation-performance', 'high');
        root.style.setProperty('--animation-duration-multiplier', '1');
        root.style.setProperty('--animation-complexity', 'high');
        break;
        
      case 'balanced':
        root.style.setProperty('--animation-performance', 'balanced');
        root.style.setProperty('--animation-duration-multiplier', '0.8');
        root.style.setProperty('--animation-complexity', 'medium');
        break;
        
      case 'low':
        root.style.setProperty('--animation-performance', 'low');
        root.style.setProperty('--animation-duration-multiplier', '0.5');
        root.style.setProperty('--animation-complexity', 'low');
        break;
        
      default: // auto
        this.detectOptimalPerformanceMode();
        break;
    }
  }
  
  // Detect device capabilities and set optimal performance mode
  detectDeviceCapabilities() {
    const capabilities = {
      memory: navigator.deviceMemory || 4,
      cores: navigator.hardwareConcurrency || 4,
      connection: navigator.connection?.effectiveType || '4g'
    };
    
    // Determine optimal performance mode
    let optimalMode = 'balanced';
    
    if (capabilities.memory >= 8 && capabilities.cores >= 8) {
      optimalMode = 'high';
    } else if (capabilities.memory <= 2 || capabilities.cores <= 2) {
      optimalMode = 'low';
    }
    
    // Adjust for slow connections
    if (capabilities.connection === 'slow-2g' || capabilities.connection === '2g') {
      optimalMode = 'low';
    }
    
    this.setPerformanceMode(optimalMode);
    console.log('Device capabilities detected:', capabilities, 'Optimal mode:', optimalMode);
  }
  
  // Detect optimal performance mode based on current performance
  detectOptimalPerformanceMode() {
    if (this.metrics.averageFPS >= 55) {
      this.setPerformanceMode('high');
    } else if (this.metrics.averageFPS >= 45) {
      this.setPerformanceMode('balanced');
    } else {
      this.setPerformanceMode('low');
    }
  }
  
  // Setup reduced motion detection
  setupReducedMotionDetection() {
    if (!ANIMATION_CONFIG.respectReducedMotion) return;
    
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    const handleReducedMotion = (e) => {
      const root = document.documentElement;
      
      if (e.matches) {
        console.log('Reduced motion preference detected');
        root.style.setProperty('--respect-reduced-motion', '1');
        root.style.setProperty('--animation-duration-multiplier', '0.01');
        root.classList.add('reduced-motion');
      } else {
        root.style.setProperty('--respect-reduced-motion', '0');
        root.classList.remove('reduced-motion');
      }
    };
    
    // Initial check
    handleReducedMotion(mediaQuery);
    
    // Listen for changes
    mediaQuery.addEventListener('change', handleReducedMotion);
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
  
  // Get current metrics
  getMetrics() {
    return {
      ...this.metrics,
      currentFPS: this.fps,
      performanceMode: this.performanceMode,
      isMonitoring: this.isMonitoring
    };
  }
}

// Hardware-accelerated animation utilities
export const animationUtils = {
  // Create hardware-accelerated animation
  createHWAnimation: (element, keyframes, options = {}) => {
    const defaultOptions = {
      duration: ANIMATION_CONFIG.defaultDuration,
      easing: ANIMATION_CONFIG.defaultEasing,
      fill: 'forwards'
    };
    
    const animationOptions = { ...defaultOptions, ...options };
    
    // Ensure hardware acceleration
    const hwKeyframes = keyframes.map(frame => ({
      ...frame,
      transform: frame.transform || 'translateZ(0)', // Force hardware acceleration
      willChange: 'transform, opacity'
    }));
    
    return element.animate(hwKeyframes, animationOptions);
  },
  
  // Create optimized CSS animation
  createCSSAnimation: (name, keyframes, duration = 300, easing = 'ease-out') => {
    const styleSheet = document.styleSheets[0] || document.createElement('style');
    
    if (!document.head.contains(styleSheet)) {
      document.head.appendChild(styleSheet);
    }
    
    const keyframeRule = `
      @keyframes ${name} {
        ${Object.entries(keyframes).map(([percent, styles]) => `
          ${percent} {
            ${Object.entries(styles).map(([prop, value]) => `${prop}: ${value};`).join(' ')}
            transform: translateZ(0); /* Hardware acceleration */
          }
        `).join('')}
      }
    `;
    
    styleSheet.sheet.insertRule(keyframeRule, styleSheet.sheet.cssRules.length);
    
    return {
      name,
      duration: `${duration}ms`,
      easing,
      fillMode: 'forwards'
    };
  },
  
  // Optimize element for animations
  optimizeForAnimation: (element) => {
    element.style.willChange = 'transform, opacity';
    element.style.transform = 'translateZ(0)'; // Force hardware acceleration
    element.style.backfaceVisibility = 'hidden';
    element.style.perspective = '1000px';
  },
  
  // Clean up animation optimizations
  cleanupAnimationOptimizations: (element) => {
    element.style.willChange = 'auto';
    element.style.transform = '';
    element.style.backfaceVisibility = '';
    element.style.perspective = '';
  },
  
  // Create spring animation
  createSpringAnimation: (element, from, to, config = {}) => {
    const {
      tension = 170,
      friction = 26,
      mass = 1,
      velocity = 0
    } = config;
    
    // Spring physics calculation
    const springConfig = {
      tension,
      friction,
      mass,
      velocity
    };
    
    return new Promise((resolve) => {
      let currentValue = from;
      let currentVelocity = velocity;
      let startTime = null;
      
      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        
        const deltaTime = (timestamp - startTime) / 1000;
        
        // Spring physics
        const springForce = -springConfig.tension * (currentValue - to);
        const dampingForce = -springConfig.friction * currentVelocity;
        const acceleration = (springForce + dampingForce) / springConfig.mass;
        
        currentVelocity += acceleration * deltaTime;
        currentValue += currentVelocity * deltaTime;
        
        // Apply transform
        element.style.transform = `translateX(${currentValue}px) translateZ(0)`;
        
        // Check if animation is complete
        const isComplete = Math.abs(currentValue - to) < 0.1 && Math.abs(currentVelocity) < 0.1;
        
        if (isComplete) {
          element.style.transform = `translateX(${to}px) translateZ(0)`;
          resolve();
        } else {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    });
  }
};

// RequestAnimationFrame utilities
export const rafUtils = {
  // Throttled RAF for performance
  throttledRAF: (() => {
    let rafId = null;
    let callbacks = [];
    
    const executeCallbacks = () => {
      const currentCallbacks = callbacks.slice();
      callbacks = [];
      
      currentCallbacks.forEach(callback => {
        try {
          callback();
        } catch (error) {
          console.error('RAF callback error:', error);
        }
      });
      
      rafId = null;
    };
    
    return (callback) => {
      callbacks.push(callback);
      
      if (!rafId) {
        rafId = requestAnimationFrame(executeCallbacks);
      }
    };
  })(),
  
  // RAF with timeout fallback
  rafWithTimeout: (callback, timeout = 16) => {
    let rafId = null;
    let timeoutId = null;
    
    const execute = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
      callback();
    };
    
    rafId = requestAnimationFrame(execute);
    timeoutId = setTimeout(execute, timeout);
    
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  },
  
  // Batch DOM operations
  batchDOMOperations: (operations) => {
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        operations.forEach(operation => {
          try {
            operation();
          } catch (error) {
            console.error('DOM operation error:', error);
          }
        });
        resolve();
      });
    });
  }
};

// Global animation performance monitor
export const animationMonitor = new AnimationPerformanceMonitor();

// Reduced motion utilities
export const reducedMotionUtils = {
  // Check if user prefers reduced motion
  prefersReducedMotion: () => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },
  
  // Get animation duration based on reduced motion preference
  getAnimationDuration: (normalDuration) => {
    if (reducedMotionUtils.prefersReducedMotion()) {
      return Math.min(normalDuration * 0.1, 100); // Very short or instant
    }
    return normalDuration;
  },
  
  // Create reduced motion fallback
  createReducedMotionFallback: (element, normalAnimation, fallbackType = 'fade') => {
    if (!reducedMotionUtils.prefersReducedMotion()) {
      return normalAnimation;
    }
    
    switch (fallbackType) {
      case 'fade':
        return element.animate([
          { opacity: 0 },
          { opacity: 1 }
        ], { duration: 100, easing: 'ease-out' });
        
      case 'none':
        return Promise.resolve();
        
      default:
        return normalAnimation;
    }
  }
};

// Initialize animation performance system
export const initializeAnimationPerformance = () => {
  // Start performance monitoring
  animationMonitor.startMonitoring();
  
  // Set up CSS custom properties for animation control
  const root = document.documentElement;
  root.style.setProperty('--animation-duration-base', `${ANIMATION_CONFIG.defaultDuration}ms`);
  root.style.setProperty('--animation-easing-base', ANIMATION_CONFIG.defaultEasing);
  
  // Add performance-based CSS classes
  animationMonitor.addEventListener('performanceChange', ({ currentMode }) => {
    root.className = root.className.replace(/performance-\w+/g, '');
    root.classList.add(`performance-${currentMode}`);
  });
  
  // Log performance warnings
  animationMonitor.addEventListener('lowPerformance', ({ fps, frameDrops }) => {
    console.warn(`Animation performance warning: ${fps}fps, ${frameDrops} frame drops`);
  });
  
  console.log('Animation performance system initialized');
};

export default {
  AnimationPerformanceMonitor,
  animationMonitor,
  animationUtils,
  rafUtils,
  reducedMotionUtils,
  initializeAnimationPerformance
};