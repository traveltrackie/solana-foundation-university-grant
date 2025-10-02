/**
 * Performance Monitor Component
 * 
 * A component that displays performance metrics and provides optimization controls
 * for development and debugging purposes.
 */

import React, { useState, useEffect } from 'react';
import usePerformanceOptimization from '../../hooks/usePerformanceOptimization';

const PerformanceMonitor = ({ 
  showInProduction = false, 
  position = 'bottom-right',
  compact = false 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const {
    performanceState,
    triggerMemoryCleanup,
    setBatteryOptimization,
    setAnimationPerformance,
    getDetailedMetrics,
    isLowPerformance,
    isModeratePerformance,
    isGoodPerformance
  } = usePerformanceOptimization();
  
  // Show/hide based on environment
  useEffect(() => {
    const shouldShow = process.env.NODE_ENV === 'development' || showInProduction;
    setIsVisible(shouldShow);
  }, [showInProduction]);
  
  // Auto-show monitor if performance is poor (separate effect to avoid infinite re-renders)
  useEffect(() => {
    if (performanceState.overall.status === 'poor' && !isVisible) {
      setIsVisible(true);
    }
  }, [performanceState.overall.status, isVisible]);
  
  // Don't render if not visible
  if (!isVisible) return null;
  
  // Get status color
  const getStatusColor = () => {
    if (isLowPerformance) return '#ff4444';
    if (isModeratePerformance) return '#ffaa00';
    return '#44ff44';
  };
  
  // Get status text
  const getStatusText = () => {
    if (isLowPerformance) return 'Poor';
    if (isModeratePerformance) return 'Moderate';
    return 'Good';
  };
  
  // Handle manual optimization
  const handleOptimization = (type, level) => {
    switch (type) {
      case 'memory':
        triggerMemoryCleanup(level);
        break;
      case 'battery':
        setBatteryOptimization(level);
        break;
      case 'animation':
        setAnimationPerformance(level);
        break;
    }
  };
  
  // Export metrics
  const exportMetrics = () => {
    const metrics = getDetailedMetrics();
    const dataStr = JSON.stringify(metrics, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `performance-metrics-${Date.now()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };
  
  const monitorStyles = {
    position: 'fixed',
    [position.includes('top') ? 'top' : 'bottom']: '10px',
    [position.includes('left') ? 'left' : 'right']: '10px',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    color: 'white',
    padding: compact ? '8px' : '12px',
    borderRadius: '8px',
    fontSize: '12px',
    fontFamily: 'monospace',
    zIndex: 9999,
    minWidth: compact ? '200px' : '280px',
    maxWidth: '400px',
    border: `2px solid ${getStatusColor()}`,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
  };
  
  const headerStyles = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: isExpanded ? '8px' : '0',
    cursor: 'pointer'
  };
  
  const statusStyles = {
    color: getStatusColor(),
    fontWeight: 'bold'
  };
  
  const metricStyles = {
    margin: '4px 0',
    display: 'flex',
    justifyContent: 'space-between'
  };
  
  const buttonStyles = {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    color: 'white',
    padding: '4px 8px',
    margin: '2px',
    borderRadius: '4px',
    fontSize: '10px',
    cursor: 'pointer'
  };
  
  return (
    <div style={monitorStyles}>
      <div style={headerStyles} onClick={() => setIsExpanded(!isExpanded)}>
        <div>
          Performance: <span style={statusStyles}>{getStatusText()}</span>
        </div>
        <div style={{ fontSize: '10px' }}>
          {isExpanded ? '▼' : '▶'}
        </div>
      </div>
      
      {isExpanded && (
        <div>
          {/* Memory Metrics */}
          <div style={{ marginBottom: '8px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Memory</div>
            <div style={metricStyles}>
              <span>Pressure:</span>
              <span style={{ 
                color: performanceState.memory.pressure === 'critical' ? '#ff4444' : 
                       performanceState.memory.pressure === 'moderate' ? '#ffaa00' : '#44ff44'
              }}>
                {performanceState.memory.pressure}
              </span>
            </div>
            {performanceState.memory.usage && (
              <div style={metricStyles}>
                <span>Usage:</span>
                <span>{Math.round(performanceState.memory.usage / (1024 * 1024))}MB</span>
              </div>
            )}
            <div>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('memory', 'routine')}
              >
                Clean
              </button>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('memory', 'aggressive')}
              >
                Deep Clean
              </button>
            </div>
          </div>
          
          {/* Battery Metrics */}
          <div style={{ marginBottom: '8px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Battery</div>
            <div style={metricStyles}>
              <span>Level:</span>
              <span style={{ 
                color: performanceState.battery.level === 'critical' ? '#ff4444' : 
                       performanceState.battery.level === 'low' ? '#ffaa00' : '#44ff44'
              }}>
                {performanceState.battery.level}
                {performanceState.battery.percentage && 
                  ` (${Math.round(performanceState.battery.percentage * 100)}%)`
                }
              </span>
            </div>
            <div style={metricStyles}>
              <span>Charging:</span>
              <span>{performanceState.battery.charging ? 'Yes' : 'No'}</span>
            </div>
            <div style={metricStyles}>
              <span>Optimization:</span>
              <span>{performanceState.battery.optimizationLevel}</span>
            </div>
            <div>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('battery', 'normal')}
              >
                Normal
              </button>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('battery', 'moderate')}
              >
                Saver
              </button>
            </div>
          </div>
          
          {/* Animation Metrics */}
          <div style={{ marginBottom: '8px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Animation</div>
            <div style={metricStyles}>
              <span>FPS:</span>
              <span style={{ 
                color: performanceState.animation.fps < 30 ? '#ff4444' : 
                       performanceState.animation.fps < 45 ? '#ffaa00' : '#44ff44'
              }}>
                {performanceState.animation.fps}
              </span>
            </div>
            <div style={metricStyles}>
              <span>Mode:</span>
              <span>{performanceState.animation.performanceMode}</span>
            </div>
            <div style={metricStyles}>
              <span>Drops:</span>
              <span>{performanceState.animation.frameDrops}</span>
            </div>
            <div>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('animation', 'high')}
              >
                High
              </button>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('animation', 'balanced')}
              >
                Balanced
              </button>
              <button 
                style={buttonStyles}
                onClick={() => handleOptimization('animation', 'low')}
              >
                Low
              </button>
            </div>
          </div>
          
          {/* Device Info */}
          {performanceState.device.capabilities && (
            <div style={{ marginBottom: '8px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Device</div>
              <div style={metricStyles}>
                <span>Memory:</span>
                <span>{performanceState.device.capabilities.memory}GB</span>
              </div>
              <div style={metricStyles}>
                <span>Cores:</span>
                <span>{performanceState.device.capabilities.cores}</span>
              </div>
              <div style={metricStyles}>
                <span>Performance:</span>
                <span>{performanceState.device.capabilities.performance}</span>
              </div>
            </div>
          )}
          
          {/* Recommendations */}
          {performanceState.overall.recommendations.length > 0 && (
            <div style={{ marginBottom: '8px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '4px', color: '#ffaa00' }}>
                Issues
              </div>
              {performanceState.overall.recommendations.map((rec, index) => (
                <div key={index} style={{ fontSize: '10px', margin: '2px 0' }}>
                  • {rec}
                </div>
              ))}
            </div>
          )}
          
          {/* Controls */}
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.3)', paddingTop: '8px' }}>
            <button 
              style={buttonStyles}
              onClick={exportMetrics}
            >
              Export Metrics
            </button>
            <button 
              style={buttonStyles}
              onClick={() => setIsVisible(false)}
            >
              Hide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceMonitor;