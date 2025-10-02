/**
 * React Hooks for Outdoor Mobile Optimization
 * Provides hooks for battery, network, and ambient light optimization
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  performanceOptimizer,
  batteryManager,
  networkManager,
  lightManager,
  isLikelyOutdoors,
  getOutdoorOptimizations,
  applyOutdoorOptimizations,
  BATTERY_LEVELS,
  CONNECTION_TYPES
} from '../utils/outdoorOptimization';

/**
 * Hook for battery-aware optimizations
 * @returns {Object} Battery status and optimization utilities
 */
export const useBatteryOptimization = () => {
  const [batteryLevel, setBatteryLevel] = useState(1);
  const [isCharging, setIsCharging] = useState(false);
  const [batteryStatus, setBatteryStatus] = useState('high');

  useEffect(() => {
    const updateBatteryInfo = () => {
      setBatteryLevel(batteryManager.getLevel());
      setIsCharging(batteryManager.isCharging());
      setBatteryStatus(batteryManager.getBatteryStatus());
    };

    // Initial update
    updateBatteryInfo();

    // Listen for battery changes
    batteryManager.on('levelchange', updateBatteryInfo);
    batteryManager.on('chargingchange', updateBatteryInfo);

    return () => {
      batteryManager.off('levelchange', updateBatteryInfo);
      batteryManager.off('chargingchange', updateBatteryInfo);
    };
  }, []);

  // Battery optimization recommendations
  const shouldReduceAnimations = batteryLevel <= BATTERY_LEVELS.LOW;
  const shouldDisableAnimations = batteryLevel <= BATTERY_LEVELS.CRITICAL;
  const shouldReduceBrightness = batteryLevel <= BATTERY_LEVELS.LOW && !isCharging;
  const shouldMinimizePolling = batteryLevel <= BATTERY_LEVELS.MEDIUM;

  // Apply battery optimizations to DOM
  const applyBatteryOptimizations = useCallback(() => {
    const root = document.documentElement;
    
    // Remove existing battery classes
    root.classList.remove('battery-low', 'battery-critical', 'reduce-motion-battery', 'disable-motion-battery');
    
    if (batteryLevel <= BATTERY_LEVELS.CRITICAL) {
      root.classList.add('battery-critical', 'disable-motion-battery');
    } else if (batteryLevel <= BATTERY_LEVELS.LOW) {
      root.classList.add('battery-low', 'reduce-motion-battery');
    }
  }, [batteryLevel]);

  useEffect(() => {
    applyBatteryOptimizations();
  }, [applyBatteryOptimizations]);

  return {
    batteryLevel,
    isCharging,
    batteryStatus,
    shouldReduceAnimations,
    shouldDisableAnimations,
    shouldReduceBrightness,
    shouldMinimizePolling,
    isBatteryLow: batteryLevel <= BATTERY_LEVELS.LOW,
    isBatteryCritical: batteryLevel <= BATTERY_LEVELS.CRITICAL
  };
};

/**
 * Hook for network-aware optimizations
 * @returns {Object} Network status and optimization utilities
 */
export const useNetworkOptimization = () => {
  const [connectionInfo, setConnectionInfo] = useState({
    type: CONNECTION_TYPES.UNKNOWN,
    effectiveType: CONNECTION_TYPES.UNKNOWN,
    downlink: null,
    rtt: null,
    saveData: false
  });
  const [dataUsage, setDataUsage] = useState(0);

  useEffect(() => {
    const updateConnectionInfo = (info) => {
      setConnectionInfo(info);
    };

    const updateDataUsage = (usage) => {
      setDataUsage(usage);
    };

    // Initial update
    setConnectionInfo(networkManager.getConnectionInfo());
    setDataUsage(networkManager.getDataUsage());

    // Listen for network changes
    networkManager.on('connectionchange', updateConnectionInfo);
    networkManager.on('datausage', updateDataUsage);

    return () => {
      networkManager.off('connectionchange', updateConnectionInfo);
      networkManager.off('datausage', updateDataUsage);
    };
  }, []);

  // Network optimization recommendations
  const isSlowConnection = networkManager.isSlowConnection();
  const isFastConnection = networkManager.isFastConnection();
  const shouldSaveData = networkManager.shouldSaveData();
  const shouldCompressImages = isSlowConnection || shouldSaveData;
  const shouldReduceRequests = isSlowConnection;
  const shouldUseOfflineMode = connectionInfo.effectiveType === CONNECTION_TYPES.SLOW_2G;

  // Apply network optimizations to DOM
  const applyNetworkOptimizations = useCallback(() => {
    const root = document.documentElement;
    
    // Remove existing network classes
    root.classList.remove('slow-network', 'data-saver-mode', 'offline-mode');
    
    if (isSlowConnection) {
      root.classList.add('slow-network');
    }
    
    if (shouldSaveData) {
      root.classList.add('data-saver-mode');
    }
    
    if (shouldUseOfflineMode) {
      root.classList.add('offline-mode');
    }
  }, [isSlowConnection, shouldSaveData, shouldUseOfflineMode]);

  useEffect(() => {
    applyNetworkOptimizations();
  }, [applyNetworkOptimizations]);

  // Track data usage for requests
  const trackDataUsage = useCallback((bytes) => {
    networkManager.trackDataUsage(bytes);
  }, []);

  return {
    connectionInfo,
    dataUsage,
    isSlowConnection,
    isFastConnection,
    shouldSaveData,
    shouldCompressImages,
    shouldReduceRequests,
    shouldUseOfflineMode,
    trackDataUsage,
    dataUsageStatus: networkManager.getDataUsageStatus()
  };
};

/**
 * Hook for ambient light optimization
 * @returns {Object} Light conditions and optimization utilities
 */
export const useAmbientLightOptimization = () => {
  const [lightLevel, setLightLevel] = useState(null);
  const [lightCondition, setLightCondition] = useState('unknown');

  useEffect(() => {
    const updateLightInfo = (level) => {
      setLightLevel(level);
      setLightCondition(lightManager.getLightCondition());
    };

    // Initial update
    setLightLevel(lightManager.getLightLevel());
    setLightCondition(lightManager.getLightCondition());

    // Listen for light changes
    lightManager.on('lightchange', updateLightInfo);

    return () => {
      lightManager.off('lightchange', updateLightInfo);
    };
  }, []);

  // Light-based optimization recommendations
  const isLowLight = lightManager.isLowLight();
  const isBrightLight = lightManager.isBrightLight();
  const shouldUseHighContrast = isBrightLight || lightCondition === 'outdoor';
  const shouldUseDarkMode = isLowLight;
  const shouldIncreaseBrightness = isBrightLight;

  // Apply light optimizations to DOM
  const applyLightOptimizations = useCallback(() => {
    const root = document.documentElement;
    
    // Remove existing light classes
    root.classList.remove('outdoor-bright-mode', 'outdoor-dim-mode', 'sunlight-mode');
    
    if (lightCondition === 'outdoor' || isBrightLight) {
      root.classList.add('outdoor-bright-mode');
      
      if (lightLevel && lightLevel > 2000) {
        root.classList.add('sunlight-mode');
      }
    } else if (isLowLight) {
      root.classList.add('outdoor-dim-mode');
    }
  }, [lightCondition, isBrightLight, isLowLight, lightLevel]);

  useEffect(() => {
    applyLightOptimizations();
  }, [applyLightOptimizations]);

  return {
    lightLevel,
    lightCondition,
    isLowLight,
    isBrightLight,
    shouldUseHighContrast,
    shouldUseDarkMode,
    shouldIncreaseBrightness,
    isOutdoorLighting: lightCondition === 'outdoor' || lightCondition === 'bright'
  };
};

/**
 * Hook for comprehensive outdoor optimization
 * @returns {Object} Complete outdoor optimization status and controls
 */
export const useOutdoorOptimization = () => {
  const [optimizations, setOptimizations] = useState([]);
  const [isOutdoor, setIsOutdoor] = useState(false);
  const [userPreferences, setUserPreferences] = useState({
    highContrast: false,
    largeText: false,
    reducedMotion: false,
    dataSaver: false
  });

  const battery = useBatteryOptimization();
  const network = useNetworkOptimization();
  const light = useAmbientLightOptimization();

  // Check if likely outdoors
  useEffect(() => {
    const checkOutdoorStatus = () => {
      setIsOutdoor(isLikelyOutdoors());
    };

    checkOutdoorStatus();
    
    // Check periodically
    const interval = setInterval(checkOutdoorStatus, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, [light.lightCondition]);

  // Update optimizations based on conditions
  useEffect(() => {
    const updateOptimizations = () => {
      const newOptimizations = [];
      
      // Outdoor-specific optimizations
      if (isOutdoor) {
        newOptimizations.push('high-contrast', 'increase-font-size', 'enhance-shadows');
      }
      
      // Battery optimizations
      if (battery.isBatteryCritical) {
        newOptimizations.push('disable-animations', 'reduce-brightness', 'minimize-network');
      } else if (battery.isBatteryLow) {
        newOptimizations.push('reduce-animations', 'optimize-network');
      }
      
      // Network optimizations
      if (network.isSlowConnection) {
        newOptimizations.push('compress-images', 'reduce-requests', 'cache-aggressive');
      }
      
      if (network.shouldSaveData) {
        newOptimizations.push('data-saver-mode', 'disable-autoplay');
      }
      
      // Light optimizations
      if (light.isBrightLight) {
        newOptimizations.push('high-contrast', 'increase-brightness');
      } else if (light.isLowLight) {
        newOptimizations.push('dark-mode', 'reduce-brightness');
      }
      
      // User preference overrides
      if (userPreferences.highContrast) {
        newOptimizations.push('high-contrast');
      }
      
      if (userPreferences.largeText) {
        newOptimizations.push('increase-font-size');
      }
      
      if (userPreferences.reducedMotion) {
        newOptimizations.push('reduce-animations');
      }
      
      if (userPreferences.dataSaver) {
        newOptimizations.push('data-saver-mode');
      }
      
      setOptimizations([...new Set(newOptimizations)]);
    };

    updateOptimizations();
  }, [
    isOutdoor,
    battery.batteryLevel,
    battery.isCharging,
    network.connectionInfo,
    light.lightCondition,
    userPreferences
  ]);

  // Apply optimizations to DOM
  useEffect(() => {
    applyOutdoorOptimizations(optimizations);
    
    // Apply CSS classes based on optimizations
    const root = document.documentElement;
    
    // Remove existing optimization classes
    root.classList.remove(
      'outdoor-high-contrast',
      'outdoor-large-text',
      'outdoor-enhanced-shadows',
      'outdoor-reduced-transparency',
      'outdoor-enhanced-touch'
    );
    
    // Apply optimization classes
    if (optimizations.includes('high-contrast')) {
      root.classList.add('outdoor-high-contrast');
    }
    
    if (optimizations.includes('increase-font-size')) {
      root.classList.add('outdoor-large-text');
    }
    
    if (optimizations.includes('enhance-shadows')) {
      root.classList.add('outdoor-enhanced-shadows');
    }
    
    if (optimizations.includes('reduce-transparency')) {
      root.classList.add('outdoor-reduced-transparency');
    }
    
    if (isOutdoor) {
      root.classList.add('outdoor-enhanced-touch');
    }
  }, [optimizations, isOutdoor]);

  // Manual optimization controls
  const toggleHighContrast = useCallback(() => {
    setUserPreferences(prev => ({
      ...prev,
      highContrast: !prev.highContrast
    }));
  }, []);

  const toggleLargeText = useCallback(() => {
    setUserPreferences(prev => ({
      ...prev,
      largeText: !prev.largeText
    }));
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setUserPreferences(prev => ({
      ...prev,
      reducedMotion: !prev.reducedMotion
    }));
  }, []);

  const toggleDataSaver = useCallback(() => {
    setUserPreferences(prev => ({
      ...prev,
      dataSaver: !prev.dataSaver
    }));
  }, []);

  // Get optimization recommendations
  const getRecommendations = useCallback(() => {
    const recommendations = [];
    
    if (isOutdoor && !userPreferences.highContrast) {
      recommendations.push({
        type: 'high-contrast',
        message: 'Enable high contrast mode for better outdoor visibility',
        action: toggleHighContrast
      });
    }
    
    if (battery.isBatteryLow && !userPreferences.reducedMotion) {
      recommendations.push({
        type: 'reduce-motion',
        message: 'Reduce animations to save battery',
        action: toggleReducedMotion
      });
    }
    
    if (network.shouldSaveData && !userPreferences.dataSaver) {
      recommendations.push({
        type: 'data-saver',
        message: 'Enable data saver mode for slow connection',
        action: toggleDataSaver
      });
    }
    
    return recommendations;
  }, [
    isOutdoor,
    battery.isBatteryLow,
    network.shouldSaveData,
    userPreferences,
    toggleHighContrast,
    toggleReducedMotion,
    toggleDataSaver
  ]);

  return {
    // Status
    isOutdoor,
    optimizations,
    
    // Individual optimization status
    battery,
    network,
    light,
    
    // User preferences
    userPreferences,
    
    // Controls
    toggleHighContrast,
    toggleLargeText,
    toggleReducedMotion,
    toggleDataSaver,
    
    // Recommendations
    recommendations: getRecommendations(),
    
    // Utility functions
    hasOptimization: (optimization) => optimizations.includes(optimization),
    shouldReduceAnimations: optimizations.includes('reduce-animations') || optimizations.includes('disable-animations'),
    shouldUseHighContrast: optimizations.includes('high-contrast'),
    shouldUseLargeText: optimizations.includes('increase-font-size'),
    shouldSaveData: optimizations.includes('data-saver-mode')
  };
};

/**
 * Hook for performance monitoring in outdoor conditions
 * @returns {Object} Performance metrics and optimization status
 */
export const useOutdoorPerformance = () => {
  const [performanceMetrics, setPerformanceMetrics] = useState({
    fps: 60,
    memoryUsage: 0,
    loadTime: 0,
    batteryDrain: 0
  });
  
  const [optimizationStatus, setOptimizationStatus] = useState({
    active: [],
    added: [],
    removed: []
  });

  useEffect(() => {
    const updateOptimizationStatus = (status) => {
      setOptimizationStatus(status);
    };

    // Listen for optimization changes
    performanceOptimizer.on('optimizationschange', updateOptimizationStatus);

    // Initial status
    setOptimizationStatus({
      active: performanceOptimizer.getActiveOptimizations(),
      added: [],
      removed: []
    });

    return () => {
      performanceOptimizer.off('optimizationschange', updateOptimizationStatus);
    };
  }, []);

  // Monitor performance metrics
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId;

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 1000) {
        setPerformanceMetrics(prev => ({
          ...prev,
          fps: Math.round((frameCount * 1000) / (currentTime - lastTime))
        }));
        
        frameCount = 0;
        lastTime = currentTime;
      }
      
      animationId = requestAnimationFrame(measureFPS);
    };

    measureFPS();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []);

  // Monitor memory usage
  useEffect(() => {
    const measureMemory = () => {
      if ('memory' in performance) {
        setPerformanceMetrics(prev => ({
          ...prev,
          memoryUsage: performance.memory.usedJSHeapSize
        }));
      }
    };

    measureMemory();
    const interval = setInterval(measureMemory, 5000); // Every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return {
    performanceMetrics,
    optimizationStatus,
    isPerformanceOptimal: performanceMetrics.fps >= 30,
    isMemoryOptimal: performanceMetrics.memoryUsage < 50 * 1024 * 1024, // 50MB
    activeOptimizations: optimizationStatus.active
  };
};

export default {
  useBatteryOptimization,
  useNetworkOptimization,
  useAmbientLightOptimization,
  useOutdoorOptimization,
  useOutdoorPerformance
};