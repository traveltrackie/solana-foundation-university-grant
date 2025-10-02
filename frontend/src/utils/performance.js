/**
 * Performance Optimization Utilities
 *
 * This module provides utilities for optimizing performance on mobile devices,
 * including lazy loading, memory management, and battery optimization.
 */

// Lazy loading utilities
export const lazyLoadImage = (src, placeholder = "/images/placeholder.jpg") => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => resolve(placeholder);
    img.src = src;
  });
};

// Debounce utility for performance optimization
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle utility for scroll and touch events
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Memory management utilities
export const memoryManager = {
  // Clear unused data from memory
  clearCache: () => {
    if ("caches" in window) {
      caches.keys().then((names) => {
        names.forEach((name) => {
          if (name.includes("old-") || name.includes("temp-")) {
            caches.delete(name);
          }
        });
      });
    }
  },

  // Monitor memory usage
  getMemoryInfo: () => {
    if ("memory" in performance) {
      return {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit,
      };
    }
    return null;
  },

  // Check if device is low on memory
  isLowMemory: () => {
    const info = memoryManager.getMemoryInfo();
    if (!info) return false;
    return info.used / info.limit > 0.8;
  },
};

// Battery optimization utilities
export const batteryOptimizer = {
  // Check battery status
  getBatteryInfo: async () => {
    if ("getBattery" in navigator) {
      try {
        const battery = await navigator.getBattery();
        return {
          level: battery.level,
          charging: battery.charging,
          chargingTime: battery.chargingTime,
          dischargingTime: battery.dischargingTime,
        };
      } catch (error) {
        console.warn("Battery API not available:", error);
        return null;
      }
    }
    return null;
  },

  // Check if device is in low power mode
  isLowPowerMode: async () => {
    const battery = await batteryOptimizer.getBatteryInfo();
    return battery && battery.level < 0.2 && !battery.charging;
  },

  // Reduce animations for low power mode
  optimizeForBattery: async () => {
    const isLowPower = await batteryOptimizer.isLowPowerMode();
    if (isLowPower) {
      document.documentElement.style.setProperty("--animation-duration", "0s");
      document.documentElement.style.setProperty("--transition-duration", "0s");
    }
    return isLowPower;
  },
};

// Network optimization utilities
export const networkOptimizer = {
  // Get connection info
  getConnectionInfo: () => {
    if ("connection" in navigator) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt,
        saveData: navigator.connection.saveData,
      };
    }
    return null;
  },

  // Check if connection is slow
  isSlowConnection: () => {
    const connection = networkOptimizer.getConnectionInfo();
    if (!connection) return false;
    return (
      connection.effectiveType === "slow-2g" ||
      connection.effectiveType === "2g" ||
      connection.saveData
    );
  },

  // Optimize for slow connections
  optimizeForConnection: () => {
    const isSlow = networkOptimizer.isSlowConnection();
    if (isSlow) {
      // Reduce image quality
      document.documentElement.style.setProperty("--image-quality", "0.7");
      // Disable non-essential animations
      document.documentElement.style.setProperty("--enable-animations", "0");
    }
    return isSlow;
  },
};

// Touch optimization for mobile devices
export const touchOptimizer = {
  // Optimize touch events
  optimizeTouchEvents: (element) => {
    element.style.touchAction = "manipulation";
    element.style.userSelect = "none";
    element.style.webkitUserSelect = "none";
    element.style.webkitTouchCallout = "none";
  },

  // Add touch feedback
  addTouchFeedback: (element) => {
    element.addEventListener(
      "touchstart",
      () => {
        element.style.transform = "scale(0.95)";
      },
      { passive: true }
    );

    element.addEventListener(
      "touchend",
      () => {
        element.style.transform = "scale(1)";
      },
      { passive: true }
    );
  },

  // Prevent zoom on double tap
  preventZoom: () => {
    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    let lastTouchEnd = 0;
    document.addEventListener(
      "touchend",
      (e) => {
        const now = new Date().getTime();
        if (now - lastTouchEnd <= 300) {
          e.preventDefault();
        }
        lastTouchEnd = now;
      },
      { passive: false }
    );
  },
};

// Performance monitoring utilities
export const performanceMonitor = {
  // Measure component render time
  measureRender: (componentName, renderFunction) => {
    const start = performance.now();
    const result = renderFunction();
    const end = performance.now();

    if (end - start > 16) {
      // Longer than one frame (60fps)
      console.warn(
        `Slow render detected in ${componentName}: ${end - start}ms`
      );
    }

    return result;
  },

  // Monitor frame rate
  monitorFPS: (callback) => {
    let frames = 0;
    let lastTime = performance.now();

    const countFrames = () => {
      frames++;
      const currentTime = performance.now();

      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frames * 1000) / (currentTime - lastTime));
        callback(fps);
        frames = 0;
        lastTime = currentTime;
      }

      requestAnimationFrame(countFrames);
    };

    requestAnimationFrame(countFrames);
  },

  // Check for performance issues
  checkPerformance: () => {
    const issues = [];

    // Check memory usage
    if (memoryManager.isLowMemory()) {
      issues.push("high_memory_usage");
    }

    // Check network speed
    if (networkOptimizer.isSlowConnection()) {
      issues.push("slow_connection");
    }

    return issues;
  },
};

// Image optimization utilities
export const imageOptimizer = {
  // Compress image for upload
  compressImage: (file, quality = 0.8, maxWidth = 1024) => {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();

      img.onload = () => {
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(resolve, "image/jpeg", quality);
      };

      img.src = URL.createObjectURL(file);
    });
  },

  // Create responsive image srcset
  createSrcSet: (baseUrl, sizes = [320, 640, 1024, 1920]) => {
    return sizes.map((size) => `${baseUrl}?w=${size} ${size}w`).join(", ");
  },

  // Lazy load images with intersection observer
  lazyLoadImages: (selector = "img[data-src]") => {
    if ("IntersectionObserver" in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.classList.remove("lazy");
            imageObserver.unobserve(img);
          }
        });
      });

      document.querySelectorAll(selector).forEach((img) => {
        imageObserver.observe(img);
      });
    }
  },
};

// Initialize performance optimizations
export const initializePerformanceOptimizations = async () => {
  // Optimize for battery
  await batteryOptimizer.optimizeForBattery();

  // Optimize for network
  networkOptimizer.optimizeForConnection();

  // Prevent zoom on mobile
  touchOptimizer.preventZoom();

  // Initialize lazy loading (now handled by lazyLoading.js)
  imageOptimizer.lazyLoadImages();

  // Clear old cache
  memoryManager.clearCache();

  console.log("Legacy performance optimizations initialized");
};

// Export default performance utilities object
export default {
  lazyLoadImage,
  debounce,
  throttle,
  memoryManager,
  batteryOptimizer,
  networkOptimizer,
  touchOptimizer,
  performanceMonitor,
  imageOptimizer,
  initializePerformanceOptimizations,
};
