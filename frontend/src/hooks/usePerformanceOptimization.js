/**
 * Performance Optimization Hook
 * 
 * React hook for integrating performance optimization systems
 * including memory management, battery optimization, and device adaptation.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { memoryManager, batteryOptimizer, deviceAdapter } from '../utils/memoryBatteryOptimization';
import { animationMonitor } from '../utils/animationPerformance';

// Performance optimization hook
export const usePerformanceOptimization = (options = {}) => {
  const {
    enableMemoryMonitoring = true,
    enableBatteryOptimization = true,
    enableAnimationMonitoring = true,
    enableDeviceAdaptation = true,
    onPerformanceChange = null
  } = options;
  
  // State for performance metrics
  const [performanceState, setPerformanceState] = useState({
    memory: {
      pressure: 'normal',
      usage: null,
      isMonitoring: false
    },
    battery: {
      level: 'unknown',
      percentage: null,
      charging: false,
      optimizationLevel: 'normal'
    },
    animation: {
      fps: 60,
      performanceMode: 'balanced',
      frameDrops: 0
    },
    device: {
      capabilities: null,
      adaptationLevel: 'auto'
    },
    overall: {
      status: 'good', // 'good', 'moderate', 'poor'
      recommendations: []
    }
  });
  
  // Refs for cleanup
  const listenersRef = useRef([]);
  
  // Update performance state
  const updatePerformanceState = useCallback((updates) => {
    setPerformanceState(prev => {
      const newState = { ...prev, ...updates };
      
      // Calculate overall performance status
      const overallStatus = calculateOverallStatus(newState);
      newState.overall = overallStatus;
      
      return newState;
    });
  }, []);
  
  // Calculate overall performance status
  const calculateOverallStatus = (state) => {
    const issues = [];
    let status = 'good';
    
    // Check memory pressure
    if (state.memory.pressure === 'critical') {
      issues.push('High memory usage detected');
      status = 'poor';
    } else if (state.memory.pressure === 'moderate') {
      issues.push('Moderate memory usage');
      if (status === 'good') status = 'moderate';
    }
    
    // Check battery level
    if (state.battery.level === 'critical' && !state.battery.charging) {
      issues.push('Critical battery level');
      status = 'poor';
    } else if (state.battery.level === 'low' && !state.battery.charging) {
      issues.push('Low battery level');
      if (status === 'good') status = 'moderate';
    }
    
    // Check animation performance
    if (state.animation.fps < 30) {
      issues.push('Low frame rate detected');
      status = 'poor';
    } else if (state.animation.fps < 45) {
      issues.push('Reduced frame rate');
      if (status === 'good') status = 'moderate';
    }
    
    return {
      status,
      recommendations: issues
    };
  };
  
  // Setup memory monitoring
  useEffect(() => {
    if (!enableMemoryMonitoring || !memoryManager) return;
    
    const handleMemoryPressure = (data) => {
      updatePerformanceState({
        memory: {
          pressure: data.level,
          usage: data.usedMB,
          isMonitoring: true
        }
      });
    };
    
    const handleMemoryWarning = () => {
      updatePerformanceState({
        memory: {
          pressure: 'critical',
          isMonitoring: true
        }
      });
    };
    
    memoryManager.addEventListener('memoryPressure', handleMemoryPressure);
    memoryManager.addEventListener('memoryWarning', handleMemoryWarning);
    
    listenersRef.current.push(
      () => memoryManager.removeEventListener('memoryPressure', handleMemoryPressure),
      () => memoryManager.removeEventListener('memoryWarning', handleMemoryWarning)
    );
    
    // Initial memory state
    try {
      const memoryStats = memoryManager.getMemoryStats();
      updatePerformanceState({
        memory: {
          pressure: memoryStats.pressure,
          usage: memoryStats.current?.used,
          isMonitoring: memoryStats.isMonitoring
        }
      });
    } catch (error) {
      console.warn('Failed to get initial memory stats:', error);
    }
  }, [enableMemoryMonitoring, updatePerformanceState]);
  
  // Setup battery optimization
  useEffect(() => {
    if (!enableBatteryOptimization || !batteryOptimizer) return;
    
    const handleBatteryChange = (data) => {
      updatePerformanceState({
        battery: {
          level: data.level,
          percentage: data.percentage,
          charging: data.charging,
          optimizationLevel: batteryOptimizer.optimizationLevel
        }
      });
    };
    
    const handleLowBattery = (data) => {
      updatePerformanceState({
        battery: {
          level: data.level,
          percentage: data.percentage,
          charging: false,
          optimizationLevel: 'aggressive'
        }
      });
    };
    
    batteryOptimizer.addEventListener('batteryChange', handleBatteryChange);
    batteryOptimizer.addEventListener('lowBattery', handleLowBattery);
    
    listenersRef.current.push(
      () => batteryOptimizer.removeEventListener('batteryChange', handleBatteryChange),
      () => batteryOptimizer.removeEventListener('lowBattery', handleLowBattery)
    );
    
    // Initial battery state
    try {
      const batteryStats = batteryOptimizer.getBatteryStats();
      updatePerformanceState({
        battery: {
          level: batteryStats.level,
          percentage: batteryStats.percentage,
          charging: batteryStats.charging,
          optimizationLevel: batteryStats.optimizationLevel
        }
      });
    } catch (error) {
      console.warn('Failed to get initial battery stats:', error);
    }
  }, [enableBatteryOptimization, updatePerformanceState]);
  
  // Setup animation monitoring
  useEffect(() => {
    if (!enableAnimationMonitoring || !animationMonitor) return;
    
    const handlePerformanceChange = (data) => {
      updatePerformanceState({
        animation: {
          fps: animationMonitor.fps,
          performanceMode: data.currentMode,
          frameDrops: animationMonitor.frameDrops
        }
      });
    };
    
    const handleFrameDropDetected = (data) => {
      updatePerformanceState({
        animation: {
          fps: data.fps,
          performanceMode: animationMonitor.performanceMode,
          frameDrops: data.frameDrops
        }
      });
    };
    
    animationMonitor.addEventListener('performanceChange', handlePerformanceChange);
    animationMonitor.addEventListener('frameDropDetected', handleFrameDropDetected);
    
    listenersRef.current.push(
      () => animationMonitor.removeEventListener('performanceChange', handlePerformanceChange),
      () => animationMonitor.removeEventListener('frameDropDetected', handleFrameDropDetected)
    );
    
    // Initial animation state
    try {
      const animationMetrics = animationMonitor.getMetrics();
      updatePerformanceState({
        animation: {
          fps: animationMetrics.currentFPS,
          performanceMode: animationMetrics.performanceMode,
          frameDrops: animationMetrics.frameDrops
        }
      });
    } catch (error) {
      console.warn('Failed to get initial animation metrics:', error);
    }
  }, [enableAnimationMonitoring, updatePerformanceState]);
  
  // Setup device adaptation
  useEffect(() => {
    if (!enableDeviceAdaptation || !deviceAdapter) return;
    
    try {
      const capabilities = deviceAdapter.getCapabilities();
      updatePerformanceState({
        device: {
          capabilities,
          adaptationLevel: deviceAdapter.adaptationLevel
        }
      });
    } catch (error) {
      console.warn('Failed to get device capabilities:', error);
    }
  }, [enableDeviceAdaptation, updatePerformanceState]);
  
  // Handle performance change callback
  useEffect(() => {
    if (onPerformanceChange) {
      onPerformanceChange(performanceState);
    }
  }, [performanceState, onPerformanceChange]);
  
  // Cleanup listeners on unmount
  useEffect(() => {
    return () => {
      listenersRef.current.forEach(cleanup => cleanup());
    };
  }, []);
  
  // Manual optimization triggers
  const triggerMemoryCleanup = useCallback((level = 'routine') => {
    switch (level) {
      case 'aggressive':
        memoryManager.performAggressiveCleanup();
        break;
      case 'moderate':
        memoryManager.performModerateCleanup();
        break;
      default:
        memoryManager.performRoutineCleanup();
        break;
    }
  }, []);
  
  const setBatteryOptimization = useCallback((level) => {
    switch (level) {
      case 'aggressive':
        batteryOptimizer.applyAggressiveBatteryOptimization();
        break;
      case 'moderate':
        batteryOptimizer.applyModerateBatteryOptimization();
        break;
      default:
        batteryOptimizer.applyNormalBatteryOptimization();
        break;
    }
  }, []);
  
  const setAnimationPerformance = useCallback((mode) => {
    animationMonitor.setPerformanceMode(mode);
  }, []);
  
  // Get detailed performance metrics
  const getDetailedMetrics = useCallback(() => {
    return {
      memory: memoryManager.getMemoryStats(),
      battery: batteryOptimizer.getBatteryStats(),
      animation: animationMonitor.getMetrics(),
      device: deviceAdapter.getCapabilities()
    };
  }, []);
  
  return {
    // Performance state
    performanceState,
    
    // Manual controls
    triggerMemoryCleanup,
    setBatteryOptimization,
    setAnimationPerformance,
    
    // Utilities
    getDetailedMetrics,
    
    // Status helpers
    isLowPerformance: performanceState.overall.status === 'poor',
    isModeratePerformance: performanceState.overall.status === 'moderate',
    isGoodPerformance: performanceState.overall.status === 'good',
    
    // Specific status checks
    isLowMemory: performanceState.memory.pressure !== 'normal',
    isLowBattery: performanceState.battery.level === 'low' || performanceState.battery.level === 'critical',
    isLowFrameRate: performanceState.animation.fps < 45
  };
};

// Simplified hook for basic performance monitoring
export const useBasicPerformanceMonitoring = () => {
  const { performanceState, isLowPerformance } = usePerformanceOptimization({
    enableMemoryMonitoring: true,
    enableBatteryOptimization: true,
    enableAnimationMonitoring: false,
    enableDeviceAdaptation: false
  });
  
  return {
    isLowPerformance,
    memoryPressure: performanceState.memory.pressure,
    batteryLevel: performanceState.battery.level,
    isCharging: performanceState.battery.charging
  };
};

// Hook for memory-specific monitoring
export const useMemoryMonitoring = () => {
  const { performanceState, triggerMemoryCleanup } = usePerformanceOptimization({
    enableMemoryMonitoring: true,
    enableBatteryOptimization: false,
    enableAnimationMonitoring: false,
    enableDeviceAdaptation: false
  });
  
  return {
    memoryPressure: performanceState.memory.pressure,
    memoryUsage: performanceState.memory.usage,
    isLowMemory: performanceState.memory.pressure !== 'normal',
    triggerCleanup: triggerMemoryCleanup
  };
};

// Hook for battery-specific monitoring
export const useBatteryMonitoring = () => {
  const { performanceState, setBatteryOptimization } = usePerformanceOptimization({
    enableMemoryMonitoring: false,
    enableBatteryOptimization: true,
    enableAnimationMonitoring: false,
    enableDeviceAdaptation: false
  });
  
  return {
    batteryLevel: performanceState.battery.level,
    batteryPercentage: performanceState.battery.percentage,
    isCharging: performanceState.battery.charging,
    optimizationLevel: performanceState.battery.optimizationLevel,
    isLowBattery: performanceState.battery.level === 'low' || performanceState.battery.level === 'critical',
    setBatteryOptimization
  };
};

export default usePerformanceOptimization;